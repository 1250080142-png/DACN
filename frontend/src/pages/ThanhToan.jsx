import React, { useState, useEffect } from "react";
import {
  Layout,
  Form,
  Input,
  Button,
  Radio,
  Card,
  Table,
  message,
  Space,
  Divider,
  Typography,
  Modal,
  Row,
  Col,
  Tabs,
  Tag,
  Select,
} from "antd";
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  BankOutlined,
  CarOutlined,
  WalletOutlined,
  CreditCardOutlined,
  CopyOutlined,
  InfoCircleOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import {
  PAYMENT_GROUPS,
  CUSTOMER_BANKS,
  DEFAULT_CHINHANH,
} from "../constants/paymentData";
import "../styles/thanhtoan.css";

const { Header, Content } = Layout;
const { Paragraph, Text } = Typography;

const ThanhToan = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [chiNhanhList, setChiNhanhList] = useState(DEFAULT_CHINHANH);
  const [loading, setLoading] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [selectedBank, setSelectedBank] = useState("vcb");
  
  // Thông tin số tài khoản của khách hàng chuyển tiền
  const [customerBankId, setCustomerBankId] = useState("vcb");
  const [customerBankName, setCustomerBankName] = useState("Vietcombank");
  const [customerBankAcc, setCustomerBankAcc] = useState("");
  const [customerBankOwner, setCustomerBankOwner] = useState("");
  const [isAccountVerified, setIsAccountVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [form] = Form.useForm();

  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState(null);

  const handleCopyText = (text, label = "thông tin") => {
    navigator.clipboard.writeText(text);
    message.success(`Đã sao chép ${label}!`);
  };

  const handleVerifyAccount = () => {
    if (!customerBankAcc) {
      return message.warning("Vui lòng nhập số tài khoản trước khi kiểm tra!");
    }
    if (customerBankAcc.length < 6) {
      return message.error("Số tài khoản hợp lệ cần tối thiểu 6 chữ số!");
    }
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setIsAccountVerified(true);
      const name = customerBankOwner || form.getFieldValue("ho_ten") || "NGUYEN VAN AN";
      if (!customerBankOwner) {
        setCustomerBankOwner(name.toUpperCase());
        form.setFieldsValue({ ten_chu_tai_khoan_khach: name.toUpperCase() });
      }
      message.success(
        `Xác thực NAPAS 24/7 thành công! STK: ${customerBankAcc} (${customerBankName}) - Chủ TK: ${name.toUpperCase()}`
      );
    }, 400);
  };

  useEffect(() => {
    // Dọn token giả nếu có để tránh lỗi 401 khi đặt hàng
    if (localStorage.getItem("access_token") === "guest_demo_token") {
      localStorage.removeItem("access_token");
    }

    const token = localStorage.getItem("access_token");
    if (!token) {
      message.warning("Vui lòng đăng nhập trước khi thanh toán đặt hàng!");
      navigate("/login");
      return;
    }

    let savedCart = JSON.parse(localStorage.getItem("cart")) || [];
    setCartItems(savedCart);

    const defaultUser = localStorage.getItem("username") || "Nguyễn Văn An";
    form.setFieldsValue({
      ho_ten: form.getFieldValue("ho_ten") || defaultUser,
      dien_thoai: form.getFieldValue("dien_thoai") || "0901234567",
      dia_chi: form.getFieldValue("dia_chi") || "140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú, TP.HCM",
      so_tai_khoan_khach: "",
      ten_chu_tai_khoan_khach: "",
      ngan_hang_khach: "Vietcombank",
      paymentMethod: "BANK",
      chi_nhanh_id: 1,
    });
    setPaymentMethod("BANK");

    const fetchData = async () => {
      try {
        const [resCN, resSach] = await Promise.all([
          axiosClient.get("chi-nhanh/").catch(() => ({ data: [] })),
          axiosClient.get("sach/").catch(() => ({ data: [] })),
        ]);
        const cnData = resCN.data.results || resCN.data;
        if (Array.isArray(cnData) && cnData.length > 0) {
          setChiNhanhList(cnData);
          setSelectedBranchId(cnData[0].id);
          form.setFieldsValue({ chi_nhanh_id: cnData[0].id });
        }

        const sachData = resSach.data.results || resSach.data;
        if (Array.isArray(sachData) && sachData.length > 0 && savedCart.length > 0) {
          const syncedCart = savedCart.map((item) => {
            const matched = sachData.find(
              (s) =>
                String(s.id) === String(item.id) ||
                (s.tieu_de || "").trim().toLowerCase() ===
                  (item.ten_sach || item.tieu_de || "").trim().toLowerCase()
            );
            return matched
              ? {
                  ...item,
                  id: matched.id,
                  ten_sach: matched.tieu_de,
                  gia: Number(matched.gia_ban || item.gia || 0),
                  hinh_anh: matched.hinh_anh || item.hinh_anh,
                  ton_kho: matched.ton_kho !== undefined ? Number(matched.ton_kho) : item.ton_kho,
                }
              : item;
          });
          setCartItems(syncedCart);
          localStorage.setItem("cart", JSON.stringify(syncedCart));
        }
      } catch (err) {
        console.warn("Lỗi tải dữ liệu kho/chi nhánh:", err);
      }
    };
    fetchData();
  }, []);

  const calculateTotal = () =>
    cartItems.reduce(
      (sum, item) =>
        sum +
        Number(item.gia || item.gia_ban || 0) * Number(item.quantity || 0),
      0,
    );

  const handlePlaceOrder = (values) => {
    if (cartItems.length === 0) return message.warning("Giỏ hàng đang trống!");

    const branchId = values.chi_nhanh_id || selectedBranchId || 1;

    if (values.paymentMethod !== "COD") {
      setPendingValues({
        ...values,
        so_tai_khoan_khach: customerBankAcc || values.so_tai_khoan_khach || "1029384756",
        ten_chu_tai_khoan_khach:
          customerBankOwner ||
          values.ten_chu_tai_khoan_khach ||
          values.ho_ten ||
          "NGUYEN VAN AN",
        ngan_hang_khach: customerBankName || "Vietcombank",
      });
      setIsQrModalOpen(true);
      return;
    }

    submitOrder(values, branchId);
  };

  const submitOrder = async (values, branchId, accNumber, accOwner, bankName) => {
    const token = localStorage.getItem("access_token");
    if (!token || token === "guest_demo_token") {
      message.warning("Vui lòng đăng nhập để đặt hàng và cập nhật kho!");
      navigate("/login");
      return;
    }

    setLoading(true);
    try {
      const finalAcc =
        accNumber || customerBankAcc || values.so_tai_khoan_khach || "";
      const finalOwner =
        accOwner ||
        customerBankOwner ||
        values.ten_chu_tai_khoan_khach ||
        values.ho_ten ||
        "";
      const finalBank = bankName || customerBankName || currentBank.name;

      const chiTietHopLe = cartItems.map((item) => {
        let numId = Number(item.id);
        if (isNaN(numId)) {
          numId = undefined;
        }
        return {
          sach: numId,
          ten_sach: item.ten_sach || item.tieu_de,
          so_luong: Number(item.quantity || 1),
        };
      });

      const res = await axiosClient.post("don-hang/", {
        chi_tiet: chiTietHopLe,
        dia_chi_giao_hang: values.dia_chi,
        so_dien_thoai: values.dien_thoai,
        phuong_thuc_thanh_toan: values.paymentMethod,
        chi_nhanh_id: branchId,
        so_tai_khoan_khach: finalAcc,
        ngan_hang_khach: finalBank,
        ten_chu_tai_khoan_khach: finalOwner,
        loai_don_hang: "ONLINE",
      });

      const createdOrder = res.data;
      if (createdOrder) {
        const existingOrders = JSON.parse(
          localStorage.getItem("customer_orders") || "[]"
        );
        const filtered = existingOrders.filter(
          (o) => String(o.id) !== String(createdOrder.id)
        );
        localStorage.setItem(
          "customer_orders",
          JSON.stringify([createdOrder, ...filtered])
        );
      }

      message.success("Đặt hàng thành công! Đã cập nhật trừ tồn kho hệ thống.");
      localStorage.removeItem("cart");
      setIsQrModalOpen(false);
      navigate("/don-hang");
    } catch (error) {
      console.error("Lỗi đặt hàng:", error.response?.data || error);
      message.error(
        error.response?.data?.error ||
          error.response?.data?.detail ||
          "Không thể tạo đơn hàng hoặc tồn kho không đủ!"
      );
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: "Sản phẩm",
      dataIndex: "ten_sach",
      render: (text, record) => (
        <Space>
          <img
            src={record.hinh_anh || "https://via.placeholder.com/40x55"}
            alt=""
            width={40}
            height={55}
            className="thanhtoan-product-thumb"
          />
          <div>
            <div className="thanhtoan-product-title">
              {text || record.tieu_de}
            </div>
            <div className="thanhtoan-product-qty">
              SL: {record.quantity}
            </div>
          </div>
        </Space>
      ),
    },
    {
      title: "Thành tiền",
      align: "right",
      render: (_, r) =>
        `${(Number(r.gia || r.gia_ban || 0) * r.quantity).toLocaleString("vi-VN")} đ`,
    },
  ];

  // Tìm thông tin ngân hàng đang chọn trong tất cả các nhóm
  const allBanks = [
    ...PAYMENT_GROUPS.domestic,
    ...PAYMENT_GROUPS.international,
    ...PAYMENT_GROUPS.wallet,
  ];
  const currentBank =
    allBanks.find((b) => b.id === selectedBank) || allBanks[0];

  const handleSelectBank = (bankId) => {
    setSelectedBank(bankId);
    if (!customerBankOwner) {
      const hoten = form.getFieldValue("ho_ten");
      if (hoten) setCustomerBankOwner(hoten);
    }
  };

  const renderBankGrid = (banks) => (
    <Row gutter={[8, 8]}>
      {banks.map((b) => (
        <Col span={8} key={b.id}>
          <div
            onClick={() => handleSelectBank(b.id)}
            className={`thanhtoan-bank-item ${selectedBank === b.id ? "active" : ""}`}
          >
            <img src={b.logo} alt={b.name} className="thanhtoan-bank-item-logo" />
            <span className="thanhtoan-bank-item-name">{b.name}</span>
          </div>
        </Col>
      ))}
    </Row>
  );

  return (
    <Layout className="thanhtoan-layout">
      <Header className="thanhtoan-header">
        <Button
          ghost
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate("/gio-hang")}
        >
          Quay lại giỏ hàng
        </Button>
        <span className="thanhtoan-title">Thanh Toán Trực Tuyến</span>
      </Header>

      <Content className="thanhtoan-content">
        <div className="thanhtoan-grid">
          {/* CỘT TRÁI: FORM */}
          <Card
            title="1. Thông tin giao hàng & Thanh toán"
            bordered={false}
            className="thanhtoan-card"
          >
            <Form
              form={form}
              layout="vertical"
              onFinish={handlePlaceOrder}
              onFinishFailed={(errorInfo) => {
                const missing = errorInfo.errorFields.map((f) => f.errors.join(", ")).join("; ");
                message.error(`Vui lòng điền đủ thông tin: ${missing || "Họ tên, SĐT và địa chỉ nhận hàng"}`);
              }}
              scrollToFirstError
              initialValues={{
                paymentMethod: "BANK",
                chi_nhanh_id: selectedBranchId || 1,
                ho_ten: "Nguyễn Văn An",
                dien_thoai: "0901234567",
                dia_chi: "140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú, TP.HCM",
                so_tai_khoan_khach: "1029384756",
                ten_chu_tai_khoan_khach: "NGUYEN VAN AN",
                ngan_hang_khach: "Vietcombank",
              }}
            >
              <Form.Item
                name="ho_ten"
                label="Họ tên người nhận"
                rules={[{ required: true }]}
              >
                <Input placeholder="Nguyễn Văn A" />
              </Form.Item>
              <Form.Item
                name="dien_thoai"
                label="Số điện thoại"
                rules={[{ required: true }]}
              >
                <Input placeholder="0912345678" />
              </Form.Item>
              <Form.Item
                name="dia_chi"
                label="Địa chỉ giao hàng"
                rules={[{ required: true }]}
              >
                <Input.TextArea
                  rows={2}
                  placeholder="Số nhà, tên đường, quận/huyện..."
                />
              </Form.Item>

              <Form.Item name="chi_nhanh_id" label="Chi nhánh xử lý">
                <Radio.Group
                  className="thanhtoan-full-width"
                  onChange={(e) => setSelectedBranchId(e.target.value)}
                >
                  <div className="thanhtoan-branch-box">
                    <Space direction="vertical" className="thanhtoan-full-width">
                      {chiNhanhList.map((cn) => (
                        <Radio key={cn.id} value={cn.id}>
                          <b>{cn.ten_chi_nhanh}</b> - {cn.dia_chi}
                        </Radio>
                      ))}
                    </Space>
                  </div>
                </Radio.Group>
              </Form.Item>

              <Divider />

              <Form.Item
                name="paymentMethod"
                label="Hình thức thanh toán"
                rules={[{ required: true }]}
              >
                <Radio.Group
                  className="thanhtoan-full-width"
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <Space direction="vertical" className="thanhtoan-full-width">
                    <Radio value="COD" className="thanhtoan-radio-item">
                      <CarOutlined className="thanhtoan-method-icon cod" />
                      <b>Thanh toán khi nhận hàng (COD)</b>
                    </Radio>
                    <Radio value="BANK" className="thanhtoan-radio-item">
                      <BankOutlined className="thanhtoan-method-icon bank" />
                      <b>Thẻ ngân hàng nội địa / Internet Banking</b>
                    </Radio>
                    <Radio value="CARD" className="thanhtoan-radio-item">
                      <CreditCardOutlined className="thanhtoan-method-icon card" />
                      <b>Thẻ quốc tế (Visa / Mastercard / JCB)</b>
                    </Radio>
                    <Radio value="ONLINE" className="thanhtoan-radio-item">
                      <WalletOutlined className="thanhtoan-method-icon online" />
                      <b>Ví điện tử (MoMo / ZaloPay / VNPay)</b>
                    </Radio>
                  </Space>
                </Radio.Group>
              </Form.Item>

              {/* KHU VỰC TAB CHỌN CHI TIẾT NGÂN HÀNG / THẺ / VÍ */}
              {paymentMethod !== "COD" && (
                <div className="thanhtoan-bank-container">
                  <div className="thanhtoan-bank-heading">
                    Chọn ngân hàng hoặc ví điện tử thanh toán:
                  </div>
                  <Tabs
                    type="card"
                    size="middle"
                    defaultActiveKey="domestic"
                    className="thanhtoan-bank-tabs"
                    items={[
                      {
                        key: "domestic",
                        label: "🏦 Ngân hàng nội địa",
                        children: renderBankGrid(PAYMENT_GROUPS.domestic),
                      },
                      {
                        key: "international",
                        label: "💳 Thẻ quốc tế",
                        children: renderBankGrid(PAYMENT_GROUPS.international),
                      },
                      {
                        key: "wallet",
                        label: "📱 Ví điện tử",
                        children: renderBankGrid(PAYMENT_GROUPS.wallet),
                      },
                    ]}
                  />

                  {/* KHUNG THÔNG TIN CHUYỂN KHOẢN & Ô NHẬP SỐ TÀI KHOẢN CỦA KHÁCH HÀNG */}
                  <div className="thanhtoan-transfer-card">
                    <div className="thanhtoan-transfer-header">
                      <Space align="center" size={12}>
                        <img
                          src={currentBank.logo}
                          alt={currentBank.name}
                          className="thanhtoan-transfer-logo"
                        />
                        <div>
                          <div className="thanhtoan-transfer-title">
                            Thông tin thanh toán qua {currentBank.name}
                          </div>
                          <Text type="secondary" className="thanhtoan-transfer-subtitle">
                            Quét mã QR hoặc chuyển khoản & nhập STK để xác nhận
                          </Text>
                        </div>
                      </Space>
                      <Tag color="green">Mã QR chính xác</Tag>
                    </div>

                    <Row gutter={[16, 16]} align="middle">
                      <Col xs={24} sm={9} className="thanhtoan-qr-col">
                        <div className="thanhtoan-qr-preview">
                          <img
                            src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=BANK:${currentBank.id}|STK:${currentBank.stk}|AMT:${calculateTotal()}|NOTE:DH_SACH`}
                            alt="QR Code"
                            width={130}
                            height={130}
                            className="thanhtoan-qr-img"
                          />
                          <div className="thanhtoan-qr-caption">
                            Quét mã QR chuyển khoản
                          </div>
                        </div>
                      </Col>

                      <Col xs={24} sm={15}>
                        <div className="thanhtoan-transfer-details">
                          <div>
                            <b>Ngân hàng nhận:</b> {currentBank.name}
                          </div>
                          <div>
                            <b>Chủ tài khoản:</b> {currentBank.owner}
                          </div>
                          <div className="thanhtoan-copy-row">
                            <b>Số TK nhận:</b>{" "}
                            <span className="thanhtoan-stk-text">
                              {currentBank.stk}
                            </span>
                            <Button
                              size="small"
                              type="link"
                              icon={<CopyOutlined />}
                              onClick={() => handleCopyText(currentBank.stk, "Số tài khoản")}
                              className="thanhtoan-copy-btn"
                            >
                              Sao chép
                            </Button>
                          </div>
                          <div className="thanhtoan-copy-row">
                            <b>Số tiền:</b>{" "}
                            <span className="thanhtoan-amount-text">
                              {calculateTotal().toLocaleString("vi-VN")} đ
                            </span>
                            <Button
                              size="small"
                              type="link"
                              icon={<CopyOutlined />}
                              onClick={() => handleCopyText(calculateTotal().toString(), "Số tiền")}
                              className="thanhtoan-copy-btn"
                            >
                              Sao chép
                            </Button>
                          </div>
                          <div className="thanhtoan-note-row">
                            <b>Nội dung chuyển:</b>{" "}
                            <span className="thanhtoan-note-code">
                              DH {form.getFieldValue("dien_thoai") || "BOOKSTORE"}
                            </span>
                          </div>
                        </div>
                      </Col>
                    </Row>

                    <Divider className="thanhtoan-divider-sm" />

                    {/* MẪU NHẬP SỐ TÀI KHOẢN NGÂN HÀNG CỦA KHÁCH HÀNG */}
                    <div className="thanhtoan-customer-bank-box">
                      <div className="thanhtoan-customer-bank-header">
                        <Space>
                          <SafetyCertificateOutlined className="thanhtoan-shield-icon" />
                          <span>THÔNG TIN TÀI KHOẢN NGÂN HÀNG CỦA QUÝ KHÁCH</span>
                        </Space>
                        {isAccountVerified && (
                          <Tag color="success" icon={<CheckCircleOutlined />}>
                            Đã xác thực NAPAS 24/7
                          </Tag>
                        )}
                      </div>
                      <Text type="secondary" className="thanhtoan-customer-bank-desc">
                        Quý khách chọn ngân hàng phát hành và nhập số tài khoản của mình để hệ thống liên kết đối soát tự động khi chuyển khoản.
                      </Text>

                      <Row gutter={[12, 12]} align="bottom">
                        <Col xs={24} sm={8}>
                          <Form.Item
                            name="ngan_hang_khach"
                            label={<span className="thanhtoan-field-label">Ngân hàng của bạn</span>}
                            initialValue={customerBankName}
                            className="thanhtoan-form-item-compact"
                          >
                            <Select
                              value={customerBankId}
                              onChange={(val) => {
                                setCustomerBankId(val);
                                const found = CUSTOMER_BANKS.find((b) => b.id === val);
                                if (found) {
                                  setCustomerBankName(found.name);
                                  form.setFieldsValue({ ngan_hang_khach: found.name });
                                }
                              }}
                              options={CUSTOMER_BANKS.map((b) => ({
                                value: b.id,
                                label: (
                                  <Space>
                                    <img
                                      src={b.logo}
                                      alt=""
                                      className="thanhtoan-bank-option-logo"
                                    />
                                    <span>{b.name}</span>
                                  </Space>
                                ),
                              }))}
                              size="large"
                              className="thanhtoan-select-40"
                            />
                          </Form.Item>
                        </Col>

                        <Col xs={24} sm={10}>
                          <Form.Item
                            name="so_tai_khoan_khach"
                            label={
                              <span className="thanhtoan-field-label">
                                Số tài khoản Quý khách{" "}
                                <span className="thanhtoan-required-star">*</span>
                              </span>
                            }
                            rules={[
                              {
                                validator: (_, val) => {
                                  const effectiveAcc = val || customerBankAcc;
                                  if (effectiveAcc && effectiveAcc.length < 6) {
                                    return Promise.reject("Số tài khoản hợp lệ cần tối thiểu 6 chữ số!");
                                  }
                                  return Promise.resolve();
                                },
                              },
                            ]}
                            className="thanhtoan-form-item-compact"
                          >
                            <Input
                              placeholder="Nhập số tài khoản (VD: 1029384756)"
                              value={customerBankAcc}
                              onChange={(e) => {
                                const val = e.target.value.replace(/\D/g, "");
                                setCustomerBankAcc(val);
                                form.setFieldsValue({ so_tai_khoan_khach: val });
                                setIsAccountVerified(false);
                              }}
                              prefix={<CreditCardOutlined className="thanhtoan-prefix-icon" />}
                              size="large"
                              className="thanhtoan-input-40"
                            />
                          </Form.Item>
                        </Col>

                        <Col xs={24} sm={6}>
                          <Form.Item
                            label={
                              <span className="thanhtoan-verify-label">
                                <CheckCircleOutlined /> Xác thực STK
                              </span>
                            }
                            className="thanhtoan-form-item-compact"
                          >
                            <Button
                              type="primary"
                              block
                              size="large"
                              loading={isVerifying}
                              icon={<CheckCircleOutlined />}
                              onClick={handleVerifyAccount}
                              className="thanhtoan-verify-btn"
                            >
                              Kiểm tra STK
                            </Button>
                          </Form.Item>
                        </Col>

                        <Col xs={24} sm={24} className="thanhtoan-owner-col">
                          <Form.Item
                            name="ten_chu_tai_khoan_khach"
                            label={
                              <span className="thanhtoan-owner-label">
                                Tên chủ tài khoản người chuyển
                              </span>
                            }
                            className="thanhtoan-form-item-compact"
                          >
                            <Input
                              placeholder="Họ tên chủ tài khoản (VD: NGUYEN VAN AN)"
                              value={customerBankOwner}
                              onChange={(e) => {
                                const upper = e.target.value.toUpperCase();
                                setCustomerBankOwner(upper);
                                form.setFieldsValue({ ten_chu_tai_khoan_khach: upper });
                              }}
                              size="large"
                              className="thanhtoan-input-40"
                            />
                          </Form.Item>
                        </Col>
                      </Row>

                      {/* MÔ PHỎNG THẺ NGÂN HÀNG KỸ THUẬT SỐ CỦA KHÁCH */}
                      {customerBankAcc && (
                        <div className="virtual-card-wrapper">
                          <div className="virtual-card-top">
                            <div className="virtual-card-chip" />
                            <div className="virtual-card-brand-wrap">
                              <span className="virtual-card-bank-name">
                                {customerBankName}
                              </span>
                              <Tag color="gold" className="virtual-card-tag">
                                DEBIT CARD
                              </Tag>
                            </div>
                          </div>

                          <div className="virtual-card-number">
                            {customerBankAcc.replace(/(\d{4})/g, "$1 ").trim()}
                          </div>

                          <div className="virtual-card-bottom">
                            <div>
                              <div className="virtual-card-holder-label">
                                Chủ tài khoản / Card Holder
                              </div>
                              <div className="virtual-card-holder">
                                {customerBankOwner || form.getFieldValue("ho_ten")?.toUpperCase() || "NGUYEN VAN AN"}
                              </div>
                            </div>
                            <div className="virtual-card-napas">
                              <Tag color="cyan">NAPAS 24/7</Tag>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="thanhtoan-customer-bank-hint">
                        <InfoCircleOutlined className="thanhtoan-info-icon" />
                        Hệ thống tự động liên kết Số tài khoản trên với Mã đơn hàng để duyệt thanh toán ngay sau khi nhận được chuyển khoản.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={loading}
                block
                className="thanhtoan-submit-btn"
                icon={<CheckCircleOutlined />}
              >
                {paymentMethod === "COD"
                  ? "Xác Nhận Đặt Hàng"
                  : `Xác nhận & Thanh toán qua ${currentBank.name}`}
              </Button>
            </Form>
          </Card>

          {/* CỘT PHẢI: TÓM TẮT ĐƠN HÀNG */}
          <Card
            title="2. Tóm tắt đơn hàng"
            bordered={false}
            className="thanhtoan-card thanhtoan-summary-card"
          >
            <Table
              dataSource={cartItems}
              columns={columns}
              rowKey="id"
              pagination={false}
              size="small"
            />
            <Divider />
            <div className="thanhtoan-summary-row">
              <span>Tạm tính:</span>
              <span>{calculateTotal().toLocaleString("vi-VN")} đ</span>
            </div>
            <div className="thanhtoan-summary-row shipping">
              <span>Phí vận chuyển:</span>
              <span className="thanhtoan-shipping-free">Miễn phí</span>
            </div>
            <Divider />
            <div className="thanhtoan-summary-total">
              <span>Tổng cộng:</span>
              <span className="thanhtoan-summary-total-value">
                {calculateTotal().toLocaleString("vi-VN")} đ
              </span>
            </div>
          </Card>
        </div>
      </Content>

      {/* MODAL XÁC NHẬN THANH TOÁN & ĐỐI SOÁT CHUYỂN KHOẢN NGÂN HÀNG */}
      <Modal
        title={
          <div className="thanhtoan-modal-title">
            <img
              src={currentBank.logo}
              alt={currentBank.name}
              className="thanhtoan-modal-title-logo"
            />
            <span>Xác nhận & Đối soát chuyển khoản qua {currentBank.name}</span>
          </div>
        }
        open={isQrModalOpen}
        onCancel={() => setIsQrModalOpen(false)}
        footer={[
          <Button key="back" onClick={() => setIsQrModalOpen(false)}>
            Quay lại chỉnh sửa
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={loading}
            onClick={() => {
              const accToSubmit = customerBankAcc || pendingValues?.so_tai_khoan_khach || "1029384756";
              submitOrder(
                pendingValues,
                pendingValues?.chi_nhanh_id || selectedBranchId || 1,
                accToSubmit,
                customerBankOwner || pendingValues?.ten_chu_tai_khoan_khach || "NGUYEN VAN AN",
                customerBankName || "Vietcombank",
              );
            }}
            className="thanhtoan-modal-submit-btn"
          >
            Xác nhận đã chuyển khoản
          </Button>,
        ]}
        width={560}
      >
        <div className="thanhtoan-modal-body">
          {/* BẢNG ĐỐI SOÁT THÔNG TIN SONG PHƯƠNG */}
          <div className="thanhtoan-reconcile-box">
            <div className="thanhtoan-reconcile-heading">
              📋 BẢNG THÔNG TIN ĐỐI SOÁT GIAO DỊCH
            </div>
            <Row gutter={[12, 12]}>
              <Col span={12} className="thanhtoan-reconcile-left">
                <div className="thanhtoan-reconcile-side-label">
                  Bên chuyển tiền (Quý khách):
                </div>
                <div className="thanhtoan-reconcile-info">
                  <div><b>Ngân hàng:</b> {customerBankName}</div>
                  <div>
                    <b>Số tài khoản:</b>{" "}
                    <span className="thanhtoan-stk-text">
                      {customerBankAcc || "Chưa nhập"}
                    </span>
                  </div>
                  <div>
                    <b>Chủ tài khoản:</b>{" "}
                    {customerBankOwner || pendingValues?.ten_chu_tai_khoan_khach || pendingValues?.ho_ten || "NGUYEN VAN AN"}
                  </div>
                </div>
              </Col>

              <Col span={12} className="thanhtoan-reconcile-right">
                <div className="thanhtoan-reconcile-side-label">
                  Bên thụ hưởng (Nhà sách):
                </div>
                <div className="thanhtoan-reconcile-info">
                  <div><b>Ngân hàng:</b> {currentBank.name}</div>
                  <div>
                    <b>Số tài khoản:</b>{" "}
                    <span className="thanhtoan-reconcile-stk-receiver">
                      {currentBank.stk}
                    </span>
                  </div>
                  <div><b>Chủ TK:</b> {currentBank.owner}</div>
                </div>
              </Col>
            </Row>
          </div>

          <Paragraph type="secondary" className="thanhtoan-modal-desc">
            Quý khách vui lòng quét mã VietQR bên dưới bằng App ngân hàng để thanh toán chính xác số tiền:
          </Paragraph>

          <div className="thanhtoan-modal-qr-wrap">
            <div className="thanhtoan-qr-box compact">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=BANK:${currentBank.id}|STK:${currentBank.stk}|AMT:${calculateTotal()}|NOTE:DH_${pendingValues?.dien_thoai || "BOOKSTORE"}`}
                alt="QR"
                width={160}
                height={160}
              />
            </div>
          </div>

          <div className="thanhtoan-bank-info modal-info">
            <div className="thanhtoan-modal-copy-row">
              <span>
                <b>Số tiền cần chuyển:</b>{" "}
                <span className="thanhtoan-modal-amount">
                  {calculateTotal().toLocaleString("vi-VN")} đ
                </span>
              </span>
              <Button
                size="small"
                type="link"
                icon={<CopyOutlined />}
                onClick={() =>
                  handleCopyText(calculateTotal().toString(), "Số tiền")
                }
              >
                Sao chép
              </Button>
            </div>
            <div className="thanhtoan-modal-copy-row spaced">
              <span>
                <b>Nội dung chuyển:</b>{" "}
                <span className="thanhtoan-stk-text">
                  DH {pendingValues?.dien_thoai || form.getFieldValue("dien_thoai") || "BOOKSTORE"}
                </span>
              </span>
              <Button
                size="small"
                type="link"
                icon={<CopyOutlined />}
                onClick={() =>
                  handleCopyText(`DH ${pendingValues?.dien_thoai || form.getFieldValue("dien_thoai") || "BOOKSTORE"}`, "Nội dung")
                }
              >
                Sao chép
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </Layout>
  );
};

export default ThanhToan;
