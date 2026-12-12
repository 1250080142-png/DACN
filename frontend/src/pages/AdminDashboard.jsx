import React, { useState } from "react";
import { Layout, Menu, Button, message } from "antd";
import {
  BookOutlined,
  AppstoreOutlined,
  UserOutlined,
  LogoutOutlined,
  DashboardOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import "../styles/Admin.css";

// Import các component quản trị con có sẵn của bạn
import AdminSach from "./AdminSach";
import AdminDanhmuc from "./AdminDanhMuc";
import AdminNguoiDung from "./AdminNguoiDung";

const { Header, Sider, Content } = Layout;

const AdminDashboard = () => {
  const [selectedKey, setSelectedKey] = useState("sach");
  const navigate = useNavigate();
  const username = localStorage.getItem("username") || "Quản trị viên";

  const handleLogout = () => {
    localStorage.clear();
    message.success("Đăng xuất thành công!");
    navigate("/login");
  };

  // Render nội dung tương ứng theo menu được chọn
  const renderContent = () => {
    switch (selectedKey) {
      case "sach":
        return <AdminSach />;
      case "danhmuc":
        return <AdminDanhmuc />;
      case "nguoidung":
        return <AdminNguoiDung />;
      default:
        return <AdminSach />;
    }
  };

  return (
    <Layout className="admin-layout">
      {/* Sidebar điều hướng */}
      <Sider breakpoint="lg" collapsedWidth="0">
        <div className="admin-dashboard-brand">BOOKSTORE ADMIN</div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          onClick={(e) => setSelectedKey(e.key)}
          items={[
            {
              key: "sach",
              icon: <BookOutlined />,
              label: "Quản lý Sách",
            },
            {
              key: "danhmuc",
              icon: <AppstoreOutlined />,
              label: "Quản lý Danh mục",
            },
            {
              key: "nguoidung",
              icon: <UserOutlined />,
              label: "Quản lý Người dùng",
            },
          ]}
        />
      </Sider>

      {/* Main Layout */}
      <Layout>
        <Header className="admin-dashboard-header">
          <span className="admin-dashboard-greeting">
            Xin chào, <b>{username}</b> 👋
          </span>
          <Button
            type="primary"
            danger
            icon={<LogoutOutlined />}
            onClick={handleLogout}
          >
            Đăng xuất
          </Button>
        </Header>

        <Content className="admin-dashboard-content">{renderContent()}</Content>
      </Layout>
    </Layout>
  );
};

export default AdminDashboard;
