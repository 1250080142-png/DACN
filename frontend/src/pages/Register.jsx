import React from "react";
import { Form, Input, Button, message, Typography } from "antd";
import {
  UserOutlined,
  LockOutlined,
  MailOutlined,
  ArrowLeftOutlined,
  ReadOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import "../styles/Auth.css";

const { Title, Text } = Typography;

const Register = () => {
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      await axiosClient.post("dang-ky/", {
        username: values.username,
        email: values.email,
        password: values.password,
      });
      message.success("Đăng ký tài khoản thành công!");
      navigate("/login");
    } catch (error) {
      const errorMsg =
        error.response?.data?.error || error.response?.data
          ? JSON.stringify(error.response.data)
          : "Đăng ký thất bại, tên đăng nhập hoặc email đã tồn tại!";
      message.error(errorMsg);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-banner">
        <ReadOutlined className="auth-banner-icon register" />
        <Title level={1}>Gia Nhập Bookstore</Title>
        <p>
          Đăng ký thành viên ngay để nhận các ưu đãi độc quyền và theo dõi đơn
          hàng dễ dàng.
        </p>
      </div>

      <div className="auth-form-wrapper">
        <div className="auth-card">
          <Title level={2} className="auth-title">
            Tạo Tài Khoản Mới
          </Title>
          <Text className="auth-subtitle">
            Điền thông tin bên dưới để đăng ký
          </Text>

          <Form
            name="register_form"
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
              name="email"
              rules={[
                {
                  required: true,
                  type: "email",
                  message: "Vui lòng nhập email hợp lệ!",
                },
              ]}
            >
              <Input
                prefix={<MailOutlined className="auth-input-icon" />}
                placeholder="Địa chỉ Email"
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

            {/* Ô Xác nhận mật khẩu */}
            <Form.Item
              name="confirmPassword"
              dependencies={["password"]}
              hasFeedback
              rules={[
                { required: true, message: "Vui lòng xác nhận lại mật khẩu!" },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("password") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(
                      new Error("Hai mật khẩu bạn vừa nhập không khớp nhau!"),
                    );
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<LockOutlined className="auth-input-icon" />}
                placeholder="Xác nhận lại mật khẩu"
              />
            </Form.Item>

            <Form.Item className="auth-submit-item">
              <Button
                type="primary"
                htmlType="submit"
                block
                className="auth-submit-btn-register"
              >
                Đăng Ký Ngay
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
              onClick={() => navigate("/login")}
              className="auth-link-btn"
            >
              Đã có tài khoản? Đăng nhập
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
