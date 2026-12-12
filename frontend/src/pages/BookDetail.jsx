import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Layout,
  Button,
  Card,
  Row,
  Col,
  Typography,
  InputNumber,
  message,
  Space,
  Divider,
  Tag,
  Table,
} from "antd";
import {
  ArrowLeftOutlined,
  ShoppingCartOutlined,
  CheckCircleOutlined,
  ShopOutlined,
  SafetyCertificateOutlined,
  CarOutlined,
} from "@ant-design/icons";
import ClientHeader from "../components/clientHeader";
import axiosClient from "../api/axiosClient";
import { ALL_HOME_BOOKS as SAMPLE_BOOKS_DATA } from "../constants/booksData";
import "../styles/bookdetail.css";

const { Content } = Layout;
const { Title, Paragraph, Text } = Typography;

const BookDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchBookDetail();
  }, [id]);

  const fetchBookDetail = async () => {
    setLoading(true);
    try {
      if (id && String(id).startsWith("sample_")) {
        const foundSample = SAMPLE_BOOKS_DATA.find((item) => item.id === id);
        if (foundSample) {
          // Đối soát với CSDL để luôn lấy ID thật và tồn kho thật
          try {
            const listRes = await axiosClient.get("sach/");
            const listData = listRes.data?.results || listRes.data || [];
            const realMatch = Array.isArray(listData)
              ? listData.find(
                  (b) =>
                    (b.tieu_de || "").trim().toLowerCase() ===
                    (foundSample.tieu_de || "").trim().toLowerCase()
                )
              : null;
            if (realMatch) {
              setBook({ ...foundSample, ...realMatch, id: realMatch.id });
              setLoading(false);
              return;
            }
          } catch {
            // fallback mẫu bên dưới
          }
          setBook(foundSample);
        } else {
          setBook({
            id: id,
            tieu_de: "Sách Tri Thức Mẫu",
            gia_ban: 150000,
            mo_ta: "Nội dung chi tiết cuốn sách đang được cập nhật.",
            hinh_anh:
              "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80",
            ton_kho: 10,
            tac_gia: "Đang cập nhật",
            nha_xuat_ban: "Bookstore VN",
            nam_xb: 2026,
            so_trang: 250,
          });
        }
        setLoading(false);
        return;
      }

      const res = await axiosClient.get(`sach/${id}/`);
      const dbBook = res.data;
      const matchedHome = SAMPLE_BOOKS_DATA.find(
        (m) =>
          (m.tieu_de || "").trim().toLowerCase() ===
          (dbBook?.tieu_de || "").trim().toLowerCase()
      );
      setBook(matchedHome ? { ...matchedHome, ...dbBook, id: dbBook.id } : dbBook);
    } catch (error) {
      console.error("Lỗi lấy chi tiết sách:", error);
      message.error("Không thể tải thông tin chi tiết sách!");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!book) return;
    const stockAvailable = book.ton_kho !== undefined ? Number(book.ton_kho) : 10;
    if (stockAvailable <= 0) {
      message.error("Sản phẩm này hiện đã hết hàng trong kho!");
      return;
    }

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existingIndex = cart.findIndex((item) => String(item.id) === String(book.id));

    if (existingIndex > -1) {
      const nextQty = cart[existingIndex].quantity + quantity;
      if (nextQty > stockAvailable) {
        message.warning(`Kho chỉ còn tối đa ${stockAvailable} cuốn!`);
        cart[existingIndex].quantity = stockAvailable;
      } else {
        cart[existingIndex].quantity = nextQty;
      }
      cart[existingIndex].ton_kho = stockAvailable;
    } else {
      cart.push({
        id: book.id,
        ten_sach: book.tieu_de || book.ten_sach,
        gia: book.gia_ban || book.gia,
        hinh_anh: book.hinh_anh,
        quantity: Math.min(quantity, stockAvailable),
        ton_kho: stockAvailable,
      });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    message.success("Đã thêm sách vào giỏ hàng thành công!");
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate("/gio-hang");
  };

  if (loading) {
    return (
      <Layout className="bookdetail-layout-loading">
        <ClientHeader />
        <Content className="bookdetail-loading-content">
          <p className="bookdetail-loading-text">Đang tải thông tin chi tiết sách...</p>
        </Content>
      </Layout>
    );
  }

  if (!book) {
    return (
      <Layout className="bookdetail-layout-loading">
        <ClientHeader />
        <Content className="bookdetail-loading-content">
          <Title level={3}>Không tìm thấy thông tin sách</Title>
          <Button type="primary" onClick={() => navigate("/")}>
            Về trang chủ
          </Button>
        </Content>
      </Layout>
    );
  }

  const bookTitle = book.tieu_de || book.ten_sach || "Sách Bookstore";
  const bookPrice = Number(book.gia_ban || book.gia || 0);
  const bookStock = book.ton_kho !== undefined ? Number(book.ton_kho) : 10;
  const bookAuthor = book.ten_tac_gia || book.tac_gia || "Đang cập nhật";
  const bookPublisher = book.nha_xuat_ban || book.nxb || "Bookstore Việt Nam";
  const bookYear = book.nam_xb || 2026;
  const bookPages = book.so_trang || 250;

  return (
    <Layout className="bookdetail-layout">
      <ClientHeader />

      <Content className="bookdetail-content">
        {/* Nút quay lại */}
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate("/")}
          className="bookdetail-back-btn"
        >
          Quay lại trang chủ
        </Button>

        {/* Khung chính */}
        <Card bordered={false} className="bookdetail-main-card">
          <Row gutter={[40, 40]}>
            {/* Cột trái: Ảnh sách & Cam kết */}
            <Col xs={24} md={9} className="bookdetail-cover-col">
              <div className="bookdetail-cover-frame">
                <img
                  src={
                    book.hinh_anh ||
                    "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80"
                  }
                  alt={bookTitle}
                  className="bookdetail-cover-img"
                />
              </div>

              {/* Box cam kết dịch vụ */}
              <div className="bookdetail-guarantee-box">
                <div className="bookdetail-guarantee-item">
                  <SafetyCertificateOutlined className="bookdetail-icon-green" />{" "}
                  Cam kết sách chuẩn chính hãng 100%
                </div>
                <div className="bookdetail-guarantee-item">
                  <CarOutlined className="bookdetail-icon-blue" />{" "}
                  Miễn phí vận chuyển toàn quốc đơn từ 250k
                </div>
                <div className="bookdetail-guarantee-item">
                  <CheckCircleOutlined className="bookdetail-icon-gold" />{" "}
                  Đổi trả trong vòng 7 ngày nếu lỗi in ấn
                </div>
              </div>
            </Col>

            {/* Cột phải: Thông tin chi tiết & Mua hàng */}
            <Col xs={24} md={15}>
              <Tag color="blue" className="bookdetail-badge">
                Sách mới phát hành
              </Tag>
              <Title level={2} className="bookdetail-title">
                {bookTitle}
              </Title>

              {/* Tác giả & Tồn kho */}
              <Space size="large" className="bookdetail-meta-space">
                <span>
                  Tác giả: <b>{bookAuthor}</b>
                </span>
                <span>|</span>
                <span>
                  Tình trạng:{" "}
                  <Tag color={bookStock > 0 ? "success" : "error"}>
                    {bookStock > 0
                      ? `Còn hàng (${bookStock} cuốn)`
                      : "Tạm hết hàng"}
                  </Tag>
                </span>
              </Space>

              {/* Giá tiền */}
              <div className="bookdetail-price-box">
                <Text type="danger" className="bookdetail-price-text">
                  {bookPrice.toLocaleString("vi-VN")} đ
                </Text>
              </div>

              {/* Chọn số lượng */}
              <div className="bookdetail-qty-section">
                <div className="bookdetail-qty-label">Số lượng mua:</div>
                <Space size="middle">
                  <InputNumber
                    min={1}
                    max={bookStock}
                    value={quantity}
                    onChange={(val) => setQuantity(val || 1)}
                    size="large"
                    className="bookdetail-qty-input"
                  />
                  <Button
                    type="primary"
                    size="large"
                    icon={<ShoppingCartOutlined />}
                    onClick={handleAddToCart}
                    disabled={bookStock <= 0}
                    className="bookdetail-btn-cart"
                  >
                    Thêm vào giỏ hàng
                  </Button>
                  <Button
                    type="primary"
                    size="large"
                    onClick={handleBuyNow}
                    disabled={bookStock <= 0}
                    className="bookdetail-btn-buy"
                  >
                    {bookStock > 0 ? "Mua Ngay" : "Tạm hết hàng"}
                  </Button>
                </Space>
              </div>

              <Divider />

              {/* Thông tin chi tiết sản phẩm */}
              <div>
                <Title level={4} className="bookdetail-section-heading">
                  Thông tin chi tiết
                </Title>
                <Row gutter={[16, 10]} className="bookdetail-info-grid">
                  <Col span={8} className="bookdetail-info-label">
                    Nhà xuất bản:
                  </Col>
                  <Col span={16}>{bookPublisher}</Col>

                  <Col span={8} className="bookdetail-info-label">
                    Năm xuất bản:
                  </Col>
                  <Col span={16}>{bookYear}</Col>

                  <Col span={8} className="bookdetail-info-label">
                    Số trang:
                  </Col>
                  <Col span={16}>{bookPages} trang</Col>

                  <Col span={8} className="bookdetail-info-label">
                    Hình thức bìa:
                  </Col>
                  <Col span={16}>Bìa mềm cao cấp</Col>
                </Row>
              </div>

              <Divider />

              {/* Mô tả sản phẩm */}
              <div>
                <Title level={4} className="bookdetail-desc-heading">
                  Mô tả sản phẩm
                </Title>
                <Paragraph className="bookdetail-desc-body">
                  {book.mo_ta ||
                    "Cuốn sách mang đến những góc nhìn mới mẻ, kiến thức chuyên sâu và giá trị thực tiễn cao cho bạn đọc. Được biên soạn kỹ lưỡng bởi các chuyên gia và nhà xuất bản uy tín hàng đầu."}
                </Paragraph>
              </div>
            </Col>
          </Row>
        </Card>
      </Content>
    </Layout>
  );
};

export default BookDetail;
