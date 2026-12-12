from rest_framework import viewsets, status
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.decorators import action
from django.db import transaction
from decimal import Decimal
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from django.contrib.auth.hashers import make_password

from .models import AppSach, AppDanhmuc, AppDonhang, AppChitietdonhang, NguoiDung, AppChinhanh, AppTonkho
from .serializers import (
    AppSachSerializer, AppDanhmucSerializer, 
    AppDonhangSerializer, NguoiDungSerializer, AppChinhanhSerializer,
    AppTonkhoSerializer
)
from .permissions import IsAdminUserCustom

class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        email = request.data.get('email')
        password = request.data.get('password')

        if not username or not password:
            return Response({'error': 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu!'}, status=status.HTTP_400_BAD_REQUEST)

        if NguoiDung.objects.filter(username=username).exists():
            return Response({'error': 'Tên đăng nhập này đã tồn tại!'}, status=status.HTTP_400_BAD_REQUEST)

        if email and NguoiDung.objects.filter(email=email).exists():
            return Response({'error': 'Email này đã được sử dụng!'}, status=status.HTTP_400_BAD_REQUEST)

        # Tạo user mới và mã hóa mật khẩu
        user = NguoiDung.objects.create(
            username=username,
            email=email if email else '',
            password=make_password(password),
            vai_tro='CUSTOMER',
            is_staff=False
        )
        return Response({'message': 'Đăng ký tài khoản thành công!'}, status=status.HTTP_201_CREATED)
    
# Custom JWT Login View
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        token['vai_tro'] = getattr(user, 'vai_tro', '')
        token['is_staff'] = user.is_staff
        return token

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

# ViewSets dành cho Custom Admin
class AdminSachViewSet(viewsets.ModelViewSet):
    queryset = AppSach.objects.all().select_related('danh_muc', 'tac_gia').prefetch_related('apptonkho_set').order_by('-id')
    serializer_class = AppSachSerializer
    permission_classes = [IsAdminUserCustom]

class AdminDanhmucViewSet(viewsets.ModelViewSet):
    queryset = AppDanhmuc.objects.all()
    serializer_class = AppDanhmucSerializer
    permission_classes = [IsAdminUserCustom]

class AdminNguoidungViewSet(viewsets.ModelViewSet):
    queryset = NguoiDung.objects.all().order_by('id')
    serializer_class = NguoiDungSerializer
    permission_classes = [IsAdminUserCustom]

    def perform_update(self, serializer):
        vai_tro = serializer.validated_data.get('vai_tro')
        if vai_tro:
            # Nếu là ADMIN hoặc STAFF / NHAN_VIEN thì cấp quyền is_staff
            if vai_tro in ['ADMIN', 'STAFF', 'NHAN_VIEN']:
                serializer.save(is_staff=True)
            else:
                serializer.save(is_staff=False)
        else:
            serializer.save()

class AdminChinhanhViewSet(viewsets.ModelViewSet):
    queryset = AppChinhanh.objects.all().order_by('id')
    serializer_class = AppChinhanhSerializer
    permission_classes = [IsAdminUserCustom]

class AdminTonkhoViewSet(viewsets.ModelViewSet):
    queryset = AppTonkho.objects.all().select_related('sach', 'chi_nhanh').order_by('id')
    serializer_class = AppTonkhoSerializer
    permission_classes = [IsAdminUserCustom]

class PublicSachViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AppSach.objects.all().select_related('danh_muc', 'tac_gia').prefetch_related('apptonkho_set').order_by('-id')
    serializer_class = AppSachSerializer
    permission_classes = [AllowAny]

class PublicChinhanhViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AppChinhanh.objects.all().order_by('id')
    serializer_class = AppChinhanhSerializer
    permission_classes = [AllowAny]

class PublicTonkhoViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AppTonkho.objects.all().select_related('sach', 'chi_nhanh').order_by('id')
    serializer_class = AppTonkhoSerializer
    permission_classes = [AllowAny]

# ViewSet quản lý & theo dõi Đơn Hàng cho Khách Hàng và POS
class DonhangViewSet(viewsets.ModelViewSet):
    serializer_class = AppDonhangSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        from django.utils import timezone
        if user.is_staff or getattr(user, 'vai_tro', '') in ['ADMIN', 'STAFF', 'NHAN_VIEN']:
            qs = AppDonhang.objects.all().order_by('-id')
            loai = self.request.query_params.get('loai_don_hang')
            if loai:
                qs = qs.filter(loai_don_hang=loai)
            ngay = self.request.query_params.get('ngay')
            if ngay:
                qs = qs.filter(ngay_dat__date=ngay)
            elif self.request.query_params.get('today') == 'true':
                qs = qs.filter(ngay_dat__date=timezone.localdate())
            return qs
        return AppDonhang.objects.filter(khach_hang=user).order_by('-id')

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        user = request.user
        data = request.data
        chi_tiet_items = data.get('chi_tiet', [])
        chi_nhanh_id = data.get('chi_nhanh_id')

        if not chi_tiet_items:
            return Response({'error': 'Giỏ hàng trống!'}, status=status.HTTP_400_BAD_REQUEST)

        # Gán chi nhánh xử lý (mặc định chi nhánh đầu tiên nếu chưa chọn)
        chi_nhanh = None
        if chi_nhanh_id:
            chi_nhanh = AppChinhanh.objects.filter(id=chi_nhanh_id).first()
        if not chi_nhanh:
            chi_nhanh = AppChinhanh.objects.order_by('id').first()

        # Phân loại đơn hàng trước để xác định quy tắc kiểm tra kho
        loai_don_hang = data.get('loai_don_hang')
        if not loai_don_hang:
            if data.get('dia_chi_giao_hang') == 'Bán trực tiếp tại quầy POS' or getattr(user, 'vai_tro', '') in ['STAFF', 'NHAN_VIEN']:
                loai_don_hang = 'POS'
            else:
                loai_don_hang = 'ONLINE'

        # Đơn bán tại quầy mặc định trạng thái DELIVERED (Đã hoàn tất), đơn online là PENDING
        trang_thai = data.get('trang_thai')
        if not trang_thai:
            trang_thai = 'DELIVERED' if loai_don_hang == 'POS' else 'PENDING'

        tong_tien = Decimal('0')
        items_to_create = []

        for item in chi_tiet_items:
            raw_sach = item.get('sach') or item.get('id')
            ten_sach = (item.get('ten_sach') or item.get('tieu_de') or '').strip()
            try:
                so_luong = int(item.get('so_luong') or item.get('quantity') or 1)
            except (TypeError, ValueError):
                return Response({'error': 'Số lượng không hợp lệ!'}, status=status.HTTP_400_BAD_REQUEST)

            if so_luong <= 0:
                return Response({'error': 'Số lượng mua phải lớn hơn 0!'}, status=status.HTTP_400_BAD_REQUEST)

            sach = None
            try:
                sach = AppSach.objects.filter(id=int(raw_sach)).first()
            except (TypeError, ValueError):
                sach = None

            if not sach and ten_sach:
                sach = AppSach.objects.filter(tieu_de__iexact=ten_sach).first()

            if not sach:
                return Response({'error': f'Không tìm thấy sách trong hệ thống (ID: {raw_sach})!'}, status=status.HTTP_400_BAD_REQUEST)

            # Khóa bản ghi tồn kho để kiểm tra và trừ nguyên tử (atomic)
            tk = None
            if chi_nhanh:
                tk = AppTonkho.objects.select_for_update().filter(sach=sach, chi_nhanh=chi_nhanh).first()

            if loai_don_hang == 'ONLINE' and (not tk or tk.so_luong_ton < so_luong):
                alt_tk = AppTonkho.objects.select_for_update().filter(
                    sach=sach, so_luong_ton__gte=so_luong
                ).order_by('chi_nhanh_id').first()
                if alt_tk:
                    tk = alt_tk

            if not tk or tk.so_luong_ton < so_luong:
                con_lai = tk.so_luong_ton if tk else 0
                ten_cn = chi_nhanh.ten_chi_nhanh if chi_nhanh else 'hệ thống'
                return Response(
                    {'error': f'Sách "{sach.tieu_de}" tại {ten_cn} chỉ còn {con_lai} cuốn, không đủ số lượng ({so_luong} cuốn)!'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            gia_mua = sach.gia_ban
            tong_tien += gia_mua * so_luong
            items_to_create.append({
                'sach': sach,
                'so_luong': so_luong,
                'gia_mua': gia_mua,
                'ton_kho': tk,
            })

        don_hang = AppDonhang.objects.create(
            khach_hang=user,
            tong_tien=tong_tien,
            trang_thai=trang_thai,
            chi_nhanh_xu_ly=chi_nhanh,
            dia_chi_giao_hang=data.get('dia_chi_giao_hang', 'Bán trực tiếp tại quầy POS' if loai_don_hang == 'POS' else ''),
            so_dien_thoai=data.get('so_dien_thoai', ''),
            phuong_thuc_thanh_toan=data.get('phuong_thuc_thanh_toan', 'CASH' if loai_don_hang == 'POS' else 'COD'),
            so_tai_khoan_khach=data.get('so_tai_khoan_khach', ''),
            ngan_hang_khach=data.get('ngan_hang_khach', ''),
            ten_chu_tai_khoan_khach=data.get('ten_chu_tai_khoan_khach', ''),
            loai_don_hang=loai_don_hang,
            ghi_chu=data.get('ghi_chu', '')
        )

        for it in items_to_create:
            AppChitietdonhang.objects.create(
                don_hang=don_hang,
                sach=it['sach'],
                so_luong=it['so_luong'],
                gia_mua=it['gia_mua']
            )
            # Trừ thẳng vào tồn kho hệ thống của Admin
            tk = it['ton_kho']
            tk.so_luong_ton = max(0, tk.so_luong_ton - it['so_luong'])
            tk.save()

        serializer = self.get_serializer(don_hang)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'])
    def don_tai_quay(self, request):
        from django.utils import timezone
        ngay_loc = request.query_params.get('ngay')
        if ngay_loc:
            from datetime import datetime
            try:
                target_date = datetime.strptime(ngay_loc, '%Y-%m-%d').date()
            except ValueError:
                target_date = timezone.localdate()
        else:
            target_date = timezone.localdate()

        orders = AppDonhang.objects.filter(
            loai_don_hang='POS',
            ngay_dat__date=target_date
        ).order_by('-id')

        serializer = self.get_serializer(orders, many=True)
        tong_tien = sum(o.tong_tien for o in orders)
        tien_mat = sum(o.tong_tien for o in orders if o.phuong_thuc_thanh_toan == 'CASH')
        chuyen_khoan = sum(o.tong_tien for o in orders if o.phuong_thuc_thanh_toan in ['BANK', 'ONLINE', 'CARD'])

        return Response({
            'ngay': str(target_date),
            'tong_don': orders.count(),
            'tong_doanh_thu': tong_tien,
            'doanh_thu_tien_mat': tien_mat,
            'doanh_thu_chuyen_khoan': chuyen_khoan,
            'results': serializer.data
        })

    @action(detail=True, methods=['post'])
    @transaction.atomic
    def huy_don(self, request, pk=None):
        don_hang = AppDonhang.objects.select_for_update().filter(pk=self.get_object().pk).first()
        if don_hang.trang_thai not in ['PENDING', 'PROCESSING']:
            return Response(
                {'error': 'Chỉ có thể hủy đơn hàng đang ở giai đoạn Chờ xác nhận hoặc Đang chuẩn bị hàng!'},
                status=status.HTTP_400_BAD_REQUEST
            )
        # Hoàn trả tồn kho khi khách hàng hủy đơn
        chi_nhanh = don_hang.chi_nhanh_xu_ly or AppChinhanh.objects.order_by('id').first()
        if chi_nhanh:
            for ct in don_hang.chi_tiet.all():
                tk, _ = AppTonkho.objects.select_for_update().get_or_create(
                    sach=ct.sach,
                    chi_nhanh=chi_nhanh,
                    defaults={'so_luong_ton': 0}
                )
                tk.so_luong_ton += ct.so_luong
                tk.save()
        don_hang.trang_thai = 'CANCELLED'
        don_hang.save()
        return Response({'message': 'Đã hủy đơn hàng và hoàn trả tồn kho thành công!', 'trang_thai': 'CANCELLED'})

    # Action phục vụ demo/đồ án: cho phép chuyển nhanh giai đoạn đơn hàng
    @action(detail=True, methods=['post'])
    @transaction.atomic
    def cap_nhat_giai_doan(self, request, pk=None):
        don_hang = AppDonhang.objects.select_for_update().filter(pk=self.get_object().pk).first()
        trang_thai_moi = request.data.get('trang_thai')
        hop_le = ['PENDING', 'PROCESSING', 'SHIPPING', 'DELIVERED', 'CANCELLED']
        if trang_thai_moi not in hop_le:
            return Response(
                {'error': f'Trạng thái không hợp lệ. Phải là một trong: {hop_le}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        trang_thai_cu = don_hang.trang_thai
        chi_nhanh = don_hang.chi_nhanh_xu_ly or AppChinhanh.objects.order_by('id').first()

        if chi_nhanh and trang_thai_cu != trang_thai_moi:
            if trang_thai_cu != 'CANCELLED' and trang_thai_moi == 'CANCELLED':
                for ct in don_hang.chi_tiet.all():
                    tk, _ = AppTonkho.objects.select_for_update().get_or_create(
                        sach=ct.sach,
                        chi_nhanh=chi_nhanh,
                        defaults={'so_luong_ton': 0}
                    )
                    tk.so_luong_ton += ct.so_luong
                    tk.save()
            elif trang_thai_cu == 'CANCELLED' and trang_thai_moi != 'CANCELLED':
                for ct in don_hang.chi_tiet.all():
                    tk = AppTonkho.objects.select_for_update().filter(sach=ct.sach, chi_nhanh=chi_nhanh).first()
                    if not tk or tk.so_luong_ton < ct.so_luong:
                        return Response(
                            {'error': f'Sách "{ct.sach.tieu_de}" không đủ tồn kho để khôi phục đơn hàng!'},
                            status=status.HTTP_400_BAD_REQUEST
                        )
                    tk.so_luong_ton -= ct.so_luong
                    tk.save()

        don_hang.trang_thai = trang_thai_moi
        don_hang.save()
        return Response({'message': 'Cập nhật trạng thái thành công!', 'trang_thai': trang_thai_moi})