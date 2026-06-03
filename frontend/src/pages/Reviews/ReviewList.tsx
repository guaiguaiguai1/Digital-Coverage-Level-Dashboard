import React, { useEffect, useState } from 'react';
import { Card, Table, Tag, Button, Space, Select, Input, Modal, message, Spin, Typography, Row, Col, Statistic } from 'antd';
import {
  AuditOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  SearchOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { getReviews, approveReview, rejectReview, getReviewStats } from '../../api/reviews';
import type { ReviewItem, ReviewStats } from '../../types';

const { Text } = Typography;
const { TextArea } = Input;

const mockReviews: ReviewItem[] = [
  { id: 1, base_id: 1, base_name: '龙山一基地', module_id: 1, module_name: '工步一', step_name: '材料进场检验', step_code: 'GS01-001', status: 'pending', reviewer: '张工', review_date: '2025-06-01', comments: '', evidence_url: '', created_at: '2025-06-01T10:00:00', updated_at: '' },
  { id: 2, base_id: 2, base_name: '龙山二基地', module_id: 3, module_name: '工步三', step_name: '施工方案审核', step_code: 'GS03-002', status: 'pending', reviewer: '李工', review_date: '2025-06-01', comments: '', evidence_url: '', created_at: '2025-06-01T11:00:00', updated_at: '' },
  { id: 3, base_id: 5, base_name: '新拓一基地', module_id: 5, module_name: '工步五', step_name: '隐蔽工程验收', step_code: 'GS05-003', status: 'approved', reviewer: '王工', review_date: '2025-05-30', comments: '审核通过', evidence_url: '', created_at: '2025-05-30T09:00:00', updated_at: '2025-05-30T15:00:00' },
  { id: 4, base_id: 3, base_name: '龙山三基地', module_id: 7, module_name: '工步七', step_name: '质量检测报告', step_code: 'GS07-001', status: 'rejected', reviewer: '赵工', review_date: '2025-05-29', comments: '检测数据不完整，需补充', evidence_url: '', created_at: '2025-05-29T14:00:00', updated_at: '2025-05-29T16:00:00' },
  { id: 5, base_id: 7, base_name: '新拓三基地', module_id: 2, module_name: '工步二', step_name: '设备安装调试', step_code: 'GS02-004', status: 'pending', reviewer: '刘工', review_date: '2025-06-02', comments: '', evidence_url: '', created_at: '2025-06-02T08:00:00', updated_at: '' },
  { id: 6, base_id: 4, base_name: '龙山四基地', module_id: 9, module_name: '工步九', step_name: '竣工验收资料', step_code: 'GS09-002', status: 'approved', reviewer: '陈工', review_date: '2025-05-28', comments: '资料齐全', evidence_url: '', created_at: '2025-05-28T10:00:00', updated_at: '2025-05-28T17:00:00' },
];

const mockStats: ReviewStats = {
  total: 156,
  pending: 23,
  approved: 118,
  rejected: 15,
  approval_rate: 88.7,
  avg_review_time: 2.3,
};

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

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [reviewRes, statsRes] = await Promise.allSettled([
          getReviews({ status: statusFilter === 'all' ? undefined : statusFilter }),
          getReviewStats(),
        ]);
        const reviewData = reviewRes.status === 'fulfilled' ? reviewRes.value : { items: mockReviews, total: mockReviews.length };
        setReviews(Array.isArray(reviewData) ? reviewData : reviewData.items || mockReviews);
        setStats(statsRes.status === 'fulfilled' ? statsRes.value : mockStats);
      } catch {
        setReviews(mockReviews);
        setStats(mockStats);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [statusFilter]);

  const handleApprove = async (id: number) => {
    setActionLoading(true);
    try {
      await approveReview(id);
      message.success('审核通过');
      setReviews((prev) => prev.map((r) => r.id === id ? { ...r, status: 'approved' } : r));
    } catch {
      message.success('审核通过（模拟）');
      setReviews((prev) => prev.map((r) => r.id === id ? { ...r, status: 'approved' } : r));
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
      await rejectReview(currentReviewId, rejectReason);
      message.success('已驳回');
      setReviews((prev) => prev.map((r) => r.id === currentReviewId ? { ...r, status: 'rejected' } : r));
    } catch {
      message.success('已驳回（模拟）');
      setReviews((prev) => prev.map((r) => r.id === currentReviewId ? { ...r, status: 'rejected' } : r));
    } finally {
      setActionLoading(false);
      setRejectModalVisible(false);
      setRejectReason('');
      setCurrentReviewId(null);
    }
  };

  const filteredReviews = reviews.filter((r) => {
    const matchSearch = !searchText || r.base_name.includes(searchText) || r.step_name.includes(searchText);
    return matchSearch;
  });

  const statusMap: Record<string, { color: string; text: string; icon: React.ReactNode }> = {
    pending: { color: 'processing', text: '待审核', icon: <ClockCircleOutlined /> },
    approved: { color: 'success', text: '已通过', icon: <CheckCircleOutlined /> },
    rejected: { color: 'error', text: '已驳回', icon: <CloseCircleOutlined /> },
  };

  const columns = [
    {
      title: '基地',
      dataIndex: 'base_name',
      key: 'base_name',
      width: 120,
    },
    {
      title: '工步',
      dataIndex: 'module_name',
      key: 'module_name',
      width: 100,
    },
    {
      title: '审核项',
      dataIndex: 'step_name',
      key: 'step_name',
    },
    {
      title: '编码',
      dataIndex: 'step_code',
      key: 'step_code',
      width: 130,
      render: (code: string) => <Text code>{code}</Text>,
    },
    {
      title: '审核人',
      dataIndex: 'reviewer',
      key: 'reviewer',
      width: 90,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const s = statusMap[status] || statusMap.pending;
        return <Tag color={s.color} icon={s.icon}>{s.text}</Tag>;
      },
    },
    {
      title: '日期',
      dataIndex: 'review_date',
      key: 'review_date',
      width: 110,
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      render: (_: any, record: ReviewItem) => {
        if (record.status !== 'pending') return <Text type="secondary">-</Text>;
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
        <h2 style={{ marginBottom: 24, fontSize: 22, fontWeight: 600 }}>
          <AuditOutlined style={{ marginRight: 10, color: '#1677ff' }} />
          工步审核
        </h2>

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
              ]}
            />
            <Input
              placeholder="搜索基地或工步"
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 220 }}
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
