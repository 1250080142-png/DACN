from django.contrib import admin
from django.urls import path, include
from django.views.generic import RedirectView  # <-- Thêm import này
from rest_framework_simplejwt.views import TokenRefreshView
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from app.views import CustomTokenObtainPairView

urlpatterns = [
    # Tự động chuyển hướng trang chủ (/) vào trang Swagger Docs
    path('', RedirectView.as_view(url='/api/docs/', permanent=False)),

    path('admin/', admin.site.urls),
    
    # Endpoints Xác thực JWT
    path('api/token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # Endpoints Nghiệp vụ
    path('api/', include('app.urls')),
    
    # Endpoints Swagger UI cho Trình duyệt
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
]