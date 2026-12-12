import React, { useState, useEffect } from "react";
import {
  Layout,
  Input,
  Button,
  Card,
  Row,
  Col,
  Typography,
  Carousel,
  Divider,
  Space,
  Dropdown,
  Select,
  Tag,
} from "antd";
import {
  ShoppingOutlined,
  UserOutlined,
  SearchOutlined,
  BookOutlined,
  InfoCircleOutlined,
  EnvironmentOutlined,
  ReadOutlined,
  PhoneOutlined,
  MailOutlined,
  FileTextOutlined,
  LogoutOutlined,
  DownOutlined,
  RightOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { SAMPLE_BOOKS_MOI, SAMPLE_BOOKS_NOI_BAT } from "../constants/booksData";
import "../styles/home.css";

const { Header, Content, Footer } = Layout;
const { Title, Paragraph, Text } = Typography;

const Home = () => {
  const navigate = useNavigate();
  const [sachMoiList, setSachMoiList] = useState([]);
  const [sachNoiBatList, setSachNoiBatList] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async (query = "") => {
    try {
      setLoading(true);
      const url = query ? `sach/?search=${query}` : "sach/";
      const res = await axiosClient.get(url);
      const rawData = res.data.results || res.data;

      if (Array.isArray(rawData) && rawData.length > 0) {
        const moiTitles = new Set(
          SAMPLE_BOOKS_MOI.map((b) => (b.tieu_de || "").trim().toLowerCase())
        );
        const noiBatTitles = new Set(
          SAMPLE_BOOKS_NOI_BAT.map((b) => (b.tieu_de || "").trim().toLowerCase())
        );

        const noiBatList = [];
        const moiList = [];

        rawData.forEach((dbBook) => {
          const titleLower = (dbBook.tieu_de || "").trim().toLowerCase();
          if (noiBatTitles.has(titleLower)) {
            noiBatList.push(dbBook);
          } else {
            moiList.push(dbBook);
          }
        });

        // Thêm fallback nếu DB chưa có một số sách mẫu
        SAMPLE_BOOKS_MOI.forEach((sb) => {
          if (
            !moiList.some(
              (m) =>
                (m.tieu_de || "").trim().toLowerCase() ===
                (sb.tieu_de || "").trim().toLowerCase()
            )
          ) {
            moiList.push(sb);
          }
        });
        SAMPLE_BOOKS_NOI_BAT.forEach((sb) => {
          if (
            !noiBatList.some(
              (m) =>
                (m.tieu_de || "").trim().toLowerCase() ===
                (sb.tieu_de || "").trim().toLowerCase()
            )
          ) {
            noiBatList.push(sb);
          }
        });

        setSachMoiList(moiList);
        setSachNoiBatList(noiBatList.length > 0 ? noiBatList : rawData);
      } else {
        setSachMoiList(SAMPLE_BOOKS_MOI);
        setSachNoiBatList(SAMPLE_BOOKS_NOI_BAT);
      }
    } catch (error) {
      console.error("Lỗi tải sách:", error);
      setSachMoiList(SAMPLE_BOOKS_MOI);
      setSachNoiBatList(SAMPLE_BOOKS_NOI_BAT);
    } finally {
      setLoading(false);
    }
  };

  const [searchType, setSearchType] = useState("all");

  const handleHeaderSearch = (value) => {
    const q = (value || "").trim();
    if (q) {
      navigate(`/search?q=${encodeURIComponent(q)}&type=${searchType}`);
    } else {
      navigate(`/search?type=${searchType}`);
    }
  };

  const handleSearch = (value) => {
    handleHeaderSearch(value);
  };

  const token = localStorage.getItem("access_token");
  const username = localStorage.getItem("username") || "Khách hàng";

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user_role");
    localStorage.removeItem("is_staff");
    localStorage.removeItem("username");
    window.location.reload();
  };

  const userMenuItems = [
    {
      key: "info",
      label: (
        <span>
          Xin chào, <b>{username}</b>
        </span>
      ),
      disabled: true,
    },
    {
      type: "divider",
    },
    {
      key: "orders",
      icon: <FileTextOutlined />,
      label: "Đơn hàng của tôi",
      onClick: () => navigate("/don-hang"),
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      danger: true,
      label: "Đăng xuất",
      onClick: handleLogout,
    },
  ];

  const renderBookItem = (item) => {
    const bookTitle = item.tieu_de || item.ten_sach || "Sách";
    const bookPrice = item.gia_ban || item.gia || 0;
    const bookImage =
      item.hinh_anh ||
      (item.hinh
        ? `/books/${item.hinh}`
        : "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80");

    return (
      <div key={item.id} className="home-book-item-wrap">
        <Card
          hoverable
          loading={loading}
          className="home-book-card"
          cover={
            <div className="home-book-cover-wrap">
              <img
                alt={bookTitle}
                src={bookImage}
                className="home-book-cover-img"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src =
                    "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80";
                }}
              />
            </div>
          }
          actions={[
            <Button
              type="primary"
              ghost
              size="small"
              onClick={() => navigate(`/sach/${item.id}`)}
            >
              Xem chi tiết
            </Button>,
          ]}
        >
          <Card.Meta
            title={
              <Text strong ellipsis title={bookTitle} className="home-book-title">
                {bookTitle}
              </Text>
            }
            description={
              <Text type="danger" strong className="home-book-price">
                {Number(bookPrice).toLocaleString("vi-VN")} đ
              </Text>
            }
          />
        </Card>
      </div>
    );
  };

  const renderBookSection = (title, items, isLast = false) => (
    <div className={`home-content-container ${isLast ? "last-section" : ""}`}>
      <div className="home-section-header">
        <Title level={3} className="home-section-heading">
          {title}
        </Title>
        <Button
          type="link"
          className="home-see-more-link"
          icon={<RightOutlined />}
          onClick={() => navigate("/search")}
        >
          Xem thêm
        </Button>
      </div>

      <div className="home-book-row">{items.map((item) => renderBookItem(item))}</div>

      <div className="home-section-footer">
        <Button
          type="primary"
          danger
          size="large"
          className="home-explore-btn"
          onClick={() => navigate("/search")}
        >
          Xem thêm sách khác →
        </Button>
      </div>
    </div>
  );

  return (
    <Layout className="home-layout">
      <Header className="home-header">
        <div className="home-logo-container" onClick={() => navigate("/")}>
          <BookOutlined className="home-logo-icon" />
          <span className="home-logo-text">NHÀSÁCH</span>
        </div>
        <div className="home-search-wrapper">
          <Space.Compact className="home-search-compact" size="middle">
            <Select
              value={searchType}
              onChange={(val) => setSearchType(val)}
              className="home-search-select"
              popupMatchSelectWidth={false}
              options={[
                { value: "all", label: "🔍 Tất cả loại" },
                { value: "title", label: "📖 Tên sách" },
                { value: "author", label: "✍️ Tác giả" },
                { value: "category", label: "🏷️ Thể loại" },
                { value: "publisher", label: "🏢 Nhà xuất bản" },
              ]}
            />
            <Input.Search
              placeholder={
                searchType === "title"
                  ? "Tìm theo tên sách..."
                  : searchType === "author"
                    ? "Tìm theo tên tác giả..."
                    : searchType === "category"
                      ? "Tìm theo thể loại (Chính trị, CNTT...)..."
                      : searchType === "publisher"
                        ? "Tìm theo NXB (Chính trị, Y học...)..."
                        : "Tìm kiếm sách, tác giả, thể loại..."
              }
              allowClear
              enterButton={<SearchOutlined />}
              onSearch={handleHeaderSearch}
            />
          </Space.Compact>
        </div>

        <Space size="middle">
          <Button type="text" className="home-nav-btn" icon={<InfoCircleOutlined />} onClick={() => navigate("/gioi-thieu")}>
            Giới thiệu
          </Button>
          <Button type="text" className="home-nav-btn" icon={<ReadOutlined />} onClick={() => navigate("/tin-tuc")}>
            Tin tức
          </Button>
          <Button type="text" className="home-nav-btn" icon={<EnvironmentOutlined />} onClick={() => navigate("/chi-nhanh")}>
            Chi nhánh
          </Button>
          <Button type="text" className="home-nav-btn" icon={<ShoppingOutlined />} onClick={() => navigate("/gio-hang")}>
            Giỏ hàng
          </Button>

          {token && (
            <Button type="text" className="home-nav-btn" icon={<FileTextOutlined />} onClick={() => navigate("/don-hang")}>
              Đơn hàng
            </Button>
          )}

          {token ? (
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Button type="primary" icon={<UserOutlined />}>
                <Space>
                  {username}
                  <DownOutlined className="home-dropdown-arrow" />
                </Space>
              </Button>
            </Dropdown>
          ) : (
            <>
              <Button type="primary" icon={<UserOutlined />} onClick={() => navigate("/login")}>
                Đăng nhập
              </Button>
              <Button ghost onClick={() => navigate("/dang-ky")}>
                Đăng ký
              </Button>
            </>
          )}
        </Space>
      </Header>

      {/* CAROUSEL */}
      <Content className="home-content">
        <div className="home-carousel-box">
          <Carousel autoplay effect="fade">
            <div>
              <div className="carousel-slide-1">
                <Title level={1} className="carousel-slide-title">
                  📚 Khám Phá Tri Thức Nhân Loại
                </Title>
                <Paragraph className="carousel-slide-desc">
                  Hàng ngàn đầu sách hay, giá tốt nhất thị trường đang chờ đón bạn.
                </Paragraph>
              </div>
            </div>
            <div>
              <div className="carousel-slide-2">
                <Title level={1} className="carousel-slide-title">
                  🚀 Sách Kỹ Năng & Lập Trình Đỉnh Cao
                </Title>
                <Paragraph className="carousel-slide-desc">
                  Cập nhật xu hướng công nghệ mới nhất cho dân IT và Kinh tế.
                </Paragraph>
              </div>
            </div>
          </Carousel>
        </div>

        {renderBookSection("📖 Sách Mới Phát Hành", sachMoiList)}
        {renderBookSection("🔥 Sách Nổi Bật & Bán Chạy", sachNoiBatList, true)}
      </Content>

      {/* FOOTER */}
      <Footer className="home-footer">
        <Row gutter={24} className="home-footer-row">
          <Col xs={24} md={8}>
            <Title level={5} className="home-footer-heading">
              BOOKSTORE VIỆT NAM
            </Title>
            <Paragraph className="home-footer-text">
              Nơi hội tụ những giá trị tri thức đỉnh cao. Phục vụ bạn đọc tận
              tâm và uy tín.
            </Paragraph>
          </Col>
          <Col xs={24} md={8}>
            <Title level={5} className="home-footer-heading">
              LIÊN HỆ
            </Title>
            <Paragraph className="home-footer-text">
              <PhoneOutlined /> Hotline: 1900 1234 - 0987 654 321
            </Paragraph>
            <Paragraph className="home-footer-text">
              <MailOutlined /> Email: support@bookstore.vn
            </Paragraph>
          </Col>
          <Col xs={24} md={8}>
            <Title level={5} className="home-footer-heading">
              KẾT NỐI VỚI CHÚNG TÔI
            </Title>
            <Paragraph className="home-footer-text">
              Theo dõi mạng xã hội để cập nhật mã giảm giá mỗi ngày.
            </Paragraph>
          </Col>
        </Row>
        <Divider className="home-footer-divider" />
        <Text className="home-footer-copy">
          ©2026 Developed for Graduation Project (DACN). All Rights Reserved.
        </Text>
      </Footer>
    </Layout>
  );
};

export default Home;
