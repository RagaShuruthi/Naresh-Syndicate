from rest_framework import serializers
from catalogue.models import Category, Product
from .models import AnalyticsEvent


class AnalyticsTrackSerializer(serializers.ModelSerializer):
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(),
        source='product',
        required=False,
        allow_null=True,
    )
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(),
        source='category',
        required=False,
        allow_null=True,
    )

    class Meta:
        model = AnalyticsEvent
        fields = ['id', 'event_type', 'product_id', 'category_id', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate_event_type(self, value):
        allowed = {
            AnalyticsEvent.EVENT_PRODUCT_VIEW,
            AnalyticsEvent.EVENT_ADD_TO_CART,
            AnalyticsEvent.EVENT_WHATSAPP_ENQUIRY,
        }
        if value not in allowed:
            raise serializers.ValidationError(
                f'Invalid event_type. Must be one of: {", ".join(sorted(allowed))}.'
            )
        return value

    def create(self, validated_data):
        product = validated_data.get('product')
        category = validated_data.get('category')
        if product and not category:
            validated_data['category'] = product.category
        return super().create(validated_data)
