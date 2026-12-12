import React from "react";
import { Form, Input, Button, Card, message, Typography } from "antd";
import { MailOutlined, ArrowLeftOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import "../styles/Auth.css";

const { Title, Text } = Typography;

const ForgotPassword = () => {
  const navigate = useNavigate();

  const onFinish = (values) => {
    message.success(
      `Đã gửi liên kết khôi phục mật khẩu đến email: ${values.email}`,
    );
    navigate("/login");
  };

  return (
    <div className="forgot-container">
      <Card className="forgot-card">
        <div className="forgot-header">
          <Title level={3}>QUÊN MẬT KHẨU</Title>
          <Text type="secondary">Nhập email để nhận hướng dẫn khôi phục</Text>
        </div>
        <Form name="forgot_form" layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="email"
            label="Email đăng ký"
            rules={[
              {
                required: true,
                type: "email",
                message: "Vui lòng nhập email hợp lệ!",
              },
            ]}
          >
            <Input
              prefix={<MailOutlined />}
              placeholder="example@gmail.com"
              size="large"
            />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" size="large" block>
              Gửi Yêu Cầu
            </Button>
          </Form.Item>
        </Form>
        <div className="forgot-footer">
          <Button
            type="link"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate("/login")}
          >
            Quay lại Đăng nhập
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default ForgotPassword;
