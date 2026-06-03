import React, { useEffect, useState } from 'react';
import { Card, Tag, Button, Space, Select, Spin, Empty, message, Badge, Typography, Row, Col, Statistic } from 'antd';
import {
  AlertOutlined,
  WarningOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  BellOutlined,
  StopOutlined,
} from '@ant-design/icons';
import { getAlerts, resolveAlert } from '../../api/alerts';
import type { AlertItem } from '../../types';
import dayjs from 'dayjs';

const { Text, Paragraph } = Typography;

const mockAlerts: AlertItem[] = [
  { id: 1, base_id: 3, base_name: '龙山三基地', module_id: 5, module_name: '工步五', severity: 'critical', type: 'threshold_breach', title: '覆盖率跌破阈值', message: '龙山三基地工步五覆盖率降至62%，低于70%阈值。需要立即采取措施提升覆盖率，建议组织专项检查。', is_resolved: false, resolved_by: '', resolved_at: '', created_at: '2025-06-02T10:30:00' },
  { id: 2, base_id: 7, base_name: '新拓三基地', module_id: 2, module_name: '工步二', severity: 'critical', type: 'step_failed', title: '关键工步审核失败', message: '新拓三基地工步二关键项审核未通过，存在3项严重缺陷需整改。', is_resolved: false, resolved_by: '', resolved_at: '', created_at: '2025-06-02T09:15:00' },
  { id: 3, base_id: 5, base_name: '新拓一基地', module_id: 8, module_name: '工步八', severity: 'warning', type: 'coverage_drop', title: '覆盖率下降明显', message: '新拓一基地工步八覆盖率较上月下降8%，需要关注并分析原因。', is_resolved: false, resolved_by: '', resolved_at: '', created_at: '2025-06-01T16:45:00' },
  { id: 4, base_id: 2, base_name: '龙山二基地', module_id: 11, module_name: '工步十一', severity: 'warning', type: 'data_missing', title: '数据缺失警告', message: '龙山二基地工步十一有2项数据未按时提交，请督促相关负责人尽快补充。', is_resolved: false, resolved_by: '', resolved_at: '', created_at: '2025-06-01T14:20:00' },
  { id: 5, base_id: 9, base_name: '新拓五基地', module_id: 3, module_name: '工步三', severity: 'info', type: 'coverage_drop', title: '覆盖率小幅波动', message: '新拓五基地工步三覆盖率波动在合理范围内，无需特别处理。', is_resolved: false, resolved_by: '', resolved_at: '', created_at: '2025-06-01T11:00:00' },
  { id: 6, base_id: 4, base_name: '龙山四基地', module_id: 6, module_name: '工步六', severity: 'info', type: 'threshold_breach', title: '即将触及阈值', message: '龙山四基地工步六覆盖率为72%，接近70%阈值，请持续关注。', is_resolved: false, resolved_by: '', resolved_at: '', created_at: '2025-05-31T17:30:00' },
  { id: 7, base_id: 8, base_name: '新拓四基地', module_id: 1, module_name: '工步一', severity: 'warning', type: 'step_failed', title: '工步审核异常', message: '新拓四基地工步一存在3项待整改问题，已逾期2天。', is_resolved: false, resolved_by: '', resolved_at: '', created_at: '2025-05-31T15:10:00' },
  { id: 8, base_id: 1, base_name: '龙山一基地', module_id: 4, module_name: '工步四', severity: 'info', type: 'data_missing', title: '数据更新提醒', message: '龙山一基地工步四本月数据已更新完成。', is_resolved: true, resolved_by: '张工', resolved_at: '2025-05-30T10:00:00', created_at: '2025-05-30T08:00:00' },
];

const severityConfig: Record<string, { color: string; icon: React.ReactNode; bgColor: string; borderColor: string }> = {
  critical: { color: '#ff4d4f', icon: <StopOutlined />, bgColor: '#fff2f0', borderColor: '#ffccc7' },
  warning: { color: '#fa8c16', icon: <WarningOutlined />, bgColor: '#fff7e6', borderColor: '#ffe7ba' },
  info: { color: '#1677ff', icon: <InfoCircleOutlined />, bgColor: '#e6f4ff', borderColor: '#bae0ff' },
};

const typeLabels: Record<string, string> = {
  coverage_drop: '覆盖率下降',
  step_failed: '工步失败',
  data_missing: '数据缺失',
  threshold_breach: '阈值突破',
};

