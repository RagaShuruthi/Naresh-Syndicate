from django.contrib import admin
from .models import Category, Product


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('id', 'category_name', 'slug', 'is_active', 'created_at')
    list_filter = ('is_active',)
    search_fields = ('category_name', 'slug')
    prepopulated_fields = {'slug': ('category_name',)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'product_name',
        'category',
        'price',
        'discounted_price',
        'stock_quantity',
        'is_available',
        'is_featured',
        'updated_at',
    )
    list_filter = ('is_available', 'is_featured', 'category')
    search_fields = ('product_name', 'slug', 'description')
    prepopulated_fields = {'slug': ('product_name',)}
    list_editable = ('price', 'discounted_price', 'is_available', 'is_featured')
