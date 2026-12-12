from decimal import Decimal
from django.core.management.base import BaseCommand
from django.contrib.auth.hashers import make_password

from app.models import (
    NguoiDung,
    AppChinhanh,
    AppDanhmuc,
    AppTacgia,
    AppSach,
    AppTonkho,
)


SEED_BRANCHES = [
    {
        'ten_chi_nhanh': 'Bookstore TP. Hồ Chí Minh',
        'dia_chi': '140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú, TP.HCM',
        'so_dien_thoai': '0901 234 567',
        'vi_do': 10.806689,
        'kinh_do': 106.628564,
    },
    {
        'ten_chi_nhanh': 'Bookstore Chi nhánh Quận 1',
        'dia_chi': 'Số 40 Nguyễn Huệ, P. Bến Nghé, Quận 1, TP.HCM',
        'so_dien_thoai': '028 3822 5544',
        'vi_do': 10.774432,
        'kinh_do': 106.703215,
    },
]

SEED_BOOKS = [
    {
        'tieu_de': 'Các Mác và tư bản - Trích tác phẩm kinh điển',
        'danh_muc': 'Chính trị - Xã hội',
        'tac_gia': 'Karl Marx',
        'gia_ban': '120000',
        'ton_kho': 25,
        'hinh_anh': 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80',
        'mo_ta': 'Tác phẩm phân tích sâu sắc về giá trị kinh tế chính trị, hệ tư tưởng kinh điển và các nguyên lý tư bản chủ nghĩa.',
    },
    {
        'tieu_de': 'Cựu hoàng đế Bảo Đại qua một số tư liệu chưa công bố',
        'danh_muc': 'Lịch sử - Tư liệu',
        'tac_gia': 'Nhiều tác giả',
        'gia_ban': '185000',
        'ton_kho': 18,
        'hinh_anh': '/books/cuu_hoang_de.jpg',
        'mo_ta': 'Tập hợp các tài liệu lịch sử quý giá về cuộc đời, sự nghiệp và những biến cố lịch sử xoay quanh Cựu hoàng Bảo Đại.',
    },
    {
        'tieu_de': 'Y gia tâm lĩnh - Chữa các chứng tạp bệnh và thương hàn',
        'danh_muc': 'Y học - Cổ truyền',
        'tac_gia': 'Hải Thượng Lãn Ông',
        'gia_ban': '210000',
        'ton_kho': 30,
        'hinh_anh': 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=80',
        'mo_ta': 'Cuốn sách y học cổ truyền trình bày các phương pháp chẩn đoán và điều trị bệnh lý tạp nhiễm.',
    },
    {
        'tieu_de': 'Hải cảng Viễn Đông',
        'danh_muc': 'Văn học - Lịch sử',
        'tac_gia': 'Jean Del Valle',
        'gia_ban': '145000',
        'ton_kho': 15,
        'hinh_anh': 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=400&q=80',
        'mo_ta': 'Nghiên cứu về lịch sử phát triển giao thương và hàng hải tại các cảng biển khu vực Đông Nam Á.',
    },
    {
        'tieu_de': 'Làm báo thời đa nền tảng',
        'danh_muc': 'Báo chí - Truyền thông',
        'tac_gia': 'ThS. Nguyễn Văn A',
        'gia_ban': '98000',
        'ton_kho': 22,
        'hinh_anh': '/books/lam_bao.jpg',
        'mo_ta': 'Kỹ năng sáng tạo nội dung, làm báo chí truyền thông hiện đại trên các nền tảng số.',
    },
    {
        'tieu_de': 'Rạng rỡ thành phố Hồ Chí Minh',
        'danh_muc': 'Văn hóa - Du lịch',
        'tac_gia': 'UBND TP.HCM',
        'gia_ban': '160000',
        'ton_kho': 40,
        'hinh_anh': '/books/rang_ro_tphcm.jpg',
        'mo_ta': 'Sách ảnh và tư liệu văn hóa lịch sử quá trình hình thành, phát triển thành phố mang tên Bác.',
    },
    {
        'tieu_de': 'Lập trình Web nâng cao với Django REST & React',
        'danh_muc': 'Công nghệ thông tin',
        'tac_gia': 'Nhan Phi Phố & Team IT',
        'gia_ban': '250000',
        'ton_kho': 35,
        'hinh_anh': 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80',
        'mo_ta': 'Hướng dẫn xây dựng hệ thống web toàn diện từ Backend Django đến Frontend React.',
    },
    {
        'tieu_de': 'Cấu trúc dữ liệu và giải thuật thực hành',
        'danh_muc': 'Công nghệ thông tin',
        'tac_gia': 'TS. Trần Văn B',
        'gia_ban': '175000',
        'ton_kho': 28,
        'hinh_anh': '/books/ctdl.jpg',
        'mo_ta': 'Giáo trình nền tảng về thuật toán, tối ưu hóa mã nguồn và cấu trúc dữ liệu cho lập trình viên.',
    },
    {
        'tieu_de': 'Thiết kế hệ thống thông tin quản lý ERP',
        'danh_muc': 'Kinh tế - Quản lý',
        'tac_gia': 'PGS.TS Lê Hoàng C',
        'gia_ban': '190000',
        'ton_kho': 16,
        'hinh_anh': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=400&q=80',
        'mo_ta': 'Phương pháp thiết kế và triển khai giải pháp quản trị doanh nghiệp tổng thể.',
    },
    {
        'tieu_de': 'Đắc nhân tâm - Nghệ thuật giao tiếp ứng xử',
        'danh_muc': 'Kỹ năng sống',
        'tac_gia': 'Dale Carnegie',
        'gia_ban': '88000',
        'ton_kho': 60,
        'hinh_anh': '/books/dac_nhan_tam.jpg',
        'mo_ta': 'Cuốn sách phát triển bản thân kinh điển về ứng xử và thu phục lòng người.',
    },
    {
        'tieu_de': 'Nhà giả kim - Hành trình tìm lại chính mình',
        'danh_muc': 'Văn học nước ngoài',
        'tac_gia': 'Paulo Coelho',
        'gia_ban': '79000',
        'ton_kho': 55,
        'hinh_anh': '/books/nha_gia_kim.jpg',
        'mo_ta': 'Tiểu thuyết nổi tiếng thế giới về ước mơ, hoài bão và hành trình theo đuổi vận mệnh.',
    },
    {
        'tieu_de': 'Sách FrameWork Django',
        'danh_muc': 'Công nghệ thông tin',
        'tac_gia': 'Nhiều tác giả',
        'gia_ban': '20000',
        'ton_kho': 30,
        'hinh_anh': '/books/django.jpg',
        'mo_ta': 'Tài liệu thực hành xây dựng API bằng Django Framework.',
    },
    {
        'tieu_de': 'Mắt biếc',
        'danh_muc': 'Tiểu thuyết',
        'tac_gia': 'Nhiều tác giả',
        'gia_ban': '30000',
        'ton_kho': 20,
        'hinh_anh': '/books/mat_biec.jpg',
        'mo_ta': 'Tiểu thuyết văn học Việt Nam.',
    },
    {
        'tieu_de': 'Phân tích thiết kế hệ thống',
        'danh_muc': 'Công nghệ thông tin',
        'tac_gia': 'Nhiều tác giả',
        'gia_ban': '150000',
        'ton_kho': 25,
        'hinh_anh': '/books/phan_tich_thiet_ke_he_thong.jpg',
        'mo_ta': 'Giáo trình phân tích và thiết kế hệ thống thông tin.',
    },
]

