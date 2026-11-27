from django.urls import path
from .views import (
    AdminAnalyticsDailyView,
    AdminAnalyticsEnquiriesView,
    AdminAnalyticsExportView,
    AdminAnalyticsOverviewView,
    AdminAnalyticsProductsView,
    AnalyticsTrackView,
)

urlpatterns = [
    path('analytics/track/', AnalyticsTrackView.as_view(), name='analytics-track'),
    path('admin/analytics/overview/', AdminAnalyticsOverviewView.as_view(), name='admin-analytics-overview'),
    path('admin/analytics/daily/', AdminAnalyticsDailyView.as_view(), name='admin-analytics-daily'),
    path('admin/analytics/products/', AdminAnalyticsProductsView.as_view(), name='admin-analytics-products'),
    path('admin/analytics/enquiries/', AdminAnalyticsEnquiriesView.as_view(), name='admin-analytics-enquiries'),
    path('admin/analytics/export/', AdminAnalyticsExportView.as_view(), name='admin-analytics-export'),
]
