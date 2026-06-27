#!/usr/bin/env python
"""
Test admin allocation flow: create a client booking, then allocate as staff.
Run: .\venv4\Scripts\activate.ps1 ; python test_admin_allocate.py
"""
import os
import django
import time
from django.utils import timezone
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from rest_framework.test import APIClient
from django.contrib.auth.models import User

client = APIClient()

# Create or get staff user
staff_username = 'admin_auto'
staff_email = 'admin_auto@example.com'
staff_password = 'AdminTest123!'
staff, created = User.objects.get_or_create(username=staff_username, defaults={'email': staff_email})
if created:
    staff.set_password(staff_password)
    staff.is_staff = True
    staff.is_superuser = True
    staff.save()
    print(f"Created staff user: {staff_username}")
else:
    if not staff.check_password(staff_password):
        staff.set_password(staff_password)
        staff.is_staff = True
        staff.is_superuser = True
        staff.save()
        print(f"Updated staff user password and flags: {staff_username}")

# Create client user via API registration
timestamp = int(time.time())
username = f'client_{timestamp}'
email = f'client_{timestamp}@example.com'
register_data = {
    'username': username,
    'email': email,
    'full_name': 'Client Tester',
    'phone_number': '+254711222333',
    'password': 'ClientPass123!',
    'password2': 'ClientPass123!',
}
res = client.post('/api/auth/register/', register_data, format='json')
print('Register status:', res.status_code)
if res.status_code != 201:
    print('Register failed:', res.data)
    raise SystemExit(1)
client_token = res.data['token']
print('Client token:', client_token)

# Client initiates payment
client.credentials(HTTP_AUTHORIZATION=f'Token {client_token}')
payment_data = {
    'full_name': 'Client Tester',
    'email': email,
    'phone_number': '+254711222333',
    'concern': 'Testing allocation emails',
    'amount': 500,
}
res = client.post('/api/payments/initiate/', payment_data, format='json')
print('Initiate status:', res.status_code, res.data)
if res.status_code != 201:
    print('Initiate failed')
    raise SystemExit(1)
payment_id = res.data['payment_id']

# Client confirms payment
confirm_data = {
    'payment_id': payment_id,
    'status': 'success',
    'reference': f'AUTO-REF-{payment_id}-{int(time.time())}',
}
res = client.post('/api/payments/confirm/', confirm_data, format='json')
print('Confirm status:', res.status_code)
if res.status_code != 200:
    print('Confirm failed:', res.data)
    raise SystemExit(1)
ticket = res.data['ticket']
ticket_id = ticket['id']
print('Created ticket:', ticket['ticket_number'], 'id=', ticket_id)

# Now allocate as staff
from rest_framework.authtoken.models import Token
staff_token, _ = Token.objects.get_or_create(user=staff)
print('Staff token:', staff_token.key[:24], '...')
client.credentials(HTTP_AUTHORIZATION=f'Token {staff_token.key}')

# Allocate time 48 hours from now
alloc_time = (timezone.now() + timezone.timedelta(days=2)).isoformat()
res = client.patch(f'/api/bookings/{ticket_id}/allocate_time/', {'allocated_time': alloc_time}, format='json')
print('Allocate status:', res.status_code)
if res.status_code not in (200, 201):
    print('Allocate failed:', res.data)
    raise SystemExit(1)
print('Allocation response ticket status:', res.data.get('status'))

print('\nDone. Check Django console for session-allocated and reminder emails.')
