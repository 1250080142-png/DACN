import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  message,
  Popconfirm,
  Image,
  Upload,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import axiosClient from "../api/axiosClient";
import "../styles/adminsach.css";

const AdminSach = () => {
  const [data, setData] = useState([]);
  const [danhMucList, setDanhMucList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [form] = Form.useForm();

  const fetchSachAndDanhMuc = async () => {
    setLoading(true);
    try {
      const [resSach, resDanhMuc] = await Promise.all([
        axiosClient.get("admin/sach/"),
        axiosClient.get("admin/danh-muc/"),
      ]);

      const sachData = resSach.data.results ?? resSach.data;
      const danhMucData = resDanhMuc.data.results ?? resDanhMuc.data;

      setData(Array.isArray(sachData) ? sachData : []);
      setDanhMucList(Array.isArray(danhMucData) ? danhMucData : []);
    } catch (err) {
      console.warn("Lỗi tải dữ liệu:", err);
      message.error("Không thể tải danh sách sách!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSachAndDanhMuc();
  }, []);

  const showModal = (book = null) => {
    setEditingBook(book);
    form.resetFields();
    if (book) {
      const danhMucId = book.danh_muc?.id ?? book.danh_muc;
      form.setFieldsValue({
        tieu_de: book.tieu_de,
        danh_muc: danhMucId,
        mo_ta: book.mo_ta,
        gia_ban: Number(book.gia_ban),
        hinh_anh: book.hinh_anh || "",
      });
      setPreviewUrl(book.hinh_anh || "");
    } else {
      setPreviewUrl("");
    }
    setIsModalOpen(true);
  };

  // Hàm chuyển đổi file ảnh từ máy tính sang Base64
  const handleImageUpload = (file) => {
    const isImage = file.type.startsWith("image/");
    if (!isImage) {
      message.error("Bạn chỉ có thể tải lên file hình ảnh!");
      return Upload.LIST_IGNORE;
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error("Hình ảnh phải có kích thước nhỏ hơn 2MB!");
      return Upload.LIST_IGNORE;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = reader.result;
      form.setFieldsValue({ hinh_anh: base64String });
      setPreviewUrl(base64String);
      message.success("Đã tải ảnh lên thành công!");
    };
    reader.onerror = (error) => {
      console.error("Lỗi đọc file:", error);
      message.error("Không thể đọc file ảnh!");
    };

    return false; // Chặn hành vi upload tự động qua mạng, chỉ xử lý client-side Base64
  };

  const handleSubmit = async (values) => {
    try {
      const payload = {
        tieu_de: values.tieu_de,
        danh_muc: values.danh_muc,
        mo_ta: values.mo_ta || "",
        gia_ban: values.gia_ban,
        hinh_anh: values.hinh_anh || "",
      };

      if (editingBook) {
        await axiosClient.put(`admin/sach/${editingBook.id}/`, payload);
        message.success("Cập nhật sách thành công!");
      } else {
        await axiosClient.post("admin/sach/", payload);
        message.success("Thêm sách mới thành công!");
      }
      setIsModalOpen(false);
      await fetchSachAndDanhMuc();
    } catch (error) {
      console.error("Lỗi lưu sách:", error.response?.data || error);
      const errMsg = error.response?.data
        ? JSON.stringify(error.response.data)
        : "Lỗi khi lưu sách!";
      message.error(errMsg);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axiosClient.delete(`admin/sach/${id}/`);
      message.success("Xóa sách thành công!");
      setData((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      message.error("Không thể xóa sách!");
    }
  };

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 60 },
    {
      title: "Ảnh",
      dataIndex: "hinh_anh",
      key: "hinh_anh",
      width: 80,
      render: (url) =>
        url ? (
          <Image
            src={url}
            alt="Ảnh sách"
            width={45}
            height={60}
            className="adminsach-thumb"
            fallback="https://placehold.co/45x60?text=No+Img"
          />
        ) : (
          <div className="adminsach-no-img">No Img</div>
        ),
    },
    { title: "Tên Sách", dataIndex: "tieu_de", key: "tieu_de" },
    {
      title: "Danh mục",
      dataIndex: "danh_muc",
      key: "danh_muc",
      render: (dmVal) => {
        const dmId = dmVal?.id ?? dmVal;
        const item = danhMucList.find((d) => d.id === dmId);
        return item ? item.ten_danh_muc : `DM #${dmId}`;
      },
    },
    { title: "Mô tả", dataIndex: "mo_ta", key: "mo_ta", ellipsis: true },
    {
      title: "Giá bán",
      dataIndex: "gia_ban",
      key: "gia_ban",
      render: (val) =>
        val ? Number(val).toLocaleString("vi-VN") + " đ" : "0 đ",
    },
    {
      title: "Hành động",
      key: "action",
      width: 160,
      render: (_, record) => (
        <Space size="middle">
          <Button icon={<EditOutlined />} onClick={() => showModal(record)}>
            Sửa
          </Button>
          <Popconfirm
            title="Xóa sách này?"
            onConfirm={() => handleDelete(record.id)}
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
      <div className="adminsach-toolbar">
        <h2 className="adminsach-title">Quản lý Sách</h2>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => showModal()}
        >
          Thêm sách mới
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingBook ? "Chỉnh sửa Sách" : "Thêm Sách mới"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
        okText={editingBook ? "Lưu thay đổi" : "Thêm sách"}
        cancelText="Hủy"
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="tieu_de"
            label="Tên Sách"
            rules={[{ required: true, message: "Vui lòng nhập tên sách!" }]}
          >
            <Input placeholder="Nhập tên sách..." />
          </Form.Item>

          <Form.Item
            name="danh_muc"
            label="Danh mục"
            rules={[{ required: true, message: "Vui lòng chọn danh mục!" }]}
          >
            <Select placeholder="Chọn danh mục">
              {danhMucList.map((item) => (
                <Select.Option key={item.id} value={item.id}>
                  {item.ten_danh_muc}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          {/* Trường ẩn chứa giá trị chuỗi ảnh (URL hoặc Base64) */}
          <Form.Item name="hinh_anh" className="adminsach-hidden-item">
            <Input />
          </Form.Item>

          {/* Khu vực chọn ảnh từ máy hoặc nhập URL trực tiếp */}
          <Form.Item label="Hình ảnh sách">
            <Space direction="vertical" className="adminsach-upload-space" size={12}>
              <Upload
                beforeUpload={handleImageUpload}
                showUploadList={false}
                accept="image/*"
              >
                <Button icon={<UploadOutlined />}>Chọn ảnh từ máy tính</Button>
              </Upload>

              <Input
                placeholder="Hoặc dán đường dẫn URL ảnh vào đây..."
                value={previewUrl}
                onChange={(e) => {
                  const val = e.target.value;
                  setPreviewUrl(val);
                  form.setFieldsValue({ hinh_anh: val });
                }}
                allowClear
              />
            </Space>
          </Form.Item>

          {/* Xem trước ảnh theo thời gian thực */}
          {previewUrl && (
            <div className="adminsach-preview-box">
              <p className="adminsach-preview-label">Xem trước ảnh:</p>
              <img
                src={previewUrl}
                alt="Preview"
                className="adminsach-preview-img"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
                onLoad={(e) => {
                  e.target.style.display = "block";
                }}
              />
            </div>
          )}

          <Form.Item name="mo_ta" label="Mô tả">
            <Input.TextArea rows={3} placeholder="Nhập mô tả về cuốn sách..." />
          </Form.Item>

          <Form.Item
            name="gia_ban"
            label="Giá bán (VNĐ)"
            rules={[{ required: true, message: "Vui lòng nhập giá bán!" }]}
          >
            <InputNumber
              className="adminsach-price-input"
              min={0}
              placeholder="Nhập giá bán"
              formatter={(val) =>
                val ? `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : ""
              }
              parser={(val) => val?.replace(/,/g, "") ?? ""}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminSach;
