import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import BookDetail from "./pages/BookDetail";
import Cart from "./pages/Cart";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import AdminDanhMuc from "./pages/AdminDanhMuc";
import AdminSach from "./pages/AdminSach";
import AdminNguoiDung from "./pages/AdminNguoiDung";
import AdminDonHang from "./pages/AdminDonHang";
import AdminKho from "./pages/AdminKho";
import AdminDoanhThu from "./pages/AdminDoanhThu";
import ChiNhanh from "./pages/ChiNhanh";
import GioiThieu from "./pages/GioiThieu";
import ThanhToan from "./pages/ThanhToan";
import Register from "./pages/Register";
import TinTuc from "./pages/TinTuc";
import ForgotPassword from "./pages/ForgotPassword";
import DonHang from "./pages/DonHang";
import StaffDashboard from "./pages/StaffDashboard"; // Thêm import trang nhân viên POS
import Search from "./pages/Search"; // Trang tìm kiếm sách theo các loại
import ErrorBoundary from "./components/ErrorBoundary";

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
        {/* --- KHU VỰC KHÁCH HÀNG --- */}
        <Route path="/" element={<Home />} />
        <Route path="/sach/:id" element={<BookDetail />} />
        <Route path="/gio-hang" element={<Cart />} />
        <Route path="/don-hang" element={<DonHang />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dang-ky" element={<Register />} />
        <Route path="/quen-mat-khau" element={<ForgotPassword />} />
        <Route path="/gioi-thieu" element={<GioiThieu />} />
        <Route path="/tin-tuc" element={<TinTuc />} />
        <Route path="/chi-nhanh" element={<ChiNhanh />} />
        <Route path="/thanh-toan" element={<ThanhToan />} />
        <Route path="/search" element={<Search />} />
        <Route path="/seacrh" element={<Search />} />
        <Route path="/tim-kiem" element={<Search />} />

        {/* --- KHU VỰC NHÂN VIÊN (POS BÁN HÀNG TẠI QUẦY) --- */}
        <Route path="/staff" element={<StaffDashboard />} />

        {/* --- KHU VỰC QUẢN TRỊ ADMIN --- */}
        <Route path="/admin" element={<Admin />}>
          <Route index element={<Navigate to="danh-muc" replace />} />
          <Route path="danh-muc" element={<AdminDanhMuc />} />
          <Route path="sach" element={<AdminSach />} />
          <Route path="nguoi-dung" element={<AdminNguoiDung />} />
          <Route path="don-hang" element={<AdminDonHang />} />
          <Route path="kho" element={<AdminKho />} />
          <Route path="doanh-thu" element={<AdminDoanhThu />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </ErrorBoundary>
);
}

export default App;
