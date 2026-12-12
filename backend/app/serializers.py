from rest_framework import serializers
from .models import (
    NguoiDung, AppSach, AppDanhmuc, AppTacgia, 
    AppChinhanh, AppTonkho, AppDonhang, AppChitietdonhang
)

class NguoiDungSerializer(serializers.ModelSerializer):
    class Meta:
        model = NguoiDung
        fields = ['id', 'username', 'email', 'dien_thoai', 'dia_chi', 'vai_tro', 'is_staff', 'is_active']

class AppDanhmucSerializer(serializers.ModelSerializer):
    class Meta:
        model = AppDanhmuc
        fields = '__all__'

class AppSachSerializer(serializers.ModelSerializer):
    ten_danh_muc = serializers.CharField(source='danh_muc.ten_danh_muc', read_only=True, default='')
    danh_muc_ten = serializers.CharField(source='danh_muc.ten_danh_muc', read_only=True, default='')
    ten_tac_gia = serializers.CharField(source='tac_gia.ten_tac_gia', read_only=True, default='')
    tac_gia_ten = serializers.CharField(source='tac_gia.ten_tac_gia', read_only=True, default='')
    ton_kho = serializers.SerializerMethodField()
    ton_kho_chi_nhanh = serializers.SerializerMethodField()

    class Meta:
        model = AppSach
        fields = '__all__'

    def get_ton_kho(self, obj):
        rows = obj.apptonkho_set.all()
        return sum(int(r.so_luong_ton or 0) for r in rows)

    def get_ton_kho_chi_nhanh(self, obj):
        return {str(r.chi_nhanh_id): int(r.so_luong_ton or 0) for r in obj.apptonkho_set.all()}

class AppChitietdonhangSerializer(serializers.ModelSerializer):
    ten_sach = serializers.CharField(source='sach.tieu_de', read_only=True)
    gia_sach = serializers.DecimalField(source='sach.gia_ban', max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = AppChitietdonhang
        fields = ['id', 'so_luong', 'gia_mua', 'sach', 'ten_sach', 'gia_sach']

class AppDonhangSerializer(serializers.ModelSerializer):
    chi_tiet = AppChitietdonhangSerializer(many=True, read_only=True)
    ten_chi_nhanh = serializers.CharField(source='chi_nhanh_xu_ly.ten_chi_nhanh', read_only=True, default='Bookstore Trụ sở chính')
    dia_chi_chi_nhanh = serializers.CharField(source='chi_nhanh_xu_ly.dia_chi', read_only=True, default='')
    so_dien_thoai_chi_nhanh = serializers.CharField(source='chi_nhanh_xu_ly.so_dien_thoai', read_only=True, default='')
    username_khach_hang = serializers.CharField(source='khach_hang.username', read_only=True)

    class Meta:
        model = AppDonhang
        fields = [
            'id', 'tong_tien', 'trang_thai', 'ngay_dat', 
            'chi_nhanh_xu_ly', 'ten_chi_nhanh', 'dia_chi_chi_nhanh', 'so_dien_thoai_chi_nhanh',
            'khach_hang', 'username_khach_hang', 'chi_tiet',
            'phuong_thuc_thanh_toan', 'so_tai_khoan_khach', 'ngan_hang_khach', 
            'ten_chu_tai_khoan_khach', 'dia_chi_giao_hang', 'so_dien_thoai', 
            'loai_don_hang', 'ghi_chu'
        ]

class AppChinhanhSerializer(serializers.ModelSerializer):
    class Meta:
        model = AppChinhanh
        fields = '__all__'

class AppTonkhoSerializer(serializers.ModelSerializer):
    ten_sach = serializers.CharField(source='sach.tieu_de', read_only=True)
    ten_chi_nhanh = serializers.CharField(source='chi_nhanh.ten_chi_nhanh', read_only=True)

    class Meta:
        model = AppTonkho
        fields = ['id', 'sach', 'ten_sach', 'chi_nhanh', 'ten_chi_nhanh', 'so_luong_ton']