from rest_framework.permissions import BasePermission


class IsSuperAdmin(BasePermission):
    """
    Allow access only to authenticated Django superusers.
    Public and non-superuser accounts are strictly rejected.
    """
    message = 'Super Admin authentication is required.'

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_active
            and request.user.is_superuser
        )
