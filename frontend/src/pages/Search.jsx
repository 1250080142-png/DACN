import React, { useState, useEffect, useMemo } from "react";
import {
  Layout,
  Input,
  Select,
  Radio,
  Card,
  Button,
  Tag,
  Row,
  Col,
  Empty,
  Typography,
  Badge,
  Space,
  Divider,
  Pagination,
  message,
  Dropdown,
  Spin,
} from "antd";
import {
  SearchOutlined,
  ShoppingCartOutlined,
  BookOutlined,
  UserOutlined,
  FileTextOutlined,
  LogoutOutlined,
  DownOutlined,
  FilterOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  EyeOutlined,
  InfoCircleOutlined,
  ReadOutlined,
  EnvironmentOutlined,
  ShoppingOutlined,
} from "@ant-design/icons";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ALL_HOME_BOOKS } from "../constants/booksData";
import axiosClient from "../api/axiosClient";
import "../styles/search.css";

const { Header, Content, Footer } = Layout;
const { Title, Text, Paragraph } = Typography;

// Danh sách các thể loại chuẩn
const CATEGORIES = [
  "Tất cả",
  "Chính trị - Xã hội",
  "Lịch sử - Tư liệu",
  "Y học - Cổ truyền",
  "Văn học - Lịch sử",
  "Báo chí - Truyền thông",
  "Văn hóa - Du lịch",
  "Công nghệ thông tin",
  "Kinh tế - Quản lý",
  "Kỹ năng sống",
  "Văn học nước ngoài",
];

// Danh sách nhà xuất bản chuẩn
const PUBLISHERS = [
  "Tất cả",
  "NXB Chính Trị Quốc Gia Sự Thật",
  "NXB Văn Hóa - Thông Tin",
  "NXB Y Học",
  "NXB Thế Giới",
  "NXB Đại Học Quốc Gia TP.HCM",
  "NXB Tổng Hợp TP.HCM",
  "NXB Khoa Học Kỹ Thuật",
  "NXB Thống Kê",
  "NXB Lao Động",
  "NXB Tổng Hợp",
  "NXB Hội Nhà Văn",
];

