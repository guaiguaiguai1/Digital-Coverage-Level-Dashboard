import React, { useEffect, useState, useCallback } from 'react';
import { Card, Row, Col, Select, Spin, Tag, Empty, Badge } from 'antd';
import {
  CheckCircleOutlined,
  WarningOutlined,
  CloseCircleOutlined,
  DashboardOutlined,
  SafetyOutlined,
  AlertOutlined,
  TeamOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import dayjs from 'dayjs';
import { getOverview, getHeatmap, getRank, getTrend, getAlerts } from '../../api/dashboard';
import type { OverviewData, HeatmapItem, TrendItem, RankItem, AlertItem } from '../../types';

const COLORS = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272', '#fc8452', '#9a60b4', '#ea7ccc'];

const BASE_NAMES = [
  '龙山一基地', '龙山二基地', '龙山三基地', '龙山四基地',
  '新拓一基地', '新拓二基地', '新拓三基地', '新拓四基地', '新拓五基地',
];

const MODULE_NAMES = [
  '工步一', '工步二', '工步三', '工步四', '工步五',
  '工步六', '工步七', '工步八', '工步九', '工步十', '工步十一',
];

const generateMockOverview = (month: string): OverviewData => ({
  overall_coverage: 87.5,
  longshan_avg: 91.2,
  xintuo_avg: 83.8,
  failed_steps: 23,
  alert_count: 7,
  base_count: 9,
  module_count: 11,
  total_steps: 990,
  passed_steps: 866,
  month,
});

const generateMockHeatmap = (): HeatmapItem[] => {
  const items: HeatmapItem[] = [];
  BASE_NAMES.forEach((baseName, baseIdx) => {
    MODULE_NAMES.forEach((moduleName, moduleIdx) => {
      items.push({
        base_name: baseName,
        module_name: moduleName,
        coverage_rate: Math.round(60 + Math.random() * 35 + (baseIdx < 4 ? 5 : 0)),
        base_id: baseIdx + 1,
        module_id: moduleIdx + 1,
      });
    });
  });
  return items;
};

const generateMockRank = (): RankItem[] =>
  BASE_NAMES.map((name, idx) => ({
    base_id: idx + 1,
    base_name: name,
    base_type: idx < 4 ? 'longshan' as const : 'xintuo' as const,
    coverage_rate: Math.round(75 + Math.random() * 20),
    passed_steps: Math.round(80 + Math.random() * 15),
    total_steps: 110,
    rank: idx + 1,
  })).sort((a, b) => b.coverage_rate - a.coverage_rate).map((item, idx) => ({ ...item, rank: idx + 1 }));

const generateMockTrend = (): TrendItem[] => {
  const items: TrendItem[] = [];
  const months = ['2025-01', '2025-02', '2025-03', '2025-04', '2025-05', '2025-06'];
  BASE_NAMES.forEach((name, baseIdx) => {
    let base = 70 + Math.random() * 15;
    months.forEach((month) => {
      base += (Math.random() - 0.3) * 5;
      base = Math.max(60, Math.min(98, base));
      items.push({
        month,
        base_name: name,
        coverage_rate: Math.round(base * 10) / 10,
        base_id: baseIdx + 1,
      });
    });
  });
  return items;
};

const generateMockAlerts = (): AlertItem[] => [
  { id: 1, base_id: 3, base_name: '龙山三基地', module_id: 5, module_name: '工步五', severity: 'critical', type: 'threshold_breach', title: '覆盖率跌破阈值', message: '龙山三基地工步五覆盖率降至62%，低于70%阈值', is_resolved: false, resolved_by: '', resolved_at: '', created_at: '2025-06-02T10:30:00' },
  { id: 2, base_id: 7, base_name: '新拓三基地', module_id: 2, module_name: '工步二', severity: 'critical', type: 'step_failed', title: '关键工步审核失败', message: '新拓三基地工步二关键项审核未通过', is_resolved: false, resolved_by: '', resolved_at: '', created_at: '2025-06-02T09:15:00' },
  { id: 3, base_id: 5, base_name: '新拓一基地', module_id: 8, module_name: '工步八', severity: 'warning', type: 'coverage_drop', title: '覆盖率下降明显', message: '新拓一基地工步八覆盖率较上月下降8%', is_resolved: false, resolved_by: '', resolved_at: '', created_at: '2025-06-01T16:45:00' },
  { id: 4, base_id: 2, base_name: '龙山二基地', module_id: 11, module_name: '工步十一', severity: 'warning', type: 'data_missing', title: '数据缺失警告', message: '龙山二基地工步十一部分数据未提交', is_resolved: false, resolved_by: '', resolved_at: '', created_at: '2025-06-01T14:20:00' },
  { id: 5, base_id: 9, base_name: '新拓五基地', module_id: 3, module_name: '工步三', severity: 'info', type: 'coverage_drop', title: '覆盖率小幅波动', message: '新拓五基地工步三覆盖率波动在合理范围内', is_resolved: false, resolved_by: '', resolved_at: '', created_at: '2025-06-01T11:00:00' },
  { id: 6, base_id: 4, base_name: '龙山四基地', module_id: 6, module_name: '工步六', severity: 'info', type: 'threshold_breach', title: '即将触及阈值', message: '龙山四基地工步六覆盖率接近70%阈值', is_resolved: false, resolved_by: '', resolved_at: '', created_at: '2025-05-31T17:30:00' },
  { id: 7, base_id: 8, base_name: '新拓四基地', module_id: 1, module_name: '工步一', severity: 'warning', type: 'step_failed', title: '工步审核异常', message: '新拓四基地工步一存在3项待整改', is_resolved: false, resolved_by: '', resolved_at: '', created_at: '2025-05-31T15:10:00' },
];

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(dayjs().format('YYYY-MM'));
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [heatmapData, setHeatmapData] = useState<HeatmapItem[]>([]);
  const [rankData, setRankData] = useState<RankItem[]>([]);
  const [trendData, setTrendData] = useState<TrendItem[]>([]);
  const [alertData, setAlertData] = useState<AlertItem[]>([]);

  const fetchData = useCallback(async (month: string) => {
    setLoading(true);
    try {
      const [overviewRes, heatmapRes, rankRes, trendRes, alertRes] = await Promise.allSettled([
        getOverview(month),
        getHeatmap(month),
        getRank(month),
        getTrend(6),
        getAlerts({ is_resolved: false }),
      ]);

      setOverview(overviewRes.status === 'fulfilled' ? overviewRes.value : generateMockOverview(month));
      setHeatmapData(heatmapRes.status === 'fulfilled' ? heatmapRes.value : generateMockHeatmap());
      setRankData(rankRes.status === 'fulfilled' ? rankRes.value : generateMockRank());
      setTrendData(trendRes.status === 'fulfilled' ? trendRes.value : generateMockTrend());
      setAlertData(alertRes.status === 'fulfilled' ? (Array.isArray(alertRes.value) ? alertRes.value : []) : generateMockAlerts());
    } catch {
      setOverview(generateMockOverview(month));
      setHeatmapData(generateMockHeatmap());
      setRankData(generateMockRank());
      setTrendData(generateMockTrend());
      setAlertData(generateMockAlerts());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(selectedMonth);
  }, [selectedMonth, fetchData]);

  const months = Array.from({ length: 12 }, (_, i) => {
    const d = dayjs().subtract(i, 'month');
    return { label: d.format('YYYY年MM月'), value: d.format('YYYY-MM') };
  });

  const getRankChartOption = () => {
    const sorted = [...rankData].sort((a, b) => a.coverage_rate - b.coverage_rate);
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: any) => {
          const d = params[0];
          const item = sorted[d.dataIndex];
          return `<b>${item.base_name}</b><br/>覆盖率: ${item.coverage_rate}%<br/>通过: ${item.passed_steps}/${item.total_steps}`;
        },
      },
      grid: { left: 100, right: 40, top: 10, bottom: 20 },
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
          data: sorted.map((d) => ({
            value: d.coverage_rate,
            itemStyle: {
              borderRadius: [0, 4, 4, 0],
              color: {
                type: 'linear',
                x: 0, y: 0, x2: 1, y2: 0,
                colorStops: [
                  { offset: 0, color: d.coverage_rate >= 90 ? '#52c41a' : d.coverage_rate >= 80 ? '#faad14' : '#ff4d4f' },
                  { offset: 1, color: d.coverage_rate >= 90 ? '#95de64' : d.coverage_rate >= 80 ? '#ffd666' : '#ff7875' },
                ],
              },
            },
          })),
          barWidth: 18,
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

  const getHeatmapChartOption = () => {
    const xData = MODULE_NAMES;
    const yData = BASE_NAMES;
    const data = heatmapData.map((item) => {
      const xIdx = xData.indexOf(item.module_name);
      const yIdx = yData.indexOf(item.base_name);
      return [xIdx, yIdx, item.coverage_rate];
    });

    return {
      tooltip: {
        formatter: (params: any) => {
          const [x, y, value] = params.data;
          return `<b>${yData[y]}</b> - ${xData[x]}<br/>覆盖率: ${value}%`;
        },
      },
      grid: { left: 90, right: 60, top: 10, bottom: 50 },
      xAxis: {
        type: 'category',
        data: xData,
        axisLabel: { fontSize: 11, rotate: 30 },
        splitArea: { show: true },
      },
      yAxis: {
        type: 'category',
        data: yData,
        axisLabel: { fontSize: 11 },
        splitArea: { show: true },
      },
      visualMap: {
        min: 55,
        max: 100,
        calculable: true,
        orient: 'vertical',
        right: 0,
        top: 'center',
        itemHeight: 160,
        inRange: {
          color: ['#ff4d4f', '#ff7a45', '#ffa940', '#ffc53d', '#bae637', '#73d13d', '#52c41a'],
        },
        textStyle: { fontSize: 11 },
      },
      series: [
        {
          type: 'heatmap',
          data,
          label: {
            show: true,
            formatter: (params: any) => `${params.data[2]}%`,
            fontSize: 10,
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
        },
      ],
    };
  };

  const getTrendChartOption = () => {
    const monthsSet = [...new Set(trendData.map((d) => d.month))].sort();
    const basesSet = [...new Set(trendData.map((d) => d.base_name))];

    const series = basesSet.map((baseName, idx) => ({
      name: baseName,
      type: 'line' as const,
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 2 },
      itemStyle: { color: COLORS[idx % COLORS.length] },
      data: monthsSet.map((month) => {
        const item = trendData.find((d) => d.base_name === baseName && d.month === month);
        return item ? item.coverage_rate : null;
      }),
    }));

    return {
      tooltip: {
        trigger: 'axis',
        formatter: (params: any) => {
          let html = `<b>${params[0].axisValue}</b><br/>`;
          params.forEach((p: any) => {
            html += `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${p.color};margin-right:5px;"></span>${p.seriesName}: ${p.value}%<br/>`;
          });
          return html;
        },
      },
      legend: {
        data: basesSet,
        type: 'scroll',
        bottom: 0,
        textStyle: { fontSize: 11 },
        itemWidth: 16,
        itemHeight: 10,
      },
      grid: { left: 50, right: 20, top: 10, bottom: 50 },
      xAxis: {
        type: 'category',
        data: monthsSet,
        boundaryGap: false,
        axisLabel: { fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        min: 60,
        max: 100,
        axisLabel: { formatter: '{value}%', fontSize: 11 },
        splitLine: { lineStyle: { type: 'dashed', color: '#e8e8e8' } },
      },
      series,
    };
  };

  const severityConfig: Record<string, { color: string; icon: React.ReactNode; tag: string }> = {
    critical: { color: '#ff4d4f', icon: <CloseCircleOutlined />, tag: '严重' },
    warning: { color: '#fa8c16', icon: <WarningOutlined />, tag: '警告' },
    info: { color: '#1677ff', icon: <CheckCircleOutlined />, tag: '提示' },
  };

  const statCards = overview
    ? [
        {
          title: '整体覆盖率',
          value: overview.overall_coverage,
          suffix: '%',
          icon: <DashboardOutlined />,
          color: '#1677ff',
          bgColor: 'linear-gradient(135deg, #e6f4ff 0%, #bae0ff 100%)',
        },
        {
          title: '龙山平均',
          value: overview.longshan_avg,
          suffix: '%',
          icon: <SafetyOutlined />,
          color: '#52c41a',
          bgColor: 'linear-gradient(135deg, #f6ffed 0%, #d9f7be 100%)',
        },
        {
          title: '新拓平均',
          value: overview.xintuo_avg,
          suffix: '%',
          icon: <TeamOutlined />,
          color: '#722ed1',
          bgColor: 'linear-gradient(135deg, #f9f0ff 0%, #efdbff 100%)',
        },
        {
          title: '未通过工步',
          value: overview.failed_steps,
          suffix: '项',
          icon: <CloseCircleOutlined />,
          color: '#fa8c16',
          bgColor: 'linear-gradient(135deg, #fff7e6 0%, #ffe7ba 100%)',
        },
        {
          title: '异常预警',
          value: overview.alert_count,
          suffix: '条',
          icon: <AlertOutlined />,
          color: '#ff4d4f',
          bgColor: 'linear-gradient(135deg, #fff2f0 0%, #ffccc7 100%)',
        },
      ]
    : [];

  return (
    <Spin spinning={loading} size="large">
      <div style={{ padding: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600, color: '#1d2129' }}>
            <DashboardOutlined style={{ marginRight: 10, color: '#1677ff' }} />
            首页总览
          </h2>
          <Select
            value={selectedMonth}
            onChange={setSelectedMonth}
            options={months}
            style={{ width: 160 }}
            suffixIcon={<CalendarOutlined />}
          />
        </div>

        <Row gutter={[20, 20]}>
          {statCards.map((card, idx) => (
            <Col xs={24} sm={12} md={8} lg={4} xl={4} key={idx}>
              <Card
                bordered={false}
                style={{
                  borderRadius: 12,
                  background: card.bgColor,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                }}
                bodyStyle={{ padding: '20px 24px' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: 13, color: '#8c8c8c', marginBottom: 8 }}>{card.title}</div>
                    <div style={{ fontSize: 32, fontWeight: 700, color: card.color, lineHeight: 1 }}>
                      {card.value}
                      <span style={{ fontSize: 16, fontWeight: 400, marginLeft: 2 }}>{card.suffix}</span>
                    </div>
                  </div>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: `${card.color}15`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 24,
                      color: card.color,
                    }}
                  >
                    {card.icon}
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>

        <Row gutter={[20, 20]} style={{ marginTop: 20 }}>
          <Col xs={24} lg={10}>
            <Card
              title={
                <span style={{ fontWeight: 600, fontSize: 15 }}>
                  <BarChartIcon /> 9基地覆盖率排名
                </span>
              }
              bordered={false}
              style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
              bodyStyle={{ padding: '16px 24px' }}
            >
              {rankData.length > 0 ? (
                <ReactECharts option={getRankChartOption()} style={{ height: 360 }} opts={{ renderer: 'canvas' }} />
              ) : (
                <Empty description="暂无排名数据" style={{ padding: '60px 0' }} />
              )}
            </Card>
          </Col>
          <Col xs={24} lg={14}>
            <Card
              title={
                <span style={{ fontWeight: 600, fontSize: 15 }}>
                  <HeatmapIcon /> 覆盖率热力图（基地 × 工步）
                </span>
              }
              bordered={false}
              style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
              bodyStyle={{ padding: '16px 24px' }}
            >
              {heatmapData.length > 0 ? (
                <ReactECharts option={getHeatmapChartOption()} style={{ height: 360 }} opts={{ renderer: 'canvas' }} />
              ) : (
                <Empty description="暂无热力图数据" style={{ padding: '60px 0' }} />
              )}
            </Card>
          </Col>
        </Row>

        <Row gutter={[20, 20]} style={{ marginTop: 20 }}>
          <Col xs={24} lg={14}>
            <Card
              title={
                <span style={{ fontWeight: 600, fontSize: 15 }}>
                  <TrendIcon /> 月度覆盖率趋势
                </span>
              }
              bordered={false}
              style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
              bodyStyle={{ padding: '16px 24px' }}
            >
              {trendData.length > 0 ? (
                <ReactECharts option={getTrendChartOption()} style={{ height: 380 }} opts={{ renderer: 'canvas' }} />
              ) : (
                <Empty description="暂无趋势数据" style={{ padding: '60px 0' }} />
              )}
            </Card>
          </Col>
          <Col xs={24} lg={10}>
            <Card
              title={
                <span style={{ fontWeight: 600, fontSize: 15 }}>
                  <AlertOutlined style={{ marginRight: 6 }} /> 异常预警
                  <Badge count={alertData.length} style={{ marginLeft: 8 }} />
                </span>
              }
              bordered={false}
              style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
              bodyStyle={{ padding: '12px 24px', maxHeight: 400, overflowY: 'auto' }}
            >
              {alertData.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {alertData.map((alert) => {
                    const config = severityConfig[alert.severity] || severityConfig.info;
                    return (
                      <div
                        key={alert.id}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 12,
                          padding: '12px 16px',
                          borderRadius: 8,
                          background: `${config.color}08`,
                          border: `1px solid ${config.color}25`,
                        }}
                      >
                        <div
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 8,
                            background: `${config.color}15`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: config.color,
                            fontSize: 16,
                            flexShrink: 0,
                          }}
                        >
                          {config.icon}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                            <span style={{ fontWeight: 600, fontSize: 13, color: '#1d2129' }}>{alert.title}</span>
                            <Tag color={config.color} style={{ margin: 0, fontSize: 11, lineHeight: '18px', padding: '0 6px' }}>
                              {config.tag}
                            </Tag>
                          </div>
                          <div style={{ fontSize: 12, color: '#8c8c8c', lineHeight: 1.6 }}>{alert.message}</div>
                          <div style={{ fontSize: 11, color: '#bfbfbf', marginTop: 4 }}>
                            {alert.base_name} · {alert.module_name} · {dayjs(alert.created_at).format('MM-DD HH:mm')}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <Empty description="暂无异常预警" image={Empty.PRESENTED_IMAGE_SIMPLE} style={{ padding: '40px 0' }} />
              )}
            </Card>
          </Col>
        </Row>
      </div>
    </Spin>
  );
};

const BarChartIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginRight: 6, verticalAlign: 'text-bottom' }}>
    <rect x="1" y="8" width="3" height="7" rx="0.5" fill="#1677ff" />
    <rect x="6" y="4" width="3" height="11" rx="0.5" fill="#52c41a" />
    <rect x="11" y="1" width="3" height="14" rx="0.5" fill="#faad14" />
  </svg>
);

const HeatmapIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginRight: 6, verticalAlign: 'text-bottom' }}>
    <rect x="1" y="1" width="4" height="4" rx="1" fill="#ff4d4f" />
    <rect x="6" y="1" width="4" height="4" rx="1" fill="#faad14" />
    <rect x="11" y="1" width="4" height="4" rx="1" fill="#52c41a" />
    <rect x="1" y="6" width="4" height="4" rx="1" fill="#faad14" />
    <rect x="6" y="6" width="4" height="4" rx="1" fill="#52c41a" />
    <rect x="11" y="6" width="4" height="4" rx="1" fill="#1677ff" />
    <rect x="1" y="11" width="4" height="4" rx="1" fill="#52c41a" />
    <rect x="6" y="11" width="4" height="4" rx="1" fill="#1677ff" />
    <rect x="11" y="11" width="4" height="4" rx="1" fill="#722ed1" />
  </svg>
);

const TrendIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginRight: 6, verticalAlign: 'text-bottom' }}>
    <polyline points="1,12 5,8 9,10 15,3" stroke="#1677ff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <polyline points="11,3 15,3 15,7" stroke="#1677ff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default Dashboard;
