from decimal import Decimal, InvalidOperation
from django.db.models import Case, Count, DecimalField, F, Q, When
from django.db.models.deletion import ProtectedError
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from accounts.permissions import IsSuperAdmin
from .models import Category, Product
from .serializers import CategorySerializer, ProductSerializer


# ==========================================
# PUBLIC APIs
# ==========================================

class PublicProductListView(generics.ListAPIView):
    """
    GET /api/products/
    Returns paginated active & available products with search, category, and price filtering.
    """
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = (
            Product.objects
            .select_related('category')
            .filter(is_available=True, category__is_active=True)
            .annotate(
                effective_price_val=Case(
                    When(discounted_price__isnull=False, then=F('discounted_price')),
                    default=F('price'),
                    output_field=DecimalField(max_digits=12, decimal_places=2),
                )
            )
        )

        # Search by product name
        search = self.request.query_params.get('search', '').strip()
        if search:
            queryset = queryset.filter(product_name__icontains=search)

        # Filter by category (ID or slug)
        category_param = self.request.query_params.get('category', '').strip()
        if category_param and category_param.lower() != 'all':
            if category_param.isdigit():
                queryset = queryset.filter(category_id=int(category_param))
            else:
                queryset = queryset.filter(category__slug=category_param)

        # Price filtering with validation
        min_price_raw = self.request.query_params.get('min_price')
        max_price_raw = self.request.query_params.get('max_price')

        if min_price_raw is not None and min_price_raw != '':
            try:
                min_price = Decimal(min_price_raw)
                if min_price < 0:
                    raise ValidationError({'min_price': 'min_price cannot be negative.'})
                queryset = queryset.filter(effective_price_val__gte=min_price)
            except InvalidOperation:
                raise ValidationError({'min_price': 'min_price must be a valid number.'})

        if max_price_raw is not None and max_price_raw != '':
            try:
                max_price = Decimal(max_price_raw)
                if max_price < 0:
                    raise ValidationError({'max_price': 'max_price cannot be negative.'})
                queryset = queryset.filter(effective_price_val__lte=max_price)
            except InvalidOperation:
                raise ValidationError({'max_price': 'max_price must be a valid number.'})

        ordering = self.request.query_params.get('ordering', '').strip()
        allowed_orderings = {'price', '-price', 'created_at', '-created_at', 'product_name', '-product_name'}
        if ordering in allowed_orderings:
            if ordering in ('price', '-price'):
                order_field = 'effective_price_val' if ordering == 'price' else '-effective_price_val'
                queryset = queryset.order_by(order_field)
            else:
                queryset = queryset.order_by(ordering)

        return queryset


class PublicProductDetailView(generics.RetrieveAPIView):
    """
    GET /api/products/<id>/
    Returns a single active & available product.
    """
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Product.objects.select_related('category').filter(
            is_available=True,
            category__is_active=True,
        )

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response({'success': True, 'data': serializer.data})


class PublicFeaturedProductListView(generics.ListAPIView):
    """
    GET /api/featured-products/
    Returns active, available, and featured products.
    """
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return (
            Product.objects
            .select_related('category')
            .filter(is_featured=True, is_available=True, category__is_active=True)
            .order_by('-created_at')
        )


class PublicCategoryListView(generics.ListAPIView):
    """
    GET /api/categories/
    Returns active categories with count of available products.
    """
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return (
            Category.objects
            .filter(is_active=True)
            .annotate(
                product_count=Count('products', filter=Q(products__is_available=True))
            )
            .order_by('category_name')
        )


class PublicCategoryDetailView(generics.RetrieveAPIView):
    """
    GET /api/categories/<id>/
    Returns details of a single active category.
    """
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return (
            Category.objects
            .filter(is_active=True)
            .annotate(
                product_count=Count('products', filter=Q(products__is_available=True))
            )
        )

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response({'success': True, 'data': serializer.data})


# ==========================================
# SUPER ADMIN APIs
# ==========================================

class AdminProductListCreateView(generics.ListCreateAPIView):
    """
    GET /api/admin/products/
    POST /api/admin/products/
    """
    serializer_class = ProductSerializer
    permission_classes = [IsSuperAdmin]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        queryset = Product.objects.select_related('category').all().order_by('-created_at')
        search = self.request.query_params.get('search', '').strip()
        if search:
            queryset = queryset.filter(product_name__icontains=search)
        category_id = self.request.query_params.get('category')
        if category_id and category_id.isdigit():
            queryset = queryset.filter(category_id=int(category_id))
        return queryset

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = serializer.save()
        return Response(
            {
                'success': True,
                'message': 'Product created successfully.',
                'data': self.get_serializer(product).data,
            },
            status=status.HTTP_201_CREATED,
        )


class AdminProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET / PUT / PATCH / DELETE /api/admin/products/<id>/
    """
    serializer_class = ProductSerializer
    permission_classes = [IsSuperAdmin]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    queryset = Product.objects.select_related('category').all()

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        return Response({'success': True, 'data': self.get_serializer(instance).data})

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        product = serializer.save()
        return Response({
            'success': True,
            'message': 'Product updated successfully.',
            'data': self.get_serializer(product).data,
        })

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.delete()
        return Response({
            'success': True,
            'message': 'Product deleted successfully.',
        })


class AdminCategoryListCreateView(generics.ListCreateAPIView):
    """
    GET / POST /api/admin/categories/
    """
    serializer_class = CategorySerializer
    permission_classes = [IsSuperAdmin]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        return (
            Category.objects
            .annotate(product_count=Count('products'))
            .order_by('category_name')
        )

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        category = serializer.save()
        return Response(
            {
                'success': True,
                'message': 'Category created successfully.',
                'data': self.get_serializer(category).data,
            },
            status=status.HTTP_201_CREATED,
        )


class AdminCategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET / PUT / PATCH / DELETE /api/admin/categories/<id>/
    """
    serializer_class = CategorySerializer
    permission_classes = [IsSuperAdmin]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    queryset = Category.objects.annotate(product_count=Count('products')).all()

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        return Response({'success': True, 'data': self.get_serializer(instance).data})

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        category = serializer.save()
        return Response({
            'success': True,
            'message': 'Category updated successfully.',
            'data': self.get_serializer(category).data,
        })

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        try:
            instance.delete()
        except ProtectedError:
            return Response(
                {
                    'success': False,
                    'message': 'Cannot delete category with existing products. Reassign or delete its products first.',
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response({
            'success': True,
            'message': 'Category deleted successfully.',
        })
