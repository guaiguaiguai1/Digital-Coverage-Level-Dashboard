import React, { useEffect, useState } from 'react';
import { Card, Table, Tag, Button, Space, Select, Input, Modal, message, Spin, Typography, Row, Col, Statistic } from 'antd';
import {
  AuditOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  SearchOutlined,
  ExclamationCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { getReviews, approveReview, rejectReview, getReviewStats } from '../../api/reviews';
import type { ReviewItem, ReviewStats } from '../../types';

const { Text } = Typography;
const { TextArea } = Input;

const ReviewList: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchText, setSearchText] = useState('');
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [currentReviewId, setCurrentReviewId] = useState<number | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [reviewRes, statsRes] = await Promise.allSettled([
        getReviews({ review_status: statusFilter === 'all' ? undefined : statusFilter }),
        getReviewStats(),
      ]);
      if (reviewRes.status === 'fulfilled') {
        setReviews(reviewRes.value);
      } else {
        message.error('获取审核列表失败');
      }
      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value);
      }
    } catch (error) {
      message.error('数据加载失败');
      console.error('Review fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const handleApprove = async (id: number) => {
    setActionLoading(true);
    try {
      await approveReview(id);
      message.success('审核通过');
      fetchData(); // Refresh data
    } catch (error) {
      message.error('审核操作失败');
      console.error('Approve error:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!currentReviewId || !rejectReason.trim()) {
      message.warning('请输入驳回原因');
      return;
    }
    setActionLoading(true);
    try {
      await rejectReview(currentReviewId, { review_comment: rejectReason });
      message.success('已驳回');
      fetchData(); // Refresh data
    } catch (error) {
      message.error('驳回操作失败');
      console.error('Reject error:', error);
    } finally {
      setActionLoading(false);
      setRejectModalVisible(false);
      setRejectReason('');
      setCurrentReviewId(null);
    }
  };

  const filteredReviews = reviews.filter((r) => {
    const matchSearch = !searchText ||
      (r.base_name && r.base_name.includes(searchText)) ||
      (r.step_name && r.step_name.includes(searchText)) ||
      (r.system_name && r.system_name.includes(searchText));
    return matchSearch;
  });

  const statusMap: Record<string, { color: string; text: string; icon: React.ReactNode }> = {
    pending: { color: 'processing', text: '待审核', icon: <ClockCircleOutlined /> },
    approved: { color: 'success', text: '已通过', icon: <CheckCircleOutlined /> },
    rejected: { color: 'error', text: '已驳回', icon: <CloseCircleOutlined /> },
    rectifying: { color: 'warning', text: '整改中', icon: <ExclamationCircleOutlined /> },
    re_review: { color: 'processing', text: '复审中', icon: <ClockCircleOutlined /> },
  };

  const columns = [
    {
      title: '基地',
      dataIndex: 'base_name',
      key: 'base_name',
      width: 120,
    },
    {
      title: '板块',
      dataIndex: 'module_name',
      key: 'module_name',
      width: 100,
    },
    {
      title: '子模块',
      dataIndex: 'sub_module',
      key: 'sub_module',
      width: 120,
    },
    {
      title: '系统名称',
      dataIndex: 'system_name',
      key: 'system_name',
      ellipsis: true,
    },
    {
      title: '系统类型',
      dataIndex: 'system_type',
      key: 'system_type',
      width: 100,
    },
    {
      title: '状态',
      dataIndex: 'review_status',
      key: 'review_status',
      width: 100,
      render: (status: string) => {
        const s = statusMap[status] || statusMap.pending;
        return <Tag color={s.color} icon={s.icon}>{s.text}</Tag>;
      },
    },
    {
      title: '审核人',
      dataIndex: 'reviewer',
      key: 'reviewer',
      width: 90,
      render: (reviewer: string) => reviewer || '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      render: (_: any, record: ReviewItem) => {
        if (record.review_status !== 'pending') return <Text type="secondary">-</Text>;
        return (
          <Space>
            <Button
              type="primary"
              size="small"
              icon={<CheckCircleOutlined />}
              loading={actionLoading}
              onClick={(e) => { e.stopPropagation(); handleApprove(record.id); }}
            >
              通过
            </Button>
            <Button
              danger
              size="small"
              icon={<CloseCircleOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentReviewId(record.id);
                setRejectModalVisible(true);
              }}
            >
              驳回
            </Button>
          </Space>
        );
      },
    },
  ];

  return (
    <Spin spinning={loading} size="large">
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>
            <AuditOutlined style={{ marginRight: 10, color: '#1677ff' }} />
            工步审核
          </h2>
          <Button icon={<ReloadOutlined />} onClick={fetchData}>
            刷新
          </Button>
        </div>

        {stats && (
          <Row gutter={[20, 20]} style={{ marginBottom: 24 }}>
            {[
              { title: '总审核数', value: stats.total, color: '#1677ff', icon: <AuditOutlined /> },
              { title: '待审核', value: stats.pending, color: '#faad14', icon: <ClockCircleOutlined /> },
              { title: '已通过', value: stats.approved, color: '#52c41a', icon: <CheckCircleOutlined /> },
              { title: '已驳回', value: stats.rejected, color: '#ff4d4f', icon: <CloseCircleOutlined /> },
            ].map((item, idx) => (
              <Col xs={12} sm={6} key={idx}>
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
        )}

        <Card
          bordered={false}
          style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: 140 }}
              options={[
                { label: '全部状态', value: 'all' },
                { label: '待审核', value: 'pending' },
                { label: '已通过', value: 'approved' },
                { label: '已驳回', value: 'rejected' },
                { label: '整改中', value: 'rectifying' },
                { label: '复审中', value: 're_review' },
              ]}
            />
            <Input
              placeholder="搜索基地、板块或系统名称"
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 260 }}
              allowClear
            />
          </div>

          <Table
            dataSource={filteredReviews}
            columns={columns}
            rowKey="id"
            pagination={{ pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
            size="middle"
          />
        </Card>

        <Modal
          title="驳回审核"
          open={rejectModalVisible}
          onOk={handleReject}
          onCancel={() => {
            setRejectModalVisible(false);
            setRejectReason('');
            setCurrentReviewId(null);
          }}
          confirmLoading={actionLoading}
          okText="确认驳回"
          okButtonProps={{ danger: true }}
        >
          <div style={{ marginBottom: 12 }}>
            <ExclamationCircleOutlined style={{ color: '#faad14', marginRight: 8 }} />
            请输入驳回原因：
          </div>
          <TextArea
            rows={4}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="请输入详细的驳回原因..."
          />
        </Modal>
      </div>
    </Spin>
  );
};

export default ReviewList;
