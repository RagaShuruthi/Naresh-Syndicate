from django.db import models
from catalogue.models import Category, Product


class AnalyticsEvent(models.Model):
    EVENT_PRODUCT_VIEW = 'PRODUCT_VIEW'
    EVENT_ADD_TO_CART = 'ADD_TO_CART'
    EVENT_WHATSAPP_ENQUIRY = 'WHATSAPP_ENQUIRY'

    EVENT_TYPE_CHOICES = [
        (EVENT_PRODUCT_VIEW, 'Product View'),
        (EVENT_ADD_TO_CART, 'Add to Cart'),
        (EVENT_WHATSAPP_ENQUIRY, 'WhatsApp Enquiry Click'),
    ]

    event_type = models.CharField(max_length=30, choices=EVENT_TYPE_CHOICES, db_index=True)
    product = models.ForeignKey(
        Product,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='analytics_events',
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='analytics_events',
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['event_type', 'created_at']),
        ]

    def __str__(self):
        return f'{self.event_type} ({self.created_at:%Y-%m-%d %H:%M})'
