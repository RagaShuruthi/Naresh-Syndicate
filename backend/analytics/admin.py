from django.contrib import admin
from .models import AnalyticsEvent


@admin.register(AnalyticsEvent)
class AnalyticsEventAdmin(admin.ModelAdmin):
    list_display = ('id', 'event_type', 'product', 'category', 'created_at')
    list_filter = ('event_type', 'created_at')
    readonly_fields = ('event_type', 'product', 'category', 'created_at')

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
