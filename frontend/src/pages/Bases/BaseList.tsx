import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Tag, Spin, Empty, Input, Segmented, Typography, message, Button } from 'antd';
import {
  BankOutlined,
  SearchOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getBases, type Base } from '../../api/bases';

const { Text } = Typography;

const BaseList: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [bases, setBases] = useState<Base[]>([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('全部');

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getBases();
      setBases(data);
    } catch (error) {
      message.error('获取基地列表失败');
      console.error('Base fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredBases = bases.filter((b) => {
    const matchSearch = b.name.includes(search) || b.code.includes(search);
    const matchType = typeFilter === '全部' ||
      (typeFilter === '龙山' && b.base_type.includes('龙山')) ||
      (typeFilter === '新拓' && b.base_type.includes('新拓'));
    return matchSearch && matchType;
  });

  const getStatusTag = (status: string) => {
    const config: Record<string, { color: string; text: string }> = {
      normal: { color: 'success', text: '正常' },
      reviewed: { color: 'processing', text: '已审核' },
      published: { color: 'success', text: '已发布' },
      draft: { color: 'default', text: '草稿' },
    };
    const c = config[status] || { color: 'default', text: status };
    return <Tag color={c.color}>{c.text}</Tag>;
  };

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
              placeholder="搜索基地名称或编码"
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
            <Button icon={<ReloadOutlined />} onClick={fetchData}>
              刷新
            </Button>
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
                        {base.code} · {base.base_type}
                      </Text>
                    </div>
                    {getStatusTag(base.status)}
                  </div>

                  <div style={{ textAlign: 'center', margin: '20px 0', padding: '16px', background: '#fafafa', borderRadius: 8 }}>
                    <Text type="secondary" style={{ fontSize: 12 }}>基地编码</Text>
                    <div style={{ fontSize: 18, fontWeight: 600, color: '#1677ff', marginTop: 4 }}>
                      {base.code}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0 0', borderTop: '1px solid #f0f0f0' }}>
                    <Tag color="blue">{base.base_type}</Tag>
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
