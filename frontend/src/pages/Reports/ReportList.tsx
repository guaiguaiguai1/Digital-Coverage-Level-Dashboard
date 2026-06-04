import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Button, Tag, Spin, Empty, Typography, message, Space } from 'antd';
import {
  FileTextOutlined,
  DownloadOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { getReports, exportReport, type Report } from '../../api/reports';
import dayjs from 'dayjs';

const { Text, Title } = Typography;

const ReportList: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<Report[]>([]);
  const [exportingMonth, setExportingMonth] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getReports();
      setReports(data);
    } catch (error) {
      message.error('获取报告列表失败');
      console.error('Report fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleExport = async (month: string) => {
    setExportingMonth(month);
    try {
      const content = await exportReport(month, 'md');
      const blob = new Blob([content], { type: 'text/markdown' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${month}-评审报告.md`;
      a.click();
      window.URL.revokeObjectURL(url);
      message.success('导出成功');
    } catch (error) {
      message.error('导出失败');
      console.error('Export error:', error);
    } finally {
      setExportingMonth(null);
    }
  };

  const getApprovalRate = (report: Report) => {
    if (!report.total_reviewed || report.total_reviewed === 0) return 0;
    return Math.round((report.total_approved / report.total_reviewed) * 100);
  };

  return (
    <Spin spinning={loading} size="large">
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>
            <FileTextOutlined style={{ marginRight: 10, color: '#1677ff' }} />
            月度报告
          </h2>
          <Button icon={<ReloadOutlined />} onClick={fetchData}>
            刷新
          </Button>
        </div>

        {reports.length > 0 ? (
          <Row gutter={[20, 20]}>
            {reports.map((report) => {
              const approvalRate = getApprovalRate(report);

              return (
                <Col xs={24} sm={12} lg={8} key={report.id}>
                  <Card
                    bordered={false}
                    style={{
                      borderRadius: 12,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                      height: '100%',
                    }}
                    bodyStyle={{ padding: 24 }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                      <div>
                        <Tag color="blue" icon={<CalendarOutlined />} style={{ marginBottom: 8 }}>
                          {report.year_month}
                        </Tag>
                        <Title level={5} style={{ margin: 0, fontSize: 15 }}>
                          {report.year_month} 评审报告
                        </Title>
                      </div>
                    </div>

                    {report.summary && (
                      <Text type="secondary" style={{ fontSize: 13, display: 'block', marginBottom: 16 }}>
                        {report.summary}
                      </Text>
                    )}

                    <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
                      {[
                        { icon: <FileTextOutlined />, label: '审核总数', value: report.total_reviewed, color: '#1677ff' },
                        { icon: <CheckCircleOutlined />, label: '已通过', value: report.total_approved, color: '#52c41a' },
                        { icon: <CloseCircleOutlined />, label: '已驳回', value: report.total_rejected, color: '#ff4d4f' },
                        { icon: <CheckCircleOutlined />, label: '通过率', value: `${approvalRate}%`, color: '#722ed1' },
                      ].map((stat, idx) => (
                        <Col span={12} key={idx}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ color: stat.color, fontSize: 14 }}>{stat.icon}</div>
                            <div>
                              <div style={{ fontSize: 11, color: '#8c8c8c' }}>{stat.label}</div>
                              <div style={{ fontSize: 16, fontWeight: 600, color: '#1d2129' }}>{stat.value}</div>
                            </div>
                          </div>
                        </Col>
                      ))}
                    </Row>

                    <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text type="secondary" style={{ fontSize: 11 }}>
                        {report.published_at ? dayjs(report.published_at).format('YYYY-MM-DD HH:mm') : '未发布'}
                      </Text>
                      <Space>
                        <Button
                          type="primary"
                          size="small"
                          icon={<DownloadOutlined />}
                          loading={exportingMonth === report.year_month}
                          onClick={() => handleExport(report.year_month)}
                        >
                          导出MD
                        </Button>
                      </Space>
                    </div>
                  </Card>
                </Col>
              );
            })}
          </Row>
        ) : (
          <Empty description="暂无报告" style={{ marginTop: 80 }} />
        )}
      </div>
    </Spin>
  );
};

export default ReportList;
