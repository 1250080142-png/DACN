from rest_framework import permissions

class IsAdminUserCustom(permissions.BasePermission):
    """Cho phép tài khoản Admin, Staff hoặc Nhân viên truy cập"""
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
            
        # Kiểm tra nếu là is_staff hoặc các vai trò quản trị/nhân viên
        is_staff_member = request.user.is_staff
        vai_tro = str(getattr(request.user, 'vai_tro', '')).upper()
        
        # Cho phép nếu là staff hoặc có vai trò là ADMIN hoặc NHAN_VIEN
        return is_staff_member or vai_tro in ['ADMIN', 'NHAN_VIEN', 'STAFF']