from django.core.exceptions import ValidationError
from django.db import models
from django.utils.text import slugify
from .validators import validate_uploaded_image


def _generate_unique_slug(model_cls, value: str, instance_pk=None) -> str:
    base_slug = slugify(value) or 'item'
    slug = base_slug
    counter = 1
    qs = model_cls.objects.all()
    if instance_pk:
        qs = qs.exclude(pk=instance_pk)
    while qs.filter(slug=slug).exists():
        slug = f'{base_slug}-{counter}'
        counter += 1
    return slug


class Category(models.Model):
    category_name = models.CharField(max_length=150, unique=True)
    slug = models.SlugField(max_length=170, unique=True, blank=True)
    description = models.TextField(blank=True, default='')
    category_image = models.ImageField(
        upload_to='categories/',
        null=True,
        blank=True,
        validators=[validate_uploaded_image],
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Category'
        verbose_name_plural = 'Categories'
        ordering = ['category_name']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = _generate_unique_slug(Category, self.category_name, self.pk)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.category_name


class Product(models.Model):
    product_name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    description = models.TextField(blank=True, default='')
    price = models.DecimalField(max_digits=12, decimal_places=2)
    discounted_price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True,
    )
    product_image = models.ImageField(
        upload_to='products/',
        null=True,
        blank=True,
        validators=[validate_uploaded_image],
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name='products',
    )
    stock_quantity = models.PositiveIntegerField(null=True, blank=True)
    is_available = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['is_available', 'is_featured']),
            models.Index(fields=['price']),
            models.Index(fields=['product_name']),
        ]

    def clean(self):
        if self.price is not None and self.price < 0:
            raise ValidationError({'price': 'Price cannot be negative.'})
        if self.discounted_price is not None:
            if self.discounted_price < 0:
                raise ValidationError({'discounted_price': 'Discounted price cannot be negative.'})
            if self.price is not None and self.discounted_price > self.price:
                raise ValidationError({'discounted_price': 'Discounted price cannot exceed regular price.'})

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = _generate_unique_slug(Product, self.product_name, self.pk)
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.product_name
