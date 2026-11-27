from rest_framework import serializers
from .models import Category, Product


class CategorySerializer(serializers.ModelSerializer):
    category_image_url = serializers.SerializerMethodField()
    product_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Category
        fields = [
            'id',
            'category_name',
            'slug',
            'description',
            'category_image',
            'category_image_url',
            'is_active',
            'product_count',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def get_category_image_url(self, obj):
        if not obj.category_image:
            return None
        request = self.context.get('request')
        url = obj.category_image.url
        return request.build_absolute_uri(url) if request else url


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.category_name', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)
    product_image_url = serializers.SerializerMethodField()
    effective_price = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id',
            'product_name',
            'slug',
            'description',
            'price',
            'discounted_price',
            'effective_price',
            'product_image',
            'product_image_url',
            'category',
            'category_name',
            'category_slug',
            'stock_quantity',
            'is_available',
            'is_featured',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_product_image_url(self, obj):
        if not obj.product_image:
            return None
        request = self.context.get('request')
        url = obj.product_image.url
        return request.build_absolute_uri(url) if request else url

    def get_effective_price(self, obj):
        if obj.discounted_price is not None:
            return str(obj.discounted_price)
        return str(obj.price)

    def validate(self, attrs):
        price = attrs.get('price', getattr(self.instance, 'price', None))
        discounted = attrs.get('discounted_price', getattr(self.instance, 'discounted_price', None))
        if price is not None and price < 0:
            raise serializers.ValidationError({'price': 'Price cannot be negative.'})
        if discounted is not None:
            if discounted < 0:
                raise serializers.ValidationError({'discounted_price': 'Discounted price cannot be negative.'})
            if price is not None and discounted > price:
                raise serializers.ValidationError({'discounted_price': 'Discounted price cannot exceed regular price.'})
        return attrs
