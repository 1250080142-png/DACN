import * as XLSX from "xlsx";

/**
 * In hóa đơn bán lẻ trực tiếp qua hidden iframe (tránh lỗi trang trắng trình duyệt).
 */
export function printPosReceipt({
  data,
  branchesList,
  currentBranchId,
  currentBranch,
  staffName,
  getBookName,
}) {
  if (!data) return;

  const branchInfo =
    branchesList.find(
      (b) => Number(b.id) === Number(data.chi_nhanh_xu_ly || currentBranchId)
    ) || currentBranch;

  let printFrame = document.getElementById("pos-receipt-print-frame");
  if (!printFrame) {
    printFrame = document.createElement("iframe");
    printFrame.id = "pos-receipt-print-frame";
    printFrame.style.position = "fixed";
    printFrame.style.right = "0";
    printFrame.style.bottom = "0";
    printFrame.style.width = "0";
    printFrame.style.height = "0";
    printFrame.style.border = "none";
    document.body.appendChild(printFrame);
  }

  const itemsHtml = (data.chi_tiet || [])
    .map((it) => {
      const qty = Number(it.so_luong || 1);
      const price = Number(it.gia_mua || it.gia_sach || 0);
      const bookName = getBookName(it);
      return `
        <tr>
          <td style="padding: 5px 2px; vertical-align: top; font-weight: 500;">${bookName}</td>
          <td style="padding: 5px 2px; text-align: center; vertical-align: top;">${qty}</td>
          <td style="padding: 5px 2px; text-align: right; vertical-align: top; white-space: nowrap;">${(qty * price).toLocaleString("vi-VN")} đ</td>
        </tr>
      `;
    })
    .join("");

  const isCash = data.phuong_thuc_thanh_toan === "CASH";
  const paymentMethodText = isCash
    ? "Tiền mặt tại quầy"
    : `Chuyển khoản (${data.ngan_hang_khach || "Ngân hàng"})`;

  const bankAccRow = data.so_tai_khoan_khach
    ? `<div style="display: flex; justify-content: space-between; margin-top: 3px; font-size: 11.5px;">
         <span>STK khách:</span>
         <b>${data.so_tai_khoan_khach}</b>
       </div>`
    : "";

  const orderDate = data.ngay_dat
    ? new Date(data.ngay_dat).toLocaleString("vi-VN")
    : new Date().toLocaleString("vi-VN");

  const receiptHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Hóa đơn bán lẻ #${data.id}</title>
        <style>
          @page { size: 80mm auto; margin: 4mm; }
          @media print { body { margin: 0; padding: 0; } }
          * { box-sizing: border-box; }
          body {
            font-family: 'Courier New', Courier, monospace, 'Segoe UI', Arial, sans-serif;
            color: #000;
            background: #fff;
            margin: 0;
            padding: 4px;
            font-size: 12px;
            line-height: 1.4;
          }
          .receipt-container { width: 100%; max-width: 76mm; margin: 0 auto; }
          .header { text-align: center; border-bottom: 1px dashed #000; padding-bottom: 8px; margin-bottom: 8px; }
          .shop-name { font-size: 15px; font-weight: bold; text-transform: uppercase; }
          .branch-name { font-size: 12px; font-weight: bold; margin-top: 2px; }
          .info-text { font-size: 10.5px; color: #222; margin-top: 1px; }
          .title { font-size: 14px; font-weight: bold; margin-top: 6px; letter-spacing: 0.5px; }
          .meta-row { font-size: 11px; color: #111; margin-top: 2px; }
          table { width: 100%; border-collapse: collapse; margin: 8px 0; font-size: 11.5px; }
          th { border-bottom: 1px solid #000; border-top: 1px solid #000; padding: 5px 2px; text-align: left; }
          td { border-bottom: 1px dotted #888; }
          .summary { border-top: 1px dashed #000; padding-top: 6px; margin-top: 6px; font-size: 12px; }
          .summary-row { display: flex; justify-content: space-between; margin-bottom: 3px; }
          .total-row { display: flex; justify-content: space-between; font-size: 14px; font-weight: bold; border-top: 1px dashed #000; padding-top: 5px; margin-top: 5px; }
          .footer { text-align: center; border-top: 1px dashed #000; padding-top: 8px; margin-top: 10px; font-size: 11px; color: #333; }
        </style>
      </head>
      <body>
        <div class="receipt-container">
          <div class="header">
            <div class="shop-name">BOOKSTORE VIỆT NAM</div>
            <div class="branch-name">${branchInfo?.ten_chi_nhanh || "Bookstore TP. Hồ Chí Minh"}</div>
            <div class="info-text">${branchInfo?.dia_chi || "140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú, TP.HCM"}</div>
            <div class="info-text">Hotline: ${branchInfo?.so_dien_thoai || "0901 234 567"} - Website: bookstore.vn</div>
            <div class="title">HÓA ĐƠN BÁN HÀNG TẠI QUẦY</div>
            <div class="meta-row">Số HĐ: <b>#${data.id}</b> | Ngày: ${orderDate}</div>
            <div class="meta-row">Thu ngân: <b>${staffName}</b></div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 50%;">Tên sách</th>
                <th style="width: 15%; text-align: center;">SL</th>
                <th style="width: 35%; text-align: right;">T.Tiền</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <div class="summary">
            <div class="summary-row">
              <span>Tổng tiền hàng:</span>
              <span>${Number(data.tong_tien || 0).toLocaleString("vi-VN")} đ</span>
            </div>
            <div class="summary-row">
              <span>Khuyến mãi / Giảm giá:</span>
              <span>0 đ</span>
            </div>
            <div class="total-row">
              <span>TỔNG THANH TOÁN:</span>
              <span>${Number(data.tong_tien || 0).toLocaleString("vi-VN")} đ</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 4px; font-size: 11.5px;">
              <span>Phương thức TT:</span>
              <b>${paymentMethodText}</b>
            </div>
            ${bankAccRow}
          </div>

          <div class="footer">
            <div style="font-style: italic; margin-bottom: 3px;">Cảm ơn Quý khách & Hẹn gặp lại!</div>
            <div>(Hóa đơn có giá trị đổi trả trong vòng 7 ngày)</div>
          </div>
        </div>
      </body>
    </html>
  `;

  const frameDoc = printFrame.contentWindow.document;
  frameDoc.open();
  frameDoc.write(receiptHtml);
  frameDoc.close();

  setTimeout(() => {
    try {
      printFrame.contentWindow.focus();
      printFrame.contentWindow.print();
    } catch (err) {
      console.error("Lỗi in trực tiếp qua iframe:", err);
      window.print();
    }
  }, 200);
}

/**
 * Xuất 1 hóa đơn lẻ ra file Excel.
 */
export function exportSingleInvoiceExcel({
  order,
  branchesList,
  currentBranchId,
  currentBranch,
  staffName,
  getBookName,
}) {
  if (!order) return;
  const branchInfo =
    branchesList.find(
      (b) => Number(b.id) === Number(order.chi_nhanh_xu_ly || currentBranchId)
    ) || currentBranch;

  const wsData = [
    ["NHÀ SÁCH BOOKSTORE VIỆT NAM"],
    [`Chi nhánh: ${branchInfo?.ten_chi_nhanh || "Bookstore TP. Hồ Chí Minh"} - Hotline: ${branchInfo?.so_dien_thoai || "0901 234 567"}`],
    [`Địa chỉ: ${branchInfo?.dia_chi || "140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú, TP.HCM"}`],
    [],
    ["HÓA ĐƠN BÁN HÀNG TẠI QUẦY (POS RECEIPT)"],
    [],
    ["Mã hóa đơn:", `#${order.id}`, "Ngày bán:", new Date(order.ngay_dat).toLocaleString("vi-VN")],
    ["Thu ngân:", staffName, "Khách hàng:", order.dia_chi_giao_hang || "Khách lẻ tại quầy"],
    [
      "Phương thức TT:",
      order.phuong_thuc_thanh_toan === "CASH"
        ? "Tiền mặt"
        : `Chuyển khoản (${order.ngan_hang_khach || "Ngân hàng"})`,
    ],
    order.so_tai_khoan_khach
      ? ["STK khách chuyển:", order.so_tai_khoan_khach, "Tên người chuyển:", order.ten_chu_tai_khoan_khach || ""]
      : [],
    [],
    ["STT", "Tên sách", "Số lượng", "Đơn giá (đ)", "Thành tiền (đ)"],
  ];

  (order.chi_tiet || []).forEach((item, index) => {
    const qty = Number(item.so_luong || 1);
    const price = Number(item.gia_mua || item.gia_sach || 0);
    wsData.push([index + 1, getBookName(item), qty, price, qty * price]);
  });

  wsData.push([]);
  wsData.push(["", "", "", "TỔNG TIỀN THANH TOÁN (đ):", Number(order.tong_tien || 0)]);
  wsData.push([]);
  wsData.push(["Xin chân thành cảm ơn Quý khách & Hẹn gặp lại!"]);

  const ws = XLSX.utils.aoa_to_sheet(wsData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, `HoaDon_${order.id}`);
  XLSX.writeFile(wb, `Hoa_Don_Ban_Le_#${order.id}.xlsx`);
}

/**
 * Xuất toàn bộ danh sách đơn bán tại quầy trong ngày ra Excel.
 */
export function exportTodayOrdersExcel({
  todayOrders,
  selectedDate,
  staffName,
  getBookName,
}) {
  const rows = todayOrders.map((o, idx) => ({
    "STT": idx + 1,
    "Mã đơn hàng": `#${o.id}`,
    "Thời gian bán": new Date(o.ngay_dat).toLocaleString("vi-VN"),
    "Thu ngân": staffName,
    "Khách hàng": o.dia_chi_giao_hang || "Khách lẻ tại quầy",
    "Sản phẩm mua": (o.chi_tiet || []).map((i) => `${getBookName(i)} (SL: ${i.so_luong})`).join("; "),
    "Hình thức thanh toán":
      o.phuong_thuc_thanh_toan === "CASH"
        ? "Tiền mặt"
        : `Chuyển khoản (${o.ngan_hang_khach || "QR"})`,
    "STK khách chuyển": o.so_tai_khoan_khach || "—",
    "Tên người chuyển": o.ten_chu_tai_khoan_khach || "—",
    "Tổng tiền (đ)": Number(o.tong_tien || 0),
    "Trạng thái": o.trang_thai === "DELIVERED" ? "Hoàn thành" : o.trang_thai,
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Don_Ban_Tai_Quay");
  XLSX.writeFile(wb, `Bao_Cao_Don_Ban_Tai_Quay_${selectedDate}.xlsx`);
}
