from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils.text import slugify

# 1. Quản lý Tài khoản & Phân quyền
class NguoiDung(AbstractUser):
    dien_thoai = models.CharField(max_length=20, blank=True, null=True)
    dia_chi = models.TextField(blank=True, null=True)
    vai_tro = models.CharField(max_length=20, default='CUSTOMER')

    class Meta:
        managed = True
        db_table = 'app_nguoidung'

    def __str__(self):
        return f"{self.username} - {self.vai_tro}"


def _generate_unique_slug(model_cls, text, instance_pk=None):
    base = slugify(text or "")[:42].strip("-") or "item"
    candidate = base[:50]
    counter = 1
    qs = model_cls.objects.all()
    if instance_pk:
        qs = qs.exclude(pk=instance_pk)
    while qs.filter(slug=candidate).exists():
        suffix = f"-{counter}"
        candidate = f"{base[:50 - len(suffix)]}{suffix}"
        counter += 1
    return candidate


# 2. Danh mục & Tác giả
class AppDanhmuc(models.Model):
    id = models.BigAutoField(primary_key=True)
    ten_danh_muc = models.CharField(unique=True, max_length=255)
    slug = models.CharField(unique=True, max_length=50, blank=True, null=True) # Cho phép null/blank để tự sinh

    class Meta:
        managed = True
        db_table = 'app_danhmuc'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = _generate_unique_slug(AppDanhmuc, self.ten_danh_muc, self.pk)
        else:
            self.slug = str(self.slug)[:50]
        super().save(*args, **kwargs)

    def __str__(self):
        return self.ten_danh_muc


class AppTacgia(models.Model):
    id = models.BigAutoField(primary_key=True)
    ten_tac_gia = models.CharField(max_length=255)
    tieu_su = models.TextField(blank=True, null=True)

    class Meta:
        managed = True
        db_table = 'app_tacgia'

    def __str__(self):
        return self.ten_tac_gia


# 3. Quản lý Sách
class AppSach(models.Model):
    id = models.BigAutoField(primary_key=True)
    tieu_de = models.CharField(max_length=255)
    slug = models.CharField(unique=True, max_length=50, blank=True, null=True) # Cho phép null để tự sinh
    mo_ta = models.TextField(blank=True, null=True)
    hinh_anh = models.TextField(blank=True, null=True) # Link ảnh từ bên ngoài hoặc đường dẫn ảnh
    gia_ban = models.DecimalField(max_digits=10, decimal_places=2)
    ngay_tao = models.DateTimeField(auto_now_add=True)
    danh_muc = models.ForeignKey(AppDanhmuc, on_delete=models.CASCADE, db_column='danh_muc_id')
    tac_gia = models.ForeignKey(AppTacgia, on_delete=models.SET_NULL, blank=True, null=True, db_column='tac_gia_id')

    class Meta:
        managed = True
        db_table = 'app_sach'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = _generate_unique_slug(AppSach, self.tieu_de, self.pk)
        else:
            self.slug = str(self.slug)[:50]
        super().save(*args, **kwargs)

    def __str__(self):
        return self.tieu_de


# 4. Quản lý Chi nhánh & Kho hàng
class AppChinhanh(models.Model):
    id = models.BigAutoField(primary_key=True)
    ten_chi_nhanh = models.CharField(max_length=255)
    dia_chi = models.TextField()
    so_dien_thoai = models.CharField(max_length=20, blank=True, null=True)
    vi_do = models.FloatField()
    kinh_do = models.FloatField()

    class Meta:
        managed = True
        db_table = 'app_chinhanh'

    def __str__(self):
        return self.ten_chi_nhanh


class AppTonkho(models.Model):
    id = models.BigAutoField(primary_key=True)
    so_luong_ton = models.IntegerField(default=0)
    chi_nhanh = models.ForeignKey(AppChinhanh, on_delete=models.CASCADE, db_column='chi_nhanh_id')
    sach = models.ForeignKey(AppSach, on_delete=models.CASCADE, db_column='sach_id')

    class Meta:
        managed = True
        db_table = 'app_tonkho'
        unique_together = (('sach', 'chi_nhanh'),)

    def __str__(self):
        return f"{self.sach.tieu_de} - {self.chi_nhanh.ten_chi_nhanh}: {self.so_luong_ton}"


# 5. Quản lý Đơn hàng
class AppDonhang(models.Model):
    id = models.BigAutoField(primary_key=True)
    tong_tien = models.DecimalField(max_digits=12, decimal_places=2)
    trang_thai = models.CharField(max_length=20, default='PENDING')
    ngay_dat = models.DateTimeField(auto_now_add=True)
    chi_nhanh_xu_ly = models.ForeignKey(AppChinhanh, on_delete=models.SET_NULL, blank=True, null=True, db_column='chi_nhanh_xu_ly_id')
    khach_hang = models.ForeignKey(NguoiDung, on_delete=models.CASCADE, db_column='khach_hang_id')
    phuong_thuc_thanh_toan = models.CharField(max_length=50, default='COD', blank=True, null=True)
    so_tai_khoan_khach = models.CharField(max_length=50, blank=True, null=True)
    ngan_hang_khach = models.CharField(max_length=100, blank=True, null=True)
    ten_chu_tai_khoan_khach = models.CharField(max_length=100, blank=True, null=True)
    dia_chi_giao_hang = models.TextField(blank=True, null=True)
    so_dien_thoai = models.CharField(max_length=20, blank=True, null=True)
    loai_don_hang = models.CharField(max_length=20, default='ONLINE', blank=True, null=True)
    ghi_chu = models.TextField(blank=True, null=True)

    class Meta:
        managed = True
        db_table = 'app_donhang'

    def __str__(self):
        return f"Đơn hàng #{self.id} - {self.khach_hang.username}"


class AppChitietdonhang(models.Model):
    id = models.BigAutoField(primary_key=True)
    so_luong = models.IntegerField(default=1)
    gia_mua = models.DecimalField(max_digits=10, decimal_places=2)
    don_hang = models.ForeignKey(AppDonhang, on_delete=models.CASCADE, db_column='don_hang_id', related_name='chi_tiet')
    sach = models.ForeignKey(AppSach, on_delete=models.CASCADE, db_column='sach_id')

    class Meta:
        managed = True
        db_table = 'app_chitietdonhang'

    def __str__(self):
        return f"{self.so_luong} x {self.sach.tieu_de}"