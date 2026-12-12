// Danh sách chuẩn toàn bộ sản phẩm xuất hiện trên Trang chủ khách hàng (Home.jsx)
// Đồng bộ 100% giữa Trang chủ Khách hàng, Chi tiết sách, Giỏ hàng, Thanh toán và Trang chủ Nhân viên (POS & Nhập Kho)

export const ALL_HOME_BOOKS = [
  {
    id: "sample_1",
    tieu_de: "Các Mác và tư bản - Trích tác phẩm kinh điển",
    gia_ban: 120000,
    gia_nhap: 78000,
    ton_kho_mac_dinh: 25,
    the_loai: "Chính trị - Xã hội",
    tac_gia: "Karl Marx",
    nha_xuat_ban: "NXB Chính Trị Quốc Gia Sự Thật",
    nam_xb: 2024,
    so_trang: 350,
    hinh_anh:
      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80",
    nhom: "Sách Mới Phát Hành",
    mo_ta:
      "Tác phẩm phân tích sâu sắc về giá trị kinh tế chính trị, hệ tư tưởng kinh điển và các nguyên lý tư bản chủ nghĩa.",
  },
  {
    id: "sample_2",
    tieu_de: "Cựu hoàng đế Bảo Đại qua một số tư liệu chưa công bố",
    gia_ban: 185000,
    gia_nhap: 120000,
    ton_kho_mac_dinh: 18,
    the_loai: "Lịch sử - Tư liệu",
    tac_gia: "Nhiều tác giả",
    nha_xuat_ban: "NXB Văn Hóa - Thông Tin",
    nam_xb: 2023,
    so_trang: 420,
    hinh_anh:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=80",
    nhom: "Sách Mới Phát Hành",
    mo_ta:
      "Tập hợp các tài liệu lịch sử quý giá về cuộc đời, sự nghiệp và những biến cố lịch sử xoay quanh Cựu hoàng Bảo Đại.",
  },
  {
    id: "sample_3",
    tieu_de: "Y gia tâm lĩnh - Chữa các chứng tạp bệnh và thương hàn",
    gia_ban: 210000,
    gia_nhap: 140000,
    ton_kho_mac_dinh: 30,
    the_loai: "Y học - Cổ truyền",
    tac_gia: "Hải Thượng Lãn Ông",
    nha_xuat_ban: "NXB Y Học",
    nam_xb: 2022,
    so_trang: 510,
    hinh_anh:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=80",
    nhom: "Sách Mới Phát Hành",
    mo_ta:
      "Cuốn sách y học cổ truyền trình bày các phương pháp chẩn đoán và điều trị bệnh lý tạp nhiễm.",
  },
  {
    id: "sample_4",
    tieu_de: "Hải cảng Viễn Đông",
    gia_ban: 145000,
    gia_nhap: 95000,
    ton_kho_mac_dinh: 15,
    the_loai: "Văn học - Lịch sử",
    tac_gia: "Jean Del Valle",
    nha_xuat_ban: "NXB Thế Giới",
    nam_xb: 2023,
    so_trang: 280,
    hinh_anh:
      "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=400&q=80",
    nhom: "Sách Mới Phát Hành",
    mo_ta:
      "Nghiên cứu về lịch sử phát triển giao thương và hàng hải tại các cảng biển khu vực Đông Nam Á.",
  },
  {
    id: "sample_5",
    tieu_de: "Làm báo thời đa nền tảng",
    gia_ban: 98000,
    gia_nhap: 62000,
    ton_kho_mac_dinh: 22,
    the_loai: "Báo chí - Truyền thông",
    tac_gia: "ThS. Nguyễn Văn A",
    nha_xuat_ban: "NXB Đại Học Quốc Gia TP.HCM",
    nam_xb: 2024,
    so_trang: 210,
    hinh_anh:
      "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=400&q=80",
    nhom: "Sách Mới Phát Hành",
    mo_ta:
      "Kỹ năng sáng tạo nội dung, làm báo chí truyền thông hiện đại trên các nền tảng số.",
  },
  {
    id: "sample_6",
    tieu_de: "Rạng rỡ thành phố Hồ Chí Minh",
    gia_ban: 160000,
    gia_nhap: 105000,
    ton_kho_mac_dinh: 40,
    the_loai: "Văn hóa - Du lịch",
    tac_gia: "UBND TP.HCM",
    nha_xuat_ban: "NXB Tổng Hợp TP.HCM",
    nam_xb: 2025,
    so_trang: 300,
    hinh_anh:
      "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=400&q=80",
    nhom: "Sách Mới Phát Hành",
    mo_ta:
      "Sách ảnh và tư liệu văn hóa lịch sử quá trình hình thành, phát triển thành phố mang tên Bác.",
  },
  {
    id: "sample_7",
    tieu_de: "Lập trình Web nâng cao với Django REST & React",
    gia_ban: 250000,
    gia_nhap: 165000,
    ton_kho_mac_dinh: 35,
    the_loai: "Công nghệ thông tin",
    tac_gia: "Nhan Phi Phố & Team IT",
    nha_xuat_ban: "NXB Khoa Học Kỹ Thuật",
    nam_xb: 2026,
    so_trang: 480,
    hinh_anh:
      "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80",
    nhom: "Sách Nổi Bật & Bán Chạy",
    mo_ta:
      "Hướng dẫn xây dựng hệ thống web toàn diện từ Backend Django đến Frontend React.",
  },
  {
    id: "sample_8",
    tieu_de: "Cấu trúc dữ liệu và giải thuật thực hành",
    gia_ban: 175000,
    gia_nhap: 115000,
    ton_kho_mac_dinh: 28,
    the_loai: "Công nghệ thông tin",
    tac_gia: "TS. Trần Văn B",
    nha_xuat_ban: "NXB Thống Kê",
    nam_xb: 2024,
    so_trang: 390,
    hinh_anh:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=400&q=80",
    nhom: "Sách Nổi Bật & Bán Chạy",
    mo_ta:
      "Giáo trình nền tảng về thuật toán, tối ưu hóa mã nguồn và cấu trúc dữ liệu cho lập trình viên.",
  },
  {
    id: "sample_9",
    tieu_de: "Thiết kế hệ thống thông tin quản lý ERP",
    gia_ban: 190000,
    gia_nhap: 125000,
    ton_kho_mac_dinh: 16,
    the_loai: "Kinh tế - Quản lý",
    tac_gia: "PGS.TS Lê Hoàng C",
    nha_xuat_ban: "NXB Lao Động",
    nam_xb: 2023,
    so_trang: 410,
    hinh_anh:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=400&q=80",
    nhom: "Sách Nổi Bật & Bán Chạy",
    mo_ta:
      "Phương pháp thiết kế và triển khai giải pháp quản trị doanh nghiệp tổng thể.",
  },
  {
    id: "sample_10",
    tieu_de: "Đắc nhân tâm - Nghệ thuật giao tiếp ứng xử",
    gia_ban: 88000,
    gia_nhap: 55000,
    ton_kho_mac_dinh: 60,
    the_loai: "Kỹ năng sống",
    tac_gia: "Dale Carnegie",
    nha_xuat_ban: "NXB Tổng Hợp",
    nam_xb: 2023,
    so_trang: 320,
    hinh_anh:
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80",
    nhom: "Sách Nổi Bật & Bán Chạy",
    mo_ta:
      "Cuốn sách phát triển bản thân kinh điển về ứng xử và thu phục lòng người.",
  },
  {
    id: "sample_11",
    tieu_de: "Nhà giả kim - Hành trình tìm lại chính mình",
    gia_ban: 79000,
    gia_nhap: 50000,
    ton_kho_mac_dinh: 55,
    the_loai: "Văn học nước ngoài",
    tac_gia: "Paulo Coelho",
    nha_xuat_ban: "NXB Hội Nhà Văn",
    nam_xb: 2023,
    so_trang: 228,
    hinh_anh:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=80",
    nhom: "Sách Nổi Bật & Bán Chạy",
    mo_ta:
      "Tiểu thuyết nổi tiếng thế giới về ước mơ, hoài bão và hành trình theo đuổi vận mệnh.",
  },
];