// Hàm chuẩn hóa chuỗi tiếng Việt (bỏ dấu) để tìm kiếm linh hoạt
const removeVietnameseTones = (str) => {
  if (!str) return "";
  let res = String(str).toLowerCase();
  res = res.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
  res = res.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
  res = res.replace(/ì|í|ị|ỉ|ĩ/g, "i");
  res = res.replace(/ò|ó|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
  res = res.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
  res = res.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
  res = res.replace(/đ/g, "d");
  res = res.replace(/\u0300|\u0301|\u0303|\u0309|\u0323/g, "");
  res = res.replace(/\u02C6|\u0306|\u031B/g, "");
  return res.trim();
};

const Search = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Đọc params từ URL
  const initialQuery = searchParams.get("q") || "";
  const initialType = searchParams.get("type") || "all";
  const initialCategory = searchParams.get("category") || "Tất cả";

  const [keyword, setKeyword] = useState(initialQuery);
  const [searchType, setSearchType] = useState(initialType);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedPublisher, setSelectedPublisher] = useState("Tất cả");
  const [priceRange, setPriceRange] = useState("all");
  const [sortBy, setSortBy] = useState("relevance");
  const [selectedBranch, setSelectedBranch] = useState("all");

  const [allBooks, setAllBooks] = useState(ALL_HOME_BOOKS);
  const [loading, setLoading] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const token = localStorage.getItem("access_token");
  const username = localStorage.getItem("username") || "Khách hàng";

  // Cập nhật số lượng giỏ hàng
  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const totalQty = cart.reduce((sum, item) => sum + Number(item.quantity || 1), 0);
    setCartCount(totalQty);
  };

  useEffect(() => {
    updateCartCount();
    fetchBackendBooks();
  }, []);

  // Lắng nghe thay đổi searchParams từ Header
  useEffect(() => {
    const q = searchParams.get("q") || "";
    const type = searchParams.get("type") || "all";
    const cat = searchParams.get("category") || "Tất cả";
    setKeyword(q);
    setSearchType(type);
    if (cat !== "Tất cả") setSelectedCategory(cat);
  }, [searchParams]);

  // Tải danh sách sách thực tế từ backend (ưu tiên ID & tồn kho thật từ CSDL)
  const fetchBackendBooks = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get("sach/").catch(() => ({ data: [] }));
      const backendData = res.data?.results || res.data || [];
      if (Array.isArray(backendData) && backendData.length > 0) {
        const merged = backendData.map((b) => {
          const matchedHome = ALL_HOME_BOOKS.find(
            (m) =>
              (m.tieu_de || "").trim().toLowerCase() ===
              (b.tieu_de || b.ten_sach || "").trim().toLowerCase()
          );
          return {
            id: b.id,
            tieu_de: b.tieu_de || b.ten_sach,
            gia_ban: Number(b.gia_ban || b.gia || 0),
            the_loai: matchedHome?.the_loai || b.ten_danh_muc || b.danh_muc_ten || b.the_loai || "Khác",
            tac_gia: matchedHome?.tac_gia || b.ten_tac_gia || b.tac_gia_ten || b.tac_gia || "Nhiều tác giả",
            nha_xuat_ban: matchedHome?.nha_xuat_ban || b.nha_xuat_ban || "NXB Tổng Hợp",
            hinh_anh:
              b.hinh_anh ||
              matchedHome?.hinh_anh ||
              "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80",
            mo_ta: b.mo_ta || matchedHome?.mo_ta || "",
            ton_kho: b.ton_kho !== undefined ? Number(b.ton_kho) : matchedHome?.ton_kho_mac_dinh || 20,
          };
        });

        ALL_HOME_BOOKS.forEach((hb) => {
          if (
            !merged.some(
              (m) =>
                (m.tieu_de || "").trim().toLowerCase() ===
                (hb.tieu_de || "").trim().toLowerCase()
            )
          ) {
            merged.push(hb);
          }
        });
        setAllBooks(merged);
      }
    } catch (err) {
      console.warn("Dùng danh sách sách nội bộ chuẩn:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user_role");
    localStorage.removeItem("is_staff");
    localStorage.removeItem("username");
    window.location.reload();
  };

  // Thêm sách vào giỏ hàng
  const handleAddToCart = (book) => {
    const stockAvailable =
      book.ton_kho !== undefined ? Number(book.ton_kho) : book.ton_kho_mac_dinh || 20;
    if (stockAvailable <= 0) {
      message.error(`Sách "${book.tieu_de || book.ten_sach}" hiện đã hết hàng trong kho!`);
      return;
    }

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existingIndex = cart.findIndex((item) => String(item.id) === String(book.id));

    if (existingIndex > -1) {
      if (cart[existingIndex].quantity + 1 > stockAvailable) {
        message.warning(`Kho chỉ còn tối đa ${stockAvailable} cuốn!`);
        cart[existingIndex].quantity = stockAvailable;
      } else {
        cart[existingIndex].quantity += 1;
      }
      cart[existingIndex].ton_kho = stockAvailable;
    } else {
      cart.push({
        id: book.id,
        ten_sach: book.tieu_de || book.ten_sach,
        gia: book.gia_ban || book.gia,
        hinh_anh: book.hinh_anh,
        quantity: 1,
        ton_kho: stockAvailable,
      });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    message.success(`Đã thêm "${book.tieu_de}" vào giỏ hàng!`);
  };

  // Xử lý trigger tìm kiếm mới
  const handleTriggerSearch = (val, typeVal) => {
    const q = val !== undefined ? val : keyword;
    const t = typeVal !== undefined ? typeVal : searchType;
    setSearchParams({ q, type: t, category: selectedCategory });
    setCurrentPage(1);
  };

  // Đặt lại bộ lọc
  const handleResetFilters = () => {
    setKeyword("");
    setSearchType("all");
    setSelectedCategory("Tất cả");
    setSelectedPublisher("Tất cả");
    setPriceRange("all");
    setSortBy("relevance");
    setSelectedBranch("all");
    setSearchParams({});
    setCurrentPage(1);
    message.info("Đã đặt lại tất cả bộ lọc tìm kiếm!");
  };

  // Bộ lọc dữ liệu đa tiêu chí
  const filteredBooks = useMemo(() => {
    let result = [...allBooks];

    // 1. Lọc theo từ khóa và searchType (hỗ trợ cả có dấu và không dấu tiếng Việt)
    if (keyword && keyword.trim() !== "") {
      const qLower = keyword.trim().toLowerCase();
      const qClean = removeVietnameseTones(qLower);

      const checkMatch = (fieldVal) => {
        if (!fieldVal) return false;
        const lower = String(fieldVal).toLowerCase();
        const clean = removeVietnameseTones(lower);
        return lower.includes(qLower) || clean.includes(qClean);
      };

      result = result.filter((book) => {
        const title = book.tieu_de || book.ten_sach || "";
        const author = book.tac_gia || "";
        const genre = book.the_loai || "";
        const publisher = book.nha_xuat_ban || "";

        if (searchType === "title") return checkMatch(title);
        if (searchType === "author") return checkMatch(author);
        if (searchType === "category") return checkMatch(genre);
        if (searchType === "publisher") return checkMatch(publisher);

        // searchType === "all"
        return (
          checkMatch(title) ||
          checkMatch(author) ||
          checkMatch(genre) ||
          checkMatch(publisher)
        );
      });
    }

    // 2. Lọc theo Thể loại chọn
    if (selectedCategory && selectedCategory !== "Tất cả") {
      const catClean = removeVietnameseTones(selectedCategory);
      result = result.filter((book) => {
        const genre = book.the_loai || "";
        return (
          genre.toLowerCase().includes(selectedCategory.toLowerCase()) ||
          removeVietnameseTones(genre).includes(catClean)
        );
      });
    }

    // 3. Lọc theo Nhà xuất bản chọn
    if (selectedPublisher && selectedPublisher !== "Tất cả") {
      const pubClean = removeVietnameseTones(selectedPublisher);
      result = result.filter((book) => {
        const pub = book.nha_xuat_ban || "";
        return (
          pub.toLowerCase().includes(selectedPublisher.toLowerCase()) ||
          removeVietnameseTones(pub).includes(pubClean)
        );
      });
    }

    // 4. Lọc theo Khoảng giá
    if (priceRange === "under100") {
      result = result.filter((b) => Number(b.gia_ban || b.gia || 0) < 100000);
    } else if (priceRange === "100to200") {
      result = result.filter((b) => {
        const p = Number(b.gia_ban || b.gia || 0);
        return p >= 100000 && p <= 200000;
      });
    } else if (priceRange === "above200") {
      result = result.filter((b) => Number(b.gia_ban || b.gia || 0) > 200000);
    }

    // 5. Sắp xếp kết quả
    if (sortBy === "priceAsc") {
      result.sort((a, b) => Number(a.gia_ban || a.gia || 0) - Number(b.gia_ban || b.gia || 0));
    } else if (sortBy === "priceDesc") {
      result.sort((a, b) => Number(b.gia_ban || b.gia || 0) - Number(a.gia_ban || a.gia || 0));
    } else if (sortBy === "titleAsc") {
      result.sort((a, b) => (a.tieu_de || "").localeCompare(b.tieu_de || ""));
    } else if (sortBy === "titleDesc") {
      result.sort((a, b) => (b.tieu_de || "").localeCompare(a.tieu_de || ""));
    }

    return result;
  }, [allBooks, keyword, searchType, selectedCategory, selectedPublisher, priceRange, sortBy]);

  // Phân trang
  const paginatedBooks = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredBooks.slice(startIndex, startIndex + pageSize);
  }, [filteredBooks, currentPage, pageSize]);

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
    { type: "divider" },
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

  return (
    <Layout className="search-layout">
      {/* ================= HEADER TRANG CHỦ ĐỒNG BỘ ================= */}
      <Header className="search-top-header">
        <div className="search-logo-wrap" onClick={() => navigate("/")}>
          <BookOutlined className="search-logo-icon" />
          <span className="search-logo-text">BOOKSTORE</span>
        </div>

        {/* THANH TÌM KIẾM TRÊN HEADER VỚI DROPDOWN CHỌN LOẠI */}
        <div className="search-header-bar">
          <Space.Compact className="search-header-compact">
            <Select
              value={searchType}
              onChange={(val) => {
                setSearchType(val);
                handleTriggerSearch(keyword, val);
              }}
              className="search-type-select"
              size="large"
              options={[
                { value: "all", label: "🔍 Tất cả" },
                { value: "title", label: "📖 Tên sách" },
                { value: "author", label: "✍️ Tác giả" },
                { value: "category", label: "🏷️ Thể loại" },
                { value: "publisher", label: "🏢 Nhà XB" },
              ]}
            />
            <Input.Search
              placeholder={
                searchType === "author"
                  ? "Tìm theo tác giả (Karl Marx, Dale Carnegie...)"
                  : searchType === "category"
                  ? "Tìm theo thể loại (Chính trị, Công nghệ...)"
                  : searchType === "publisher"
                  ? "Tìm theo NXB (NXB Trẻ, NXB Tổng Hợp...)"
                  : searchType === "title"
                  ? "Tìm theo tên sách..."
                  : "Tìm kiếm sách, tác giả, thể loại..."
              }
              allowClear
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              enterButton="Tìm kiếm"
              size="large"
              onSearch={(val) => handleTriggerSearch(val)}
            />
          </Space.Compact>
        </div>

        {/* CÁC NÚT ĐIỀU HƯỚNG TRÊN HEADER */}
        <Space size="middle">
          <Button
            type="text"
            className="search-nav-btn"
            icon={<InfoCircleOutlined />}
            onClick={() => navigate("/gioi-thieu")}
          >
            Giới thiệu
          </Button>
          <Button
            type="text"
            className="search-nav-btn"
            icon={<ReadOutlined />}
            onClick={() => navigate("/tin-tuc")}
          >
            Tin tức
          </Button>
          <Button
            type="text"
            className="search-nav-btn"
            icon={<EnvironmentOutlined />}
            onClick={() => navigate("/chi-nhanh")}
          >
            Chi nhánh
          </Button>
          <Badge count={cartCount} offset={[-5, 5]}>
            <Button
              type="text"
              className="search-nav-btn"
              icon={<ShoppingOutlined className="search-cart-icon" />}
              onClick={() => navigate("/gio-hang")}
            >
              Giỏ hàng
            </Button>
          </Badge>

          {token && (
            <Button
              type="text"
              className="search-nav-btn"
              icon={<FileTextOutlined />}
              onClick={() => navigate("/don-hang")}
            >
              Đơn hàng
            </Button>
          )}

          {token ? (
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Button type="primary" icon={<UserOutlined />}>
                <Space>
                  {username}
                  <DownOutlined className="search-user-arrow" />
                </Space>
              </Button>
            </Dropdown>
          ) : (
            <>
              <Button
                type="primary"
                icon={<UserOutlined />}
                onClick={() => navigate("/login")}
              >
                Đăng nhập
              </Button>
              <Button ghost onClick={() => navigate("/dang-ky")}>
                Đăng ký
              </Button>
            </>
          )}
        </Space>
      </Header>

      {/* ================= BANNER GIỚI THIỆU TÌM KIẾM ================= */}
      <div className="search-header-banner">
        <div className="search-banner-container">
          <Title level={2} className="search-banner-title">
            🔎 Tra Cứu & Tìm Kiếm Sách Toàn Diện
          </Title>
          <Paragraph className="search-banner-desc">
            Tìm kiếm theo Tên sách, Tác giả, Thể loại chuyên sâu, Nhà xuất bản và Mức giá phù hợp.
          </Paragraph>

          {/* GỢI Ý TỪ KHÓA NHANH */}
          <div className="search-suggestions-row">
            <span className="search-suggestions-label">Gợi ý nhanh:</span>
            {[
              { label: "Chính trị - Xã hội", type: "category", val: "Chính trị - Xã hội" },
              { label: "Công nghệ thông tin", type: "category", val: "Công nghệ thông tin" },
              { label: "Kỹ năng sống", type: "category", val: "Kỹ năng sống" },
              { label: "Đắc nhân tâm", type: "title", val: "Đắc nhân tâm" },
              { label: "Karl Marx", type: "author", val: "Karl Marx" },
              { label: "Dale Carnegie", type: "author", val: "Dale Carnegie" },
            ].map((sug, idx) => (
              <Tag
                key={idx}
                color="blue"
                className="search-suggestion-tag"
                onClick={() => {
                  setKeyword(sug.val);
                  setSearchType(sug.type);
                  handleTriggerSearch(sug.val, sug.type);
                }}
              >
                {sug.label}
              </Tag>
            ))}
          </div>
        </div>
      </div>

      {/* ================= NỘI DUNG TÌM KIẾM & BỘ LỌC ================= */}
      <Content className="search-content-container">
        <Row gutter={[24, 24]}>
          {/* CỘT TRÁI: BỘ LỌC TÌM KIẾM THEO LOẠI */}
          <Col xs={24} md={7} lg={6}>
            <Card
              className="search-filter-card"
              title={
                <div className="search-filter-header">
                  <span>
                    <FilterOutlined className="search-filter-icon" />
                    Bộ lọc nâng cao
                  </span>
                  <Button
                    type="link"
                    size="small"
                    icon={<ReloadOutlined />}
                    onClick={handleResetFilters}
                    className="search-reset-btn"
                  >
                    Đặt lại
                  </Button>
                </div>
              }
            >
              {/* 1. Lọc theo Thể loại */}
              <div className="search-filter-block">
                <Text strong className="search-filter-label">
                  🏷️ Thể Loại Sách
                </Text>
                <div className="search-cat-list">
                  {CATEGORIES.map((cat) => (
                    <div
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`search-cat-item ${selectedCategory === cat ? "active" : ""}`}
                    >
                      <span>{cat}</span>
                      {selectedCategory === cat && <CheckCircleOutlined className="search-cat-check" />}
                    </div>
                  ))}
                </div>
              </div>

              <Divider className="search-filter-divider" />

              {/* 2. Lọc theo Mức giá */}
              <div className="search-filter-block">
                <Text strong className="search-filter-label">
                  💰 Khoảng Giá
                </Text>
                <Radio.Group
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value)}
                  className="search-price-group"
                >
                  <Radio value="all">Tất cả mức giá</Radio>
                  <Radio value="under100">Dưới 100.000 đ</Radio>
                  <Radio value="100to200">100.000 đ - 200.000 đ</Radio>
                  <Radio value="above200">Trên 200.000 đ</Radio>
                </Radio.Group>
              </div>

              <Divider className="search-filter-divider" />

              {/* 3. Lọc theo Nhà xuất bản */}
              <div className="search-filter-block">
                <Text strong className="search-filter-label">
                  🏢 Nhà Xuất Bản
                </Text>
                <Select
                  value={selectedPublisher}
                  onChange={setSelectedPublisher}
                  className="search-full-select"
                  options={PUBLISHERS.map((p) => ({ value: p, label: p }))}
                />
              </div>

              <Divider className="search-filter-divider" />

              {/* 4. Lọc theo Chi nhánh có sẵn */}
              <div>
                <Text strong className="search-filter-label">
                  📍 Chi Nhánh Còn Hàng
                </Text>
                <Select
                  value={selectedBranch}
                  onChange={setSelectedBranch}
                  className="search-full-select"
                  options={[
                    { value: "all", label: "Tất cả chi nhánh" },
                    { value: "1", label: "Bookstore TP.HCM (Tân Phú)" },
                    { value: "2", label: "Bookstore Chi nhánh Quận 1" },
                  ]}
                />
              </div>
            </Card>
          </Col>

          {/* CỘT PHẢI: KẾT QUẢ TÌM KIẾM */}
          <Col xs={24} md={17} lg={18}>
            <Card className="search-results-card">
              {/* THANH ĐIỀU KHIỂN & SẮP XẾP */}
              <div className="search-results-toolbar">
                <div>
                  <span className="search-results-count-label">
                    Kết quả tìm kiếm:{" "}
                    <span className="search-results-count-num">{filteredBooks.length} cuốn sách</span>
                  </span>
                  {(keyword || selectedCategory !== "Tất cả" || priceRange !== "all") && (
                    <div className="search-active-tags">
                      {keyword && (
                        <Tag color="blue" closable onClose={() => setKeyword("")}>
                          Từ khóa: {keyword}
                        </Tag>
                      )}
                      {selectedCategory !== "Tất cả" && (
                        <Tag color="cyan" closable onClose={() => setSelectedCategory("Tất cả")}>
                          Thể loại: {selectedCategory}
                        </Tag>
                      )}
                      {priceRange !== "all" && (
                        <Tag color="orange" closable onClose={() => setPriceRange("all")}>
                          Giá: {priceRange === "under100" ? "< 100k" : priceRange === "100to200" ? "100k - 200k" : "> 200k"}
                        </Tag>
                      )}
                    </div>
                  )}
                </div>

                <div className="search-sort-wrap">
                  <span className="search-sort-label">Sắp xếp theo:</span>
                  <Select
                    value={sortBy}
                    onChange={setSortBy}
                    className="search-sort-select"
                    options={[
                      { value: "relevance", label: "Phù hợp nhất" },
                      { value: "priceAsc", label: "Giá: Thấp đến Cao" },
                      { value: "priceDesc", label: "Giá: Cao đến Thấp" },
                      { value: "titleAsc", label: "Tên sách: A -> Z" },
                      { value: "titleDesc", label: "Tên sách: Z -> A" },
                    ]}
                  />
                </div>
              </div>

              {/* LƯỚI DANH SÁCH SÁCH TÌM THẤY */}
              {loading ? (
                <div className="search-loading-wrap">
                  <Spin size="large" />
                  <div className="search-loading-text">Đang tải danh sách sách...</div>
                </div>
              ) : filteredBooks.length === 0 ? (
                <Empty
                  description={
                    <div>
                      <div className="search-empty-title">
                        Không tìm thấy sách nào phù hợp!
                      </div>
                      <div className="search-empty-subtitle">
                        Vui lòng thử tìm với từ khóa khác hoặc đặt lại bộ lọc.
                      </div>
                      <Button
                        type="primary"
                        onClick={handleResetFilters}
                        className="search-empty-btn"
                      >
                        Xem tất cả sách
                      </Button>
                    </div>
                  }
                  className="search-empty"
                />
              ) : (
                <>
                  <Row gutter={[16, 20]}>
                    {paginatedBooks.map((book) => {
                      const bookTitle = book.tieu_de || book.ten_sach || "Sách";
                      const bookPrice = Number(book.gia_ban || book.gia || 0);
                      const bookImage =
                        book.hinh_anh ||
                        "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80";

                      return (
                        <Col xs={24} sm={12} md={8} lg={6} key={book.id}>
                          <div className="search-book-card">
                            <div className="search-book-img-box">
                              <img
                                src={bookImage}
                                alt={bookTitle}
                                className="search-book-img"
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src =
                                    "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80";
                                }}
                              />
                              <Tag color="blue" className="search-book-tag">
                                {book.the_loai || "Sách hay"}
                              </Tag>
                            </div>

                            <div className="search-book-body">
                              <Text
                                strong
                                ellipsis
                                title={bookTitle}
                                className="search-book-title"
                                onClick={() => navigate(`/sach/${book.id}`)}
                              >
                                {bookTitle}
                              </Text>

                              <div className="search-book-author">
                                Tác giả: <b>{book.tac_gia || "Đang cập nhật"}</b>
                              </div>
                              <div className="search-book-publisher">
                                {book.nha_xuat_ban || "NXB Tổng Hợp"}
                              </div>

                              <div className="search-book-price-row">
                                <span className="search-book-price">
                                  {bookPrice.toLocaleString("vi-VN")} đ
                                </span>
                              </div>

                              <div className="search-book-actions">
                                <Button
                                  size="small"
                                  icon={<EyeOutlined />}
                                  onClick={() => navigate(`/sach/${book.id}`)}
                                  className="search-detail-btn"
                                >
                                  Chi tiết
                                </Button>
                                <Button
                                  type="primary"
                                  size="small"
                                  icon={<ShoppingCartOutlined />}
                                  onClick={() => handleAddToCart(book)}
                                  className="search-buy-btn"
                                >
                                  Mua
                                </Button>
                              </div>
                            </div>
                          </div>
                        </Col>
                      );
                    })}
                  </Row>

                  {/* PHÂN TRANG */}
                  {filteredBooks.length > pageSize && (
                    <div className="search-pagination-wrap">
                      <Pagination
                        current={currentPage}
                        pageSize={pageSize}
                        total={filteredBooks.length}
                        onChange={(page) => {
                          setCurrentPage(page);
                          window.scrollTo({ top: 380, behavior: "smooth" });
                        }}
                        showSizeChanger={false}
                      />
                    </div>
                  )}
                </>
              )}
            </Card>
          </Col>
        </Row>
      </Content>

      <Footer className="search-footer">
        <div>BOOKSTORE VIỆT NAM © 2026 - HỆ THỐNG NHÀ SÁCH TRỰC TUYẾN TOÀN QUỐC</div>
        <div className="search-footer-sub">
          CN1: 140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú | CN2: Số 40 Nguyễn Huệ, P. Bến Nghé, Q.1
        </div>
      </Footer>
    </Layout>
  );
};

export default Search;
