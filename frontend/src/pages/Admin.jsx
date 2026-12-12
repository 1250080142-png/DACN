import React from "react";
import "../styles/Admin.css";
import { Layout, Menu, Button } from "antd";
import {
  AppstoreOutlined,
  BookOutlined,
  UserOutlined,
  ShoppingOutlined,
  InboxOutlined,
  BarChartOutlined,
  LogoutOutlined,
} from "@ant-design/icons";
import { Outlet, useNavigate, useLocation } from "react-router-dom";

const { Header, Sider, Content } = Layout;

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    navigate("/login");
  };

  const menuItems = [
    {
      key: "/admin/danh-muc",
      icon: <AppstoreOutlined />,
      label: "Quản lý Danh mục",
    },
    { key: "/admin/sach", icon: <BookOutlined />, label: "Quản lý Sách" },
    {
      key: "/admin/nguoi-dung",
      icon: <UserOutlined />,
      label: "Quản lý Người dùng",
    },
    {
      key: "/admin/don-hang",
      icon: <ShoppingOutlined />,
      label: "Quản lý Đơn hàng",
    },
    {
      key: "/admin/kho",
      icon: <InboxOutlined />,
      label: "Quản lý Kho",
    },
    {
      key: "/admin/doanh-thu",
      icon: <BarChartOutlined />,
      label: "Quản lý Doanh thu",
    },
  ];

  return (
    <Layout className="admin-layout">
      <Sider collapsible>
        <div className="admin-logo">QUẢN TRỊ VIÊN</div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          onClick={({ key }) => navigate(key)}
          items={menuItems}
        />
      </Sider>
      <Layout>
        <Header className="admin-header">
          <Button
            type="primary"
            danger
            icon={<LogoutOutlined />}
            onClick={handleLogout}
          >
            Đăng xuất
          </Button>
        </Header>
        <Content className="admin-content">
          <div className="admin-content-inner">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
