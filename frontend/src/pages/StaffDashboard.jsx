import React, { useState, useEffect } from "react";
import {
  Layout,
  Row,
  Col,
  Card,
  Button,
  Table,
  Input,
  InputNumber,
  Space,
  Typography,
  Radio,
  message,
  Divider,
  Tag,
  Modal,
  Badge,
  Select,
} from "antd";
import {
  ShoppingCartOutlined,
  DeleteOutlined,
  PlusOutlined,
  MinusOutlined,
  CheckCircleOutlined,
  SearchOutlined,
  ShopOutlined,
  LogoutOutlined,
  CopyOutlined,
  PrinterOutlined,
  FileExcelOutlined,
  ReloadOutlined,
  BankOutlined,
  CreditCardOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { ALL_HOME_BOOKS } from "../constants/booksData";
import { POS_BANKS } from "../constants/paymentData";
import {
  printPosReceipt,
  exportSingleInvoiceExcel,
  exportTodayOrdersExcel,
} from "../utils/posReceipt";
import "../styles/staff.css";

const { Header, Content } = Layout;
const { Text, Paragraph } = Typography;

const StaffDashboard = () => {
  const navigate = useNavigate();

  // Tab điều hướng chính
  const [activeTab, setActiveTab] = useState("pos"); // 'pos' | 'daily-sales'

  // Dữ liệu sách & kho - Đồng bộ trực tiếp với CSDL & tồn kho hệ thống Admin
  const [sachList, setSachList] = useState(ALL_HOME_BOOKS);
  const [filteredSach, setFilteredSach] = useState(ALL_HOME_BOOKS);
  const [tonKhoList, setTonKhoList] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [loading, setLoading] = useState(false);

  // Hóa đơn POS tạm tính
  const [invoiceItems, setInvoiceItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [customerCash, setCustomerCash] = useState(0);

  // Thông tin chuyển khoản tại quầy
  const [selectedBankId, setSelectedBankId] = useState("vcb");
  const [posCustomerBankAcc, setPosCustomerBankAcc] = useState("");
  const [posCustomerBankOwner, setPosCustomerBankOwner] = useState("");
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  // Danh sách đơn hàng bán tại quầy trong ngày
  const [todayOrders, setTodayOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [orderSearchKey, setOrderSearchKey] = useState("");
  const [orderPaymentFilter, setOrderPaymentFilter] = useState("ALL");

  // Thống kê doanh thu hôm nay
  const [todayStats, setTodayStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    cashRevenue: 0,
    transferRevenue: 0,
  });

  // Modal in & xuất hóa đơn bán lẻ
  const [receiptData, setReceiptData] = useState(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  const staffName = localStorage.getItem("username") || "Nhân viên thu ngân";
  const [branchesList, setBranchesList] = useState([
    {
      id: 1,
      ten_chi_nhanh: "Bookstore TP. Hồ Chí Minh",
      dia_chi: "140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú, TP.HCM",
      so_dien_thoai: "0901 234 567",
    },
    {
      id: 2,
      ten_chi_nhanh: "Bookstore Chi nhánh Quận 1",
      dia_chi: "Số 40 Nguyễn Huệ, P. Bến Nghé, Quận 1, TP.HCM",
      so_dien_thoai: "028 3822 5544",
    },
  ]);
  const [currentBranchId, setCurrentBranchId] = useState(1);
  const currentBranch =
    branchesList.find((b) => Number(b.id) === Number(currentBranchId)) || branchesList[0];

  const currentPosBank = POS_BANKS.find((b) => b.id === selectedBankId) || POS_BANKS[0];

  useEffect(() => {
    // Xóa cache tồn kho cũ để luôn đồng bộ chính xác 100% với kho hệ thống Admin
    localStorage.removeItem("bookstore_custom_stock");
    fetchData();
    fetchTodayOrders();
  }, []);

  useEffect(() => {
    fetchTodayOrders();
  }, [currentBranchId]);

  // Tải danh sách sách và tồn kho thực tế từ Backend Admin
  const fetchData = async () => {
    try {
      setLoading(true);
      const [resSach, resTK, resCN] = await Promise.all([
        axiosClient.get("sach/").catch(() => ({ data: [] })),
        axiosClient
          .get("ton-kho/")
          .catch(() => axiosClient.get("admin/ton-kho/"))
          .catch(() => ({ data: [] })),
        axiosClient.get("chi-nhanh/").catch(() => ({ data: [] })),
      ]);

      const sachData = resSach.data.results || resSach.data;
      let mergedBooks = [];
      if (Array.isArray(sachData) && sachData.length > 0) {
        mergedBooks = sachData.map((dbBook) => {
          const matchedHome = ALL_HOME_BOOKS.find(
            (b) =>
              b.tieu_de?.trim().toLowerCase() ===
              (dbBook.tieu_de || "").trim().toLowerCase()
          );
          return {
            ...matchedHome,
            ...dbBook,
            id: dbBook.id,
            tieu_de: dbBook.tieu_de,
            gia_ban: Number(dbBook.gia_ban || 0),
            hinh_anh: dbBook.hinh_anh || matchedHome?.hinh_anh || "",
          };
        });
        ALL_HOME_BOOKS.forEach((hb) => {
          if (
            !mergedBooks.some(
              (m) =>
                (m.tieu_de || "").trim().toLowerCase() ===
                (hb.tieu_de || "").trim().toLowerCase()
            )
          ) {
            mergedBooks.push(hb);
          }
        });
      } else {
        mergedBooks = [...ALL_HOME_BOOKS];
      }

      setSachList(mergedBooks);
      if (searchKey.trim()) {
        const lower = searchKey.toLowerCase();
        setFilteredSach(
          mergedBooks.filter((s) =>
            (s.tieu_de || s.ten_sach || "").toLowerCase().includes(lower)
          )
        );
      } else {
        setFilteredSach(mergedBooks);
      }

      const tkData = resTK.data.results || resTK.data;
      if (Array.isArray(tkData)) {
        setTonKhoList(tkData);
      }

      const cnData = resCN.data.results || resCN.data;
      if (Array.isArray(cnData) && cnData.length > 0) {
        setBranchesList(cnData);
      }
    } catch (error) {
      console.error("Lỗi tải dữ liệu POS:", error);
      message.error("Không thể tải danh sách sản phẩm hoặc tồn kho!");
    } finally {
      setLoading(false);
    }
  };

  // Tải các đơn hàng bán được tại quầy trong ngày
  const fetchTodayOrders = async (dateStr = selectedDate) => {
    try {
      setLoadingOrders(true);
      const res = await axiosClient
        .get(`don-hang/don_tai_quay/?ngay=${dateStr}`)
        .catch(async () => {
          return await axiosClient.get(`don-hang/?loai_don_hang=POS&ngay=${dateStr}`);
        })
        .catch(() => ({ data: [] }));

      let orders = [];
      if (res.data?.results) {
        orders = res.data.results;
      } else if (Array.isArray(res.data)) {
        orders = res.data.filter((d) => {
          const isPos = d.loai_don_hang === "POS" || d.dia_chi_giao_hang?.includes("quầy");
          const matchesDate = !dateStr || (d.ngay_dat && d.ngay_dat.startsWith(dateStr));
          return isPos && matchesDate;
        });
      }

      // Gộp các đơn hàng POS đã lưu trên máy
      const localPosOrders = JSON.parse(localStorage.getItem("pos_orders") || "[]");
      const filteredLocal = localPosOrders.filter((o) => {
        const matchesDate = !dateStr || (o.ngay_dat && o.ngay_dat.startsWith(dateStr));
        return matchesDate && Number(o.chi_nhanh_id) === Number(currentBranchId);
      });

      const allCombinedOrders = [...filteredLocal];
      orders.forEach((apiO) => {
        if (!allCombinedOrders.some((co) => String(co.id) === String(apiO.id))) {
          allCombinedOrders.push(apiO);
        }
      });

      setTodayOrders(allCombinedOrders);

      const totalRev = allCombinedOrders.reduce((sum, o) => sum + Number(o.tong_tien || 0), 0);
      const cashRev = allCombinedOrders
        .filter((o) => o.phuong_thuc_thanh_toan === "CASH")
        .reduce((sum, o) => sum + Number(o.tong_tien || 0), 0);
      const transRev = allCombinedOrders
        .filter((o) => o.phuong_thuc_thanh_toan !== "CASH")
        .reduce((sum, o) => sum + Number(o.tong_tien || 0), 0);

      setTodayStats({
        totalOrders: allCombinedOrders.length,
        totalRevenue: totalRev,
        cashRevenue: cashRev,
        transferRevenue: transRev,
      });
    } catch (error) {
      console.error("Lỗi tải đơn hàng tại quầy:", error);
    } finally {
      setLoadingOrders(false);
    }
  };

  const getBookName = (it) => {
    if (!it) return "Sách";
    if (it.ten_sach) return it.ten_sach;
    if (it.sach_info?.tieu_de) return it.sach_info.tieu_de;
    if (it.sach_detail?.ten_sach) return it.sach_detail.ten_sach;
    if (it.sach_detail?.tieu_de) return it.sach_detail.tieu_de;
    const bookId = it.sach || it.id;
    const found = (sachList || ALL_HOME_BOOKS).find(
      (b) => String(b.id) === String(bookId)
    );
    if (found) return found.tieu_de || found.ten_sach || "Sách";
    return `Sách #${bookId || ""}`;
  };

  const getStockForBook = (bookId, branchId = currentBranchId) => {
    const stockItem = tonKhoList.find(
      (tk) =>
        (String(tk.sach) === String(bookId) || Number(tk.sach) === Number(bookId)) &&
        Number(tk.chi_nhanh) === Number(branchId),
    );
    if (stockItem) return Number(stockItem.so_luong_ton || 0);

    const foundBook = sachList.find((b) => String(b.id) === String(bookId));
    if (foundBook?.ton_kho_chi_nhanh && foundBook.ton_kho_chi_nhanh[String(branchId)] !== undefined) {
      return Number(foundBook.ton_kho_chi_nhanh[String(branchId)]);
    }
    if (foundBook && !String(foundBook.id).startsWith("sample_")) {
      return 0;
    }

    const foundInHome = ALL_HOME_BOOKS.find((b) => String(b.id) === String(bookId));
    return foundInHome ? Number(foundInHome.ton_kho_mac_dinh || 0) : 0;
  };

  const handleSearch = (e) => {
    const key = e.target.value.toLowerCase();
    setSearchKey(key);
    const filtered = sachList.filter((s) =>
      (s.tieu_de || s.ten_sach || "").toLowerCase().includes(key),
    );
    setFilteredSach(filtered);
  };

  const handleAddProduct = (book) => {
    const maxStock = getStockForBook(book.id);
    if (maxStock <= 0) {
      message.error(`Sách "${book.tieu_de || book.ten_sach}" đã hết hàng trong kho!`);
      return;
    }

    const existingIndex = invoiceItems.findIndex((item) => item.id === book.id);
    const currentQtyInInvoice = existingIndex > -1 ? invoiceItems[existingIndex].quantity : 0;

    if (currentQtyInInvoice + 1 > maxStock) {
      message.warning(`Số lượng vượt quá tồn kho thực tế (${maxStock} cuốn)!`);
      return;
    }

    const price = Number(book.gia_ban || book.gia || 0);

    if (existingIndex > -1) {
      const updated = [...invoiceItems];
      updated[existingIndex].quantity += 1;
      setInvoiceItems(updated);
    } else {
      setInvoiceItems([
        ...invoiceItems,
        {
          id: book.id,
          ten_sach: book.tieu_de || book.ten_sach,
          gia: price,
          quantity: 1,
          hinh_anh: book.hinh_anh,
          ton_kho: maxStock,
        },
      ]);
    }
    message.success("Đã thêm vào hóa đơn tạm tính");
  };

  const updateQuantity = (id, delta) => {
    const updated = invoiceItems
      .map((item) => {
        if (item.id === id) {
          const newQty = item.quantity + delta;
          const maxStock = item.ton_kho !== undefined ? item.ton_kho : getStockForBook(id);

          if (newQty > maxStock) {
            message.warning(`Chỉ còn lại tối đa ${maxStock} cuốn trong kho!`);
            return { ...item, quantity: maxStock };
          }
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      })
      .filter(Boolean);
    setInvoiceItems(updated);
  };

  const removeItem = (id) => {
    setInvoiceItems(invoiceItems.filter((i) => i.id !== id));
  };

  const calculateTotal = () => {
    return invoiceItems.reduce((sum, item) => sum + item.gia * item.quantity, 0);
  };

  const totalAmount = calculateTotal();
  const changeAmount = customerCash > totalAmount ? customerCash - totalAmount : 0;

  const handleCheckoutInvoice = () => {
    if (invoiceItems.length === 0) {
      message.warning("Hóa đơn tạm tính đang trống!");
      return;
    }

    for (let item of invoiceItems) {
      const currentStock = getStockForBook(item.id);
      if (item.quantity > currentStock) {
        message.error(`Sản phẩm "${item.ten_sach}" chỉ còn ${currentStock} cuốn trong kho.`);
        return;
      }
    }

    if (paymentMethod === "CASH" && customerCash < totalAmount) {
      message.error("Số tiền khách đưa chưa đủ để thanh toán hóa đơn!");
      return;
    }

    if (paymentMethod === "BANK" || paymentMethod === "ONLINE") {
      setIsQrModalOpen(true);
      return;
    }

    submitOrderToBackend();
  };

  const submitOrderToBackend = async () => {
    try {
      setLoading(true);
      const chiTiet = invoiceItems.map((item) => {
        let numId = Number(item.id);
        if (isNaN(numId)) {
          numId = undefined;
        }
        return {
          sach: numId,
          ten_sach: item.ten_sach,
          so_luong: Number(item.quantity || 1),
        };
      });

      const orderData = {
        chi_tiet: chiTiet,
        phuong_thuc_thanh_toan: paymentMethod,
        dia_chi_giao_hang: "Bán trực tiếp tại quầy POS",
        so_dien_thoai: "0900000000",
        chi_nhanh_id: currentBranchId,
        loai_don_hang: "POS",
        trang_thai: "DELIVERED",
        so_tai_khoan_khach: paymentMethod !== "CASH" ? posCustomerBankAcc : "",
        ngan_hang_khach: paymentMethod !== "CASH" ? currentPosBank.name : "",
        ten_chu_tai_khoan_khach: paymentMethod !== "CASH" ? posCustomerBankOwner : "",
      };

      const res = await axiosClient.post("don-hang/", orderData);
      const createdOrder = res.data;

      message.success("Thanh toán thành công! Đã trừ tồn kho hệ thống.");
      setInvoiceItems([]);
      setCustomerCash(0);
      setPosCustomerBankAcc("");
      setPosCustomerBankOwner("");
      setIsQrModalOpen(false);

      // Tải lại tồn kho & danh sách đơn trực tiếp từ backend sau khi trừ kho thành công
      await Promise.all([fetchData(), fetchTodayOrders()]);

      // Tự động mở xem trước hóa đơn để in hoặc xuất
      setReceiptData(createdOrder);
      setIsReceiptModalOpen(true);
    } catch (error) {
      console.error("Lỗi thanh toán POS:", error.response?.data || error);
      message.error(
        error.response?.data?.error ||
          error.response?.data?.detail ||
          "Không thể lưu đơn hàng & trừ tồn kho! Vui lòng kiểm tra đăng nhập hoặc kết nối."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyText = (text) => {
    navigator.clipboard.writeText(text);
    message.success("Đã sao chép thành công!");
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // Kích hoạt in hóa đơn bằng phương thức trực tiếp qua iframe (100% không bị trang trắng)
  const triggerPrintReceipt = (customReceiptData) => {
    printPosReceipt({
      data: customReceiptData || receiptData,
      branchesList,
      currentBranchId,
      currentBranch,
      staffName,
      getBookName,
    });
  };

  // In hóa đơn
  const handlePrintReceipt = (order) => {
    setReceiptData(order);
    setIsReceiptModalOpen(true);
    setTimeout(() => {
      triggerPrintReceipt(order);
    }, 300);
  };

  // Xuất 1 hóa đơn lẻ ra file Excel
  const handleExportSingleInvoiceExcel = (order) => {
    if (!order) return;
    exportSingleInvoiceExcel({
      order,
      branchesList,
      currentBranchId,
      currentBranch,
      staffName,
      getBookName,
    });
    message.success(`Đã xuất hóa đơn #${order.id} ra file Excel thành công!`);
  };

  // Xuất toàn bộ danh sách đơn bán tại quầy trong ngày ra Excel
  const handleExportTodayOrdersExcel = () => {
    if (todayOrders.length === 0) {
      return message.warning("Chưa có đơn hàng nào bán tại quầy hôm nay để xuất!");
    }
    exportTodayOrdersExcel({
      todayOrders,
      selectedDate,
      staffName,
      getBookName,
    });
    message.success("Đã xuất danh sách đơn bán tại quầy hôm nay ra file Excel!");
  };

  // Bảng hóa đơn tạm tính
  const invoiceColumns = [
    {
      title: "Sản phẩm",
      dataIndex: "ten_sach",
      render: (val) => (
        <Text strong className="pos-invoice-item-name">
          {val}
        </Text>
      ),
    },
    {
      title: "SL",
      key: "quantity",
      width: 90,
      render: (_, record) => (
        <Space size={2}>
          <Button size="small" icon={<MinusOutlined />} onClick={() => updateQuantity(record.id, -1)} />
          <span className="pos-invoice-qty-val">{record.quantity}</span>
          <Button size="small" icon={<PlusOutlined />} onClick={() => updateQuantity(record.id, 1)} />
        </Space>
      ),
    },
    {
      title: "Tiền",
      key: "subtotal",
      align: "right",
      render: (_, record) => `${(record.gia * record.quantity).toLocaleString("vi-VN")} đ`,
    },
    {
      title: "",
      key: "action",
      width: 40,
      render: (_, record) => (
        <Button
          type="text"
          danger
          size="small"
          icon={<DeleteOutlined />}
          onClick={() => removeItem(record.id)}
        />
      ),
    },
  ];

  // Lọc danh sách đơn hàng hôm nay
  const filteredTodayOrders = todayOrders.filter((order) => {
    const matchSearch =
      orderSearchKey === "" ||
      String(order.id).includes(orderSearchKey) ||
      (order.chi_tiet || []).some((item) =>
        (item.ten_sach || "").toLowerCase().includes(orderSearchKey.toLowerCase()),
      );

    const matchPayment =
      orderPaymentFilter === "ALL" ||
      (orderPaymentFilter === "CASH" && order.phuong_thuc_thanh_toan === "CASH") ||
      (orderPaymentFilter === "BANK" && order.phuong_thuc_thanh_toan !== "CASH");

    return matchSearch && matchPayment;
  });

  const dailyStatCards = [
    {
      tone: "blue",
      label: "Tổng đơn tại quầy",
      value: `${todayStats.totalOrders} đơn`,
    },
    {
      tone: "red",
      label: "Tổng doanh thu hôm nay",
      value: `${todayStats.totalRevenue.toLocaleString("vi-VN")} đ`,
    },
    {
      tone: "green",
      label: "Thu tiền mặt tại quầy",
      value: `${todayStats.cashRevenue.toLocaleString("vi-VN")} đ`,
    },
    {
      tone: "purple",
      label: "Thu chuyển khoản / QR",
      value: `${todayStats.transferRevenue.toLocaleString("vi-VN")} đ`,
    },
  ];

  // Bảng danh sách đơn hàng bán tại quầy trong ngày
  const todayOrderColumns = [
    {
      title: "Mã Đơn",
      dataIndex: "id",
      key: "id",
      width: 90,
      render: (id) => <Tag color="blue" className="pos-order-id-tag">#{id}</Tag>,
    },
    {
      title: "Thời Gian",
      dataIndex: "ngay_dat",
      key: "ngay_dat",
      width: 140,
      render: (val) => (val ? new Date(val).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "—"),
    },
    {
      title: "Chi Tiết Sản Phẩm",
      key: "products",
      render: (_, record) => (
        <div>
          {(record.chi_tiet || []).map((item, idx) => (
            <div key={idx} className="pos-order-product-line">
              • <b>{getBookName(item)}</b> x <Tag color="default">{item.so_luong}</Tag>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: "Hình Thức Thanh Toán",
      key: "payment",
      width: 220,
      render: (_, record) => (
        <div>
          {record.phuong_thuc_thanh_toan === "CASH" ? (
            <Tag color="green">💵 Tiền mặt tại quầy</Tag>
          ) : (
            <div>
              <Tag color="cyan">🏦 Chuyển khoản {record.ngan_hang_khach || "QR"}</Tag>
              {record.so_tai_khoan_khach && (
                <div className="pos-order-bank-stk">
                  STK khách: <b>{record.so_tai_khoan_khach}</b>
                  {record.ten_chu_tai_khoan_khach ? ` (${record.ten_chu_tai_khoan_khach})` : ""}
                </div>
              )}
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Tổng Tiền",
      dataIndex: "tong_tien",
      key: "tong_tien",
      align: "right",
      width: 140,
      render: (val) => (
        <Text strong className="pos-order-total">
          {Number(val || 0).toLocaleString("vi-VN")} đ
        </Text>
      ),
    },
    {
      title: "Trạng Thái",
      dataIndex: "trang_thai",
      key: "trang_thai",
      width: 130,
      render: () => <Tag color="success">Đã hoàn thành</Tag>,
    },
    {
      title: "Thao Tác",
      key: "actions",
      width: 190,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="primary"
            size="small"
            icon={<PrinterOutlined />}
            onClick={() => handlePrintReceipt(record)}
            className="pos-btn-print"
          >
            In HĐ
          </Button>
          <Button
            size="small"
            icon={<FileExcelOutlined />}
            onClick={() => handleExportSingleInvoiceExcel(record)}
            className="pos-btn-excel"
          >
            Xuất Excel
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Layout className="pos-layout">
      {/* HEADER POS */}
      <Header className="pos-header">
        <Space size="middle" className="pos-header-group">
          <Space size="small" className="pos-brand">
            <ShopOutlined className="pos-brand-icon" />
            <span className="pos-brand-title">
              BOOKSTORE POS - Cổng Thu Ngân
            </span>
          </Space>

          {/* CHUYỂN TAB TRÊN HEADER */}
          <Radio.Group
            value={activeTab}
            onChange={(e) => {
              setActiveTab(e.target.value);
              if (e.target.value === "daily-sales") fetchTodayOrders();
            }}
            buttonStyle="solid"
            className="pos-tab-group"
          >
            <Radio.Button value="pos">
              <ShoppingCartOutlined /> Bán Hàng Tại Quầy (POS)
            </Radio.Button>
            <Radio.Button value="daily-sales">
              <Badge count={todayOrders.length} offset={[8, -2]} size="small">
                <span className="pos-tab-badge-label">
                  📋 Đơn Bán Tại Quầy Trong Ngày
                </span>
              </Badge>
            </Radio.Button>
          </Radio.Group>
        </Space>

        <Space size="small" className="pos-header-group">
          <Select
            value={currentBranchId}
            onChange={(val) => {
              setCurrentBranchId(val);
              const branchObj = branchesList.find((b) => Number(b.id) === Number(val));
              message.info(`Đã chọn chi nhánh làm việc: ${branchObj?.ten_chi_nhanh}`);
            }}
            className="pos-branch-select"
            options={branchesList.map((b) => ({
              value: b.id,
              label: `🏬 ${b.ten_chi_nhanh}`,
            }))}
          />
          <Tag color="blue" className="pos-cashier-tag">
            Thu ngân: <b>{staffName}</b>
          </Tag>
          <Button ghost icon={<LogoutOutlined />} onClick={handleLogout}>
            Đăng xuất
          </Button>
        </Space>
      </Header>

      <Content className="pos-content">
        {/* ======================= TAB 1: BÁN HÀNG TẠI QUẦY (POS) ======================= */}
        {activeTab === "pos" && (
          <Row gutter={20}>
            {/* CỘT TRÁI: SẢN PHẨM & TỒN KHO */}
            <Col xs={24} lg={15}>
              <Card
                title={
                  <div className="pos-card-title-row">
                    <span>📚 Danh mục sản phẩm trang chủ &amp; Tồn kho ({filteredSach.length} sản phẩm)</span>
                    <Button size="small" icon={<ReloadOutlined />} onClick={fetchData}>
                      Làm mới
                    </Button>
                  </div>
                }
                bordered={false}
                className="pos-panel-card"
              >
                <Input
                  placeholder="Tìm kiếm nhanh tên sách để thanh toán..."
                  prefix={<SearchOutlined />}
                  size="large"
                  value={searchKey}
                  onChange={handleSearch}
                  className="pos-search-input"
                  allowClear
                />

                <Row gutter={[12, 12]} className="pos-products-grid">
                  {filteredSach.map((book) => {
                    const stock = getStockForBook(book.id);
                    return (
                      <Col xs={12} sm={8} key={book.id}>
                        <Card
                          hoverable
                          onClick={() => handleAddProduct(book)}
                          className={`pos-book-card ${stock > 0 ? "" : "out-of-stock"}`}
                          cover={
                            <img
                              alt={book.tieu_de || book.ten_sach}
                              src={
                                book.hinh_anh ||
                                "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=200&q=80"
                              }
                              className="pos-book-cover"
                            />
                          }
                        >
                          <Text
                            strong
                            ellipsis
                            title={book.tieu_de || book.ten_sach}
                            className="pos-book-title"
                          >
                            {book.tieu_de || book.ten_sach}
                          </Text>
                          <div className="pos-book-footer">
                            <Text type="danger" className="pos-book-price">
                              {Number(book.gia_ban || book.gia || 0).toLocaleString("vi-VN")} đ
                            </Text>
                            <Tag
                              color={stock > 0 ? "success" : "error"}
                              className="pos-book-stock-tag"
                            >
                              {stock > 0 ? `Kho: ${stock}` : "Hết hàng"}
                            </Tag>
                          </div>
                        </Card>
                      </Col>
                    );
                  })}
                </Row>
              </Card>
            </Col>

            {/* CỘT PHẢI: HÓA ĐƠN TẠM TÍNH & THANH TOÁN */}
            <Col xs={24} lg={9}>
              <Card
                title="🛒 Hóa Đơn Bán Hàng Tại Quầy"
                bordered={false}
                className="pos-invoice-card"
              >
                <div className="pos-invoice-table-wrap">
                  <Table
                    dataSource={invoiceItems}
                    columns={invoiceColumns}
                    rowKey="id"
                    pagination={false}
                    size="small"
                    locale={{ emptyText: "Chưa có sản phẩm nào trong hóa đơn tạm tính" }}
                  />
                </div>

                <Divider className="pos-divider-compact" />

                {/* CHỌN HÌNH THỨC THANH TOÁN */}
                <div className="pos-payment-section">
                  <Text strong className="pos-payment-heading">
                    Phương thức thanh toán:
                  </Text>
                  <Radio.Group
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="pos-full-width"
                  >
                    <Space direction="vertical" className="pos-full-width">
                      <Radio value="CASH">💵 Tiền mặt tại quầy</Radio>
                      <Radio value="BANK">🏦 Chuyển khoản ngân hàng (QR Code)</Radio>
                      <Radio value="ONLINE">📱 Quẹt thẻ / Ví điện tử</Radio>
                    </Space>
                  </Radio.Group>
                </div>

                {/* THANH TOÁN TIỀN MẶT */}
                {paymentMethod === "CASH" && (
                  <div className="pos-cash-box">
                    <div className="pos-cash-row">
                      <Text strong>Tiền khách đưa:</Text>
                      <InputNumber
                        min={0}
                        value={customerCash}
                        onChange={(val) => setCustomerCash(val || 0)}
                        formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                        parser={(value) => value.replace(/\$\s?|(,*)/g, "")}
                        className="pos-cash-input"
                        size="small"
                        placeholder="Nhập số tiền..."
                      />
                    </div>
                    <div className="pos-cash-change-row">
                      <Text strong className="pos-cash-change-label">
                        Tiền thừa trả khách:
                      </Text>
                      <Text strong className="pos-cash-change-val">
                        {changeAmount.toLocaleString("vi-VN")} đ
                      </Text>
                    </div>
                  </div>
                )}

                {/* THANH TOÁN CHUYỂN KHOẢN (BANK) HOẶC VÍ ĐIỆN TỬ */}
                {paymentMethod !== "CASH" && (
                  <div className="pos-bank-box">
                    <div className="pos-bank-field">
                      <Text strong className="pos-bank-field-label">
                        Ngân hàng nhận chuyển khoản:
                      </Text>
                      <Select
                        value={selectedBankId}
                        onChange={setSelectedBankId}
                        className="pos-bank-select"
                        size="small"
                        options={POS_BANKS.map((b) => ({
                          value: b.id,
                          label: (
                            <div className="pos-bank-option">
                              <img
                                src={b.logo}
                                alt={b.name}
                                className="pos-bank-option-logo"
                              />
                              <span>
                                {b.name} - {b.stk}
                              </span>
                            </div>
                          ),
                        }))}
                      />
                    </div>

                    <div className="pos-bank-field-top">
                      <Text strong className="pos-bank-field-label">
                        Số tài khoản của khách hàng (người chuyển):
                      </Text>
                      <Input
                        placeholder="Nhập STK ngân hàng khách hàng..."
                        value={posCustomerBankAcc}
                        onChange={(e) => setPosCustomerBankAcc(e.target.value)}
                        size="small"
                        className="pos-bank-stk-input"
                        prefix={<CreditCardOutlined className="pos-prefix-bank-icon" />}
                      />
                    </div>
                  </div>
                )}

                {/* TỔNG TIỀN VÀ NÚT HOÀN TẤT */}
                <div className="pos-total-box">
                  <div className="pos-total-row">
                    <Text strong>Tổng thanh toán:</Text>
                    <Text type="danger" className="pos-total-value">
                      {totalAmount.toLocaleString("vi-VN")} đ
                    </Text>
                  </div>

                  <Button
                    type="primary"
                    size="large"
                    block
                    icon={<CheckCircleOutlined />}
                    loading={loading}
                    onClick={handleCheckoutInvoice}
                    className="pos-checkout-btn"
                  >
                    {paymentMethod === "CASH"
                      ? "Hoàn Tất Thanh Toán"
                      : `Hiện QR & Thu tiền (${currentPosBank.name})`}
                  </Button>
                </div>
              </Card>
            </Col>
          </Row>
        )}

        {/* ======================= TAB 2: ĐƠN BÁN TẠI QUẦY TRONG NGÀY ======================= */}
        {activeTab === "daily-sales" && (
          <div>
            {/* THỐNG KÊ DOANH THU TRONG NGÀY */}
            <Row gutter={[16, 16]} className="pos-stats-row">
              {dailyStatCards.map((stat) => (
                <Col xs={24} sm={6} key={stat.label}>
                  <Card bordered={false} className={`pos-stat-card ${stat.tone}`}>
                    <Text type="secondary">{stat.label}</Text>
                    <div className={`pos-stat-value ${stat.tone}`}>
                      {stat.value}
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>

            {/* THANH CÔNG CỤ TÌM KIẾM & XUẤT HÓA ĐƠN */}
            <Card bordered={false} className="pos-toolbar-card">
              <Row gutter={[12, 12]} justify="space-between" align="middle">
                <Col xs={24} sm={16}>
                  <Space wrap size="middle">
                    <Input
                      placeholder="Tìm kiếm theo mã đơn hoặc tên sách..."
                      prefix={<SearchOutlined />}
                      value={orderSearchKey}
                      onChange={(e) => setOrderSearchKey(e.target.value)}
                      className="pos-search-order-input"
                      allowClear
                    />

                    <Select
                      value={orderPaymentFilter}
                      onChange={setOrderPaymentFilter}
                      className="pos-filter-select"
                      options={[
                        { value: "ALL", label: "Tất cả phương thức" },
                        { value: "CASH", label: "💵 Chỉ tiền mặt" },
                        { value: "BANK", label: "🏦 Chỉ chuyển khoản" },
                      ]}
                    />

                    <Button
                      icon={<ReloadOutlined />}
                      onClick={() => fetchTodayOrders(selectedDate)}
                      loading={loadingOrders}
                    >
                      Làm mới
                    </Button>
                  </Space>
                </Col>

                <Col xs={24} sm={8} className="pos-export-col">
                  <Button
                    type="primary"
                    icon={<FileExcelOutlined />}
                    onClick={handleExportTodayOrdersExcel}
                    className="pos-btn-export-all"
                  >
                    Xuất Excel toàn bộ đơn hôm nay
                  </Button>
                </Col>
              </Row>
            </Card>

            {/* BẢNG CÁC ĐƠN HÀNG BÁN ĐƯỢC TẠI QUẦY TRONG NGÀY */}
            <Card
              bordered={false}
              className="pos-orders-card"
              title={
                <span>
                  📋 Danh sách các đơn bán được tại quầy ({filteredTodayOrders.length} đơn)
                </span>
              }
            >
              <Table
                dataSource={filteredTodayOrders}
                columns={todayOrderColumns}
                rowKey="id"
                loading={loadingOrders}
                pagination={{ pageSize: 10, showTotal: (t) => `Tổng cộng ${t} đơn hàng` }}
                locale={{ emptyText: "Chưa có đơn hàng nào bán tại quầy trong ngày hôm nay." }}
              />
            </Card>
          </div>
        )}
      </Content>

      {/* ======================= MODAL QR CHUYỂN KHOẢN TẠI QUẦY ======================= */}
      <Modal
        title={
          <div className="pos-qr-modal-title">
            <img
              src={currentPosBank.logo}
              alt={currentPosBank.name}
              className="pos-qr-modal-logo"
            />
            <span>Quét Mã QR Chuyển Khoản Tại Quầy ({currentPosBank.name})</span>
          </div>
        }
        open={isQrModalOpen}
        onCancel={() => setIsQrModalOpen(false)}
        footer={[
          <Button key="back" onClick={() => setIsQrModalOpen(false)}>
            Quay lại
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={loading}
            onClick={submitOrderToBackend}
            className="pos-qr-confirm-btn"
          >
            Xác nhận khách đã chuyển khoản thành công
          </Button>,
        ]}
        width={480}
      >
        <div className="pos-qr-modal-body">
          <Paragraph type="secondary" className="pos-qr-modal-desc">
            Mời khách hàng quét mã QR qua ứng dụng Ngân hàng / Ví điện tử:
          </Paragraph>

          <div className="pos-qr-modal-frame">
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=BANK:${currentPosBank.id}|STK:${currentPosBank.stk}|AMT:${totalAmount}|NOTE:BOOKSTORE_POS`}
              alt="QR Code"
              width={160}
              height={160}
            />
          </div>

          <div className="pos-qr-bank-info">
            <div>
              <b>Chủ tài khoản:</b> {currentPosBank.owner}
            </div>
            <div className="pos-qr-info-row">
              <span>
                <b>Số tài khoản nhận:</b>{" "}
                <span className="pos-qr-stk">
                  {currentPosBank.stk}
                </span>
              </span>
              <Button
                size="small"
                type="link"
                icon={<CopyOutlined />}
                onClick={() => handleCopyText(currentPosBank.stk)}
              >
                Sao chép
              </Button>
            </div>
            <div className="pos-qr-info-row">
              <span>
                <b>Số tiền thanh toán:</b>{" "}
                <span className="pos-qr-amount">
                  {totalAmount.toLocaleString("vi-VN")} đ
                </span>
              </span>
              <Button
                size="small"
                type="link"
                icon={<CopyOutlined />}
                onClick={() => handleCopyText(totalAmount.toString())}
              >
                Sao chép
              </Button>
            </div>
          </div>

          {/* Ô NHẬP SỐ TÀI KHOẢN CỦA KHÁCH HÀNG */}
          <div className="pos-qr-customer-box">
            <div className="pos-qr-customer-heading">
              💳 Nhập số tài khoản của khách hàng (đối soát):
            </div>
            <Input
              placeholder="Nhập STK ngân hàng khách hàng dùng chuyển..."
              value={posCustomerBankAcc}
              onChange={(e) => setPosCustomerBankAcc(e.target.value)}
              prefix={<BankOutlined className="pos-prefix-bank-icon" />}
              className="pos-qr-customer-input"
            />
            <Input
              placeholder="Tên chủ tài khoản người chuyển (tùy chọn)..."
              value={posCustomerBankOwner}
              onChange={(e) => setPosCustomerBankOwner(e.target.value)}
            />
          </div>
        </div>
      </Modal>

      {/* ======================= MODAL IN & XUẤT HÓA ĐƠN BÁN LẺ ======================= */}
      <Modal
        title={
          <div className="pos-receipt-modal-title">
            <PrinterOutlined className="pos-receipt-modal-icon" />
            Hóa Đơn Bán Lẻ Bán Hàng Tại Quầy #{receiptData?.id}
          </div>
        }
        open={isReceiptModalOpen}
        onCancel={() => setIsReceiptModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsReceiptModalOpen(false)}>
            Đóng
          </Button>,
          <Button
            key="export"
            icon={<FileExcelOutlined />}
            onClick={() => handleExportSingleInvoiceExcel(receiptData)}
            className="pos-btn-excel"
          >
            Xuất Excel
          </Button>,
          <Button
            key="print"
            type="primary"
            icon={<PrinterOutlined />}
            onClick={() => triggerPrintReceipt(receiptData)}
            className="pos-btn-print-modal"
          >
            In Hóa Đơn Ra Máy In / PDF
          </Button>,
        ]}
        width={500}
      >
        {receiptData && (
          <div id="printable-receipt" className="pos-receipt-box">
            <div className="pos-receipt-header">
              <div className="pos-receipt-shop">
                BOOKSTORE VIỆT NAM
              </div>
              <div className="pos-receipt-branch">
                {currentBranch?.ten_chi_nhanh || "Bookstore TP. Hồ Chí Minh"}
              </div>
              <div className="pos-receipt-sub">
                {currentBranch?.dia_chi || "140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú, TP.HCM"}
              </div>
              <div className="pos-receipt-sub">
                Hotline: {currentBranch?.so_dien_thoai || "0901 234 567"} - Website: bookstore.vn
              </div>
              <div className="pos-receipt-title">
                HÓA ĐƠN BÁN HÀNG TẠI QUẦY
              </div>
              <div className="pos-receipt-code">
                Số HĐ: <b>#{receiptData.id}</b>
              </div>
              <div className="pos-receipt-sub">
                Ngày bán: {new Date(receiptData.ngay_dat).toLocaleString("vi-VN")}
              </div>
              <div className="pos-receipt-sub">
                Thu ngân: <b>{staffName}</b>
              </div>
            </div>

            <table className="pos-receipt-table">
              <thead>
                <tr>
                  <th className="pos-receipt-col-name">Tên sách</th>
                  <th className="pos-receipt-col-qty">SL</th>
                  <th className="pos-receipt-col-price">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {(receiptData.chi_tiet || []).map((it, idx) => {
                  const qty = Number(it.so_luong || 1);
                  const price = Number(it.gia_mua || it.gia_sach || 0);
                  const bookName = getBookName(it);
                  return (
                    <tr key={idx}>
                      <td>{bookName}</td>
                      <td className="pos-receipt-cell-center">{qty}</td>
                      <td className="pos-receipt-cell-right">
                        {(qty * price).toLocaleString("vi-VN")} đ
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="pos-receipt-summary">
              <div className="pos-receipt-summary-row">
                <span>Tổng tiền hàng:</span>
                <span>{Number(receiptData.tong_tien || 0).toLocaleString("vi-VN")} đ</span>
              </div>
              <div className="pos-receipt-summary-row">
                <span>Khuyến mãi / Giảm giá:</span>
                <span>0 đ</span>
              </div>
              <div className="pos-receipt-total-row">
                <span>TỔNG THANH TOÁN:</span>
                <span className="pos-receipt-total-amount">
                  {Number(receiptData.tong_tien || 0).toLocaleString("vi-VN")} đ
                </span>
              </div>
              <div className="pos-receipt-meta-row">
                <span>Phương thức TT:</span>
                <b>
                  {receiptData.phuong_thuc_thanh_toan === "CASH"
                    ? "Tiền mặt tại quầy"
                    : `Chuyển khoản (${receiptData.ngan_hang_khach || "Ngân hàng"})`}
                </b>
              </div>
              {receiptData.so_tai_khoan_khach && (
                <div className="pos-receipt-meta-row compact">
                  <span>STK khách chuyển:</span>
                  <b>{receiptData.so_tai_khoan_khach}</b>
                </div>
              )}
            </div>

            <div className="pos-receipt-footer">
              <div className="pos-receipt-thanks">
                Cảm ơn Quý khách & Hẹn gặp lại!
              </div>
              <div className="pos-receipt-note">
                (Sách đã mua vui lòng đổi trả trong vòng 7 ngày kèm hóa đơn)
              </div>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
};

export default StaffDashboard;
