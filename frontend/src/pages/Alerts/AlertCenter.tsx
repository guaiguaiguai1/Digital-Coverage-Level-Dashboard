import React, { useEffect, useState } from 'react';
import { Card, Tag, Button, Space, Select, Spin, Empty, message, Badge, Typography, Row, Col, Statistic } from 'antd';
import {
  AlertOutlined,
  WarningOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  BellOutlined,
  StopOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { getAlerts, resolveAlert } from '../../api/alerts';
import type { AlertItem } from '../../types';
import dayjs from 'dayjs';

const { Text, Paragraph } = Typography;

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
  submit_overdue: '提交逾期',
  rectify_overdue: '整改逾期',
  review_pending: '审核待处理',
};

const AlertCenter: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [showResolved, setShowResolved] = useState(false);
  const [resolveLoading, setResolveLoading] = useState<number | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getAlerts({
        is_resolved: showResolved ? undefined : false,
        severity: severityFilter === 'all' ? undefined : severityFilter,
        alert_type: typeFilter === 'all' ? undefined : typeFilter,
      });
      setAlerts(data);
    } catch (error) {
      message.error('获取预警数据失败');
      console.error('Alert fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [showResolved, severityFilter, typeFilter]);

  const handleResolve = async (id: number) => {
    setResolveLoading(id);
    try {
      await resolveAlert(id);
      message.success('预警已处理');
      fetchData(); // Refresh data
    } catch (error) {
      message.error('处理失败');
      console.error('Resolve error:', error);
    } finally {
      setResolveLoading(null);
    }
  };

  const unresolvedCount = alerts.filter((a) => !a.is_resolved).length;
  const criticalCount = alerts.filter((a) => !a.is_resolved && a.severity === 'critical').length;
  const warningCount = alerts.filter((a) => !a.is_resolved && a.severity === 'warning').length;

  return (
    <Spin spinning={loading} size="large">
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>
            <AlertOutlined style={{ marginRight: 10, color: '#1677ff' }} />
            异常预警
            <Badge count={unresolvedCount} style={{ marginLeft: 12 }} />
          </h2>
          <Button icon={<ReloadOutlined />} onClick={fetchData}>
            刷新
          </Button>
        </div>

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
                  { label: '提交逾期', value: 'submit_overdue' },
                  { label: '整改逾期', value: 'rectify_overdue' },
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

          {alerts.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {alerts.map((alert) => {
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
                          <Tag>{typeLabels[alert.alert_type] || alert.alert_type}</Tag>
                          {alert.is_resolved && <Tag color="default">已处理</Tag>}
                        </div>
                        <Paragraph style={{ margin: '0 0 8px', color: '#595959', fontSize: 13 }} ellipsis={{ rows: 2, expandable: true }}>
                          {alert.message}
                        </Paragraph>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {alert.base_name} {alert.module_name ? `· ${alert.module_name}` : ''} · {dayjs(alert.created_at).format('YYYY-MM-DD HH:mm')}
                            {alert.is_resolved && alert.resolved_by && ` · 由 ${alert.resolved_by} 处理`}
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
