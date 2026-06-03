import React, { useState, useEffect } from 'react';
import { Layout, Menu, ConfigProvider, theme, Avatar, Dropdown, Space, Button } from 'antd';
import type { MenuProps } from 'antd';
import {
  DashboardOutlined,
  BankOutlined,
  AppstoreOutlined,
  AuditOutlined,
  AlertOutlined,
  ProjectOutlined,
  FileTextOutlined,
  UserOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { Routes, Route, Navigate, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';

import Dashboard from './pages/Dashboard';
import BaseList from './pages/Bases/BaseList';
import BaseDetail from './pages/Bases/BaseDetail';
import ModuleAnalysis from './pages/Modules/ModuleAnalysis';
import ReviewList from './pages/Reviews/ReviewList';
import AlertCenter from './pages/Alerts/AlertCenter';
import TaskBoard from './pages/Tasks/TaskBoard';
import ReportList from './pages/Reports/ReportList';
import Login from './pages/Login';

const { Sider, Content, Header } = Layout;

type MenuItem = Required<MenuProps>['items'][number];

const menuItems: MenuItem[] = [
  { key: '/', icon: <DashboardOutlined />, label: '首页总览' },
  { key: '/bases', icon: <BankOutlined />, label: '基地管理' },
  { key: '/modules', icon: <AppstoreOutlined />, label: '板块分析' },
  { key: '/reviews', icon: <AuditOutlined />, label: '工步审核' },
  { key: '/alerts', icon: <AlertOutlined />, label: '异常预警' },
  { key: '/tasks', icon: <ProjectOutlined />, label: '任务看板' },
  { key: '/reports', icon: <FileTextOutlined />, label: '月度报告' },
];

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const MainLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<string[]>(['/']);

  useEffect(() => {
    const path = location.pathname;
    if (path === '/') {
      setSelectedKeys(['/']);
    } else {
      const matchedKey = menuItems.find((item) => {
        const key = item?.key as string;
        return key !== '/' && path.startsWith(key);
      });
      setSelectedKeys([matchedKey?.key as string || '/']);
    }
  }, [location.pathname]);

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    navigate(key);
  };

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '系统设置',
    },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      danger: true,
    },
  ];

  const handleUserMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'logout') {
      logout();
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={240}
        style={{
          background: 'linear-gradient(180deg, #001529 0%, #002140 100%)',
          boxShadow: '2px 0 8px rgba(0,0,0,0.15)',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 100,
          overflow: 'auto',
        }}
        trigger={null}
      >
        <div
          style={{
            height: 80,
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            padding: collapsed ? '0' : '0 20px',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            transition: 'all 0.3s',
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #1677ff 0%, #4096ff 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(22,119,255,0.4)',
            }}
          >
            <DashboardOutlined style={{ fontSize: 20, color: '#fff' }} />
          </div>
          {!collapsed && (
            <div style={{ marginLeft: 12, overflow: 'hidden' }}>
              <div style={{ color: '#fff', fontSize: 14, fontWeight: 700, lineHeight: 1.4, whiteSpace: 'nowrap' }}>
                数字化覆盖水平
              </div>
              <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: 11, whiteSpace: 'nowrap' }}>
                管理看板
              </div>
            </div>
          )}
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={selectedKeys}
          items={menuItems}
          onClick={handleMenuClick}
          style={{
            background: 'transparent',
            borderRight: 'none',
            marginTop: 8,
          }}
        />
      </Sider>

      <Layout style={{ marginLeft: collapsed ? 80 : 240, transition: 'all 0.3s' }}>
        <Header
          style={{
            padding: '0 24px',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
            position: 'sticky',
            top: 0,
            zIndex: 99,
            height: 64,
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: 18 }}
          />

          <Dropdown menu={{ items: userMenuItems, onClick: handleUserMenuClick }} placement="bottomRight">
            <Space style={{ cursor: 'pointer' }}>
              <Avatar
                size={36}
                icon={<UserOutlined />}
                style={{
                  background: 'linear-gradient(135deg, #1677ff 0%, #4096ff 100%)',
                }}
              />
              <div style={{ lineHeight: 1.4 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1d2129' }}>
                  {user.name || '管理员'}
                </div>
                <div style={{ fontSize: 11, color: '#8c8c8c' }}>
                  {user.role === 'admin' ? '系统管理员' : '普通用户'}
                </div>
              </div>
            </Space>
          </Dropdown>
        </Header>

        <Content
          style={{
            padding: 24,
            minHeight: 'calc(100vh - 64px)',
            background: '#f5f5f5',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 8,
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        },
        algorithm: theme.defaultAlgorithm,
      }}
    >
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="bases" element={<BaseList />} />
          <Route path="bases/:id" element={<BaseDetail />} />
          <Route path="modules" element={<ModuleAnalysis />} />
          <Route path="reviews" element={<ReviewList />} />
          <Route path="alerts" element={<AlertCenter />} />
          <Route path="tasks" element={<TaskBoard />} />
          <Route path="reports" element={<ReportList />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ConfigProvider>
  );
};

export default App;
