import React, { useState, useEffect } from "react";
import {
  Table,
  Tag,
  Typography,
  message,
  Select,
  Button,
  Modal,
  Descriptions,
  Divider,
  Space,
  Badge,
  Steps,
} from "antd";
import { EyeOutlined, ReloadOutlined, CheckCircleOutlined } from "@ant-design/icons";
import axiosClient from "../api/axiosClient";
import "../styles/admindonhang.css";

const { Title, Text } = Typography;

// Map trạng thái backend -> hiển thị
const TRANG_THAI_MAP = {
  PENDING: { label: "Chờ xác nhận", color: "default" },
  PROCESSING: { label: "Đang chuẩn bị", color: "processing" },
  SHIPPING: { label: "Đang giao", color: "warning" },
  DELIVERED: { label: "Đã giao", color: "success" },
  CANCELLED: { label: "Đã hủy", color: "error" },
};

const STAGE_HINTS = {
  PENDING: "Giai đoạn 1/4: Chờ xác nhận",
  PROCESSING: "Giai đoạn 2/4: Đang chuẩn bị",
  SHIPPING: "Giai đoạn 3/4: Đang giao",
};

const AdminDonHang = () => {
  const [donHangList, setDonHangList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [selectedDon, setSelectedDon] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchDonHang();
  }, []);

  const fetchDonHang = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get("don-hang/");
      const data = res.data.results ?? res.data;
      setDonHangList(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Lỗi tải đơn hàng:", error);
      message.error("Không thể tải danh sách đơn hàng!");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (donHangId, newStatus) => {
    setUpdatingId(donHangId);
    try {
      await axiosClient.post(`don-hang/${donHangId}/cap_nhat_giai_doan/`, {
        trang_thai: newStatus,
      });
      message.success(
        `Cập nhật trạng thái thành: ${TRANG_THAI_MAP[newStatus]?.label}`
      );
      // Cập nhật local state ngay (không cần fetch lại toàn bộ)
      setDonHangList((prev) =>
        prev.map((dh) =>
          dh.id === donHangId ? { ...dh, trang_thai: newStatus } : dh
        )
      );
      // Nếu đang xem chi tiết, cập nhật cả selectedDon
      if (selectedDon?.id === donHangId) {
        setSelectedDon((prev) => ({ ...prev, trang_thai: newStatus }));
      }
      // Đồng bộ vào customer_orders trên localStorage để trang khách hàng thấy ngay
      try {
        const savedCustomerOrders = JSON.parse(
          localStorage.getItem("customer_orders") || "[]"
        );
        if (savedCustomerOrders.length > 0) {
          const updated = savedCustomerOrders.map((o) =>
            String(o.id) === String(donHangId)
              ? { ...o, trang_thai: newStatus }
              : o
          );
          localStorage.setItem("customer_orders", JSON.stringify(updated));
        }
      } catch (errSync) {
        console.warn("Lỗi sync customer_orders:", errSync);
      }
    } catch (error) {
      message.error("Cập nhật trạng thái thất bại!");
    } finally {
      setUpdatingId(null);
    }
  };

  const showDetail = (record) => {
    setSelectedDon(record);
    setIsDetailOpen(true);
  };

  const filteredData =
    filterStatus === "ALL"
      ? donHangList
      : donHangList.filter((dh) => dh.trang_thai === filterStatus);

  const columns = [
    {
      title: "Mã Đơn",
      dataIndex: "id",
      key: "id",
      width: 80,
      render: (id) => <Text strong>#{id}</Text>,
    },
    {
      title: "Khách Hàng",
      dataIndex: "username_khach_hang",
      key: "username_khach_hang",
      render: (val) => val || "—",
    },
    {
      title: "Chi Nhánh",
      dataIndex: "ten_chi_nhanh",
      key: "ten_chi_nhanh",
      render: (val) => val || "Trụ sở chính",
    },
    {
      title: "Tổng Tiền",
      dataIndex: "tong_tien",
      key: "tong_tien",
      render: (val) => (
        <Text strong className="admindonhang-price">
          {Number(val || 0).toLocaleString("vi-VN")} đ
        </Text>
      ),
    },
    {
      title: "Ngày Đặt",
      dataIndex: "ngay_dat",
      key: "ngay_dat",
      render: (val) =>
        val ? new Date(val).toLocaleDateString("vi-VN") : "—",
    },
    {
      title: "Trạng Thái",
      dataIndex: "trang_thai",
      key: "trang_thai",
      width: 210,
      render: (status, record) => (
        <div>
          <Select
            value={status}
            className="admindonhang-status-select"
            loading={updatingId === record.id}
            onChange={(val) => handleStatusChange(record.id, val)}
            disabled={status === "CANCELLED"}
          >
            {Object.entries(TRANG_THAI_MAP).map(([key, { label, color }]) => (
              <Select.Option key={key} value={key}>
                <Tag color={color}>{label}</Tag>
              </Select.Option>
            ))}
          </Select>
          <div className="admindonhang-stage-hint">
            {STAGE_HINTS[status] && <Text type="secondary">{STAGE_HINTS[status]}</Text>}
            {status === "DELIVERED" && (
              <Text className="admindonhang-stage-done">
                ✓ Hoàn tất 4/4 giai đoạn (Đã giao)
              </Text>
            )}
            {status === "CANCELLED" && <Text type="danger">✕ Đã hủy</Text>}
          </div>
        </div>
      ),
    },
    {
      title: "Hành Động",
      key: "action",
      width: 100,
      render: (_, record) => (
        <Button
          icon={<EyeOutlined />}
          onClick={() => showDetail(record)}
          size="small"
        >
          Chi tiết
        </Button>
      ),
    },
  ];

  return (
    <div>
      <div className="admindonhang-toolbar">
        <Title level={3} className="admindonhang-title">
          📦 Quản Lý Đơn Hàng
        </Title>
        <Space>
          <Select
            value={filterStatus}
            className="admindonhang-filter-select"
            onChange={setFilterStatus}
          >
            <Select.Option value="ALL">Tất cả trạng thái</Select.Option>
            {Object.entries(TRANG_THAI_MAP).map(([key, { label }]) => (
              <Select.Option key={key} value={key}>
                {label}
              </Select.Option>
            ))}
          </Select>
          <Button icon={<ReloadOutlined />} onClick={fetchDonHang}>
            Làm mới
          </Button>
        </Space>
      </div>

      {/* Thống kê nhanh */}
      <div className="admindonhang-stats-row">
        {Object.entries(TRANG_THAI_MAP).map(([key, { label, color }]) => {
          const count = donHangList.filter((d) => d.trang_thai === key).length;
          return (
            <Badge key={key} count={count} color={color} showZero>
              <Tag color={color} className="admindonhang-stat-tag">
                {label}
              </Tag>
            </Badge>
          );
        })}
      </div>

      <Table
        dataSource={filteredData}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10, showTotal: (t) => `Tổng ${t} đơn hàng` }}
      />

      {/* Modal chi tiết đơn hàng */}
      <Modal
        title={`Chi tiết Đơn hàng #${selectedDon?.id}`}
        open={isDetailOpen}
        onCancel={() => setIsDetailOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsDetailOpen(false)}>
            Đóng
          </Button>,
        ]}
        width={650}
      >
        {selectedDon && (
          <>
            {/* TIẾN TRÌNH TỪNG GIAI ĐOẠN ĐƠN HÀNG */}
            <div
              className={`admindonhang-steps-box ${selectedDon.trang_thai === "DELIVERED" ? "delivered" : ""}`}
            >
              <div className="admindonhang-steps-title">
                Tiến trình giai đoạn đơn hàng:
              </div>
              <Steps
                size="small"
                current={
                  selectedDon.trang_thai === "PENDING"
                    ? 0
                    : selectedDon.trang_thai === "PROCESSING"
                      ? 1
                      : selectedDon.trang_thai === "SHIPPING"
                        ? 2
                        : selectedDon.trang_thai === "DELIVERED"
                          ? 4
                          : 0
                }
                status={
                  selectedDon.trang_thai === "CANCELLED"
                    ? "error"
                    : selectedDon.trang_thai === "DELIVERED"
                      ? "finish"
                      : "process"
                }
                items={[
                  { title: "Chờ xác nhận", description: "Tiếp nhận đơn" },
                  { title: "Đang chuẩn bị", description: "Đóng gói sách" },
                  { title: "Đang giao", description: "Shipper vận chuyển" },
                  { title: "Đã giao", description: "Giao thành công" },
                ]}
              />
            </div>

            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Mã đơn" span={1}>
                <Text strong>#{selectedDon.id}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái" span={1}>
                <Tag
                  color={
                    TRANG_THAI_MAP[selectedDon.trang_thai]?.color || "default"
                  }
                >
                  {TRANG_THAI_MAP[selectedDon.trang_thai]?.label ||
                    selectedDon.trang_thai}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Khách hàng" span={1}>
                {selectedDon.username_khach_hang || "—"}
              </Descriptions.Item>
              <Descriptions.Item label="Ngày đặt" span={1}>
                {selectedDon.ngay_dat
                  ? new Date(selectedDon.ngay_dat).toLocaleString("vi-VN")
                  : "—"}
              </Descriptions.Item>
              <Descriptions.Item label="Chi nhánh" span={2}>
                {selectedDon.ten_chi_nhanh || "Trụ sở chính"}
                {selectedDon.dia_chi_chi_nhanh
                  ? ` — ${selectedDon.dia_chi_chi_nhanh}`
                  : ""}
              </Descriptions.Item>
              <Descriptions.Item label="Phương thức TT" span={1}>
                {selectedDon.phuong_thuc_thanh_toan === "COD"
                  ? "Tiền mặt khi nhận hàng (COD)"
                  : selectedDon.phuong_thuc_thanh_toan === "CASH"
                    ? "Tiền mặt tại quầy POS"
                    : selectedDon.ngan_hang_khach
                      ? `Chuyển khoản (${selectedDon.ngan_hang_khach})`
                      : "Chuyển khoản"}
              </Descriptions.Item>
              <Descriptions.Item label="STK khách chuyển" span={1}>
                {selectedDon.so_tai_khoan_khach ? (
                  <Tag color="cyan" className="admindonhang-acc-tag">
                    {selectedDon.so_tai_khoan_khach}
                    {selectedDon.ten_chu_tai_khoan_khach ? ` (${selectedDon.ten_chu_tai_khoan_khach})` : ""}
                  </Tag>
                ) : (
                  "—"
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Loại đơn" span={1}>
                <Tag color={selectedDon.loai_don_hang === "POS" ? "purple" : "blue"}>
                  {selectedDon.loai_don_hang === "POS" ? "Bán tại quầy POS" : "Đơn trực tuyến"}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Tổng tiền" span={1}>
                <Text strong className="admindonhang-total-price">
                  {Number(selectedDon.tong_tien || 0).toLocaleString("vi-VN")}{" "}
                  đ
                </Text>
              </Descriptions.Item>
            </Descriptions>

            <Divider>Danh sách sách trong đơn</Divider>

            <Table
              dataSource={selectedDon.chi_tiet || []}
              rowKey="id"
              size="small"
              pagination={false}
              columns={[
                {
                  title: "Tên Sách",
                  dataIndex: "ten_sach",
                  key: "ten_sach",
                },
                {
                  title: "Số lượng",
                  dataIndex: "so_luong",
                  key: "so_luong",
                  width: 90,
                  align: "center",
                },
                {
                  title: "Đơn giá",
                  dataIndex: "gia_mua",
                  key: "gia_mua",
                  width: 130,
                  render: (val) =>
                    Number(val || 0).toLocaleString("vi-VN") + " đ",
                },
                {
                  title: "Thành tiền",
                  key: "thanh_tien",
                  width: 130,
                  render: (_, r) =>
                    (Number(r.gia_mua) * r.so_luong).toLocaleString("vi-VN") +
                    " đ",
                },
              ]}
            />

            {/* Cập nhật trạng thái trong modal */}
            {selectedDon.trang_thai !== "CANCELLED" && (
                <>
                  <Divider>Cập nhật trạng thái</Divider>
                  <Space>
                    <Text>Chuyển sang:</Text>
                    <Select
                      value={selectedDon.trang_thai}
                      className="admindonhang-filter-select"
                      onChange={(val) => handleStatusChange(selectedDon.id, val)}
                      loading={updatingId === selectedDon.id}
                    >
                      {Object.entries(TRANG_THAI_MAP).map(
                        ([key, { label, color }]) => (
                          <Select.Option key={key} value={key}>
                            <Tag color={color}>{label}</Tag>
                          </Select.Option>
                        )
                      )}
                    </Select>
                  </Space>
                </>
              )}
          </>
        )}
      </Modal>
    </div>
  );
};

export default AdminDonHang;
