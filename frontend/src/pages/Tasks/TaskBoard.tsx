import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Progress, Tag, Spin, Empty, Typography, Space, Tooltip } from 'antd';
import {
  ProjectOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  UserOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import { getTasks } from '../../api/tasks';
import type { TaskItem, TaskProgressItem } from '../../types';

const { Text, Paragraph } = Typography;

const BASE_NAMES = [
  '龙山一基地', '龙山二基地', '龙山三基地', '龙山四基地',
  '新拓一基地', '新拓二基地', '新拓三基地', '新拓四基地', '新拓五基地',
];

const mockTasks: TaskItem[] = [
  {
    id: 1, name: '材料进场检验标准化', description: '统一各基地材料进场检验流程和标准', module_id: 1, module_name: '工步一',
    status: 'in_progress', priority: 'high', due_date: '2025-06-30', assigned_to: '张工', created_at: '',
    progress: BASE_NAMES.map((name, idx) => ({
      base_id: idx + 1, base_name: name, completed: idx < 6, completed_at: idx < 6 ? '2025-06-01' : '', notes: '',
    })),
  },
  {
    id: 2, name: '施工方案审核优化', description: '优化施工方案审核流程，提高审核效率', module_id: 3, module_name: '工步三',
    status: 'in_progress', priority: 'high', due_date: '2025-07-15', assigned_to: '李工', created_at: '',
    progress: BASE_NAMES.map((name, idx) => ({
      base_id: idx + 1, base_name: name, completed: idx < 4, completed_at: idx < 4 ? '2025-06-02' : '', notes: '',
    })),
  },
  {
    id: 3, name: '隐蔽工程验收数字化', description: '推行隐蔽工程验收电子化记录', module_id: 5, module_name: '工步五',
    status: 'pending', priority: 'medium', due_date: '2025-07-31', assigned_to: '王工', created_at: '',
    progress: BASE_NAMES.map((name, idx) => ({
      base_id: idx + 1, base_name: name, completed: idx < 2, completed_at: idx < 2 ? '2025-05-28' : '', notes: '',
    })),
  },
  {
    id: 4, name: '质量检测报告模板统一', description: '统一各基地质量检测报告格式和内容', module_id: 7, module_name: '工步七',
    status: 'in_progress', priority: 'medium', due_date: '2025-06-20', assigned_to: '赵工', created_at: '',
    progress: BASE_NAMES.map((name, idx) => ({
      base_id: idx + 1, base_name: name, completed: idx < 7, completed_at: idx < 7 ? '2025-06-01' : '', notes: '',
    })),
  },
  {
    id: 5, name: '竣工资料归档规范', description: '规范竣工验收资料的归档流程', module_id: 9, module_name: '工步九',
    status: 'completed', priority: 'low', due_date: '2025-05-31', assigned_to: '刘工', created_at: '',
    progress: BASE_NAMES.map((name, idx) => ({
      base_id: idx + 1, base_name: name, completed: true, completed_at: '2025-05-30', notes: '',
    })),
  },
  {
    id: 6, name: '安全文明施工检查', description: '开展安全文明施工专项检查', module_id: 10, module_name: '工步十',
    status: 'overdue', priority: 'high', due_date: '2025-05-25', assigned_to: '陈工', created_at: '',
    progress: BASE_NAMES.map((name, idx) => ({
      base_id: idx + 1, base_name: name, completed: idx < 5, completed_at: idx < 5 ? '2025-05-20' : '', notes: '',
    })),
  },
  {
    id: 7, name: '设备安装调试标准化', description: '建立设备安装调试标准作业程序', module_id: 2, module_name: '工步二',
    status: 'in_progress', priority: 'medium', due_date: '2025-07-10', assigned_to: '周工', created_at: '',
    progress: BASE_NAMES.map((name, idx) => ({
      base_id: idx + 1, base_name: name, completed: idx < 3, completed_at: idx < 3 ? '2025-06-02' : '', notes: '',
    })),
  },
];

const statusConfig: Record<string, { color: string; text: string; icon: React.ReactNode }> = {
  pending: { color: 'default', text: '待开始', icon: <ClockCircleOutlined /> },
  in_progress: { color: 'processing', text: '进行中', icon: <ExclamationCircleOutlined /> },
  completed: { color: 'success', text: '已完成', icon: <CheckCircleOutlined /> },
  overdue: { color: 'error', text: '已逾期', icon: <ExclamationCircleOutlined /> },
};

const priorityColors: Record<string, string> = {
  high: '#ff4d4f',
  medium: '#faad14',
  low: '#52c41a',
};

const priorityLabels: Record<string, string> = {
  high: '高',
  medium: '中',
  low: '低',
};

const TaskBoard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<TaskItem[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getTasks();
        setTasks(data.length > 0 ? data : mockTasks);
      } catch {
        setTasks(mockTasks);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getCompletionRate = (progress: TaskProgressItem[]) => {
    if (!progress || progress.length === 0) return 0;
    return Math.round((progress.filter((p) => p.completed).length / progress.length) * 100);
  };

  return (
    <Spin spinning={loading} size="large">
      <div>
        <h2 style={{ marginBottom: 24, fontSize: 22, fontWeight: 600 }}>
          <ProjectOutlined style={{ marginRight: 10, color: '#1677ff' }} />
          任务看板
        </h2>

        {tasks.length > 0 ? (
          <Row gutter={[20, 20]}>
            {tasks.map((task) => {
              const completionRate = getCompletionRate(task.progress);
              const statusInfo = statusConfig[task.status] || statusConfig.pending;
              const isOverdue = task.status === 'overdue';

              return (
                <Col xs={24} sm={12} lg={8} key={task.id}>
                  <Card
                    bordered={false}
                    style={{
                      borderRadius: 12,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                      borderLeft: `4px solid ${priorityColors[task.priority]}`,
                      height: '100%',
                    }}
                    bodyStyle={{ padding: 20 }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                      <Text strong style={{ fontSize: 15, flex: 1 }}>{task.name}</Text>
                      <Tag color={statusInfo.color} icon={statusInfo.icon} style={{ margin: 0, marginLeft: 8 }}>
                        {statusInfo.text}
                      </Tag>
                    </div>

                    <Paragraph
                      type="secondary"
                      style={{ fontSize: 12, marginBottom: 16 }}
                      ellipsis={{ rows: 2 }}
                    >
                      {task.description}
                    </Paragraph>

                    <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
                      <Space size={4}>
                        <UserOutlined style={{ color: '#8c8c8c' }} />
                        <Text type="secondary" style={{ fontSize: 12 }}>{task.assigned_to}</Text>
                      </Space>
                      <Space size={4}>
                        <CalendarOutlined style={{ color: isOverdue ? '#ff4d4f' : '#8c8c8c' }} />
                        <Text type="secondary" style={{ fontSize: 12, color: isOverdue ? '#ff4d4f' : undefined }}>
                          {task.due_date}
                        </Text>
                      </Space>
                      <Tag
                        style={{ margin: 0, fontSize: 11, borderColor: priorityColors[task.priority], color: priorityColors[task.priority] }}
                      >
                        {priorityLabels[task.priority]}优先级
                      </Tag>
                    </div>

                    <div style={{ marginBottom: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <Text style={{ fontSize: 12, color: '#8c8c8c' }}>总体进度</Text>
                        <Text strong style={{ fontSize: 12, color: completionRate === 100 ? '#52c41a' : '#1677ff' }}>
                          {completionRate}%
                        </Text>
                      </div>
                      <Progress
                        percent={completionRate}
                        showInfo={false}
                        strokeColor={completionRate === 100 ? '#52c41a' : isOverdue ? '#ff4d4f' : '#1677ff'}
                        trailColor="#f0f0f0"
                        size="small"
                      />
                    </div>

                    <div style={{ background: '#fafafa', borderRadius: 8, padding: 12 }}>
                      <Text style={{ fontSize: 11, color: '#8c8c8c', display: 'block', marginBottom: 8 }}>
                        各基地完成情况
                      </Text>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {task.progress?.map((p) => (
                          <Tooltip key={p.base_id} title={`${p.base_name}: ${p.completed ? '已完成' : '未完成'}`}>
                            <div
                              style={{
                                width: 28,
                                height: 28,
                                borderRadius: 6,
                                background: p.completed ? '#52c41a' : '#f0f0f0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 10,
                                color: p.completed ? '#fff' : '#bfbfbf',
                                fontWeight: 600,
                              }}
                            >
                              {p.base_name.slice(0, 2)}
                            </div>
                          </Tooltip>
                        ))}
                      </div>
                    </div>
                  </Card>
                </Col>
              );
            })}
          </Row>
        ) : (
          <Empty description="暂无任务" style={{ marginTop: 80 }} />
        )}
      </div>
    </Spin>
  );
};

export default TaskBoard;
