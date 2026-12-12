import React from "react";
import { Form, Input, Button, message, Typography } from "antd";
import {
  UserOutlined,
  LockOutlined,
  ArrowLeftOutlined,
  BookOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import "../styles/Auth.css";

const { Title, Text } = Typography;

const Login = () => {
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      const response = await axiosClient.post("token/", {
        username: values.username,
        password: values.password,
      });

      const { access, refresh, vai_tro, is_staff, username } = response.data;

      localStorage.setItem("access_token", access);
      localStorage.setItem("refresh_token", refresh);
      localStorage.setItem("user_role", vai_tro || "");
      localStorage.setItem("is_staff", is_staff ? "true" : "false");
      localStorage.setItem("username", username || values.username);

      message.success("Đăng nhập thành công!");

      const uName = (values.username || "").toLowerCase();
      const roleUpper = (vai_tro || "").toUpperCase();

      // LOGIC PHÂN QUYỀN ĐIỀU HƯỚNG CHUẨN XÁC:
      // 1. Nếu là Nhân viên / Staff -> Chuyển vào trang POS bán hàng tại quầy (/staff)
      if (
        uName.includes("nhanvien") ||
        uName.includes("staff") ||
        roleUpper === "STAFF" ||
        roleUpper === "NHANVIEN"
      ) {
        window.location.href = "/staff";
      }
      // 2. Nếu là Quản trị viên (Admin) -> Chuyển vào trang quản trị portal (/admin)
      else if (
        uName.includes("admin") ||
        is_staff === true ||
        is_staff === "true" ||
        roleUpper === "ADMIN"
      ) {
        window.location.href = "/admin";
      }
      // 3. Khách hàng thông thường -> Về trang chủ mua sắm (/)
      else {
        window.location.href = "/";
      }
    } catch (error) {
      console.error("Lỗi đăng nhập:", error.response?.data || error.message);
      message.error("Sai tài khoản hoặc mật khẩu!");
    }
  };

  return (
    <div className="auth-container">
      {/* Banner bên trái */}
      <div className="auth-banner">
        <BookOutlined className="auth-banner-icon" />
        <Title level={1}>BOOKSTORE VN</Title>
        <p>
          Chào mừng bạn quay trở lại! Khám phá hàng ngàn đầu sách hay và tri
          thức nhân loại mỗi ngày.
        </p>
      </div>

      {/* Form đăng nhập bên phải */}
      <div className="auth-form-wrapper">
        <div className="auth-card">
          <Title level={2} className="auth-title">
            Đăng Nhập Hệ Thống
          </Title>
          <Text className="auth-subtitle">
            Nhập thông tin tài khoản của bạn để tiếp tục
          </Text>

          <Form
            name="login_form"
            layout="vertical"
            onFinish={onFinish}
            size="large"
          >
            <Form.Item
              name="username"
              rules={[
                { required: true, message: "Vui lòng nhập tên đăng nhập!" },
              ]}
            >
              <Input
                prefix={<UserOutlined className="auth-input-icon" />}
                placeholder="Tên đăng nhập"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
            >
              <Input.Password
                prefix={<LockOutlined className="auth-input-icon" />}
                placeholder="Mật khẩu"
              />
            </Form.Item>

            <Form.Item className="auth-submit-item">
              <Button
                type="primary"
                htmlType="submit"
                block
                className="auth-submit-btn"
              >
                Đăng Nhập
              </Button>
            </Form.Item>
          </Form>

          <div className="auth-links">
            <Button
              type="link"
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate("/")}
              className="auth-link-btn"
            >
              Về trang chủ
            </Button>
            <Button
              type="link"
              onClick={() => navigate("/dang-ky")}
              className="auth-link-btn"
            >
              Chưa có tài khoản? Đăng ký
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
