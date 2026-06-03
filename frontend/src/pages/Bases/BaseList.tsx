import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Progress, Tag, Spin, Empty, Input, Segmented, Typography } from 'antd';
import {
  BankOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getBases } from '../../api/bases';
import type { Base } from '../../types';

const { Text } = Typography;

const mockBases: Base[] = [
  { id: 1, name: '龙山一基地', type: 'longshan', coverage_rate: 94.2, module_count: 11, passed_steps: 104, total_steps: 110, status: 'normal', created_at: '', updated_at: '' },
  { id: 2, name: '龙山二基地', type: 'longshan', coverage_rate: 91.8, module_count: 11, passed_steps: 101, total_steps: 110, status: 'normal', created_at: '', updated_at: '' },
  { id: 3, name: '龙山三基地', type: 'longshan', coverage_rate: 88.5, module_count: 11, passed_steps: 97, total_steps: 110, status: 'warning', created_at: '', updated_at: '' },
  { id: 4, name: '龙山四基地', type: 'longshan', coverage_rate: 90.1, module_count: 11, passed_steps: 99, total_steps: 110, status: 'normal', created_at: '', updated_at: '' },
  { id: 5, name: '新拓一基地', type: 'xintuo', coverage_rate: 85.3, module_count: 11, passed_steps: 94, total_steps: 110, status: 'normal', created_at: '', updated_at: '' },
  { id: 6, name: '新拓二基地', type: 'xintuo', coverage_rate: 82.7, module_count: 11, passed_steps: 91, total_steps: 110, status: 'warning', created_at: '', updated_at: '' },
  { id: 7, name: '新拓三基地', type: 'xintuo', coverage_rate: 78.9, module_count: 11, passed_steps: 87, total_steps: 110, status: 'critical', created_at: '', updated_at: '' },
  { id: 8, name: '新拓四基地', type: 'xintuo', coverage_rate: 86.4, module_count: 11, passed_steps: 95, total_steps: 110, status: 'normal', created_at: '', updated_at: '' },
  { id: 9, name: '新拓五基地', type: 'xintuo', coverage_rate: 81.2, module_count: 11, passed_steps: 89, total_steps: 110, status: 'warning', created_at: '', updated_at: '' },
];

const getCoverageColor = (rate: number) => {
  if (rate >= 90) return '#52c41a';
  if (rate >= 80) return '#faad14';
  return '#ff4d4f';
};

const getStatusTag = (status: string) => {
  const config: Record<string, { color: string; text: string }> = {
    normal: { color: 'success', text: '正常' },
    warning: { color: 'warning', text: '警告' },
    critical: { color: 'error', text: '异常' },
  };
  const c = config[status] || config.normal;
  return <Tag color={c.color}>{c.text}</Tag>;
};

const BaseList: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [bases, setBases] = useState<Base[]>([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('全部');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getBases();
        setBases(data);
      } catch {
        setBases(mockBases);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredBases = bases.filter((b) => {
    const matchSearch = b.name.includes(search);
    const matchType = typeFilter === '全部' || (typeFilter === '龙山' && b.type === 'longshan') || (typeFilter === '新拓' && b.type === 'xintuo');
    return matchSearch && matchType;
  });

  return (
    <Spin spinning={loading} size="large">
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>
            <BankOutlined style={{ marginRight: 10, color: '#1677ff' }} />
            基地管理
          </h2>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Input
              placeholder="搜索基地名称"
              prefix={<SearchOutlined />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: 200 }}
              allowClear
            />
            <Segmented
              options={['全部', '龙山', '新拓']}
              value={typeFilter}
              onChange={(v) => setTypeFilter(v as string)}
            />
          </div>
        </div>

        {filteredBases.length > 0 ? (
          <Row gutter={[20, 20]}>
            {filteredBases.map((base) => (
              <Col xs={24} sm={12} lg={8} xl={6} key={base.id}>
                <Card
                  hoverable
                  onClick={() => navigate(`/bases/${base.id}`)}
                  bordered={false}
                  style={{
                    borderRadius: 12,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                    cursor: 'pointer',
                    transition: 'all 0.3s',
                  }}
                  bodyStyle={{ padding: 24 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                    <div>
                      <Text strong style={{ fontSize: 16, display: 'block' }}>{base.name}</Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {base.type === 'longshan' ? '龙山系列' : '新拓系列'} · {base.module_count}个工步
                      </Text>
                    </div>
                    {getStatusTag(base.status)}
                  </div>

                  <div style={{ textAlign: 'center', margin: '20px 0' }}>
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                      <Progress
                        type="circle"
                        percent={base.coverage_rate}
                        size={100}
                        strokeColor={getCoverageColor(base.coverage_rate)}
                        trailColor="#f0f0f0"
                        format={(percent) => (
                          <span style={{ fontSize: 22, fontWeight: 700, color: getCoverageColor(base.coverage_rate!) }}>
                            {percent}%
                          </span>
                        )}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0 0', borderTop: '1px solid #f0f0f0' }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 18, fontWeight: 600, color: '#52c41a' }}>{base.passed_steps}</div>
                      <div style={{ fontSize: 11, color: '#8c8c8c' }}>已通过</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 18, fontWeight: 600, color: '#ff4d4f' }}>{base.total_steps - base.passed_steps}</div>
                      <div style={{ fontSize: 11, color: '#8c8c8c' }}>未通过</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 18, fontWeight: 600, color: '#1677ff' }}>{base.total_steps}</div>
                      <div style={{ fontSize: 11, color: '#8c8c8c' }}>总计</div>
                    </div>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        ) : (
          <Empty description="未找到匹配的基地" style={{ marginTop: 80 }} />
        )}
      </div>
    </Spin>
  );
};

export default BaseList;
