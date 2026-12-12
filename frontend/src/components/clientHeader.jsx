import React, { useState } from "react";
import { Layout, Input, Badge, Button, Dropdown, Space, Select } from "antd";
import {
  ShoppingCartOutlined,
  UserOutlined,
  BookOutlined,
  FileTextOutlined,
  LogoutOutlined,
  DownOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import "../styles/clientHeader.css";

const { Header } = Layout;
const { Search } = Input;

const ClientHeader = ({ cartCount = 0 }) => {
  const navigate = useNavigate();
  const [searchType, setSearchType] = useState("all");
  const token = localStorage.getItem("access_token");
  const username = localStorage.getItem("username") || "Khách hàng";

  const handleHeaderSearch = (value) => {
    const q = (value || "").trim();
    if (q) {
      navigate(`/search?q=${encodeURIComponent(q)}&type=${searchType}`);
    } else {
      navigate(`/search?type=${searchType}`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user_role");
    localStorage.removeItem("is_staff");
    localStorage.removeItem("username");
    window.location.href = "/";
  };

  const userMenuItems = [
    {
      key: "info",
      label: (
        <span>
          Xin chào, <b>{username}</b>
        </span>
      ),
      disabled: true,
    },
    {
      type: "divider",
    },
    {
      key: "orders",
      icon: <FileTextOutlined />,
      label: "Đơn hàng của tôi",
      onClick: () => navigate("/don-hang"),
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      danger: true,
      label: "Đăng xuất",
      onClick: handleLogout,
    },
  ];

  return (
    <Header className="client-header">
      <div className="client-logo" onClick={() => navigate("/")}>
        <BookOutlined style={{ fontSize: "24px", marginRight: "8px" }} />
        <span>Nhà sách</span>
      </div>

      <div className="client-search">
        <Space.Compact style={{ width: "100%" }} size="middle">
          <Select
            value={searchType}
            onChange={(val) => setSearchType(val)}
            style={{ width: "140px" }}
            popupMatchSelectWidth={false}
            options={[
              { value: "all", label: "🔍 Tất cả loại" },
              { value: "title", label: "📖 Tên sách" },
              { value: "author", label: "✍️ Tác giả" },
              { value: "category", label: "🏷️ Thể loại" },
              { value: "publisher", label: "🏢 Nhà xuất bản" },
            ]}
          />
          <Search
            placeholder={
              searchType === "title"
                ? "Tìm theo tên sách..."
                : searchType === "author"
                ? "Tìm theo tác giả..."
                : searchType === "category"
                ? "Tìm theo thể loại..."
                : searchType === "publisher"
                ? "Tìm theo NXB..."
                : "Tìm kiếm sách, tác giả, thể loại..."
            }
            allowClear
            enterButton={<SearchOutlined />}
            onSearch={handleHeaderSearch}
          />
        </Space.Compact>
      </div>

      <div className="client-actions">
        {/* Nút Đơn hàng khi đã đăng nhập */}
        {token && (
          <Button
            type="text"
            style={{ color: "#fff" }}
            icon={<FileTextOutlined />}
            onClick={() => navigate("/don-hang")}
          >
            Đơn hàng
          </Button>
        )}

        <Badge
          count={cartCount}
          showZero
          onClick={() => navigate("/gio-hang")}
          style={{ cursor: "pointer" }}
        >
          <Button
            type="text"
            icon={<ShoppingCartOutlined style={{ fontSize: "22px" }} />}
          />
        </Badge>

        {token ? (
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Button type="primary" icon={<UserOutlined />}>
              <Space>
                {username}
                <DownOutlined style={{ fontSize: "10px" }} />
              </Space>
            </Button>
          </Dropdown>
        ) : (
          <Button
            type="primary"
            icon={<UserOutlined />}
            onClick={() => navigate("/login")}
          >
            Đăng nhập
          </Button>
        )}
      </div>
    </Header>
  );
};

export default ClientHeader;