SEED_USERS = [
    ('admin', 'admin123', 'ADMIN', True, True, 'admin@bookstore.vn'),
    ('nhanvien01', 'nhanvien123', 'STAFF', True, False, 'staff@bookstore.vn'),
    ('khachhang01', 'khachhang123', 'CUSTOMER', False, False, 'customer@bookstore.vn'),
]


class Command(BaseCommand):
    help = 'Khởi tạo dữ liệu mẫu (chi nhánh, danh mục, sách, tồn kho, tài khoản demo).'

    def handle(self, *args, **options):
        branches = []
        for b in SEED_BRANCHES:
            obj, _ = AppChinhanh.objects.get_or_create(
                ten_chi_nhanh=b['ten_chi_nhanh'],
                defaults=b,
            )
            branches.append(obj)

        for item in SEED_BOOKS:
            dm, _ = AppDanhmuc.objects.get_or_create(ten_danh_muc=item['danh_muc'])
            tg, _ = AppTacgia.objects.get_or_create(ten_tac_gia=item['tac_gia'])
            sach, _ = AppSach.objects.get_or_create(
                tieu_de=item['tieu_de'],
                defaults={
                    'danh_muc': dm,
                    'tac_gia': tg,
                    'gia_ban': Decimal(item['gia_ban']),
                    'hinh_anh': item['hinh_anh'],
                    'mo_ta': item['mo_ta'],
                },
            )
            for branch in branches:
                AppTonkho.objects.get_or_create(
                    sach=sach,
                    chi_nhanh=branch,
                    defaults={'so_luong_ton': item['ton_kho']},
                )

        for username, password, role, is_staff, is_superuser, email in SEED_USERS:
            user, created = NguoiDung.objects.get_or_create(
                username=username,
                defaults={
                    'email': email,
                    'vai_tro': role,
                    'is_staff': is_staff,
                    'is_superuser': is_superuser,
                    'password': make_password(password),
                },
            )
            if created:
                self.stdout.write(f'Da tao tai khoan: {user.username} ({role})')

        self.stdout.write(
            self.style.SUCCESS(
                f'Khoi tao du lieu mau thanh cong! ({AppChinhanh.objects.count()} chi nhanh, '
                f'{AppSach.objects.count()} sach, {AppTonkho.objects.count()} ban ghi ton kho)'
            )
        )