export const SAMPLE_BOOKS_MOI = ALL_HOME_BOOKS.slice(0, 6);
export const SAMPLE_BOOKS_NOI_BAT = ALL_HOME_BOOKS.slice(6);

export const DEFAULT_SUPPLIERS = [
  "NXB Trẻ",
  "NXB Kim Đồng",
  "Công ty CP Phát hành Sách Fahasa",
  "NXB Tổng Hợp TP. Hồ Chí Minh",
  "NXB Chính Trị Quốc Gia Sự Thật",
  "NXB Giáo Dục Việt Nam",
  "NXB Đại Học Quốc Gia TP.HCM",
];

// Hàm chuyển số thành chữ tiếng Việt (phục vụ in phiếu nhập kho và biên lai)
export const docSoThanhChu = (so) => {
  if (!so || isNaN(so) || so <= 0) return "Không đồng";
  const ChuSo = [
    " không ",
    " một ",
    " hai ",
    " ba ",
    " bốn ",
    " năm ",
    " sáu ",
    " bảy ",
    " tám ",
    " chín ",
  ];
  const Tien = ["", " nghìn", " triệu", " tỷ", " nghìn tỷ", " triệu tỷ"];

  let lan = 0;
  let i = 0;
  let soStr = Math.round(so).toString();
  let KetQua = "";
  let ViTri = [];

  if (soStr.length > 0) {
    let soConLai = soStr;
    while (soConLai.length > 0) {
      ViTri.push(soConLai.slice(-3));
      soConLai = soConLai.slice(0, -3);
    }
  }

  const DocSoBaChuSo = (baso) => {
    let tram = Math.floor(baso / 100);
    let chuc = Math.floor((baso % 100) / 10);
    let donvi = baso % 10;
    let k = "";
    if (tram === 0 && chuc === 0 && donvi === 0) return "";
    if (tram !== 0) {
      k += ChuSo[tram] + " trăm ";
      if (chuc === 0 && donvi !== 0) k += " linh ";
    }
    if (chuc !== 0 && chuc !== 1) {
      k += ChuSo[chuc] + " mươi";
      if (chuc === 0 && donvi !== 0) k = k + " linh ";
    }
    if (chuc === 1) k += " mười ";
    switch (donvi) {
      case 1:
        if (chuc !== 0 && chuc !== 1) {
          k += " mốt ";
        } else {
          k += ChuSo[donvi];
        }
        break;
      case 5:
        if (chuc === 0) {
          k += ChuSo[donvi];
        } else {
          k += " lăm ";
        }
        break;
      default:
        if (donvi !== 0) {
          k += ChuSo[donvi];
        }
        break;
    }
    return k;
  };

  for (i = ViTri.length - 1; i >= 0; i--) {
    lan = ViTri[i];
    let k = DocSoBaChuSo(parseInt(lan, 10));
    if (k !== "") KetQua += k + Tien[i];
  }

  KetQua = KetQua.trim().replace(/\s+/g, " ");
  if (KetQua.length > 0) {
    KetQua = KetQua.charAt(0).toUpperCase() + KetQua.slice(1) + " đồng chẵn.";
  }
  return KetQua;
};
