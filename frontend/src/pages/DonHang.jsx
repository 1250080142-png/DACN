import React, { useState, useEffect } from "react";
import {
  Layout,
  Typography,
  Button,
  Card,
  Row,
  Col,
  Tag,
  Space,
  Steps,
  Tabs,
  Spin,
  Empty,
  Popconfirm,
  message,
  Divider,
} from "antd";
import {
  ArrowLeftOutlined,
  ShoppingOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  CarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  InboxOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import "../styles/donhang.css";

const { Header, Content } = Layout;
const { Title, Paragraph, Text } = Typography;

const DonHang = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("ALL");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Kiểm tra đăng nhập và tải danh sách đơn hàng
  const fetchOrders = async () => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      setIsLoggedIn(false);
      return;
    }
    setIsLoggedIn(true);

    try {
      setLoading(true);
      const res = await axiosClient.get("don-hang/");
      const data = res.data.results || res.data;
      const apiOrders = Array.isArray(data) ? data : [];
      const localOrders = JSON.parse(
        localStorage.getItem("customer_orders") || "[]"
      );

      // Ưu tiên dữ liệu mới nhất từ server backend (nguồn chuẩn từ Admin cập nhật)
      const mergedMap = new Map();

      // 1. Nạp tất cả đơn hàng từ API vào trước (dữ liệu chính xác nhất từ database)
      apiOrders.forEach((ao) => {
        mergedMap.set(String(ao.id), ao);
      });

      // 2. Với đơn hàng trong localOrders: nếu đã có trên API thì cập nhật trạng thái mới nhất từ API,
      // nếu chưa có trên API (ví dụ đơn guest) thì giữ lại
      localOrders.forEach((lo) => {
        const idStr = String(lo.id);
        if (mergedMap.has(idStr)) {
          const apiOrder = mergedMap.get(idStr);
          mergedMap.set(idStr, { ...lo, ...apiOrder });
        } else {
          mergedMap.set(idStr, lo);
        }
      });

      const merged = Array.from(mergedMap.values());
      // Sắp xếp đơn hàng mới nhất lên đầu
      merged.sort((a, b) => new Date(b.ngay_dat) - new Date(a.ngay_dat));

      // Đồng bộ lại vào customer_orders để lưu trạng thái mới nhất
      localStorage.setItem("customer_orders", JSON.stringify(merged));
      setOrders(merged);
    } catch (error) {
      console.warn("Lỗi tải đơn hàng từ server, sử dụng bộ nhớ cục bộ:", error);
      const localOrders = JSON.parse(
        localStorage.getItem("customer_orders") || "[]"
      );
      if (localOrders.length > 0) {
        setOrders(localOrders);
      } else {
        message.info("Chưa có đơn hàng nào hoặc máy chủ đang ngoại tuyến.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Hủy đơn hàng
  const handleCancelOrder = async (orderId) => {
    try {
      await axiosClient.post(`don-hang/${orderId}/huy_don/`);
      message.success("Đã hủy đơn hàng thành công!");
      fetchOrders();
    } catch (error) {
      message.error(error.response?.data?.error || "Không thể hủy đơn hàng!");
    }
  };

  // Ánh xạ trạng thái sang tên tiếng Việt
  const getStageName = (status) => {
    switch (status) {
      case "PENDING":
        return "Chờ xác nhận";
      case "PROCESSING":
        return "Đang chuẩn bị hàng";
      case "SHIPPING":
        return "Đang giao hàng";
      case "DELIVERED":
        return "Giao thành công";
      case "CANCELLED":
        return "Đã hủy";
      default:
        return status;
    }
  };

  // Xác định bước hiện tại trên thanh tiến trình Steps (0 đến 4)
  const getStepCurrent = (status) => {
    switch (status) {
      case "PENDING":
        return 0; // Bước 1: Tiếp nhận đơn
      case "PROCESSING":
        return 1; // Bước 2: Chuẩn bị hàng
      case "SHIPPING":
        return 2; // Bước 3: Đang giao hàng
      case "DELIVERED":
        return 4; // Bước 4: Đã giao thành công -> Hoàn tất cả 4 bước (đầy đủ các giai đoạn đến Đã giao)
      case "CANCELLED":
        return 0;
      default:
        return 0;
    }
  };

  // Badge màu sắc cho từng giai đoạn
  const renderStatusTag = (status) => {
    switch (status) {
      case "PENDING":
        return (
          <Tag color="orange" icon={<ClockCircleOutlined />}>
            Chờ xác nhận
          </Tag>
        );
      case "PROCESSING":
        return (
          <Tag color="blue" icon={<SyncOutlined spin />}>
            Đang chuẩn bị hàng
          </Tag>
        );
      case "SHIPPING":
        return (
          <Tag color="cyan" icon={<CarOutlined />}>
            Đang giao hàng
          </Tag>
        );
      case "DELIVERED":
        return (
          <Tag color="green" icon={<CheckCircleOutlined />}>
            Giao thành công
          </Tag>
        );
      case "CANCELLED":
        return (
          <Tag color="red" icon={<CloseCircleOutlined />}>
            Đã hủy đơn
          </Tag>
        );
      default:
        return <Tag>{status}</Tag>;
    }
  };

  // Lọc đơn hàng theo Tab
  const filteredOrders = orders.filter((o) => {
    if (activeTab === "ALL") return true;
    return o.trang_thai === activeTab;
  });

  const statBoxes = [
    {
      label: "Tổng đơn hàng",
      value: orders.length,
      colorClass: "blue",
      icon: <FileTextOutlined />,
    },
    {
      label: "Chờ xác nhận",
      value: orders.filter((o) => o.trang_thai === "PENDING").length,
      colorClass: "orange",
      icon: <ClockCircleOutlined />,
    },
    {
      label: "Đang vận chuyển",
      value: orders.filter(
        (o) => o.trang_thai === "SHIPPING" || o.trang_thai === "PROCESSING"
      ).length,
      colorClass: "cyan",
      icon: <CarOutlined />,
    },
    {
      label: "Giao thành công",
      value: orders.filter((o) => o.trang_thai === "DELIVERED").length,
      colorClass: "green",
      icon: <CheckCircleOutlined />,
    },
  ];

  return (
    <Layout className="donhang-layout">
      {/* HEADER */}
      <Header className="donhang-page-header">
        <div className="donhang-page-header-left">
          <Button
            ghost
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate("/")}
          >
            Trang chủ
          </Button>
          <span className="donhang-page-header-title">
            Quản lý & Theo dõi Đơn hàng
          </span>
        </div>

        <Button
          type="primary"
          icon={<ShoppingOutlined />}
          onClick={() => navigate("/")}
        >
          Tiếp tục mua sách
        </Button>
      </Header>

      {/* CONTENT */}
      <Content className="donhang-container">
        {/* NẾU CHƯA ĐĂNG NHẬP */}
        {!isLoggedIn ? (
          <Card className="donhang-login-card">
            <InboxOutlined className="donhang-login-icon" />
            <Title level={3}>Bạn chưa đăng nhập</Title>
            <Paragraph type="secondary" className="donhang-login-desc">
              Vui lòng đăng nhập vào tài khoản để theo dõi lịch sử và các giai
              đoạn vận chuyển đơn hàng của bạn.
            </Paragraph>
            <Space size="middle" className="donhang-login-actions">
              <Button
                type="primary"
                size="large"
                onClick={() => navigate("/login")}
              >
                Đăng nhập ngay
              </Button>
              <Button size="large" onClick={() => navigate("/dang-ky")}>
                Đăng ký tài khoản
              </Button>
            </Space>
          </Card>
        ) : (
          <div>
            {/* THỐNG KÊ NHANH */}
            <Row gutter={[16, 16]} className="donhang-stats-row">
              {statBoxes.map((st, idx) => (
                <Col xs={12} sm={6} key={idx}>
                  <div className="donhang-stat-box">
                    <div className={`donhang-stat-icon ${st.colorClass}`}>
                      {st.icon}
                    </div>
                    <div>
                      <Text type="secondary" className="donhang-stat-label">
                        {st.label}
                      </Text>
                      <div className="donhang-stat-value">{st.value}</div>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>

            {/* BỘ LỌC THEO TAB GIAI ĐOẠN */}
            <Card className="donhang-tabs-card">
              <Tabs
                activeKey={activeTab}
                onChange={(key) => setActiveTab(key)}
                items={[
                  { key: "ALL", label: `Tất cả (${orders.length})` },
                  {
                    key: "PENDING",
                    label: `Chờ xác nhận (${orders.filter((o) => o.trang_thai === "PENDING").length})`,
                  },
                  {
                    key: "PROCESSING",
                    label: `Đang chuẩn bị (${orders.filter((o) => o.trang_thai === "PROCESSING").length})`,
                  },
                  {
                    key: "SHIPPING",
                    label: `Đang giao (${orders.filter((o) => o.trang_thai === "SHIPPING").length})`,
                  },
                  {
                    key: "DELIVERED",
                    label: `Hoàn thành (${orders.filter((o) => o.trang_thai === "DELIVERED").length})`,
                  },
                  {
                    key: "CANCELLED",
                    label: `Đã hủy (${orders.filter((o) => o.trang_thai === "CANCELLED").length})`,
                  },
                ]}
              />
            </Card>

            {/* DANH SÁCH ĐƠN HÀNG */}
            {loading ? (
              <div className="donhang-loading-wrap">
                <Spin size="large" tip="Đang tải danh sách đơn hàng..." />
              </div>
            ) : filteredOrders.length === 0 ? (
              <Card className="donhang-empty-card">
                <Empty description="Bạn chưa có đơn hàng nào trong mục này" />
                <Button
                  type="primary"
                  className="donhang-empty-btn"
                  onClick={() => navigate("/")}
                >
                  Khám phá sách ngay
                </Button>
              </Card>
            ) : (
              filteredOrders.map((order) => {
                const isCancelled = order.trang_thai === "CANCELLED";
                const isDelivered = order.trang_thai === "DELIVERED";
                const canCancel = order.trang_thai === "PENDING";
                const currentStep = getStepCurrent(order.trang_thai);

                return (
                  <div key={order.id} className="donhang-card">
                    {/* TIÊU ĐỀ ĐƠN HÀNG */}
                    <div className="donhang-header">
                      <div>
                        <Text strong className="donhang-order-code">
                          📦 Đơn hàng #{order.id}
                        </Text>
                        <Text type="secondary" className="donhang-order-date">
                          Ngày đặt:{" "}
                          {new Date(order.ngay_dat).toLocaleString("vi-VN")}
                        </Text>
                      </div>
                      <div>{renderStatusTag(order.trang_thai)}</div>
                    </div>

                    {/* THÂN ĐƠN HÀNG: THANH TIẾN TRÌNH THEO DÕI GIAI ĐOẠN */}
                    <div className="donhang-body">
                      <div className="donhang-steps-wrapper">
                        {isCancelled ? (
                          <div className="donhang-cancelled-box">
                            <CloseCircleOutlined className="donhang-cancelled-icon" />
                            <Text strong className="donhang-cancelled-text">
                              Đơn hàng này đã bị hủy.
                            </Text>
                          </div>
                        ) : (
                          <Steps
                            current={currentStep}
                            status={isDelivered ? "finish" : "process"}
                            items={[
                              {
                                title: "Đặt hàng",
                                description: "Tiếp nhận đơn",
                              },
                              {
                                title: "Chuẩn bị hàng",
                                description:
                                  order.ten_chi_nhanh || "Đóng gói sách",
                              },
                              {
                                title: "Đang giao hàng",
                                description: "Shipper vận chuyển",
                              },
                              {
                                title: "Giao thành công",
                                description: "Khách đã nhận",
                              },
                            ]}
                          />
                        )}
                      </div>

                      {/* CHI NHÁNH PHỤ TRÁCH XỬ LÝ */}
                      {order.ten_chi_nhanh && (
                        <div className="donhang-branch-info">
                          <EnvironmentOutlined className="donhang-branch-icon" />
                          <b>Chi nhánh xử lý:</b> {order.ten_chi_nhanh}
                          {order.dia_chi_chi_nhanh &&
                            ` - ${order.dia_chi_chi_nhanh}`}
                          {order.so_dien_thoai_chi_nhanh && (
                            <span className="donhang-branch-phone">
                              <PhoneOutlined className="donhang-phone-icon" />
                              Hotline: {order.so_dien_thoai_chi_nhanh}
                            </span>
                          )}
                        </div>
                      )}

                      {/* DANH SÁCH SÁCH TRONG ĐƠN HÀNG */}
                      <div className="donhang-items-table">
                        <Text strong className="donhang-items-heading">
                          Sản phẩm trong đơn:
                        </Text>
                        {order.chi_tiet && order.chi_tiet.length > 0 ? (
                          order.chi_tiet.map((item, idx) => (
                            <div key={idx} className="donhang-item-row">
                              <div>
                                <Text strong className="donhang-item-title">
                                  📖 {item.ten_sach || `Sách #${item.sach}`}
                                </Text>
                                <div className="donhang-item-meta">
                                  Số lượng: {item.so_luong} x{" "}
                                  {Number(
                                    item.gia_mua || item.gia_sach || 0,
                                  ).toLocaleString("vi-VN")}{" "}
                                  đ
                                </div>
                              </div>
                              <Text strong className="donhang-item-subtotal">
                                {(
                                  Number(item.gia_mua || item.gia_sach || 0) *
                                  item.so_luong
                                ).toLocaleString("vi-VN")}{" "}
                                đ
                              </Text>
                            </div>
                          ))
                        ) : (
                          <div className="donhang-items-fallback">
                            Đang cập nhật chi tiết các đầu sách...
                          </div>
                        )}
                      </div>
                    </div>

                    {/* FOOTER ĐƠN HÀNG: TỔNG TIỀN VÀ CÁC THAO TÁC */}
                    <div className="donhang-footer">
                      <div>
                        <div>
                          <Text type="secondary">Tổng thanh toán: </Text>
                          <Text strong className="donhang-total-amount">
                            {Number(order.tong_tien).toLocaleString("vi-VN")} đ
                          </Text>
                        </div>
                        {order.phuong_thuc_thanh_toan && (
                          <div className="donhang-payment-line">
                            💳 <b>Thanh toán:</b>{" "}
                            {order.phuong_thuc_thanh_toan === "COD"
                              ? "Tiền mặt khi nhận hàng (COD)"
                              : order.ngan_hang_khach
                                ? `Chuyển khoản (${order.ngan_hang_khach})`
                                : "Chuyển khoản ngân hàng"}
                            {order.so_tai_khoan_khach && (
                              <Tag color="blue" className="donhang-acc-tag">
                                STK khách: {order.so_tai_khoan_khach}
                              </Tag>
                            )}
                          </div>
                        )}
                      </div>

                      <Space wrap>
                        {canCancel && (
                          <Popconfirm
                            title="Xác nhận hủy đơn hàng?"
                            description="Bạn có chắc chắn muốn hủy đơn hàng này không?"
                            onConfirm={() => handleCancelOrder(order.id)}
                            okText="Đồng ý"
                            cancelText="Không"
                          >
                            <Button danger size="small">
                              Hủy đơn hàng
                            </Button>
                          </Popconfirm>
                        )}
                        <Button
                          type="default"
                          size="small"
                          onClick={() => navigate("/")}
                        >
                          Tiếp tục mua hàng
                        </Button>
                      </Space>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </Content>
    </Layout>
  );
};

export default DonHang;
