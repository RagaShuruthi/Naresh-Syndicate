import csv
from datetime import timedelta
from io import BytesIO

from django.db.models import Count, Q
from django.db.models.functions import TruncDate, TruncMonth
from django.http import HttpResponse
from django.utils import timezone
from openpyxl import Workbook
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsSuperAdmin
from catalogue.models import Product
from .models import AnalyticsEvent
from .serializers import AnalyticsTrackSerializer

WHATSAPP_CLICK_DISCLAIMER = (
    'WhatsApp enquiry clicks measure user intent (button clicks) and do not confirm '
    'that the customer actually sent the message inside WhatsApp.'
)


class AnalyticsTrackView(APIView):
    """
    POST /api/analytics/track/
    Records anonymous product interaction events without storing any PII.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = AnalyticsTrackSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        event = serializer.save()
        return Response(
            {
                'success': True,
                'message': 'Analytics event recorded.',
                'data': {
                    'id': event.id,
                    'event_type': event.event_type,
                    'product_id': event.product_id,
                    'category_id': event.category_id,
                    'created_at': event.created_at,
                },
            },
            status=status.HTTP_201_CREATED,
        )


def _top_products_for_event(event_type: str, limit: int = 10):
    return list(
        AnalyticsEvent.objects
        .filter(event_type=event_type, product__isnull=False)
        .values('product_id', 'product__product_name', 'product__slug')
        .annotate(count=Count('id'))
        .order_by('-count')[:limit]
    )


class AdminAnalyticsOverviewView(APIView):
    """
    GET /api/admin/analytics/overview/
    """
    permission_classes = [IsSuperAdmin]

    def get(self, request):
        totals = AnalyticsEvent.objects.aggregate(
            total_product_views=Count('id', filter=Q(event_type=AnalyticsEvent.EVENT_PRODUCT_VIEW)),
            total_add_to_cart=Count('id', filter=Q(event_type=AnalyticsEvent.EVENT_ADD_TO_CART)),
            total_whatsapp_enquiry_clicks=Count('id', filter=Q(event_type=AnalyticsEvent.EVENT_WHATSAPP_ENQUIRY)),
        )

        return Response({
            'success': True,
            'metric_note': WHATSAPP_CLICK_DISCLAIMER,
            'overview': {
                'total_product_views': totals['total_product_views'] or 0,
                'total_add_to_cart_events': totals['total_add_to_cart'] or 0,
                'total_whatsapp_enquiry_clicks': totals['total_whatsapp_enquiry_clicks'] or 0,
            },
            'most_viewed_products': _top_products_for_event(AnalyticsEvent.EVENT_PRODUCT_VIEW),
            'most_added_to_cart_products': _top_products_for_event(AnalyticsEvent.EVENT_ADD_TO_CART),
            'most_enquired_products_by_clicks': _top_products_for_event(AnalyticsEvent.EVENT_WHATSAPP_ENQUIRY),
        })


class AdminAnalyticsDailyView(APIView):
    """
    GET /api/admin/analytics/daily/?days=30
    Returns daily and monthly event activity.
    """
    permission_classes = [IsSuperAdmin]

    def get(self, request):
        try:
            days = min(365, max(1, int(request.query_params.get('days', 30))))
        except ValueError:
            days = 30

        since_date = timezone.now() - timedelta(days=days)

        daily_activity = list(
            AnalyticsEvent.objects
            .filter(created_at__gte=since_date)
            .annotate(date=TruncDate('created_at'))
            .values('date')
            .annotate(
                product_views=Count('id', filter=Q(event_type=AnalyticsEvent.EVENT_PRODUCT_VIEW)),
                add_to_cart=Count('id', filter=Q(event_type=AnalyticsEvent.EVENT_ADD_TO_CART)),
                whatsapp_enquiry_clicks=Count('id', filter=Q(event_type=AnalyticsEvent.EVENT_WHATSAPP_ENQUIRY)),
            )
            .order_by('date')
        )

        monthly_activity = list(
            AnalyticsEvent.objects
            .annotate(month=TruncMonth('created_at'))
            .values('month')
            .annotate(
                product_views=Count('id', filter=Q(event_type=AnalyticsEvent.EVENT_PRODUCT_VIEW)),
                add_to_cart=Count('id', filter=Q(event_type=AnalyticsEvent.EVENT_ADD_TO_CART)),
                whatsapp_enquiry_clicks=Count('id', filter=Q(event_type=AnalyticsEvent.EVENT_WHATSAPP_ENQUIRY)),
            )
            .order_by('month')
        )

        return Response({
            'success': True,
            'metric_note': WHATSAPP_CLICK_DISCLAIMER,
            'days': days,
            'daily_activity': daily_activity,
            'monthly_activity': monthly_activity,
        })


class AdminAnalyticsProductsView(APIView):
    """
    GET /api/admin/analytics/products/
    Returns per-product analytics summary.
    """
    permission_classes = [IsSuperAdmin]

    def get(self, request):
        products_stats = list(
            Product.objects
            .select_related('category')
            .annotate(
                views=Count(
                    'analytics_events',
                    filter=Q(analytics_events__event_type=AnalyticsEvent.EVENT_PRODUCT_VIEW),
                ),
                add_to_cart=Count(
                    'analytics_events',
                    filter=Q(analytics_events__event_type=AnalyticsEvent.EVENT_ADD_TO_CART),
                ),
                whatsapp_enquiry_clicks=Count(
                    'analytics_events',
                    filter=Q(analytics_events__event_type=AnalyticsEvent.EVENT_WHATSAPP_ENQUIRY),
                ),
            )
            .values(
                'id',
                'product_name',
                'slug',
                'category__category_name',
                'is_available',
                'views',
                'add_to_cart',
                'whatsapp_enquiry_clicks',
            )
            .order_by('-views', '-whatsapp_enquiry_clicks')
        )

        return Response({
            'success': True,
            'metric_note': WHATSAPP_CLICK_DISCLAIMER,
            'results': products_stats,
        })


class AdminAnalyticsEnquiriesView(APIView):
    """
    GET /api/admin/analytics/enquiries/
    Returns WhatsApp enquiry click analytics (explicitly labeled as click intent).
    """
    permission_classes = [IsSuperAdmin]

    def get(self, request):
        enquiry_qs = AnalyticsEvent.objects.filter(
            event_type=AnalyticsEvent.EVENT_WHATSAPP_ENQUIRY
        )

        by_product = list(
            enquiry_qs
            .filter(product__isnull=False)
            .values('product_id', 'product__product_name')
            .annotate(whatsapp_enquiry_clicks=Count('id'))
            .order_by('-whatsapp_enquiry_clicks')
        )

        by_category = list(
            enquiry_qs
            .filter(category__isnull=False)
            .values('category_id', 'category__category_name')
            .annotate(whatsapp_enquiry_clicks=Count('id'))
            .order_by('-whatsapp_enquiry_clicks')
        )

        daily_clicks = list(
            enquiry_qs
            .annotate(date=TruncDate('created_at'))
            .values('date')
            .annotate(whatsapp_enquiry_clicks=Count('id'))
            .order_by('-date')[:30]
        )

        return Response({
            'success': True,
            'metric_note': WHATSAPP_CLICK_DISCLAIMER,
            'total_whatsapp_enquiry_clicks': enquiry_qs.count(),
            'by_product': by_product,
            'by_category': by_category,
            'daily_clicks': daily_clicks,
        })


class AdminAnalyticsExportView(APIView):
    """
    GET /api/admin/analytics/export/?export_format=csv|xlsx
    Exports product analytics report as CSV or Excel (.xlsx).
    """
    permission_classes = [IsSuperAdmin]

    def get(self, request):
        export_format = request.query_params.get('export_format', 'csv').strip().lower()
        rows = (
            Product.objects
            .select_related('category')
            .annotate(
                views=Count(
                    'analytics_events',
                    filter=Q(analytics_events__event_type=AnalyticsEvent.EVENT_PRODUCT_VIEW),
                ),
                add_to_cart=Count(
                    'analytics_events',
                    filter=Q(analytics_events__event_type=AnalyticsEvent.EVENT_ADD_TO_CART),
                ),
                whatsapp_enquiry_clicks=Count(
                    'analytics_events',
                    filter=Q(analytics_events__event_type=AnalyticsEvent.EVENT_WHATSAPP_ENQUIRY),
                ),
            )
            .order_by('-views', '-whatsapp_enquiry_clicks')
        )

        headers = [
            'Product ID',
            'Product Name',
            'Category',
            'Price',
            'Available',
            'Product Views',
            'Add to Cart Events',
            'WhatsApp Enquiry Clicks (Intent Only)',
        ]

        if export_format == 'xlsx':
            wb = Workbook()
            ws = wb.active
            ws.title = 'Product Analytics'
            ws.append(headers)
            for p in rows:
                ws.append([
                    p.id,
                    p.product_name,
                    p.category.category_name if p.category else '',
                    float(p.discounted_price if p.discounted_price is not None else p.price),
                    'Yes' if p.is_available else 'No',
                    p.views,
                    p.add_to_cart,
                    p.whatsapp_enquiry_clicks,
                ])
            buffer = BytesIO()
            wb.save(buffer)
            buffer.seek(0)
            response = HttpResponse(
                buffer.getvalue(),
                content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            )
            response['Content-Disposition'] = 'attachment; filename="analytics_report.xlsx"'
            return response

        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="analytics_report.csv"'
        writer = csv.writer(response)
        writer.writerow(headers)
        for p in rows:
            writer.writerow([
                p.id,
                p.product_name,
                p.category.category_name if p.category else '',
                str(p.discounted_price if p.discounted_price is not None else p.price),
                'Yes' if p.is_available else 'No',
                p.views,
                p.add_to_cart,
                p.whatsapp_enquiry_clicks,
            ])
        return response
