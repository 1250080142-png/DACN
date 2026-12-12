import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  message,
  Popconfirm,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import axiosClient from "../api/axiosClient";
import "../styles/danhmuc.css";

const AdminDanhMuc = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form] = Form.useForm();

  // 1. Tải danh sách Danh mục từ Backend
  const fetchDanhMuc = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("admin/danh-muc/");
      // Hỗ trợ cả trường hợp API có phân trang (results) hoặc mảng trực tiếp
      setData(res.data.results || res.data);
    } catch (err) {
      message.error("Không thể tải danh sách danh mục!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDanhMuc();
  }, []);

  // 2. Mở Modal Form
  const showModal = (category = null) => {
    setEditingCategory(category);
    if (category) {
      form.setFieldsValue(category);
    } else {
      form.resetFields();
    }
    setIsModalOpen(true);
  };

  // 3. Xử lý Thêm mới / Cập nhật Danh mục
  const handleSubmit = async (values) => {
    console.log("Dữ liệu gửi lên:", values);
    try {
      if (editingCategory) {
        await axiosClient.put(`admin/danh-muc/${editingCategory.id}/`, values);
        message.success("Cập nhật danh mục thành công!");
      } else {
        await axiosClient.post("admin/danh-muc/", values);
        message.success("Thêm danh mục mới thành công!");
      }
      setIsModalOpen(false);
      fetchDanhMuc();
    } catch (error) {
      message.error("Lỗi khi lưu dữ liệu!");
    }
  };

  // 4. Xử lý Xóa Danh mục
  const handleDelete = async (id) => {
    try {
      await axiosClient.delete(`admin/danh-muc/${id}/`);
      message.success("Xóa danh mục thành công!");
      fetchDanhMuc();
    } catch (error) {
      message.error("Không thể xóa danh mục này!");
    }
  };

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 80 },
    { title: "Tên Danh Mục", dataIndex: "ten_danh_muc", key: "ten_danh_muc" },
    { title: "Mô tả", dataIndex: "mo_ta", key: "mo_ta" },
    {
      title: "Hành động",
      key: "action",
      width: 180,
      render: (_, record) => (
        <Space size="middle">
          <Button icon={<EditOutlined />} onClick={() => showModal(record)}>
            Sửa
          </Button>
          <Popconfirm
            title="Bạn có chắc chắn muốn xóa?"
            onConfirm={() => handleDelete(record.id)}
            okText="Có"
            cancelText="Hủy"
          >
            <Button danger icon={<DeleteOutlined />}>
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="page-toolbar">
        <h2 className="page-title">Quản lý Danh mục Sách</h2>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => showModal()}
        >
          Thêm danh mục mới
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
      />

      <Modal
        title={editingCategory ? "Chỉnh sửa Danh mục" : "Thêm Danh mục mới"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="ten_danh_muc"
            label="Tên danh mục"
            rules={[{ required: true, message: "Vui lòng nhập tên danh mục!" }]}
          >
            <Input placeholder="Ví dụ: Công nghệ thông tin, Kinh tế..." />
          </Form.Item>
          <Form.Item name="mo_ta" label="Mô tả">
            <Input.TextArea rows={3} placeholder="Nhập mô tả..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminDanhMuc;
