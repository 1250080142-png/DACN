import React, { useState } from "react";
import { Layout, Typography, Button, Card, Row, Col, Tag, Space, Divider, Breadcrumb } from "antd";
import {
  ArrowLeftOutlined,
  ReadOutlined,
  CalendarOutlined,
  UserOutlined,
  ClockCircleOutlined,
  TagsOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { NEWS_DATA } from "../constants/newsData";
import "../styles/tintuc.css";

const { Header, Content } = Layout;
const { Title, Paragraph, Text } = Typography;

const CATEGORIES = ["Tất cả", "Sự kiện", "Ra mắt sách", "Văn hóa đọc", "Góc đọc giả"];
const FALLBACK_IMG = "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1000&q=80";

const TinTuc = () => {
  const navigate = useNavigate();
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [filterCategory, setFilterCategory] = useState("Tất cả");

  const filteredNews =
    filterCategory === "Tất cả"
      ? NEWS_DATA
      : NEWS_DATA.filter((item) => item.category === filterCategory);

  const handleSelectArticle = (article) => {
    setSelectedArticle(article);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBackToList = () => {
    setSelectedArticle(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onImgError = (e) => {
    e.target.onerror = null;
    e.target.src = FALLBACK_IMG;
  };

  return (
    <Layout className="tintuc-layout">
      <Header className="tintuc-header">
        <div className="tintuc-header-left">
          <Button
            ghost
            icon={<ArrowLeftOutlined />}
            onClick={() => (selectedArticle ? handleBackToList() : navigate("/"))}
          >
            {selectedArticle ? "Quay lại tin tức" : "Trang chủ"}
          </Button>
          <span className="tintuc-header-title">Tin Tức & Sự Kiện Bookstore</span>
        </div>
      </Header>

      <Content className="tintuc-container">
        {selectedArticle ? (
          <div className="tintuc-detail-card">
            <Button
              type="link"
              icon={<ArrowLeftOutlined />}
              onClick={handleBackToList}
              className="tintuc-back-link"
            >
              Quay lại danh sách tin tức
            </Button>

            <Breadcrumb
              items={[
                { title: <a onClick={handleBackToList}>Tin tức</a> },
                { title: selectedArticle.category },
                { title: "Chi tiết bài viết" },
              ]}
              className="tintuc-breadcrumb"
            />

            <Space size="middle" wrap className="tintuc-detail-meta">
              <Tag color={selectedArticle.categoryColor} className="tintuc-detail-tag">
                {selectedArticle.category}
              </Tag>
              <Text type="secondary"><CalendarOutlined /> {selectedArticle.date}</Text>
              <Text type="secondary"><UserOutlined /> {selectedArticle.author}</Text>
              <Text type="secondary"><ClockCircleOutlined /> {selectedArticle.readTime}</Text>
            </Space>

            <Title level={1} className="tintuc-detail-title">
              {selectedArticle.title}
            </Title>

            <img
              src={selectedArticle.image}
              alt={selectedArticle.title}
              className="tintuc-detail-banner"
              onError={onImgError}
            />

            <div className="tintuc-highlight-box">
              <Text strong className="tintuc-highlight-heading">
                💡 Tóm tắt nội dung chính:
              </Text>
              <Paragraph className="tintuc-highlight-text">{selectedArticle.summary}</Paragraph>
            </div>

            {selectedArticle.content.map((sec, idx) => (
              <div key={idx} className="tintuc-section-block">
                <Title level={3} className="tintuc-section-title">{sec.heading}</Title>
                <Paragraph className="tintuc-section-text">{sec.text}</Paragraph>
              </div>
            ))}

            {selectedArticle.quote && (
              <div className="tintuc-quote-box">"{selectedArticle.quote}"</div>
            )}

            <Divider />

            <div className="tintuc-tags-row">
              <Text strong className="tintuc-tags-label">
                <TagsOutlined /> Từ khóa:
              </Text>
              {selectedArticle.tags.map((tag, i) => (
                <Tag key={i} color="default" className="tintuc-tag-chip">#{tag}</Tag>
              ))}
            </div>

            <div>
              <Title level={4} className="tintuc-related-title">Có thể bạn quan tâm</Title>
              <Row gutter={[16, 16]}>
                {NEWS_DATA.filter((n) => n.id !== selectedArticle.id)
                  .slice(0, 2)
                  .map((item) => (
                    <Col xs={24} sm={12} key={item.id}>
                      <Card
                        hoverable
                        size="small"
                        onClick={() => handleSelectArticle(item)}
                        className="tintuc-related-card"
                      >
                        <Text strong ellipsis className="tintuc-related-card-title">
                          {item.title}
                        </Text>
                        <Text type="secondary" className="tintuc-related-card-meta">
                          {item.date} • {item.readTime}
                        </Text>
                      </Card>
                    </Col>
                  ))}
              </Row>
            </div>

            <div className="tintuc-detail-footer">
              <Button type="primary" size="large" onClick={handleBackToList}>
                ← Quay lại danh sách tin tức
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <div className="tintuc-list-header">
              <Title level={2} className="tintuc-list-title">
                <ReadOutlined className="tintuc-title-icon" /> Tin Tức & Sự Kiện Bookstore
              </Title>
              <Paragraph type="secondary" className="tintuc-list-subtitle">
                Cập nhật những thông tin mới nhất về các hội sách, sự kiện ra mắt tác phẩm, xu hướng văn hóa đọc và chương trình khuyến mãi đặc biệt.
              </Paragraph>

              <Space wrap size="middle" className="tintuc-cat-space">
                {CATEGORIES.map((cat) => (
                  <Button
                    key={cat}
                    type={filterCategory === cat ? "primary" : "default"}
                    shape="round"
                    onClick={() => setFilterCategory(cat)}
                  >
                    {cat}
                  </Button>
                ))}
              </Space>
            </div>

            <Row gutter={[24, 24]}>
              {filteredNews.map((item) => (
                <Col xs={24} sm={12} lg={8} key={item.id}>
                  <Card
                    hoverable
                    className="tintuc-card"
                    cover={
                      <div className="tintuc-card-cover">
                        <img
                          alt={item.title}
                          src={item.image}
                          className="tintuc-card-image"
                          onError={onImgError}
                        />
                        <Tag color={item.categoryColor} className="tintuc-card-badge">
                          {item.category}
                        </Tag>
                      </div>
                    }
                    onClick={() => handleSelectArticle(item)}
                  >
                    <div className="tintuc-card-meta">
                      <span><CalendarOutlined /> {item.date}</span>
                      <span><ClockCircleOutlined /> {item.readTime}</span>
                    </div>

                    <Title level={4} className="tintuc-card-title" ellipsis={{ rows: 2 }}>
                      {item.title}
                    </Title>

                    <Paragraph type="secondary" ellipsis={{ rows: 3 }} className="tintuc-card-summary">
                      {item.summary}
                    </Paragraph>

                    <div className="tintuc-card-footer">
                      <Button type="link" className="tintuc-read-more-btn">
                        Đọc chi tiết →
                      </Button>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        )}
      </Content>
    </Layout>
  );
};

export default TinTuc;
