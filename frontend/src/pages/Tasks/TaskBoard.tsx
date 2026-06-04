import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Progress, Tag, Spin, Empty, Typography, Space, Tooltip, message, Button } from 'antd';
import {
  ProjectOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { getTasks, getTaskProgress, type Task, type TaskProgress } from '../../api/tasks';

const { Text, Paragraph } = Typography;

const TaskBoard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [progressData, setProgressData] = useState<TaskProgress[]>([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tasksRes, progressRes] = await Promise.allSettled([
        getTasks(),
        getTaskProgress(),
      ]);
      if (tasksRes.status === 'fulfilled') {
        setTasks(tasksRes.value);
      } else {
        message.error('获取任务列表失败');
      }
      if (progressRes.status === 'fulfilled') {
        setProgressData(progressRes.value);
      }
    } catch (error) {
      message.error('数据加载失败');
      console.error('Task fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Group progress by task
  const getTaskProgress = (taskCode: string) => {
    return progressData.filter(p => p.task_code === taskCode);
  };

  const getCompletionRate = (progress: TaskProgress[]) => {
    if (!progress || progress.length === 0) return 0;
    const completed = progress.filter(p => p.status === 'completed').length;
    return Math.round((completed / progress.length) * 100);
  };

  const statusConfig: Record<string, { color: string; text: string; icon: React.ReactNode }> = {
    not_started: { color: 'default', text: '未开始', icon: <ClockCircleOutlined /> },
    in_progress: { color: 'processing', text: '进行中', icon: <ExclamationCircleOutlined /> },
    completed: { color: 'success', text: '已完成', icon: <CheckCircleOutlined /> },
    overdue: { color: 'error', text: '已逾期', icon: <ExclamationCircleOutlined /> },
  };

  const getStatusFromProgress = (progress: TaskProgress[]) => {
    if (!progress || progress.length === 0) return 'not_started';
    const completedCount = progress.filter(p => p.status === 'completed').length;
    if (completedCount === progress.length) return 'completed';
    if (completedCount > 0) return 'in_progress';
    return 'not_started';
  };

  return (
    <Spin spinning={loading} size="large">
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>
            <ProjectOutlined style={{ marginRight: 10, color: '#1677ff' }} />
            七大任务看板
          </h2>
          <Button icon={<ReloadOutlined />} onClick={fetchData}>
            刷新
          </Button>
        </div>

        {tasks.length > 0 ? (
          <Row gutter={[20, 20]}>
            {tasks.map((task) => {
              const progress = getTaskProgress(task.task_code);
              const completionRate = getCompletionRate(progress);
              const status = getStatusFromProgress(progress);
              const statusInfo = statusConfig[status] || statusConfig.not_started;

              return (
                <Col xs={24} sm={12} lg={8} key={task.id}>
                  <Card
                    bordered={false}
                    style={{
                      borderRadius: 12,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                      height: '100%',
                    }}
                    bodyStyle={{ padding: 20 }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                      <Space direction="vertical" size={4} style={{ flex: 1 }}>
                        <Text type="secondary" style={{ fontSize: 12 }}>{task.task_code}</Text>
                        <Text strong style={{ fontSize: 15 }}>{task.task_name}</Text>
                      </Space>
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
                        strokeColor={completionRate === 100 ? '#52c41a' : '#1677ff'}
                        trailColor="#f0f0f0"
                        size="small"
                      />
                    </div>

                    {progress.length > 0 && (
                      <div style={{ background: '#fafafa', borderRadius: 8, padding: 12 }}>
                        <Text style={{ fontSize: 11, color: '#8c8c8c', display: 'block', marginBottom: 8 }}>
                          各基地完成情况
                        </Text>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {progress.map((p) => (
                            <Tooltip key={p.base_code} title={`${p.base_name}: ${p.status === 'completed' ? '已完成' : p.status}`}>
                              <div
                                style={{
                                  width: 28,
                                  height: 28,
                                  borderRadius: 6,
                                  background: p.status === 'completed' ? '#52c41a' : p.status === 'in_progress' ? '#1677ff' : '#f0f0f0',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: 10,
                                  color: p.status === 'completed' || p.status === 'in_progress' ? '#fff' : '#bfbfbf',
                                  fontWeight: 600,
                                }}
                              >
                                {p.base_name.slice(0, 2)}
                              </div>
                            </Tooltip>
                          ))}
                        </div>
                      </div>
                    )}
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
