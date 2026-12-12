// Dữ liệu bài viết tin tức hiển thị trên trang TinTuc
export const NEWS_DATA = [
  {
    id: 1,
    title: "Hội sách mùa hè 2026 chính thức khởi động: Đại tiệc tri thức giảm giá tới 50%",
    category: "Sự kiện",
    categoryColor: "green",
    date: "12/10/2026",
    author: "Ban Biên Tập Bookstore",
    readTime: "4 phút đọc",
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1000&q=80",
    summary:
      "Chương trình khuyến mãi lớn nhất trong năm tại tất cả các chi nhánh Bookstore trên toàn quốc. Hàng ngàn tựa sách hay về công nghệ, văn học và kinh tế đang chờ đón bạn.",
    quote: "Đọc sách không chỉ là tiếp thu kiến thức, mà là cách chúng ta bước vào thế giới nội tâm của những bộ óc vĩ đại nhất.",
    content: [
      {
        heading: "1. Không khí rộn ràng ngày khai mạc",
        text: "Sáng nay, chuỗi nhà sách Bookstore tại TP.HCM đã chính thức mở màn 'Hội Sách Mùa Hè 2026'. Ngay từ 8 giờ sáng, hàng trăm độc giả, từ các bạn học sinh, sinh viên cho đến những người đi làm đã có mặt để tham quan, trải nghiệm và chọn lựa những cuốn sách yêu thích.",
      },
      {
        heading: "2. Hàng loạt ưu đãi hấp dẫn dành cho bạn đọc",
        text: "Trong khuôn khổ hội sách kéo dài suốt 2 tuần, độc giả sẽ nhận được ưu đãi giảm giá trực tiếp từ 20% đến 50% cho hơn 10.000 đầu sách. Đặc biệt, các dòng sách chuyên sâu về Lập trình, Trí tuệ nhân tạo (AI), Kỹ năng lãnh đạo và Khởi nghiệp đều được áp dụng mức giá trợ giá tốt nhất.",
      },
      {
        heading: "3. Quà tặng đặc biệt và minigame tương tác",
        text: "Mỗi hóa đơn từ 300.000đ sẽ được tặng kèm một bookmark độc quyền thiết kế thủ công cùng voucher giảm giá 15% cho lần mua hàng tiếp theo. Ngoài ra, độc giả còn có cơ hội bốc thăm trúng thưởng tủ sách kinh điển trị giá 2.000.000đ vào ngày bế mạc.",
      },
    ],
    tags: ["Hội sách", "Khuyến mãi", "Sách công nghệ", "Tri ân độc giả"],
  },
  {
    id: 2,
    title: "Ra mắt ấn bản đặc biệt: 'Lập trình Web hiện đại với Django & ReactJS'",
    category: "Ra mắt sách",
    categoryColor: "blue",
    date: "08/10/2026",
    author: "TS. Nguyễn Minh Khoa",
    readTime: "5 phút đọc",
    image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1000&q=80",
    summary:
      "Tác phẩm cẩm nang được mong đợi nhất dành cho sinh viên IT và lập trình viên Fullstack, kết hợp giữa sức mạnh của Python Django ở Backend và React hiện đại ở Frontend.",
    quote: "Lý thuyết vững chắc kết hợp cùng dự án thực chiến là con đường ngắn nhất để làm chủ công nghệ mới.",
    content: [
      {
        heading: "1. Về tác phẩm và nhóm tác giả",
        text: "Cuốn sách 'Lập trình Web hiện đại với Django & ReactJS' được biên soạn bởi các giảng viên và kỹ sư phần mềm cấp cao có hơn 10 năm kinh nghiệm trong ngành phát triển hệ thống. Sách được trình bày từ căn bản đến nâng cao, bám sát các tiêu chuẩn công nghiệp hiện đại.",
      },
      {
        heading: "2. Cấu trúc bài học thực tế",
        text: "Nội dung cuốn sách dẫn dắt người đọc qua từng giai đoạn xây dựng một ứng dụng thương mại điện tử hoàn chỉnh: từ thiết kế cơ sở dữ liệu quan hệ, xây dựng RESTful API bảo mật với JWT, cho đến tối ưu hóa giao diện người dùng với React, Ant Design và Vite.",
      },
      {
        heading: "3. Phản hồi tích cực từ cộng đồng lập trình",
        text: "Chỉ sau 3 ngày phát hành, cuốn sách đã nhanh chóng lọt top bán chạy nhất trong danh mục Sách Công Nghệ tại Bookstore. Đây được đánh giá là tài liệu gối đầu giường không thể thiếu cho các bạn sinh viên chuẩn bị làm đồ án tốt nghiệp và đi làm thực tế.",
      },
    ],
    tags: ["Lập trình", "Django", "ReactJS", "Sách mới"],
  },
  {
    id: 3,
    title: "Không gian đọc sách miễn phí tại chuỗi cửa hàng Bookstore: Điểm hẹn của người yêu sách",
    category: "Văn hóa đọc",
    categoryColor: "orange",
    date: "05/10/2026",
    author: "Lê Thu Hà - Phóng viên Văn Hóa",
    readTime: "3 phút đọc",
    image: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1000&q=80",
    summary:
      "Tất cả các chi nhánh của Bookstore đã mở rộng khu vực cà phê sách và bàn đọc yên tĩnh, phục vụ trà và nước lọc miễn phí cho mọi độc giả ghé thăm.",
    quote: "Một hiệu sách thực thụ không chỉ bán giấy và mực in, mà trao cho con người nơi chốn để tâm hồn lắng đọng.",
    content: [
      {
        heading: "1. Nâng niu từng trải nghiệm đọc sách",
        text: "Hiểu được sự ồn ào và gấp gáp của nhịp sống hiện đại, Bookstore đã dành hơn 40% diện tích sàn tại các chi nhánh để tạo dựng góc đọc sách mở. Bàn ghế gỗ êm ái, ánh sáng vàng ấm áp cùng bản nhạc không lời du dương tạo nên không gian tuyệt vời để bạn đắm chìm vào trang sách.",
      },
      {
        heading: "2. Đọc thử không giới hạn",
        text: "Bạn đọc có thể tự do mở các cuốn sách mẫu trên kệ để đọc thử trước khi quyết định mua. Nhân viên nhà sách luôn sẵn sàng gợi ý những tác phẩm phù hợp với sở thích và nhu cầu tìm hiểu của từng khách hàng.",
      },
    ],
    tags: ["Văn hóa đọc", "Không gian đẹp", "Thư giãn", "Bookstore"],
  },
  {
    id: 4,
    title: "Top 5 cuốn sách phát triển bản thân và tư duy tài chính đáng đọc nhất năm 2026",
    category: "Góc đọc giả",
    categoryColor: "purple",
    date: "01/10/2026",
    author: "Ban Biên Tập Bookstore",
    readTime: "6 phút đọc",
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1000&q=80",
    summary:
      "Tổng hợp những cuốn sách giúp bạn rèn luyện kỷ luật, làm chủ tài chính cá nhân và xây dựng lối sống tích cực, được bình chọn bởi cộng đồng bạn đọc.",
    quote: "Khoản đầu tư thông minh và sinh lời bền vững nhất của đời người luôn là đầu tư vào chính trí tuệ của bạn.",
    content: [
      {
        heading: "1. Tầm quan trọng của việc nâng cấp tư duy",
        text: "Trong một thế giới biến đổi không ngừng, việc duy trì thói quen đọc sách mỗi ngày từ 20-30 phút là liều thuốc hữu hiệu nhất để mở rộng thế giới quan và rèn luyện sự tập trung sâu.",
      },
      {
        heading: "2. Danh sách 5 cuốn sách nổi bật",
        text: "Các tác phẩm như 'Tâm Lý Học Về Tiền', 'Atomic Habits - Thay Đổi Tí Hon Hiệu Quả Bất Ngờ', 'Tư Duy Nhanh Và Chậm' tiếp tục giữ vững vị thế trong danh sách bán chạy, mang đến cho người đọc những bài học thực tế để tự tin định hướng tương lai.",
      },
    ],
    tags: ["Kỹ năng sống", "Tài chính", "Sách hay nên đọc"],
  },
];
