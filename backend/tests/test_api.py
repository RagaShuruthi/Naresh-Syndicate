import io
import shutil
import tempfile
from decimal import Decimal
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import override_settings
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from analytics.models import AnalyticsEvent
from catalogue.models import Category, Product

User = get_user_model()
TEMP_MEDIA_ROOT = tempfile.mkdtemp()


def _create_test_image(name='test.png', fmt='PNG', size=(50, 50)):
    buf = io.BytesIO()
    img = Image.new('RGB', size, color=(20, 80, 160))
    img.save(buf, format=fmt)
    buf.seek(0)
    return SimpleUploadedFile(name, buf.read(), content_type=f'image/{fmt.lower()}')


@override_settings(MEDIA_ROOT=TEMP_MEDIA_ROOT)
class CatalogueAndAnalyticsAPITests(APITestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(TEMP_MEDIA_ROOT, ignore_errors=True)

    def setUp(self):
        self.superadmin = User.objects.create_superuser(
            username='bossadmin',
            email='boss@example.com',
            password='StrongPassword!2026',
        )
        self.regular_user = User.objects.create_user(
            username='regularuser',
            email='regular@example.com',
            password='RegularPassword!2026',
        )
        self.cat_active = Category.objects.create(
            category_name='Overlock Machines',
            description='High-speed industrial overlock machines',
            is_active=True,
        )
        self.cat_inactive = Category.objects.create(
            category_name='Archived Category',
            is_active=False,
        )
        self.prod_available = Product.objects.create(
            product_name='Juki MO-6700S Overlock',
            description='4-thread industrial overlock',
            price=Decimal('45000.00'),
            discounted_price=Decimal('42000.00'),
            category=self.cat_active,
            stock_quantity=5,
            is_available=True,
            is_featured=True,
        )
        self.prod_unavailable = Product.objects.create(
            product_name='Discontinued Lockstitch',
            price=Decimal('25000.00'),
            category=self.cat_active,
            is_available=False,
            is_featured=True,
        )
        self.prod_inactive_cat = Product.objects.create(
            product_name='Hidden Category Machine',
            price=Decimal('30000.00'),
            category=self.cat_inactive,
            is_available=True,
        )

    def _login_superadmin(self):
        res = self.client.post(
            '/api/admin/login/',
            {'username': 'bossadmin', 'password': 'StrongPassword!2026'},
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        token = res.data['token']
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token}')
        return token

    # 1. Super Admin Login & Duplicate Prevention
    def test_superadmin_login_and_logout(self):
        token = self._login_superadmin()
        self.assertTrue(len(token) > 10)

        me_res = self.client.get('/api/admin/me/')
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data['user']['username'], 'bossadmin')

        logout_res = self.client.post('/api/admin/logout/')
        self.assertEqual(logout_res.status_code, status.HTTP_200_OK)

        # Token should now be invalidated
        after_res = self.client.get('/api/admin/me/')
        self.assertEqual(after_res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_prevent_duplicate_superadmin_creation(self):
        with self.assertRaises(CommandError) as ctx:
            call_command('create_superadmin')
        self.assertIn('already exists', str(ctx.exception))

    def test_create_superadmin_when_none_exists(self):
        User.objects.filter(is_superuser=True).delete()
        with patch('builtins.input', side_effect=['newadmin', 'newadmin@example.com']), \
             patch('getpass.getpass', side_effect=['VeryStrongPass!99', 'VeryStrongPass!99']):
            call_command('create_superadmin')

        created = User.objects.get(username='newadmin')
        self.assertTrue(created.is_superuser)
        self.assertTrue(created.is_staff)
        self.assertTrue(created.check_password('VeryStrongPass!99'))

    # 2. Unauthorized Admin Access Rejection
    def test_unauthorized_admin_access_rejected(self):
        # Unauthenticated
        res_anon = self.client.get('/api/admin/products/')
        self.assertEqual(res_anon.status_code, status.HTTP_401_UNAUTHORIZED)

        res_analytics = self.client.get('/api/admin/analytics/overview/')
        self.assertEqual(res_analytics.status_code, status.HTTP_401_UNAUTHORIZED)

        # Non-superuser login rejected
        login_res = self.client.post(
            '/api/admin/login/',
            {'username': 'regularuser', 'password': 'RegularPassword!2026'},
            format='json',
        )
        self.assertEqual(login_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Even if authenticated via force_authenticate, non-superuser gets 403
        self.client.force_authenticate(user=self.regular_user)
        res_non_super = self.client.get('/api/admin/products/')
        self.assertEqual(res_non_super.status_code, status.HTTP_403_FORBIDDEN)

    # 3. Public Product & Category APIs
    def test_public_products_only_returns_active_and_available(self):
        res = self.client.get('/api/products/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data['success'])
        self.assertEqual(res.data['count'], 1)
        self.assertEqual(res.data['results'][0]['id'], self.prod_available.id)

    def test_public_product_filters_and_search(self):
        # Search match
        res_match = self.client.get('/api/products/?search=Juki')
        self.assertEqual(res_match.data['count'], 1)

        # Search miss
        res_miss = self.client.get('/api/products/?search=Brother')
        self.assertEqual(res_miss.data['count'], 0)

        # Price filter (effective price is 42000)
        res_price = self.client.get('/api/products/?min_price=40000&max_price=43000')
        self.assertEqual(res_price.data['count'], 1)

        res_price_out = self.client.get('/api/products/?min_price=50000')
        self.assertEqual(res_price_out.data['count'], 0)

        # Invalid price returns 400
        res_bad_price = self.client.get('/api/products/?min_price=abc')
        self.assertEqual(res_bad_price.status_code, status.HTTP_400_BAD_REQUEST)

    def test_public_featured_and_categories(self):
        feat_res = self.client.get('/api/featured-products/')
        self.assertEqual(feat_res.status_code, status.HTTP_200_OK)
        self.assertEqual(feat_res.data['count'], 1)

        cat_res = self.client.get('/api/categories/')
        self.assertEqual(cat_res.status_code, status.HTTP_200_OK)
        self.assertEqual(cat_res.data['count'], 1)
        self.assertEqual(cat_res.data['results'][0]['category_name'], 'Overlock Machines')

    # 4. Admin Category & Product CRUD + Image Validation
    def test_admin_category_and_product_crud(self):
        self._login_superadmin()

        # Create category
        cat_res = self.client.post(
            '/api/admin/categories/',
            {'category_name': 'Flatlock Machines', 'description': 'Interlock machines'},
            format='json',
        )
        self.assertEqual(cat_res.status_code, status.HTTP_201_CREATED)
        new_cat_id = cat_res.data['data']['id']

        # Create product with valid image
        img = _create_test_image('flatlock.png', 'PNG')
        prod_res = self.client.post(
            '/api/admin/products/',
            {
                'product_name': 'Siruba F007K Flatlock',
                'description': 'High-speed cylinder bed',
                'price': '58000.00',
                'category': new_cat_id,
                'stock_quantity': 4,
                'is_available': True,
                'is_featured': True,
                'product_image': img,
            },
            format='multipart',
        )
        self.assertEqual(prod_res.status_code, status.HTTP_201_CREATED)
        new_prod_id = prod_res.data['data']['id']
        self.assertIsNotNone(prod_res.data['data']['product_image_url'])

        # Edit product price and availability
        patch_res = self.client.patch(
            f'/api/admin/products/{new_prod_id}/',
            {'price': '56000.00', 'is_available': False},
            format='json',
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data['data']['price'], '56000.00')
        self.assertFalse(patch_res.data['data']['is_available'])

        # Delete product
        del_res = self.client.delete(f'/api/admin/products/{new_prod_id}/')
        self.assertEqual(del_res.status_code, status.HTTP_200_OK)
        self.assertFalse(Product.objects.filter(id=new_prod_id).exists())

    def test_image_upload_validation(self):
        self._login_superadmin()

        # Disallowed extension (.txt)
        bad_ext = SimpleUploadedFile('malware.txt', b'not an image', content_type='text/plain')
        res_ext = self.client.post(
            '/api/admin/products/',
            {
                'product_name': 'Bad Ext Product',
                'price': '1000.00',
                'category': self.cat_active.id,
                'product_image': bad_ext,
            },
            format='multipart',
        )
        self.assertEqual(res_ext.status_code, status.HTTP_400_BAD_REQUEST)

        # Fake image bytes disguised as .png
        fake_png = SimpleUploadedFile('fake.png', b'definitely not png binary', content_type='image/png')
        res_fake = self.client.post(
            '/api/admin/products/',
            {
                'product_name': 'Fake PNG Product',
                'price': '1000.00',
                'category': self.cat_active.id,
                'product_image': fake_png,
            },
            format='multipart',
        )
        self.assertEqual(res_fake.status_code, status.HTTP_400_BAD_REQUEST)

        # Oversized image (> 5 MB)
        with override_settings(MAX_UPLOAD_IMAGE_SIZE_BYTES=100):
            big_img = _create_test_image('big.png', 'PNG', size=(200, 200))
            res_big = self.client.post(
                '/api/admin/products/',
                {
                    'product_name': 'Oversized Product',
                    'price': '1000.00',
                    'category': self.cat_active.id,
                    'product_image': big_img,
                },
                format='multipart',
            )
            self.assertEqual(res_big.status_code, status.HTTP_400_BAD_REQUEST)

    # 5. Analytics Event Tracking & Aggregation
    def test_analytics_tracking_and_aggregation(self):
        # Public can track valid events
        for event_type in [
            AnalyticsEvent.EVENT_PRODUCT_VIEW,
            AnalyticsEvent.EVENT_PRODUCT_VIEW,
            AnalyticsEvent.EVENT_ADD_TO_CART,
            AnalyticsEvent.EVENT_WHATSAPP_ENQUIRY,
        ]:
            res = self.client.post(
                '/api/analytics/track/',
                {'event_type': event_type, 'product_id': self.prod_available.id},
                format='json',
            )
            self.assertEqual(res.status_code, status.HTTP_201_CREATED)

        # Invalid event type rejected
        bad_res = self.client.post(
            '/api/analytics/track/',
            {'event_type': 'USER_EMAIL_HARVEST'},
            format='json',
        )
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Admin analytics overview
        self._login_superadmin()
        overview = self.client.get('/api/admin/analytics/overview/')
        self.assertEqual(overview.status_code, status.HTTP_200_OK)
        self.assertEqual(overview.data['overview']['total_product_views'], 2)
        self.assertEqual(overview.data['overview']['total_add_to_cart_events'], 1)
        self.assertEqual(overview.data['overview']['total_whatsapp_enquiry_clicks'], 1)
        self.assertIn('do not confirm', overview.data['metric_note'])

        # Daily/monthly endpoint
        daily = self.client.get('/api/admin/analytics/daily/')
        self.assertEqual(daily.status_code, status.HTTP_200_OK)
        self.assertTrue(len(daily.data['daily_activity']) >= 1)

        # Products analytics endpoint
        prod_stats = self.client.get('/api/admin/analytics/products/')
        self.assertEqual(prod_stats.status_code, status.HTTP_200_OK)

        # Enquiries analytics endpoint
        enq_stats = self.client.get('/api/admin/analytics/enquiries/')
        self.assertEqual(enq_stats.status_code, status.HTTP_200_OK)
        self.assertEqual(enq_stats.data['total_whatsapp_enquiry_clicks'], 1)

        # CSV Export
        csv_res = self.client.get('/api/admin/analytics/export/?export_format=csv')
        self.assertEqual(csv_res.status_code, status.HTTP_200_OK)
        self.assertIn('text/csv', csv_res['Content-Type'])

        # Excel Export
        xlsx_res = self.client.get('/api/admin/analytics/export/?export_format=xlsx')
        self.assertEqual(xlsx_res.status_code, status.HTTP_200_OK)
        self.assertIn('spreadsheetml.sheet', xlsx_res['Content-Type'])
