import React from "react";
import { Layout, Typography, Button, Card, Row, Col, Space, Tag } from "antd";
import {
  ArrowLeftOutlined,
  BookOutlined,
  ShopOutlined,
  SafetyCertificateOutlined,
  RocketOutlined,
  SyncOutlined,
  CustomerServiceOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import "../styles/gioithieu.css";

const { Header, Content } = Layout;
const { Title, Paragraph, Text } = Typography;

const STATS = [
  { num: "50.000+", label: "Đầu sách giấy có sẵn" },
  { num: "2", label: "Chi nhánh lớn tại TP.HCM" },
  { num: "100.000+", label: "Khách hàng yêu mến" },
  { num: "100%", label: "Bản quyền chính hãng" },
];

const SPACES = [
  {
    alt: "Khu trưng bày sách",
    src: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=600&q=80",
    fallback: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80",
    title: "Khu Trưng Bày Sách Khoa Học",
    desc: "Hàng ngàn đầu sách được phân loại rõ ràng theo từng chủ đề, dễ dàng tìm kiếm và lựa chọn.",
  },
  {
    alt: "Không gian đọc sách",
    src: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=600&q=80",
    fallback: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=600&q=80",
    title: "Góc Đọc Yên Tĩnh & Thư Giãn",
    desc: "Bố trí bàn ghế đọc sách miễn phí cùng ánh sáng tự nhiên lý tưởng cho độc giả thưởng thức sách.",
  },
  {
    alt: "Đóng gói và bảo quản sách",
    src: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=600&q=80",
    fallback: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80",
    title: "Đóng Gói Chuyên Nghiệp",
    desc: "Mỗi cuốn sách gửi đi đều được bọc màng co và chèn xốp kỹ lưỡng để luôn nguyên vẹn đến tay bạn.",
  },
];

const FEATURES = [
  {
    Icon: SafetyCertificateOutlined,
    color: "green",
    title: "Sách Thật 100%",
    desc: "Cam kết 100% sách chính hãng có bản quyền đầy đủ từ các NXB uy tín.",
  },
  {
    Icon: RocketOutlined,
    color: "blue",
    title: "Giao Hàng Siêu Tốc",
    desc: "Đóng gói cẩn thận và vận chuyển nhanh chóng đến mọi tỉnh thành trên cả nước.",
  },
  {
    Icon: SyncOutlined,
    color: "orange",
    title: "Đổi Trả Dễ Dàng",
    desc: "Hỗ trợ đổi trả miễn phí trong 7 ngày nếu sách bị lỗi in ấn hoặc hư hỏng.",
  },
  {
    Icon: CustomerServiceOutlined,
    color: "purple",
    title: "Tư Vấn Tận Tâm",
    desc: "Đội ngũ nhân viên am hiểu sách luôn sẵn sàng hỗ trợ bạn tìm được cuốn sách ưng ý.",
  },
];

const GioiThieu = () => {
  const navigate = useNavigate();

  return (
    <Layout className="gioithieu-layout">
      <Header className="gioithieu-header">
        <div className="gioithieu-header-left">
          <Button ghost icon={<ArrowLeftOutlined />} onClick={() => navigate("/")}>
            Trang chủ
          </Button>
          <span className="gioithieu-header-title">Giới thiệu Bookstore</span>
        </div>
        <Space>
          <Button type="primary" icon={<EnvironmentOutlined />} onClick={() => navigate("/chi-nhanh")}>
            Hệ thống chi nhánh
          </Button>
        </Space>
      </Header>

      <Content className="gioithieu-container">
        <div className="gioithieu-hero">
          <Tag color="gold" className="gioithieu-hero-tag">
            ✨ HỆ THỐNG PHÂN PHỐI SÁCH CHÍNH HÃNG HÀNG ĐẦU
          </Tag>
          <Title className="gioithieu-hero-title">
            BOOKSTORE - Khơi Nguồn Tri Thức, Kết Nối Tương Lai
          </Title>
          <Paragraph className="gioithieu-hero-subtitle">
            Nơi hội tụ hàng chục ngàn đầu sách giấy chất lượng cao từ các nhà xuất bản uy tín hàng đầu trong và ngoài nước.
            Chúng tôi tự hào là người bạn đồng hành tin cậy trên hành trình phát triển bản thân của mọi độc giả.
          </Paragraph>
        </div>

        <Row gutter={[20, 20]} className="gioithieu-section">
          {STATS.map((st, idx) => (
            <Col xs={12} sm={6} key={idx}>
              <div className="gioithieu-stat-card">
                <div className="gioithieu-stat-number">{st.num}</div>
                <Text type="secondary">{st.label}</Text>
              </div>
            </Col>
          ))}
        </Row>

        <Card className="gioithieu-story-card">
          <Row gutter={[36, 36]} align="middle">
            <Col xs={24} md={12}>
              <div className="gioithieu-image-box">
                <img
                  src="https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=800&q=80"
                  alt="Không gian nhà sách Bookstore"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80";
                  }}
                />
              </div>
            </Col>
            <Col xs={24} md={12}>
              <Tag color="blue" className="gioithieu-about-tag">
                <BookOutlined /> VỀ CHÚNG TÔI
              </Tag>
              <Title level={2} className="gioithieu-story-title">
                Hành Trình Nuôi Dưỡng Văn Hóa Đọc
              </Title>
              <Paragraph className="gioithieu-story-p">
                Được thành lập với niềm đam mê sâu sắc dành cho sách giấy truyền thống, <b>Bookstore</b> không chỉ đơn thuần là nơi mua sắm mà còn là không gian văn hóa thân thiện dành cho những người trân trọng giá trị con chữ.
              </Paragraph>
              <Paragraph className="gioithieu-story-p">
                Mỗi cuốn sách đặt trên kệ đều được tuyển chọn kỹ lưỡng từ các thể loại: công nghệ thông tin, khoa học kỹ thuật, kinh tế tài chính, kỹ năng sống, văn học trong nước và quốc tế. Chúng tôi tin rằng, lật từng trang sách giấy thật vẫn luôn mang lại trải nghiệm cảm xúc không thể thay thế.
              </Paragraph>
              <Space size="middle" className="gioithieu-story-actions">
                <Button type="primary" size="large" onClick={() => navigate("/")}>
                  Khám phá tủ sách ngay
                </Button>
                <Button size="large" onClick={() => navigate("/tin-tuc")}>
                  Xem tin tức & sự kiện
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <div className="gioithieu-section">
          <div className="gioithieu-section-header">
            <Title level={2} className="gioithieu-section-heading">
              <ShopOutlined className="gioithieu-section-icon" /> Không Gian Trải Nghiệm Tại Cửa Hàng
            </Title>
            <Text type="secondary" className="gioithieu-section-subtitle">
              Cơ sở vật chất hiện đại, không gian đọc sách yên tĩnh và ấm cúng
            </Text>
          </div>

          <Row gutter={[24, 24]}>
            {SPACES.map((sp, idx) => (
              <Col xs={24} md={8} key={idx}>
                <Card
                  hoverable
                  className="gioithieu-space-card"
                  cover={
                    <img
                      alt={sp.alt}
                      src={sp.src}
                      className="gioithieu-space-img"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = sp.fallback;
                      }}
                    />
                  }
                >
                  <Card.Meta title={sp.title} description={sp.desc} />
                </Card>
              </Col>
            ))}
          </Row>
        </div>

        <div className="gioithieu-section">
          <div className="gioithieu-section-header">
            <Title level={2} className="gioithieu-section-heading">
              Cam Kết Dịch Vụ Của Bookstore
            </Title>
            <Text type="secondary" className="gioithieu-section-subtitle">
              Những giá trị cốt lõi làm nên sự uy tín của chúng tôi
            </Text>
          </div>

          <Row gutter={[20, 20]}>
            {FEATURES.map(({ Icon, color, title, desc }, idx) => (
              <Col xs={24} sm={12} md={6} key={idx}>
                <Card className="gioithieu-feature-card">
                  <Icon className={`gioithieu-feature-icon ${color}`} />
                  <Title level={4} className="gioithieu-feature-title">{title}</Title>
                  <Paragraph type="secondary" className="gioithieu-feature-desc">
                    {desc}
                  </Paragraph>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </Content>
    </Layout>
  );
};

export default GioiThieu;
