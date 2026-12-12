import React, { useState, useEffect, useMemo } from "react";
import {
  Table,
  Button,
  Typography,
  Space,
  Upload,
  message,
  Modal,
  Form,
  InputNumber,
  Select,
  Popconfirm,
  Tag,
  Alert,
  Row,
  Col,
  Card,
  Statistic,
  Tabs,
  Input,
} from "antd";
import {
  UploadOutlined,
  DownloadOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  DatabaseOutlined,
  ShopOutlined,
  WarningOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import * as XLSX from "xlsx";
import axiosClient from "../api/axiosClient";
import { ALL_HOME_BOOKS } from "../constants/booksData";
import "../styles/adminkho.css";

const { Title, Text } = Typography;

// Dữ liệu sách dự phòng phong phú đảm bảo luôn đối soát được tên sách
const FALLBACK_SACH_DATA = ALL_HOME_BOOKS;

const FALLBACK_CHINHANH_DATA = [
  { id: 1, ten_chi_nhanh: "Bookstore TP. Hồ Chí Minh" },
  { id: 2, ten_chi_nhanh: "Bookstore Chi nhánh Quận 1" },
];

const AdminKho = () => {
  const [khoList, setKhoList] = useState([]);
  const [sachList, setSachList] = useState(FALLBACK_SACH_DATA);
  const [chinhanhList, setChinhanhList] = useState(FALLBACK_CHINHANH_DATA);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form] = Form.useForm();

  // State phục vụ modal xem trước & kiểm tra dữ liệu từ file Excel
  const [importedPreviewList, setImportedPreviewList] = useState([]);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isSavingImport, setIsSavingImport] = useState(false);
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [resKho, resSach, resChinhanh] = await Promise.all([
        axiosClient.get("admin/ton-kho/").catch(() => ({ data: [] })),
        axiosClient.get("admin/sach/").catch(() => axiosClient.get("sach/")).catch(() => ({ data: [] })),
        axiosClient.get("admin/chi-nhanh/").catch(() => axiosClient.get("chi-nhanh/")).catch(() => ({ data: [] })),
      ]);

      const khoData = resKho.data.results ?? resKho.data ?? [];
      const sachData = resSach.data.results ?? resSach.data ?? [];
      const chinhanhData = resChinhanh.data.results ?? resChinhanh.data ?? [];

      setKhoList(Array.isArray(khoData) ? khoData : []);
      setSachList(Array.isArray(sachData) && sachData.length > 0 ? sachData : FALLBACK_SACH_DATA);
      setChinhanhList(Array.isArray(chinhanhData) && chinhanhData.length > 0 ? chinhanhData : FALLBACK_CHINHANH_DATA);
    } catch (err) {
      console.warn("Lỗi tải dữ liệu kho:", err);
    } finally {
      setLoading(false);
    }
  };

  // Mở modal thêm/sửa thủ công
  const showModal = (item = null) => {
    setEditingItem(item);
    form.resetFields();
    if (item) {
      form.setFieldsValue({
        sach: item.sach,
        chi_nhanh: item.chi_nhanh,
        so_luong_ton: item.so_luong_ton,
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (values) => {
    try {
      if (editingItem) {
        await axiosClient.put(`admin/ton-kho/${editingItem.id}/`, values);
        message.success("Cập nhật tồn kho thành công!");
      } else {
        await axiosClient.post("admin/ton-kho/", values);
        message.success("Thêm tồn kho thành công!");
      }
      setIsModalOpen(false);
      fetchAll();
    } catch (error) {
      const errDetail = error.response?.data;
      if (errDetail && JSON.stringify(errDetail).includes("unique")) {
        message.error("Sách này đã có tồn kho tại chi nhánh đó rồi!");
      } else {
        message.error("Lỗi khi lưu tồn kho!");
      }
    }
  };

  const handleDelete = async (id) => {
    try {
      await axiosClient.delete(`admin/ton-kho/${id}/`);
      message.success("Xóa thành công!");
      setKhoList((prev) => prev.filter((k) => k.id !== id));
    } catch {
      message.error("Không thể xóa mục này!");
    }
  };

  // Xuất file Excel dữ liệu tồn kho hiện tại
  const handleExportExcel = () => {
    const exportData = khoList.map((k) => ({
      ID: k.id,
      "Mã Sách": k.sach,
      "Tên Sách": k.ten_sach || `Sách #${k.sach}`,
      "Mã Chi Nhánh": k.chi_nhanh,
      "Chi Nhánh": k.ten_chi_nhanh || `CN #${k.chi_nhanh}`,
      "Số Lượng Tồn Kho": k.so_luong_ton,
    }));
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "TonKho");
    XLSX.writeFile(wb, "BaoCaoTonKho.xlsx");
    message.success("Xuất file Excel thành công!");
  };

  // Tải file Excel mẫu để người dùng điền
  const handleDownloadTemplate = () => {
    try {
      const link = document.createElement("a");
      link.href = "/MauNhapKho.xlsx";
      link.download = "MauNhapKho.xlsx";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      message.success("Đã tải xuống file Excel mẫu nhập kho thành công!");
    } catch {
      const sampleData = [
        {
          "Mã Sách": sachList[0]?.id || 1,
          "Tên Sách": sachList[0]?.tieu_de || "Mắt biếc",
          "Mã Chi Nhánh": chinhanhList[0]?.id || 1,
          "Tên Chi Nhánh": chinhanhList[0]?.ten_chi_nhanh || "Bookstore TP. Hồ Chí Minh",
          "Số Lượng Nhập": 50,
          "Đơn Giá Nhập (đ)": 75000,
          "Ghi Chú": "Nhập kho đợt mới",
        },
        {
          "Mã Sách": sachList[1]?.id || 2,
          "Tên Sách": sachList[1]?.tieu_de || "Đắc nhân tâm",
          "Mã Chi Nhánh": chinhanhList[1]?.id || 2,
          "Tên Chi Nhánh": chinhanhList[1]?.ten_chi_nhanh || "Bookstore Chi nhánh Quận 1",
          "Số Lượng Nhập": 30,
          "Đơn Giá Nhập (đ)": 60000,
          "Ghi Chú": "Bổ sung tồn kho",
        },
      ];
      const ws = XLSX.utils.json_to_sheet(sampleData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Mau_Nhap_Kho");
      XLSX.writeFile(wb, "MauNhapKho.xlsx");
      message.success("Đã tải xuống file Excel mẫu!");
    }
  };

  // BƯỚC 1: Đọc file Excel và đưa vào bảng xem trước để Admin kiểm tra
  const handleImportExcel = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const wb = XLSX.read(data, { type: "array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(ws);

        if (!json || json.length === 0) {
          message.warning("File Excel rỗng, không có dữ liệu!");
          return;
        }

        const defaultChiNhanhId = chinhanhList[0]?.id || 1;

        // Chuẩn hóa và mapping dữ liệu từ file Excel
        const parsedRows = json.map((row, index) => {
          // Lấy tất cả các keys của row để đối soát không phân biệt hoa thường hoặc khoảng trắng
          const keys = Object.keys(row);
          const findVal = (patterns) => {
            for (const p of patterns) {
              const matchedKey = keys.find((k) =>
                k.trim().toLowerCase().includes(p.toLowerCase()),
              );
              if (matchedKey && row[matchedKey] !== undefined) {
                return row[matchedKey];
              }
            }
            return null;
          };

          const id = findVal(["id"]);

          // Tìm mã sách: hỗ trợ "mã sách", "id sách", "sach_id", "sach"
          let rawSachId = findVal(["mã sách", "id sách", "sach_id", "sach"]);
          let sachId = rawSachId ? Number(rawSachId) : null;

          // Tìm tên sách: hỗ trợ "tên sách", "ten_sach", "tiêu đề", "tieu_de"
          const rawTenSach = findVal(["tên sách", "ten_sach", "tiêu đề", "tieu_de"]) || "";

          // Nếu có mã sách -> tìm tên sách theo mã
          let matchedSach = sachList.find((s) => Number(s.id) === Number(sachId));

          // Nếu chưa có mã sách hoặc chưa khớp -> thử tìm theo tên sách
          if (!matchedSach && rawTenSach) {
            matchedSach = sachList.find(
              (s) =>
                s.tieu_de?.trim().toLowerCase() === rawTenSach.trim().toLowerCase(),
            );
            if (matchedSach) {
              sachId = matchedSach.id;
            }
          }

          // Tìm mã chi nhánh
          let rawCNId = findVal(["mã chi nhánh", "mã cn", "chi_nhanh_id", "chi_nhanh"]);
          let chiNhanhId = rawCNId ? Number(rawCNId) : null;
          const rawTenCN = findVal(["chi nhánh", "ten_chi_nhanh", "tên chi nhánh"]) || "";

          let matchedCN = chinhanhList.find((c) => Number(c.id) === Number(chiNhanhId));
          if (!matchedCN && rawTenCN) {
            matchedCN = chinhanhList.find(
              (c) =>
                c.ten_chi_nhanh?.trim().toLowerCase() === rawTenCN.trim().toLowerCase(),
            );
            if (matchedCN) {
              chiNhanhId = matchedCN.id;
            }
          }
          if (!chiNhanhId) chiNhanhId = defaultChiNhanhId;
          if (!matchedCN) matchedCN = chinhanhList.find((c) => Number(c.id) === Number(chiNhanhId));

          // Tìm số lượng
          const rawSoLuong = findVal(["số lượng tồn", "số lượng", "so_luong_ton", "so_luong", "ton_kho"]);
          const soLuong = rawSoLuong !== null ? Number(rawSoLuong) : 0;

          // Tên hiển thị cuối cùng
          const finalTenSach = matchedSach
            ? matchedSach.tieu_de
            : rawTenSach || (sachId ? `Sách #${sachId}` : "Không xác định");

          const finalTenCN = matchedCN
            ? matchedCN.ten_chi_nhanh
            : rawTenCN || `Chi nhánh #${chiNhanhId}`;

          const isValid = !!sachId && soLuong >= 0;

          return {
            key: index,
            id: id ? Number(id) : null,
            sachId: sachId,
            tenSach: finalTenSach,
            chiNhanhId: chiNhanhId,
            tenChiNhanh: finalTenCN,
            soLuong: soLuong,
            status: isValid ? "Hợp lệ" : "Thiếu thông tin sách",
          };
        });

        setImportedPreviewList(parsedRows);
        setIsPreviewModalOpen(true);
        message.info(
          `Đã đọc ${parsedRows.length} dòng từ file. Vui lòng kiểm tra lại trước khi lưu!`,
        );
      } catch (err) {
        console.error("Lỗi đọc file Excel:", err);
        message.error("Không thể đọc file Excel! Vui lòng kiểm tra lại định dạng.");
      }
    };
    reader.readAsArrayBuffer(file);
    return false; // Chặn upload tự động
  };

  // BƯỚC 2: Admin bấm "Xác nhận nhập kho" -> Gọi API lưu vào cơ sở dữ liệu
  const handleConfirmImport = async () => {
    if (importedPreviewList.length === 0) {
      message.warning("Không có dữ liệu để nhập!");
      return;
    }

    setIsSavingImport(true);
    let successCount = 0;
    let failCount = 0;

    for (const item of importedPreviewList) {
      let finalSachId = item.sachId;

      // Nếu trong hệ thống chưa có sách này hoặc chưa có ID, tự động tạo mới sách vào hệ thống
      if (!finalSachId || !sachList.some((s) => Number(s.id) === Number(finalSachId))) {
        try {
          const defaultDmId = 1;
          const resNewSach = await axiosClient.post("admin/sach/", {
            tieu_de: item.tenSach || "Sách mới nhập kho",
            danh_muc: defaultDmId,
            mo_ta: `Sách được nhập tự động từ file Excel vào kho`,
            gia_ban: 150000,
            hinh_anh: "",
          });
          if (resNewSach.data?.id) {
            finalSachId = resNewSach.data.id;
          }
        } catch (errCreateSach) {
          console.warn("Không thể tự động tạo sách mới:", errCreateSach);
        }
      }

      if (!finalSachId) {
        failCount++;
        continue;
      }

      // TRƯỜNG HỢP 1: Có ID tồn kho sẵn -> Cập nhật số lượng
      if (item.id) {
        try {
          await axiosClient.patch(`admin/ton-kho/${item.id}/`, {
            so_luong_ton: item.soLuong,
          });
          successCount++;
          continue;
        } catch (e) {
          console.warn("Patch theo ID lỗi, thử kiểm tra theo sách + chi nhánh...");
        }
      }

      // TRƯỜNG HỢP 2: Kiểm tra xem đã có tồn kho của (sách, chi nhánh) này chưa
      const existing = khoList.find(
        (k) =>
          Number(k.sach) === Number(finalSachId) &&
          Number(k.chi_nhanh) === Number(item.chiNhanhId),
      );

      if (existing) {
        // Cập nhật số lượng
        try {
          await axiosClient.patch(`admin/ton-kho/${existing.id}/`, {
            so_luong_ton: item.soLuong,
          });
          successCount++;
        } catch (e) {
          failCount++;
        }
      } else {
        // Tạo mới bản ghi tồn kho
        try {
          await axiosClient.post("admin/ton-kho/", {
            sach: finalSachId,
            chi_nhanh: item.chiNhanhId,
            so_luong_ton: item.soLuong,
          });
          successCount++;
        } catch (e) {
          failCount++;
        }
      }
    }

    setIsSavingImport(false);
    setIsPreviewModalOpen(false);

    if (successCount > 0) {
      message.success(
        `Nhập kho thành công: ${successCount} món đã được thêm/cập nhật vào hệ thống!`,
      );
    }
    if (failCount > 0) {
      message.warning(`${failCount} dòng bị lỗi hoặc thiếu mã sách hợp lệ!`);
    }

    fetchAll(); // Tải lại danh sách kho hàng mới nhất
  };

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 60 },
    {
      title: "Tên Sách",
      dataIndex: "ten_sach",
      key: "ten_sach",
      render: (val, r) => val || `Sách #${r.sach}`,
    },
    {
      title: "Chi Nhánh",
      dataIndex: "ten_chi_nhanh",
      key: "ten_chi_nhanh",
      render: (val, r) => val || `CN #${r.chi_nhanh}`,
    },
    {
      title: "Số Lượng Tồn",
      dataIndex: "so_luong_ton",
      key: "so_luong_ton",
      render: (val) => (
        <Tag color={val > 10 ? "success" : val > 0 ? "warning" : "error"}>
          {val} cuốn
        </Tag>
      ),
    },
    {
      title: "Hành Động",
      key: "action",
      width: 150,
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => showModal(record)}
          >
            Sửa
          </Button>
          <Popconfirm
            title="Xóa mục tồn kho này?"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button size="small" danger icon={<DeleteOutlined />}>
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // Các cột hiển thị trong Bảng Kiểm Tra (Modal Preview Excel)
  const previewColumns = [
    {
      title: "STT",
      key: "stt",
      width: 50,
      render: (_, __, index) => index + 1,
    },
    {
      title: "Mã Sách",
      dataIndex: "sachId",
      key: "sachId",
      width: 90,
      render: (val) =>
        val ? (
          <Tag color="blue">#{val}</Tag>
        ) : (
          <Tag color="red">Chưa có mã</Tag>
        ),
    },
    {
      title: "Tên Sách",
      dataIndex: "tenSach",
      key: "tenSach",
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: "Chi Nhánh",
      dataIndex: "tenChiNhanh",
      key: "tenChiNhanh",
    },
    {
      title: "Số Lượng Nhập",
      dataIndex: "soLuong",
      key: "soLuong",
      width: 130,
      render: (val) => (
        <Tag color="green" className="adminkho-qty-tag">
          {val} cuốn
        </Tag>
      ),
    },
    {
      title: "Trạng Thái Kiểm Tra",
      dataIndex: "status",
      key: "status",
      width: 160,
      render: (status) =>
        status === "Hợp lệ" ? (
          <Tag icon={<CheckCircleOutlined />} color="success">
            Hợp lệ
          </Tag>
        ) : (
          <Tag color="error">{status}</Tag>
        ),
    },
  ];

  // Tính toán Kho Tổng Hợp theo từng đầu sách (cộng dồn tất cả chi nhánh)
  const khoTongList = useMemo(() => {
    const map = new Map();
    khoList.forEach((k) => {
      const sId = Number(k.sach);
      if (!map.has(sId)) {
        map.set(sId, {
          sach: sId,
          ten_sach: k.ten_sach || `Sách #${sId}`,
          tong_ton: 0,
          chi_nhanh_list: [],
        });
      }
      const entry = map.get(sId);
      entry.tong_ton += Number(k.so_luong_ton || 0);
      entry.chi_nhanh_list.push({
        id: k.id,
        chi_nhanh: k.chi_nhanh,
        ten_chi_nhanh: k.ten_chi_nhanh || `CN #${k.chi_nhanh}`,
        so_luong_ton: Number(k.so_luong_ton || 0),
      });
    });

    const result = Array.from(map.values()).sort((a, b) => a.sach - b.sach);
    if (!searchText.trim()) return result;
    const lower = searchText.trim().toLowerCase();
    return result.filter(
      (item) =>
        item.ten_sach.toLowerCase().includes(lower) ||
        String(item.sach).includes(lower)
    );
  }, [khoList, searchText]);

  const filteredKhoChiNhanh = useMemo(() => {
    if (!searchText.trim()) return khoList;
    const lower = searchText.trim().toLowerCase();
    return khoList.filter(
      (k) =>
        (k.ten_sach || "").toLowerCase().includes(lower) ||
        (k.ten_chi_nhanh || "").toLowerCase().includes(lower) ||
        String(k.sach).includes(lower)
    );
  }, [khoList, searchText]);

  const totalSystemStock = useMemo(
    () => khoList.reduce((sum, k) => sum + Number(k.so_luong_ton || 0), 0),
    [khoList]
  );

  const lowStockBranchCount = useMemo(
    () => khoList.filter((k) => Number(k.so_luong_ton || 0) <= 10).length,
    [khoList]
  );

  const khoTongColumns = [
    {
      title: "Mã Sách",
      dataIndex: "sach",
      key: "sach",
      width: 90,
      render: (val) => <Tag color="blue">#{val}</Tag>,
    },
    {
      title: "Tên Sách",
      dataIndex: "ten_sach",
      key: "ten_sach",
      render: (val) => <Text strong>{val}</Text>,
    },
    {
      title: "Phân Bổ Tại Các Chi Nhánh",
      key: "chi_nhanh_list",
      render: (_, record) => (
        <Space wrap size={[6, 6]}>
          {record.chi_nhanh_list.map((cn) => (
            <Tag
              key={cn.id}
              color={cn.so_luong_ton > 10 ? "default" : cn.so_luong_ton > 0 ? "orange" : "red"}
            >
              {cn.ten_chi_nhanh}: <b>{cn.so_luong_ton}</b>
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      title: "Tổng Tồn Kho Hệ Thống",
      dataIndex: "tong_ton",
      key: "tong_ton",
      width: 180,
      align: "center",
      sorter: (a, b) => a.tong_ton - b.tong_ton,
      render: (val) => (
        <Tag
          color={val > 20 ? "success" : val > 0 ? "warning" : "error"}
          className="adminkho-total-tag"
        >
          {val} cuốn
        </Tag>
      ),
    },
  ];

  return (
    <div>
      <div className="adminkho-toolbar">
        <Title level={3} className="adminkho-title">
          🏭 Quản Lý Kho Tổng &amp; Tồn Kho Chi Nhánh
        </Title>
        <Space wrap>
          <Button
            icon={<PlusOutlined />}
            type="primary"
            onClick={() => showModal()}
          >
            Thêm tồn kho
          </Button>
          <Upload
            beforeUpload={handleImportExcel}
            showUploadList={false}
            accept=".xlsx,.xls"
          >
            <Button icon={<UploadOutlined />} className="adminkho-import-btn">
              Nhập từ Excel
            </Button>
          </Upload>
          <Button onClick={handleDownloadTemplate}>Tải file mẫu</Button>
          <Button
            type="default"
            icon={<DownloadOutlined />}
            onClick={handleExportExcel}
          >
            Xuất Excel
          </Button>
          <Button icon={<ReloadOutlined />} onClick={fetchAll}>
            Làm mới
          </Button>
        </Space>
      </div>

      {/* THỐNG KÊ KHO TỔNG */}
      <Row gutter={[16, 16]} className="adminkho-stats-row">
        <Col xs={24} sm={8}>
          <Card bordered={false} className="adminkho-stat-card-blue">
            <Statistic
              title="Tổng Đầu Sách Quản Lý"
              value={khoTongList.length}
              suffix="đầu sách"
              prefix={<ShopOutlined className="adminkho-stat-icon-blue" />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false} className="adminkho-stat-card-green">
            <Statistic
              title="Tổng Tồn Kho Toàn Hệ Thống (Kho Tổng)"
              value={totalSystemStock}
              suffix="cuốn"
              valueStyle={{ color: "#389e0d", fontWeight: "bold" }}
              prefix={<DatabaseOutlined className="adminkho-stat-icon-green" />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false} className="adminkho-stat-card-orange">
            <Statistic
              title="Chi Nhánh Sắp Hết Hàng (≤ 10 cuốn)"
              value={lowStockBranchCount}
              suffix="mục"
              valueStyle={{ color: lowStockBranchCount > 0 ? "#d4380d" : "#52c41a" }}
              prefix={<WarningOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Input
        placeholder="Tìm kiếm nhanh theo tên sách, mã sách hoặc chi nhánh..."
        prefix={<SearchOutlined />}
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        allowClear
        className="adminkho-search-input"
      />

      <Tabs
        defaultActiveKey="kho-tong"
        items={[
          {
            key: "kho-tong",
            label: `🏢 Kho Tổng Toàn Hệ Thống (${khoTongList.length} sách)`,
            children: (
              <Table
                dataSource={khoTongList}
                columns={khoTongColumns}
                rowKey="sach"
                loading={loading}
                pagination={{ pageSize: 15, showTotal: (t) => `Tổng ${t} đầu sách` }}
              />
            ),
          },
          {
            key: "chi-nhanh",
            label: `🏬 Chi Tiết Tồn Kho Theo Chi Nhánh (${filteredKhoChiNhanh.length} mục)`,
            children: (
              <Table
                dataSource={filteredKhoChiNhanh}
                columns={columns}
                rowKey="id"
                loading={loading}
                pagination={{ pageSize: 15, showTotal: (t) => `Tổng ${t} bản ghi` }}
              />
            ),
          },
        ]}
      />

      {/* MODAL 1: KIỂM TRA DỮ LIỆU ĐƯỢC NHẬP TỪ EXCEL */}
      <Modal
        title={
          <div className="adminkho-preview-title">
            📋 Kiểm Tra & Xác Nhận Dữ Liệu Nhập Từ File Excel
          </div>
        }
        open={isPreviewModalOpen}
        onCancel={() => setIsPreviewModalOpen(false)}
        width={850}
        footer={[
          <Button key="back" onClick={() => setIsPreviewModalOpen(false)}>
            Hủy bỏ
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={isSavingImport}
            icon={<CheckCircleOutlined />}
            onClick={handleConfirmImport}
            className="adminkho-confirm-btn"
          >
            Xác nhận nhập kho ({importedPreviewList.length} món)
          </Button>,
        ]}
      >
        <Alert
          message="Vui lòng kiểm tra kỹ danh sách sản phẩm bên dưới trước khi đồng ý nhập vào kho."
          description="Hệ thống đã tự động đối chiếu mã sách và chi nhánh. Những dòng hợp lệ sẽ được thêm mới hoặc cập nhật số lượng vào hệ thống."
          type="info"
          showIcon
          className="adminkho-alert"
        />

        <Table
          dataSource={importedPreviewList}
          columns={previewColumns}
          pagination={{ pageSize: 10, showTotal: (total) => `Tổng cộng: ${total} dòng` }}
          size="middle"
          bordered
        />
      </Modal>

      {/* MODAL 2: THÊM / SỬA THỦ CÔNG */}
      <Modal
        title={editingItem ? "Sửa tồn kho" : "Thêm tồn kho"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
        okText={editingItem ? "Lưu" : "Thêm"}
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="sach"
            label="Sách"
            rules={[{ required: true, message: "Vui lòng chọn sách!" }]}
          >
            <Select
              placeholder="Chọn sách"
              showSearch
              filterOption={(input, option) =>
                (option?.children ?? "")
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
              disabled={!!editingItem}
            >
              {sachList.map((s) => (
                <Select.Option key={s.id} value={s.id}>
                  {s.tieu_de}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="chi_nhanh"
            label="Chi nhánh"
            rules={[{ required: true, message: "Vui lòng chọn chi nhánh!" }]}
          >
            <Select placeholder="Chọn chi nhánh" disabled={!!editingItem}>
              {chinhanhList.map((cn) => (
                <Select.Option key={cn.id} value={cn.id}>
                  {cn.ten_chi_nhanh}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="so_luong_ton"
            label="Số lượng tồn kho"
            rules={[{ required: true, message: "Vui lòng nhập số lượng!" }]}
          >
            <InputNumber
              className="adminkho-qty-input"
              min={0}
              placeholder="Nhập số lượng"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminKho;
