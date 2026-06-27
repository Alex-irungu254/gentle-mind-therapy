from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db import transaction
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from .auth_serializers import (RegisterSerializer, LoginSerializer,
                               UserProfileSerializer, ChangePasswordSerializer)
from .models import UserProfile
from .tasks import _html_wrap, _send_html


class RegisterView(APIView):
    permission_classes = [AllowAny]

    @transaction.atomic
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        username = serializer.validated_data['username']
        email = serializer.validated_data['email']
        password = serializer.validated_data['password']
        full_name = serializer.validated_data['full_name']
        phone_number = serializer.validated_data['phone_number']

        user = User.objects.create_user(username=username, email=email, password=password)
        user.first_name = full_name
        user.save(update_fields=['first_name'])
        UserProfile.objects.create(user=user, phone_number=phone_number)
        token, _ = Token.objects.get_or_create(user=user)

        send_welcome_email(user.id)

        return Response({
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'full_name': user.first_name,
                'phone_number': phone_number,
                   'is_staff': user.is_staff,
            },
            'token': token.key,
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data['email']
        password = serializer.validated_data['password']
        user = User.objects.filter(email__iexact=email).first()
        if user:
            user = authenticate(request, username=user.username, password=password)

        if user is None:
            return Response({'detail': 'Invalid credentials.'}, status=status.HTTP_401_UNAUTHORIZED)

        token, _ = Token.objects.get_or_create(user=user)
        profile = getattr(user, 'profile', None)

        return Response({
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'full_name': user.first_name,
                'phone_number': profile.phone_number if profile else '',
                   'is_staff': user.is_staff,
            },
            'token': token.key,
        })


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response({'detail': 'Logged out.'}, status=status.HTTP_200_OK)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = getattr(request.user, 'profile', None)
        return Response({
            'id': request.user.id,
            'username': request.user.username,
            'email': request.user.email,
            'full_name': request.user.first_name,
            'phone_number': profile.phone_number if profile else '',
               'is_staff': request.user.is_staff,
        })


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request):
        serializer = UserProfileSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        request.user.first_name = serializer.validated_data.get('full_name', request.user.first_name)
        request.user.email = serializer.validated_data.get('email', request.user.email)
        request.user.save(update_fields=['first_name', 'email'])

        profile = getattr(request.user, 'profile', None)
        if profile:
            profile.phone_number = serializer.validated_data['phone_number']
            profile.save(update_fields=['phone_number'])

        return Response({
            'id': request.user.id,
            'username': request.user.username,
            'email': request.user.email,
            'full_name': request.user.first_name,
            'phone_number': profile.phone_number if profile else '',
               'is_staff': request.user.is_staff,
        })


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        if not request.user.check_password(serializer.validated_data['current_password']):
            return Response({'current_password': 'Current password is incorrect.'}, status=status.HTTP_400_BAD_REQUEST)

        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save()
        return Response({'detail': 'Password updated successfully.'})


def send_welcome_email(user_id):
    from django.contrib.auth.models import User
    try:
        user = User.objects.get(pk=user_id)
    except User.DoesNotExist:
        return
    profile = getattr(user, 'profile', None)
    full_name = user.first_name or user.username
    phone_number = profile.phone_number if profile else ''
    html = f"""
<p>Dear <strong>{full_name}</strong>,</p>
<p>Welcome to Gentle Mind Therapy — we are honoured to support your mental wellness journey.</p>
<div style=\"background:#F4FAF8;border-radius:18px;padding:20px 24px;margin:24px 0;\">
  <p style=\"margin:0;font-size:14px;color:#1B4D4A;\"><strong>Getting started is simple:</strong></p>
  <ul style=\"padding-left:18px; color:#4A4A6A; font-size:14px;\">
    <li>Book a session from your dashboard.</li>
    <li>Track your appointments and receipts.</li>
    <li>Explore self-assessments and eBooks.</li>
  </ul>
</div>
<p style=\"margin:0 0 24px;\">We look forward to walking with you.</p>
<a href=\"http://localhost:5173\" class=\"btn\">Go to Dashboard</a>
<p style=\"margin:24px 0 0; color:#8A8AAA; font-size:13px;\">If you have any questions, reply to this email and we’ll help.</p>
"""
    _send_html(
        subject='Welcome to Gentle Mind Therapy',
        body_html=html,
        recipient=user.email,
    )
