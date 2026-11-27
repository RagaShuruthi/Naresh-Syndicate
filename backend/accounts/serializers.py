from django.contrib.auth import authenticate
from rest_framework import serializers


class SuperAdminLoginSerializer(serializers.Serializer):
    username = serializers.CharField(required=True, trim_whitespace=True)
    password = serializers.CharField(required=True, write_only=True, style={'input_type': 'password'})

    def validate(self, attrs):
        username = attrs.get('username')
        password = attrs.get('password')

        user = authenticate(username=username, password=password)
        if not user:
            raise serializers.ValidationError('Invalid username or password.')
        if not user.is_active:
            raise serializers.ValidationError('This account is inactive.')
        if not user.is_superuser:
            raise serializers.ValidationError('Access denied. Super Admin privileges required.')

        attrs['user'] = user
        return attrs
