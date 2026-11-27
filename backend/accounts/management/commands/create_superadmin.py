import getpass
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError
from django.core.validators import validate_email


class Command(BaseCommand):
    help = 'Securely create the single initial Super Admin user.'

    def handle(self, *args, **options):
        User = get_user_model()

        if User.objects.filter(is_superuser=True).exists():
            raise CommandError(
                'A Super Admin account already exists. Duplicate Super Admin creation is blocked.'
            )

        username = input('Super Admin Username: ').strip()
        if not username:
            raise CommandError('Username cannot be empty.')
        if User.objects.filter(username=username).exists():
            raise CommandError(f'A user with username "{username}" already exists.')

        email = input('Super Admin Email: ').strip()
        try:
            validate_email(email)
        except ValidationError as exc:
            raise CommandError('Please provide a valid email address.') from exc

        password = getpass.getpass('Super Admin Password: ')
        password_confirm = getpass.getpass('Confirm Password: ')
        if not password or password != password_confirm:
            raise CommandError('Passwords do not match or are empty.')

        try:
            validate_password(password)
        except ValidationError as exc:
            raise CommandError(' '.join(exc.messages)) from exc

        user = User.objects.create_superuser(
            username=username,
            email=email,
            password=password,
        )
        self.stdout.write(
            self.style.SUCCESS(f'Super Admin "{user.username}" created successfully.')
        )
