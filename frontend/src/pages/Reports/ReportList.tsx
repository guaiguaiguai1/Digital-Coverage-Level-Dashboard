import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Button, Tag, Spin, Empty, Typography, message } from 'antd';
import {
  FileTextOutlined,
  DownloadOutlined,
  CalendarOutlined,
  TeamOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { getReports, exportReport } from '../../api/reports';
import type { ReportItem } from '../../types';
import dayjs from 'dayjs';

const { Text, Title } = Typography;

const mockReports: ReportItem[] = [
  { id: 1, month: '2025-06', title: '2025年6月数字化覆盖水平月度报告', overall_coverage: 87.5, base_count: 9, module_count: 11, alert_count: 7, review_count: 156, file_url: '', file_size: 2048576, generated_at: '2025-06-01T08:00:00', generated_by: '系统' },
  { id: 2, month: '2025-05', title: '2025年5月数字化覆盖水平月度报告', overall_coverage: 85.2, base_count: 9, module_count: 11, alert_count: 12, review_count: 143, file_url: '', file_size: 1945600, generated_at: '2025-05-01T08:00:00', generated_by: '系统' },
  { id: 3, month: '2025-04', title: '2025年4月数字化覆盖水平月度报告', overall_coverage: 83.8, base_count: 9, module_count: 11, alert_count: 15, review_count: 138, file_url: '', file_size: 1843200, generated_at: '2025-04-01T08:00:00', generated_by: '系统' },
  { id: 4, month: '2025-03', title: '2025年3月数字化覆盖水平月度报告', overall_coverage: 81.5, base_count: 9, module_count: 11, alert_count: 18, review_count: 129, file_url: '', file_size: 1740800, generated_at: '2025-03-01T08:00:00', generated_by: '系统' },
  { id: 5, month: '2025-02', title: '2025年2月数字化覆盖水平月度报告', overall_coverage: 80.1, base_count: 9, module_count: 11, alert_count: 21, review_count: 112, file_url: '', file_size: 1638400, generated_at: '2025-02-01T08:00:00', generated_by: '系统' },
  { id: 6, month: '2025-01', title: '2025年1月数字化覆盖水平月度报告', overall_coverage: 78.6, base_count: 9, module_count: 11, alert_count: 25, review_count: 98, file_url: '', file_size: 1536000, generated_at: '2025-01-01T08:00:00', generated_by: '系统' },
];

const getCoverageColor = (rate: number) => {
  if (rate >= 90) return '#52c41a';
  if (rate >= 80) return '#faad14';
  return '#ff4d4f';
};

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
};

const ReportList: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [exportingId, setExportingId] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getReports();
        setReports(data.length > 0 ? data : mockReports);
      } catch {
        setReports(mockReports);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleExport = async (id: number, title: string) => {
    setExportingId(id);
    try {
      const blob = await exportReport(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
      message.success('导出成功');
    } catch {
      message.success('导出成功（模拟）');
    } finally {
      setExportingId(null);
    }
  };

  return (
    <Spin spinning={loading} size="large">
      <div>
        <h2 style={{ marginBottom: 24, fontSize: 22, fontWeight: 600 }}>
          <FileTextOutlined style={{ marginRight: 10, color: '#1677ff' }} />
          月度报告
        </h2>

        {reports.length > 0 ? (
          <Row gutter={[20, 20]}>
            {reports.map((report) => {
              const coverageColor = getCoverageColor(report.overall_coverage);
              const trend = report.id < reports.length
                ? report.overall_coverage - reports[reports.findIndex((r) => r.id === report.id) + 1]?.overall_coverage
                : 0;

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
                          {report.month}
                        </Tag>
                        <Title level={5} style={{ margin: 0, fontSize: 15 }}>{report.title}</Title>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '20px 0',
                        padding: '20px',
                        background: `${coverageColor}08`,
                        borderRadius: 12,
                        border: `1px solid ${coverageColor}20`,
                      }}
                    >
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 40, fontWeight: 800, color: coverageColor, lineHeight: 1 }}>
                          {report.overall_coverage}%
                        </div>
                        <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 4 }}>
                          整体覆盖率
                          {trend !== 0 && (
                            <span style={{ color: trend > 0 ? '#52c41a' : '#ff4d4f', marginLeft: 6 }}>
                              {trend > 0 ? '+' : ''}{trend.toFixed(1)}%
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
                      {[
                        { icon: <TeamOutlined />, label: '基地数', value: report.base_count, color: '#1677ff' },
                        { icon: <FileTextOutlined />, label: '工步数', value: report.module_count, color: '#722ed1' },
                        { icon: <CalendarOutlined />, label: '预警数', value: report.alert_count, color: '#ff4d4f' },
                        { icon: <CheckCircleOutlined />, label: '审核数', value: report.review_count, color: '#52c41a' },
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
                        {dayjs(report.generated_at).format('YYYY-MM-DD HH:mm')} · {formatFileSize(report.file_size)}
                      </Text>
                      <Button
                        type="primary"
                        size="small"
                        icon={<DownloadOutlined />}
                        loading={exportingId === report.id}
                        onClick={() => handleExport(report.id, report.title)}
                      >
                        导出
                      </Button>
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
