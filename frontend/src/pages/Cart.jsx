import React, { useState, useEffect } from "react";
import { Layout, Table, Button, InputNumber, Space, message, Card } from "antd";
import {
  DeleteOutlined,
  ShoppingCartOutlined,
  ArrowLeftOutlined,
  PlusOutlined,
  MinusOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import ClientHeader from "../components/clientHeader";
import axiosClient from "../api/axiosClient";
import "../styles/cart.css";

const { Content } = Layout;

const Cart = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const fetchCartAndStock = async () => {
      const savedCart = JSON.parse(localStorage.getItem("cart")) || [];

      try {
        const res = await axiosClient.get("sach/");
        const sachList = res.data.results || res.data;

        const mergedCart = savedCart.reduce((acc, current) => {
          const foundSach = Array.isArray(sachList)
            ? sachList.find(
                (s) =>
                  String(s.id) === String(current.id) ||
                  (s.tieu_de || "").trim().toLowerCase() ===
                    (current.ten_sach || current.tieu_de || "")
                      .trim()
                      .toLowerCase(),
              )
            : null;
          const resolvedId = foundSach ? foundSach.id : current.id;
          const realStock =
            foundSach?.ton_kho !== undefined
              ? Number(foundSach.ton_kho)
              : foundSach?.so_luong !== undefined
                ? Number(foundSach.so_luong)
                : current.ton_kho !== undefined
                  ? Number(current.ton_kho)
                  : 10;

          const existingIndex = acc.findIndex(
            (item) => String(item.id) === String(resolvedId),
          );
          if (existingIndex > -1) {
            const maxStock = acc[existingIndex].ton_kho;
            const newQty =
              acc[existingIndex].quantity + (current.quantity || 1);
            if (newQty > maxStock) {
              acc[existingIndex].quantity = maxStock;
            } else {
              acc[existingIndex].quantity = newQty;
            }
          } else {
            const initialQty = current.quantity || 1;
            acc.push({
              ...current,
              id: resolvedId,
              ten_sach:
                foundSach?.tieu_de || current.ten_sach || current.tieu_de,
              quantity:
                realStock > 0 ? Math.min(initialQty, realStock) : initialQty,
              gia: foundSach?.gia_ban || current.gia || current.gia_ban || 0,
              hinh_anh: foundSach?.hinh_anh || current.hinh_anh,
              ton_kho: realStock,
            });
          }
          return acc;
        }, []);

        setCartItems(mergedCart);
        localStorage.setItem("cart", JSON.stringify(mergedCart));
      } catch (err) {
        const fallbackCart = savedCart.map((item) => ({
          ...item,
          ton_kho: item.ton_kho !== undefined ? item.ton_kho : 10,
          gia: item.gia || item.gia_ban || 0,
        }));
        setCartItems(fallbackCart);
      }
    };

    fetchCartAndStock();
  }, []);

  const updateQuantity = (id, quantity) => {
    if (quantity < 1) return;

    const updated = cartItems.map((item) => {
      if (item.id === id) {
        const maxStock = item.ton_kho !== undefined ? item.ton_kho : 10;
        if (quantity > maxStock) {
          message.warning(
            `Số lượng trong kho chỉ còn lại ${maxStock} sản phẩm! Không thể đặt quá số lượng này.`,
          );
          return { ...item, quantity: maxStock };
        }
        return { ...item, quantity };
      }
      return item;
    });

    setCartItems(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
  };

  const removeItem = (id) => {
    const updated = cartItems.filter((item) => item.id !== id);
    setCartItems(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
    message.success("Đã xóa sản phẩm khỏi giỏ hàng");
  };

  const calculateTotal = () => {
    return cartItems.reduce((sum, item) => {
      const price = Number(item.gia || item.gia_ban || 0);
      const qty = Number(item.quantity || 0);
      return sum + price * qty;
    }, 0);
  };

  // CHỈ CHUYỂN HƯỚNG SANG TRANG THANH TOÁN (KHÔNG GỬI API TẠI ĐÂY)
  const handleCheckout = () => {
    if (cartItems.length === 0) {
      message.warning("Giỏ hàng của bạn đang trống!");
      return;
    }

    const token = localStorage.getItem("access_token");
    if (!token) {
      message.warning("Vui lòng đăng nhập để tiến hành đặt hàng!");
      navigate("/login");
      return;
    }

    // Chuyển hướng sang trang điền thông tin thanh toán
    navigate("/thanh-toan");
  };

  const columns = [
    {
      title: "Hình ảnh",
      dataIndex: "hinh_anh",
      key: "hinh_anh",
      width: 90,
      render: (img, record) => (
        <img
          src={img || "/books/default-book.png"}
          alt={record.ten_sach || record.tieu_de}
          className="cart-book-img"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src =
              "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=120&q=80";
          }}
        />
      ),
    },
    {
      title: "Tên sách",
      key: "ten_sach",
      render: (_, record) => record.ten_sach || record.tieu_de || "Sách",
    },
    {
      title: "Đơn giá",
      key: "gia",
      render: (_, record) => {
        const price = Number(record.gia || record.gia_ban || 0);
        return `${price.toLocaleString("vi-VN")} đ`;
      },
    },
    {
      title: "Số lượng",
      key: "quantity",
      render: (_, record) => {
        const maxStock = record.ton_kho !== undefined ? record.ton_kho : 10;
        return (
          <Space direction="vertical" size={2}>
            <Space size={4}>
              <Button
                size="small"
                icon={<MinusOutlined />}
                disabled={record.quantity <= 1}
                onClick={() => updateQuantity(record.id, record.quantity - 1)}
              />
              <InputNumber
                min={1}
                max={maxStock}
                value={record.quantity}
                className="cart-qty-input"
                onChange={(val) => updateQuantity(record.id, val || 1)}
              />
              <Button
                size="small"
                icon={<PlusOutlined />}
                disabled={record.quantity >= maxStock}
                onClick={() => updateQuantity(record.id, record.quantity + 1)}
              />
            </Space>
            <span className="cart-stock-hint">Kho: {maxStock}</span>
          </Space>
        );
      },
    },
    {
      title: "Thành tiền",
      key: "total",
      render: (_, record) => {
        const price = Number(record.gia || record.gia_ban || 0);
        const qty = Number(record.quantity || 0);
        return `${(price * qty).toLocaleString("vi-VN")} đ`;
      },
    },
    {
      title: "Hành động",
      key: "action",
      render: (_, record) => (
        <Button
          danger
          icon={<DeleteOutlined />}
          onClick={() => removeItem(record.id)}
        >
          Xóa
        </Button>
      ),
    },
  ];

  return (
    <Layout className="cart-layout">
      <ClientHeader
        cartCount={cartItems.reduce((sum, i) => sum + i.quantity, 0)}
      />

      <Content className="cart-content">
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate("/")}
          className="cart-back-btn"
        >
          Tiếp tục mua sắm
        </Button>

        <h2>Giỏ hàng của bạn</h2>

        <Table
          dataSource={cartItems}
          columns={columns}
          rowKey="id"
          pagination={false}
          className="cart-table"
        />

        {cartItems.length > 0 && (
          <Card className="cart-summary-card">
            <h3>
              Tổng cộng:{" "}
              <span className="cart-total-price">
                {calculateTotal().toLocaleString("vi-VN")} đ
              </span>
            </h3>
            <Button
              type="primary"
              size="large"
              icon={<ShoppingCartOutlined />}
              onClick={handleCheckout}
            >
              Tiến hành thanh toán
            </Button>
          </Card>
        )}
      </Content>
    </Layout>
  );
};

export default Cart;
