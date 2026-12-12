from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AdminSachViewSet, AdminDanhmucViewSet, AdminNguoidungViewSet, PublicSachViewSet,
    AdminChinhanhViewSet, PublicChinhanhViewSet, DonhangViewSet, AdminTonkhoViewSet,
    RegisterView, PublicTonkhoViewSet
)

router = DefaultRouter()
router.register(r'sach', PublicSachViewSet, basename='sach')
router.register(r'chi-nhanh', PublicChinhanhViewSet, basename='chi-nhanh')
router.register(r'ton-kho', PublicTonkhoViewSet, basename='ton-kho')
router.register(r'don-hang', DonhangViewSet, basename='don-hang')
router.register(r'admin/sach', AdminSachViewSet, basename='admin-sach')
router.register(r'admin/danh-muc', AdminDanhmucViewSet, basename='admin-danhmuc')
router.register(r'admin/nguoi-dung', AdminNguoidungViewSet, basename='admin-nguoi-dung')
router.register(r'admin/chi-nhanh', AdminChinhanhViewSet, basename='admin-chi-nhanh')
router.register(r'admin/ton-kho', AdminTonkhoViewSet, basename='admin-ton-kho')

urlpatterns = [
    path('', include(router.urls)),
    path('dang-ky/', RegisterView.as_view(), name='dang-ky'),
]