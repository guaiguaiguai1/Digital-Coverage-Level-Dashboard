import React, { useEffect, useState, useCallback } from 'react';
import { Card, Row, Col, Select, Spin, Tag, Empty, Badge, message } from 'antd';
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
import { getOverview, getHeatmap, getRank, getTrend } from '../../api/dashboard';
import { getAlerts } from '../../api/alerts';
import type { OverviewData, HeatmapItem, TrendItem, RankItem, AlertItem } from '../../types';

const COLORS = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272', '#fc8452', '#9a60b4', '#ea7ccc'];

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

      if (overviewRes.status === 'fulfilled') setOverview(overviewRes.value);
      if (heatmapRes.status === 'fulfilled') setHeatmapData(heatmapRes.value);
      if (rankRes.status === 'fulfilled') setRankData(rankRes.value);
      if (trendRes.status === 'fulfilled') setTrendData(trendRes.value);
      if (alertRes.status === 'fulfilled') setAlertData(alertRes.value);

      // Show error if any API failed
      const failed = [overviewRes, heatmapRes, rankRes, trendRes, alertRes]
        .filter(r => r.status === 'rejected');
      if (failed.length > 0) {
        message.warning('部分数据加载失败，显示可能不完整');
      }
    } catch (error) {
      message.error('数据加载失败');
      console.error('Dashboard fetch error:', error);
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
          return `<b>${item.base_name}</b><br/>覆盖率: ${item.coverage_rate}%<br/>已覆盖: ${item.covered_steps}/${item.total_steps}`;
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
    const baseNames = [...new Set(heatmapData.map(d => d.base_name))];
    const moduleNames = [...new Set(heatmapData.map(d => d.module_name))];

    const data = heatmapData.map((item) => {
      const xIdx = moduleNames.indexOf(item.module_name);
      const yIdx = baseNames.indexOf(item.base_name);
      return [xIdx, yIdx, item.coverage_rate];
    });

    return {
      tooltip: {
        formatter: (params: any) => {
          const [x, y, value] = params.data;
          return `<b>${baseNames[y]}</b> - ${moduleNames[x]}<br/>覆盖率: ${value}%`;
        },
      },
      grid: { left: 90, right: 60, top: 10, bottom: 50 },
      xAxis: {
        type: 'category',
        data: moduleNames,
        axisLabel: { fontSize: 11, rotate: 30 },
        splitArea: { show: true },
      },
      yAxis: {
        type: 'category',
        data: baseNames,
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
    const allMonths = [...new Set(trendData.flatMap(d => d.months))].sort();
    const baseNames = trendData.map(d => d.base_name);

    const series = trendData.map((item, idx) => ({
      name: item.base_name,
      type: 'line' as const,
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 2 },
      itemStyle: { color: COLORS[idx % COLORS.length] },
      data: item.rates,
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
        data: baseNames,
        type: 'scroll',
        bottom: 0,
        textStyle: { fontSize: 11 },
        itemWidth: 16,
        itemHeight: 10,
      },
      grid: { left: 50, right: 20, top: 10, bottom: 50 },
      xAxis: {
        type: 'category',
        data: allMonths,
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
          value: overview.overall_rate,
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
          value: overview.xingtuo_avg,
          suffix: '%',
          icon: <TeamOutlined />,
          color: '#722ed1',
          bgColor: 'linear-gradient(135deg, #f9f0ff 0%, #efdbff 100%)',
        },
        {
          title: '未通过工步',
          value: overview.rejected_steps,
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
                  <BarChartIcon /> 基地覆盖率排名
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
                  <HeatmapIcon /> 覆盖率热力图（基地 × 板块）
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
                            {alert.base_name} {alert.module_name ? `· ${alert.module_name}` : ''} · {dayjs(alert.created_at).format('MM-DD HH:mm')}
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