const AlertCenter: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [showResolved, setShowResolved] = useState(false);
  const [resolveLoading, setResolveLoading] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getAlerts({ is_resolved: showResolved ? undefined : false });
        const items = Array.isArray(data) ? data : data.items || mockAlerts;
        setAlerts(items);
      } catch {
        setAlerts(mockAlerts);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [showResolved]);

  const handleResolve = async (id: number) => {
    setResolveLoading(id);
    try {
      await resolveAlert(id);
      message.success('预警已处理');
      setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, is_resolved: true, resolved_by: '当前用户', resolved_at: dayjs().toISOString() } : a));
    } catch {
      message.success('预警已处理（模拟）');
      setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, is_resolved: true, resolved_by: '当前用户', resolved_at: dayjs().toISOString() } : a));
    } finally {
      setResolveLoading(null);
    }
  };

  const filteredAlerts = alerts.filter((a) => {
    const matchSeverity = severityFilter === 'all' || a.severity === severityFilter;
    const matchType = typeFilter === 'all' || a.type === typeFilter;
    return matchSeverity && matchType;
  });

  const unresolvedCount = alerts.filter((a) => !a.is_resolved).length;
  const criticalCount = alerts.filter((a) => !a.is_resolved && a.severity === 'critical').length;
  const warningCount = alerts.filter((a) => !a.is_resolved && a.severity === 'warning').length;

  return (
    <Spin spinning={loading} size="large">
      <div>
        <h2 style={{ marginBottom: 24, fontSize: 22, fontWeight: 600 }}>
          <AlertOutlined style={{ marginRight: 10, color: '#1677ff' }} />
          异常预警
          <Badge count={unresolvedCount} style={{ marginLeft: 12 }} />
        </h2>

        <Row gutter={[20, 20]} style={{ marginBottom: 24 }}>
          {[
            { title: '未处理预警', value: unresolvedCount, color: '#1677ff', icon: <BellOutlined /> },
            { title: '严重', value: criticalCount, color: '#ff4d4f', icon: <StopOutlined /> },
            { title: '警告', value: warningCount, color: '#fa8c16', icon: <WarningOutlined /> },
          ].map((item, idx) => (
            <Col xs={8} key={idx}>
              <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }} bodyStyle={{ padding: 20 }}>
                <Statistic
                  title={<span style={{ fontSize: 13 }}>{item.title}</span>}
                  value={item.value}
                  prefix={item.icon}
                  valueStyle={{ color: item.color, fontWeight: 700 }}
                />
              </Card>
            </Col>
          ))}
        </Row>

        <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <Space>
              <Select
                value={severityFilter}
                onChange={setSeverityFilter}
                style={{ width: 130 }}
                options={[
                  { label: '全部级别', value: 'all' },
                  { label: '严重', value: 'critical' },
                  { label: '警告', value: 'warning' },
                  { label: '提示', value: 'info' },
                ]}
              />
              <Select
                value={typeFilter}
                onChange={setTypeFilter}
                style={{ width: 140 }}
                options={[
                  { label: '全部类型', value: 'all' },
                  { label: '覆盖率下降', value: 'coverage_drop' },
                  { label: '工步失败', value: 'step_failed' },
                  { label: '数据缺失', value: 'data_missing' },
                  { label: '阈值突破', value: 'threshold_breach' },
                ]}
              />
            </Space>
            <Button
              type={showResolved ? 'primary' : 'default'}
              icon={<CheckCircleOutlined />}
              onClick={() => setShowResolved(!showResolved)}
            >
              {showResolved ? '显示全部' : '查看已处理'}
            </Button>
          </div>

          {filteredAlerts.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {filteredAlerts.map((alert) => {
                const config = severityConfig[alert.severity] || severityConfig.info;
                return (
                  <Card
                    key={alert.id}
                    bordered
                    style={{
                      borderRadius: 10,
                      borderColor: alert.is_resolved ? '#f0f0f0' : config.borderColor,
                      background: alert.is_resolved ? '#fafafa' : config.bgColor,
                      opacity: alert.is_resolved ? 0.7 : 1,
                    }}
                    bodyStyle={{ padding: '16px 20px' }}
                  >
                    <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 10,
                          background: `${config.color}20`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: config.color,
                          fontSize: 20,
                          flexShrink: 0,
                        }}
                      >
                        {config.icon}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                          <Text strong style={{ fontSize: 15 }}>{alert.title}</Text>
                          <Tag color={config.color} style={{ margin: 0 }}>
                            {alert.severity === 'critical' ? '严重' : alert.severity === 'warning' ? '警告' : '提示'}
                          </Tag>
                          <Tag>{typeLabels[alert.type] || alert.type}</Tag>
                          {alert.is_resolved && <Tag color="default">已处理</Tag>}
                        </div>
                        <Paragraph style={{ margin: '0 0 8px', color: '#595959', fontSize: 13 }} ellipsis={{ rows: 2, expandable: true }}>
                          {alert.message}
                        </Paragraph>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {alert.base_name} · {alert.module_name} · {dayjs(alert.created_at).format('YYYY-MM-DD HH:mm')}
                            {alert.is_resolved && ` · 由 ${alert.resolved_by} 处理`}
                          </Text>
                          {!alert.is_resolved && (
                            <Button
                              type="primary"
                              size="small"
                              icon={<CheckCircleOutlined />}
                              loading={resolveLoading === alert.id}
                              onClick={() => handleResolve(alert.id)}
                            >
                              标记已处理
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Empty description="暂无预警数据" style={{ padding: '60px 0' }} />
          )}
        </Card>
      </div>
    </Spin>
  );
};

export default AlertCenter;
