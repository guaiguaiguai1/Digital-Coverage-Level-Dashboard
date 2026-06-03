import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Row, Col, Table, Tag, Spin, Breadcrumb, Progress, Empty, Typography } from 'antd';
import { ArrowLeftOutlined, HomeOutlined, BankOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { getBaseDetail } from '../../api/dashboard';
import type { BaseDetail as BaseDetailType, BaseModuleCoverage } from '../../types';

const { Text } = Typography;

const mockDetail: BaseDetailType = {
  base: {
    id: 1, name: '龙山一基地', type: 'longshan', coverage_rate: 94.2, module_count: 11,
    passed_steps: 104, total_steps: 110, status: 'normal', created_at: '', updated_at: '',
  },
  modules: [
    { module_id: 1, module_name: '工步一', module_code: 'GS01', coverage_rate: 96.5, passed_steps: 10, total_steps: 10, status: 'passed' },
    { module_id: 2, module_name: '工步二', module_code: 'GS02', coverage_rate: 93.2, passed_steps: 9, total_steps: 10, status: 'passed' },
    { module_id: 3, module_name: '工步三', module_code: 'GS03', coverage_rate: 91.0, passed_steps: 9, total_steps: 10, status: 'partial' },
    { module_id: 4, module_name: '工步四', module_code: 'GS04', coverage_rate: 95.8, passed_steps: 10, total_steps: 10, status: 'passed' },
    { module_id: 5, module_name: '工步五', module_code: 'GS05', coverage_rate: 88.4, passed_steps: 8, total_steps: 10, status: 'partial' },
    { module_id: 6, module_name: '工步六', module_code: 'GS06', coverage_rate: 97.1, passed_steps: 10, total_steps: 10, status: 'passed' },
    { module_id: 7, module_name: '工步七', module_code: 'GS07', coverage_rate: 94.6, passed_steps: 9, total_steps: 10, status: 'passed' },
    { module_id: 8, module_name: '工步八', module_code: 'GS08', coverage_rate: 92.3, passed_steps: 9, total_steps: 10, status: 'passed' },
    { module_id: 9, module_name: '工步九', module_code: 'GS09', coverage_rate: 90.5, passed_steps: 9, total_steps: 10, status: 'partial' },
    { module_id: 10, module_name: '工步十', module_code: 'GS10', coverage_rate: 95.0, passed_steps: 10, total_steps: 10, status: 'passed' },
    { module_id: 11, module_name: '工步十一', module_code: 'GS11', coverage_rate: 93.7, passed_steps: 10, total_steps: 10, status: 'passed' },
  ],
  monthly_trend: [
    { month: '2025-01', base_name: '龙山一基地', coverage_rate: 89.5, base_id: 1 },
    { month: '2025-02', base_name: '龙山一基地', coverage_rate: 90.2, base_id: 1 },
    { month: '2025-03', base_name: '龙山一基地', coverage_rate: 91.8, base_id: 1 },
    { month: '2025-04', base_name: '龙山一基地', coverage_rate: 92.5, base_id: 1 },
    { month: '2025-05', base_name: '龙山一基地', coverage_rate: 93.1, base_id: 1 },
    { month: '2025-06', base_name: '龙山一基地', coverage_rate: 94.2, base_id: 1 },
  ],
  recent_alerts: [],
};

const BaseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<BaseDetailType | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getBaseDetail(Number(id));
        setDetail(data);
      } catch {
        setDetail(mockDetail);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const getRadarOption = () => {
    if (!detail) return {};
    const indicators = detail.modules.map((m) => ({
      name: m.module_name,
      max: 100,
    }));
    return {
      tooltip: {},
      radar: {
        indicator: indicators,
        shape: 'polygon',
        radius: '65%',
        axisName: {
          color: '#595959',
          fontSize: 12,
        },
        splitArea: {
          areaStyle: {
            color: ['rgba(84,112,198,0.02)', 'rgba(84,112,198,0.05)', 'rgba(84,112,198,0.02)', 'rgba(84,112,198,0.05)'],
          },
        },
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: detail.modules.map((m) => m.coverage_rate),
              name: detail.base.name,
              areaStyle: {
                color: 'rgba(84,112,198,0.2)',
              },
              lineStyle: {
                color: '#5470c6',
                width: 2,
              },
              itemStyle: {
                color: '#5470c6',
              },
            },
          ],
        },
      ],
    };
  };

  const getTrendOption = () => {
    if (!detail) return {};
    return {
      tooltip: {
        trigger: 'axis',
        formatter: (params: any) => `${params[0].axisValue}<br/>覆盖率: ${params[0].value}%`,
      },
      grid: { left: 50, right: 20, top: 20, bottom: 30 },
      xAxis: {
        type: 'category',
        data: detail.monthly_trend.map((d) => d.month),
        boundaryGap: false,
      },
      yAxis: {
        type: 'value',
        min: 80,
        max: 100,
        axisLabel: { formatter: '{value}%' },
        splitLine: { lineStyle: { type: 'dashed', color: '#e8e8e8' } },
      },
      series: [
        {
          type: 'line',
          smooth: true,
          data: detail.monthly_trend.map((d) => d.coverage_rate),
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(84,112,198,0.3)' },
                { offset: 1, color: 'rgba(84,112,198,0.02)' },
              ],
            },
          },
          lineStyle: { color: '#5470c6', width: 3 },
          itemStyle: { color: '#5470c6' },
          symbol: 'circle',
          symbolSize: 8,
        },
      ],
    };
  };

  const columns = [
    {
      title: '工步编码',
      dataIndex: 'module_code',
      key: 'module_code',
      width: 120,
      render: (code: string) => <Text code>{code}</Text>,
    },
    {
      title: '工步名称',
      dataIndex: 'module_name',
      key: 'module_name',
    },
    {
      title: '覆盖率',
      dataIndex: 'coverage_rate',
      key: 'coverage_rate',
      sorter: (a: BaseModuleCoverage, b: BaseModuleCoverage) => a.coverage_rate - b.coverage_rate,
      render: (rate: number) => (
        <Progress
          percent={rate}
          size="small"
          strokeColor={rate >= 90 ? '#52c41a' : rate >= 80 ? '#faad14' : '#ff4d4f'}
          format={(p) => `${p}%`}
        />
      ),
    },
    {
      title: '通过工步',
      key: 'steps',
      render: (_: any, record: BaseModuleCoverage) => (
        <Text>
          <Text strong style={{ color: '#52c41a' }}>{record.passed_steps}</Text>
          <Text type="secondary"> / {record.total_steps}</Text>
        </Text>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const map: Record<string, { color: string; text: string }> = {
          passed: { color: 'success', text: '通过' },
          partial: { color: 'warning', text: '部分通过' },
          failed: { color: 'error', text: '未通过' },
        };
        const s = map[status] || map.passed;
        return <Tag color={s.color}>{s.text}</Tag>;
      },
    },
  ];

  return (
    <Spin spinning={loading} size="large">
      <div>
        <Breadcrumb
          style={{ marginBottom: 16 }}
          items={[
            { title: <><HomeOutlined /> 首页</>, href: '/' },
            { title: <><BankOutlined /> 基地管理</>, href: '/bases' },
            { title: detail?.base?.name || '基地详情' },
          ]}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <div
            onClick={() => navigate('/bases')}
            style={{ cursor: 'pointer', padding: 8, borderRadius: 8, background: '#f5f5f5' }}
          >
            <ArrowLeftOutlined style={{ fontSize: 16 }} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>
              {detail?.base?.name || '加载中...'}
            </h2>
            <Text type="secondary">
              {detail?.base?.type === 'longshan' ? '龙山系列' : '新拓系列'} ·
              整体覆盖率 <Text strong style={{ color: '#1677ff' }}>{detail?.base?.coverage_rate}%</Text>
            </Text>
          </div>
        </div>

        <Row gutter={[20, 20]}>
          <Col xs={24} lg={10}>
            <Card
              title="工步覆盖雷达图"
              bordered={false}
              style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            >
              {detail ? (
                <ReactECharts option={getRadarOption()} style={{ height: 380 }} />
              ) : (
                <Empty style={{ padding: '80px 0' }} />
              )}
            </Card>
          </Col>
          <Col xs={24} lg={14}>
            <Card
              title="月度覆盖率趋势"
              bordered={false}
              style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            >
              {detail ? (
                <ReactECharts option={getTrendOption()} style={{ height: 380 }} />
              ) : (
                <Empty style={{ padding: '80px 0' }} />
              )}
            </Card>
          </Col>
        </Row>

        <Card
          title="工步覆盖率明细"
          bordered={false}
          style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginTop: 20 }}
        >
          <Table
            dataSource={detail?.modules || []}
            columns={columns}
            rowKey="module_id"
            pagination={false}
            size="middle"
          />
        </Card>
      </div>
    </Spin>
  );
};

export default BaseDetailPage;
