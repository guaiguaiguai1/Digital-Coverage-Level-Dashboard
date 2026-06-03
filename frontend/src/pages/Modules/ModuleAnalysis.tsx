import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Select, Spin, Empty, Table, Tag, Typography, Segmented } from 'antd';
import { AppstoreOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { getModules, getModuleComparison } from '../../api/modules';
import type { Module, HeatmapItem } from '../../types';

const { Text } = Typography;

const COLORS = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272', '#fc8452', '#9a60b4', '#ea7ccc'];

const BASE_NAMES = [
  '龙山一基地', '龙山二基地', '龙山三基地', '龙山四基地',
  '新拓一基地', '新拓二基地', '新拓三基地', '新拓四基地', '新拓五基地',
];

const MODULE_NAMES = [
  '工步一', '工步二', '工步三', '工步四', '工步五',
  '工步六', '工步七', '工步八', '工步九', '工步十', '工步十一',
];

const mockModules: Module[] = MODULE_NAMES.map((name, idx) => ({
  id: idx + 1,
  name,
  code: `GS${String(idx + 1).padStart(2, '0')}`,
  description: `${name}相关工步审核内容`,
  step_count: 10,
  created_at: '',
}));

const generateMockComparison = (): HeatmapItem[] =>
  BASE_NAMES.map((baseName, bIdx) => ({
    base_name: baseName,
    module_name: '',
    coverage_rate: Math.round(65 + Math.random() * 30),
    base_id: bIdx + 1,
    module_id: 1,
  }));

const ModuleAnalysis: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [modules, setModules] = useState<Module[]>([]);
  const [selectedModule, setSelectedModule] = useState<number>(1);
  const [comparisonData, setComparisonData] = useState<HeatmapItem[]>([]);
  const [viewType, setViewType] = useState<string>('图表');

  useEffect(() => {
    const fetchModules = async () => {
      try {
        const data = await getModules();
        setModules(data.length > 0 ? data : mockModules);
      } catch {
        setModules(mockModules);
      }
    };
    fetchModules();
  }, []);

  useEffect(() => {
    const fetchComparison = async () => {
      setLoading(true);
      try {
        const data = await getModuleComparison(selectedModule);
        setComparisonData(data.length > 0 ? data : generateMockComparison());
      } catch {
        setComparisonData(generateMockComparison());
      } finally {
        setLoading(false);
      }
    };
    fetchComparison();
  }, [selectedModule]);

  const getBarChartOption = () => {
    const sorted = [...comparisonData].sort((a, b) => b.coverage_rate - a.coverage_rate);
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: any) => `${params[0].name}<br/>覆盖率: ${params[0].value}%`,
      },
      grid: { left: 100, right: 50, top: 10, bottom: 20 },
      xAxis: {
        type: 'value',
        min: 50,
        max: 100,
        axisLabel: { formatter: '{value}%' },
        splitLine: { lineStyle: { type: 'dashed', color: '#e8e8e8' } },
      },
      yAxis: {
        type: 'category',
        data: sorted.map((d) => d.base_name),
        axisLabel: { fontSize: 12 },
      },
      series: [
        {
          type: 'bar',
          data: sorted.map((d, idx) => ({
            value: d.coverage_rate,
            itemStyle: {
              borderRadius: [0, 4, 4, 0],
              color: {
                type: 'linear',
                x: 0, y: 0, x2: 1, y2: 0,
                colorStops: [
                  { offset: 0, color: COLORS[idx % COLORS.length] },
                  { offset: 1, color: COLORS[idx % COLORS.length] + 'aa' },
                ],
              },
            },
          })),
          barWidth: 22,
          label: {
            show: true,
            position: 'right',
            formatter: '{c}%',
            fontSize: 12,
            fontWeight: 'bold',
          },
        },
      ],
    };
  };

  const getAllModulesChartOption = () => {
    const allData: Record<string, number[]> = {};
    BASE_NAMES.forEach((name) => {
      allData[name] = MODULE_NAMES.map(() => Math.round(65 + Math.random() * 30));
    });

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
      },
      legend: {
        data: BASE_NAMES,
        type: 'scroll',
        bottom: 0,
        textStyle: { fontSize: 11 },
      },
      grid: { left: 50, right: 20, top: 20, bottom: 50 },
      xAxis: {
        type: 'category',
        data: MODULE_NAMES,
        axisLabel: { fontSize: 11, rotate: 30 },
      },
      yAxis: {
        type: 'value',
        min: 50,
        max: 100,
        axisLabel: { formatter: '{value}%' },
        splitLine: { lineStyle: { type: 'dashed', color: '#e8e8e8' } },
      },
      series: BASE_NAMES.map((name, idx) => ({
        name,
        type: 'bar' as const,
        data: allData[name],
        itemStyle: { color: COLORS[idx % COLORS.length] },
        barGap: '10%',
      })),
    };
  };

  const selectedModuleName = modules.find((m) => m.id === selectedModule)?.name || '';

  const tableData = comparisonData.map((item, idx) => ({
    key: idx,
    rank: idx + 1,
    ...item,
  }));

  const tableColumns = [
    { title: '排名', dataIndex: 'rank', key: 'rank', width: 80, render: (v: number) => <Text strong>{v}</Text> },
    { title: '基地名称', dataIndex: 'base_name', key: 'base_name' },
    {
      title: '覆盖率',
      dataIndex: 'coverage_rate',
      key: 'coverage_rate',
      sorter: (a: HeatmapItem, b: HeatmapItem) => a.coverage_rate - b.coverage_rate,
      render: (rate: number) => (
        <Text strong style={{ color: rate >= 90 ? '#52c41a' : rate >= 80 ? '#faad14' : '#ff4d4f' }}>
          {rate}%
        </Text>
      ),
    },
    {
      title: '状态',
      key: 'status',
      render: (_: any, record: HeatmapItem) => {
        const rate = record.coverage_rate;
        return rate >= 90
          ? <Tag color="success">优秀</Tag>
          : rate >= 80
            ? <Tag color="warning">良好</Tag>
            : <Tag color="error">待改进</Tag>;
      },
    },
  ];

  return (
    <Spin spinning={loading} size="large">
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>
            <AppstoreOutlined style={{ marginRight: 10, color: '#1677ff' }} />
            板块分析
          </h2>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Segmented
              options={['图表', '对比']}
              value={viewType}
              onChange={(v) => setViewType(v as string)}
            />
            <Select
              value={selectedModule}
              onChange={setSelectedModule}
              style={{ width: 160 }}
              options={modules.map((m) => ({ label: m.name, value: m.id }))}
            />
          </div>
        </div>

        {viewType === '图表' ? (
          <Row gutter={[20, 20]}>
            <Col xs={24} lg={14}>
              <Card
                title={<span style={{ fontWeight: 600 }}>{selectedModuleName} - 各基地覆盖率对比</span>}
                bordered={false}
                style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
              >
                {comparisonData.length > 0 ? (
                  <ReactECharts option={getBarChartOption()} style={{ height: 420 }} />
                ) : (
                  <Empty description="暂无数据" style={{ padding: '80px 0' }} />
                )}
              </Card>
            </Col>
            <Col xs={24} lg={10}>
              <Card
                title={<span style={{ fontWeight: 600 }}>{selectedModuleName} - 排名明细</span>}
                bordered={false}
                style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
              >
                <Table
                  dataSource={tableData}
                  columns={tableColumns}
                  pagination={false}
                  size="small"
                />
              </Card>
            </Col>
          </Row>
        ) : (
          <Card
            title={<span style={{ fontWeight: 600 }}>全部工步 × 全部基地对比</span>}
            bordered={false}
            style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
          >
            <ReactECharts option={getAllModulesChartOption()} style={{ height: 500 }} />
          </Card>
        )}
      </div>
    </Spin>
  );
};

export default ModuleAnalysis;
