from django.urls import path
from .views import (
    AdminCategoryDetailView,
    AdminCategoryListCreateView,
    AdminProductDetailView,
    AdminProductListCreateView,
    PublicCategoryDetailView,
    PublicCategoryListView,
    PublicFeaturedProductListView,
    PublicProductDetailView,
    PublicProductListView,
)

urlpatterns = [
    # Public Catalogue Endpoints
    path('products/', PublicProductListView.as_view(), name='public-product-list'),
    path('products/<int:pk>/', PublicProductDetailView.as_view(), name='public-product-detail'),
    path('featured-products/', PublicFeaturedProductListView.as_view(), name='public-featured-products'),
    path('categories/', PublicCategoryListView.as_view(), name='public-category-list'),
    path('categories/<int:pk>/', PublicCategoryDetailView.as_view(), name='public-category-detail'),

    # Super Admin Catalogue Management Endpoints
    path('admin/products/', AdminProductListCreateView.as_view(), name='admin-product-list-create'),
    path('admin/products/<int:pk>/', AdminProductDetailView.as_view(), name='admin-product-detail'),
    path('admin/categories/', AdminCategoryListCreateView.as_view(), name='admin-category-list-create'),
    path('admin/categories/<int:pk>/', AdminCategoryDetailView.as_view(), name='admin-category-detail'),
]
