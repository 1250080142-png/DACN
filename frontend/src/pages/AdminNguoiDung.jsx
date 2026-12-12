import React, { useEffect, useState } from "react";
import { Table, Tag, message, Button, Select, Switch, Space, Popconfirm, Typography } from "antd";
import { ReloadOutlined, UserOutlined, SafetyCertificateOutlined } from "@ant-design/icons";
import axiosClient from "../api/axiosClient";
import "../styles/nguoidung.css";

const { Text } = Typography;

const VAI_TRO_OPTIONS = [
  { value: "CUSTOMER", label: "Khách hàng", color: "blue" },
  { value: "STAFF", label: "Nhân viên", color: "cyan" },
  { value: "ADMIN", label: "Quản trị viên", color: "gold" },
];

const AdminNguoiDung = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  // Lấy danh sách người dùng từ Backend
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("admin/nguoi-dung/");
      const data = res.data.results || res.data;
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Lỗi tải người dùng:", err);
      message.error("Không thể tải danh sách người dùng!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Đổi vai trò người dùng (CUSTOMER <-> STAFF <-> ADMIN)
  const handleRoleChange = async (userId, newRole) => {
    setUpdatingId(userId);
    try {
      await axiosClient.patch(`admin/nguoi-dung/${userId}/`, {
        vai_tro: newRole,
      });

      const roleObj = VAI_TRO_OPTIONS.find((r) => r.value === newRole);
      message.success(`Đã cập nhật vai trò thành: ${roleObj ? roleObj.label : newRole}`);

      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? {
                ...u,
                vai_tro: newRole,
                is_staff: newRole === "ADMIN" || newRole === "STAFF",
              }
            : u,
        ),
      );
    } catch (err) {
      console.error("Lỗi đổi vai trò:", err);
      message.error("Không thể cập nhật vai trò người dùng!");
    } finally {
      setUpdatingId(null);
    }
  };

  // Khóa / Mở khóa tài khoản (toggle is_active)
  const handleToggleActive = async (userId, newActiveState) => {
    setUpdatingId(userId);
    try {
      await axiosClient.patch(`admin/nguoi-dung/${userId}/`, {
        is_active: newActiveState,
      });

      message.success(
        newActiveState
          ? "Đã mở khóa tài khoản thành công!"
          : "Đã khóa tài khoản thành công!",
      );

      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId ? { ...u, is_active: newActiveState } : u,
        ),
      );
    } catch (err) {
      console.error("Lỗi thay đổi trạng thái tài khoản:", err);
      message.error("Không thể thay đổi trạng thái tài khoản!");
    } finally {
      setUpdatingId(null);
    }
  };

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 70,
    },
    {
      title: "Tên đăng nhập",
      dataIndex: "username",
      key: "username",
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      render: (email) =>
        email || <i className="nguoidung-empty-text">Chưa cập nhật</i>,
    },
    {
      title: "Số điện thoại",
      dataIndex: "dien_thoai",
      key: "dien_thoai",
      render: (phone) => phone || <span className="nguoidung-dash">—</span>,
    },
    {
      title: "Vai trò",
      dataIndex: "vai_tro",
      key: "vai_tro",
      width: 200,
      render: (val, record) => {
        // Chuẩn hóa giá trị vai trò hiện tại
        let currentRole = (val || "").toUpperCase();
        if (currentRole === "NHAN_VIEN") currentRole = "STAFF";
        if (!currentRole) {
          currentRole = record.is_staff ? "ADMIN" : "CUSTOMER";
        }

        return (
          <Select
            value={currentRole}
            className="nguoidung-role-select"
            loading={updatingId === record.id}
            onChange={(newRole) => handleRoleChange(record.id, newRole)}
          >
            {VAI_TRO_OPTIONS.map((opt) => (
              <Select.Option key={opt.value} value={opt.value}>
                <Tag color={opt.color} className="nguoidung-role-tag">
                  {opt.label}
                </Tag>
              </Select.Option>
            ))}
          </Select>
        );
      },
    },
    {
      title: "Trạng thái",
      dataIndex: "is_active",
      key: "is_active",
      width: 140,
      render: (isActive) => (
        <Tag color={isActive ? "green" : "red"}>
          {isActive ? "Đang hoạt động" : "Đã bị khóa"}
        </Tag>
      ),
    },
    {
      title: "Khóa / Mở khóa",
      key: "action",
      width: 160,
      render: (_, record) => (
        <Popconfirm
          title={
            record.is_active
              ? "Bạn có chắc chắn muốn KHÓA tài khoản này?"
              : "Bạn có muốn MỞ KHÓA tài khoản này?"
          }
          onConfirm={() => handleToggleActive(record.id, !record.is_active)}
          okText="Đồng ý"
          cancelText="Hủy"
        >
          <Switch
            checked={record.is_active}
            checkedChildren="Mở"
            unCheckedChildren="Khóa"
            loading={updatingId === record.id}
          />
        </Popconfirm>
      ),
    },
  ];

  return (
    <div className="nguoidung-container">
      <div className="nguoidung-header">
        <h2>Quản lý Người dùng & Phân quyền</h2>
        <Button
          icon={<ReloadOutlined />}
          onClick={fetchUsers}
          loading={loading}
          type="primary"
        >
          Làm mới
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={users}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10, showTotal: (total) => `Tổng cộng: ${total} tài khoản` }}
      />
    </div>
  );
};

export default AdminNguoiDung;
