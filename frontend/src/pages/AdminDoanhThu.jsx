import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Typography,
  Card,
  Row,
  Col,
  Statistic,
  message,
  DatePicker,
  Space,
  Tag,
  Divider,
} from "antd";
import {
  DownloadOutlined,
  DollarOutlined,
  ShoppingCartOutlined,
  ReloadOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import * as XLSX from "xlsx";
import axiosClient from "../api/axiosClient";
import "../styles/admindoanhthu.css";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const TRANG_THAI_MAP = {
  PENDING: { label: "Chờ xác nhận", color: "default" },
  PROCESSING: { label: "Đang chuẩn bị", color: "processing" },
  SHIPPING: { label: "Đang giao", color: "warning" },
  DELIVERED: { label: "Đã giao", color: "success" },
  CANCELLED: { label: "Đã hủy", color: "error" },
};

const AdminDoanhThu = () => {
  const [donHangList, setDonHangList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState(null);

  useEffect(() => {
    fetchDonHang();
  }, []);

  const fetchDonHang = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("don-hang/");
      const data = res.data.results ?? res.data;
      setDonHangList(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Lỗi tải đơn hàng:", err);
      message.error("Không thể tải dữ liệu đơn hàng!");
    } finally {
      setLoading(false);
    }
  };

  // Lọc theo khoảng thời gian nếu có
  const filteredData = donHangList.filter((dh) => {
    if (!dateRange) return true;
    const [start, end] = dateRange;
    const ngayDat = new Date(dh.ngay_dat);
    return ngayDat >= start.toDate() && ngayDat <= end.toDate();
  });

  // Chỉ tính doanh thu từ đơn DELIVERED
  const donDelivered = filteredData.filter(
    (dh) => dh.trang_thai === "DELIVERED"
  );
  const tongDoanhThu = donDelivered.reduce(
    (sum, dh) => sum + Number(dh.tong_tien || 0),
    0
  );
  const tongDonThanhCong = donDelivered.length;
  const tongDonHuy = filteredData.filter(
    (dh) => dh.trang_thai === "CANCELLED"
  ).length;
  const giaTriTrungBinh =
    tongDonThanhCong > 0 ? tongDoanhThu / tongDonThanhCong : 0;

  // Tổng hợp doanh thu theo ngày
  const doanhThuTheoNgay = Object.values(
    donDelivered.reduce((acc, dh) => {
      const ngay = dh.ngay_dat
        ? new Date(dh.ngay_dat).toLocaleDateString("vi-VN")
        : "Không rõ";
      if (!acc[ngay]) acc[ngay] = { ngay, so_don: 0, doanh_thu: 0 };
      acc[ngay].so_don += 1;
      acc[ngay].doanh_thu += Number(dh.tong_tien || 0);
      return acc;
    }, {})
  ).sort((a, b) => {
    // Sắp xếp theo ngày giảm dần
    const [dA, mA, yA] = a.ngay.split("/");
    const [dB, mB, yB] = b.ngay.split("/");
    return (
      new Date(`${yB}-${mB}-${dB}`) - new Date(`${yA}-${mA}-${dA}`)
    );
  });

  // Xuất Excel báo cáo
  const handleExportExcel = () => {
    // Sheet 1: Tổng hợp theo ngày
    const sheet1Data = doanhThuTheoNgay.map((row, i) => ({
      STT: i + 1,
      Ngày: row.ngay,
      "Số Đơn Thành Công": row.so_don,
      "Doanh Thu (đ)": row.doanh_thu,
    }));

    // Sheet 2: Chi tiết đơn hàng
    const sheet2Data = filteredData.map((dh, i) => ({
      STT: i + 1,
      "Mã Đơn": `#${dh.id}`,
      "Khách Hàng": dh.username_khach_hang || "—",
      "Chi Nhánh": dh.ten_chi_nhanh || "Trụ sở chính",
      "Tổng Tiền (đ)": Number(dh.tong_tien || 0),
      "Trạng Thái": TRANG_THAI_MAP[dh.trang_thai]?.label || dh.trang_thai,
      "Ngày Đặt": dh.ngay_dat
        ? new Date(dh.ngay_dat).toLocaleDateString("vi-VN")
        : "—",
    }));

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(sheet1Data),
      "TongHop_TheoNgay"
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(sheet2Data),
      "ChiTiet_DonHang"
    );
    XLSX.writeFile(wb, "BaoCaoDoanhThu.xlsx");
    message.success("Xuất báo cáo doanh thu thành công!");
  };

  const columns = [
    {
      title: "Ngày",
      dataIndex: "ngay",
      key: "ngay",
      render: (val) => (
        <Space>
          <CalendarOutlined className="admindoanhthu-calendar-icon" />
          {val}
        </Space>
      ),
    },
    {
      title: "Số Đơn Thành Công",
      dataIndex: "so_don",
      key: "so_don",
      align: "center",
      render: (val) => <Text strong>{val}</Text>,
    },
    {
      title: "Doanh Thu",
      dataIndex: "doanh_thu",
      key: "doanh_thu",
      render: (val) => (
        <Text strong className="admindoanhthu-revenue-text">
          {Number(val || 0).toLocaleString("vi-VN")} đ
        </Text>
      ),
    },
  ];

  const allOrderColumns = [
    {
      title: "Mã Đơn",
      dataIndex: "id",
      key: "id",
      width: 80,
      render: (id) => `#${id}`,
    },
    {
      title: "Khách Hàng",
      dataIndex: "username_khach_hang",
      key: "username_khach_hang",
      render: (v) => v || "—",
    },
    {
      title: "Chi Nhánh",
      dataIndex: "ten_chi_nhanh",
      key: "ten_chi_nhanh",
      render: (v) => v || "Trụ sở chính",
    },
    {
      title: "Tổng Tiền",
      dataIndex: "tong_tien",
      key: "tong_tien",
      render: (v) =>
        Number(v || 0).toLocaleString("vi-VN") + " đ",
    },
    {
      title: "Trạng Thái",
      dataIndex: "trang_thai",
      key: "trang_thai",
      render: (s) => (
        <Tag color={TRANG_THAI_MAP[s]?.color || "default"}>
          {TRANG_THAI_MAP[s]?.label || s}
        </Tag>
      ),
    },
    {
      title: "Ngày Đặt",
      dataIndex: "ngay_dat",
      key: "ngay_dat",
      render: (v) =>
        v ? new Date(v).toLocaleDateString("vi-VN") : "—",
    },
  ];

  return (
    <div>
      <div className="admindoanhthu-toolbar">
        <Title level={3} className="admindoanhthu-title">
          📊 Quản Lý Doanh Thu
        </Title>
        <Space wrap>
          <RangePicker
            placeholder={["Từ ngày", "Đến ngày"]}
            onChange={setDateRange}
            format="DD/MM/YYYY"
          />
          <Button icon={<ReloadOutlined />} onClick={fetchDonHang}>
            Làm mới
          </Button>
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={handleExportExcel}
          >
            Xuất Báo Cáo Excel
          </Button>
        </Space>
      </div>

      {/* Thẻ thống kê tổng hợp */}
      <Row gutter={16} className="admindoanhthu-stats-row">
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Tổng Doanh Thu (đơn giao thành công)"
              value={tongDoanhThu}
              precision={0}
              styles={{ content: { color: "#3f8600" } }}
              prefix={<DollarOutlined />}
              suffix="đ"
              formatter={(v) => Number(v).toLocaleString("vi-VN")}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Đơn Giao Thành Công"
              value={tongDonThanhCong}
              styles={{ content: { color: "#1890ff" } }}
              prefix={<ShoppingCartOutlined />}
              suffix="đơn"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Đơn Đã Hủy"
              value={tongDonHuy}
              styles={{ content: { color: "#cf1322" } }}
              suffix="đơn"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Giá Trị Trung Bình / Đơn"
              value={Math.round(giaTriTrungBinh)}
              styles={{ content: { color: "#d46b08" } }}
              prefix={<DollarOutlined />}
              suffix="đ"
              formatter={(v) => Number(v).toLocaleString("vi-VN")}
            />
          </Card>
        </Col>
      </Row>

      {/* Bảng doanh thu theo ngày */}
      <Title level={5}>📅 Doanh Thu Theo Ngày (chỉ đơn đã giao)</Title>
      <Table
        dataSource={doanhThuTheoNgay}
        columns={columns}
        rowKey="ngay"
        loading={loading}
        pagination={{ pageSize: 7 }}
        size="small"
        className="admindoanhthu-daily-table"
      />

      <Divider />

      {/* Bảng tất cả đơn hàng */}
      <Title level={5}>📋 Tất Cả Đơn Hàng</Title>
      <Table
        dataSource={filteredData}
        columns={allOrderColumns}
        rowKey="id"
        loading={loading}
        pagination={{
          pageSize: 10,
          showTotal: (t) => `Tổng ${t} đơn hàng`,
        }}
        size="small"
      />
    </div>
  );
};

export default AdminDoanhThu;
