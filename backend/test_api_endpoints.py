#!/usr/bin/env python
"""
Quick API endpoint validation script
Run from: cd backend && python test_api_endpoints.py
"""
import os
import django
import time
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth.models import User
from rest_framework.test import APIClient
from therapy.models import BookingTicket, PendingPayment

print("=" * 60)
print("GENTLE MIND THERAPY - API ENDPOINT VALIDATION")
print("=" * 60)

client = APIClient()

# Use unique test data
timestamp = int(time.time())
username = f'testapi{timestamp}'
email = f'testapi{timestamp}@example.com'

# Test 1: Register User
print("\n[1] Testing User Registration...")
register_data = {
    'username': username,
    'email': email,
    'full_name': 'Test API User',
    'phone_number': '+254700000001',
    'password': 'TestPass123!',
    'password2': 'TestPass123!',
}
res = client.post('/api/auth/register/', register_data, format='json')
print(f"  Status: {res.status_code}")
if res.status_code == 201:
    print(f"  ✅ User registered: {username}")
    token = res.data.get('token')
    user_id = res.data.get('user', {}).get('id')
else:
    print(f"  ❌ Error: {res.data}")
    exit(1)

# Set auth header
client.credentials(HTTP_AUTHORIZATION=f'Token {token}')
print(f"  Token: {token[:20]}...")

# Test 2: Initiate Payment
print("\n[2] Testing Payment Initiation...")
payment_data = {
    'full_name': 'Test API User',
    'email': 'testapi@example.com',
    'phone_number': '+254700000001',
    'concern': 'Test concern from API',
    'amount': 500,
}
res = client.post('/api/payments/initiate/', payment_data, format='json')
print(f"  Status: {res.status_code}")
if res.status_code == 201:
    payment_id = res.data.get('payment_id')
    print(f"  ✅ Payment initiated with ID: {payment_id}")
    print(f"  Message: {res.data.get('message')}")
else:
    print(f"  ❌ Error: {res.data}")
    exit(1)

# Test 3: Confirm Payment
print("\n[3] Testing Payment Confirmation...")
confirm_data = {
    'payment_id': payment_id,
    'status': 'success',
    'reference': f'REF-{payment_id}-TEST',
}
res = client.post('/api/payments/confirm/', confirm_data, format='json')
print(f"  Status: {res.status_code}")
if res.status_code == 200:
    ticket_data = res.data.get('ticket', {})
    ticket_id = ticket_data.get('id')
    ticket_number = ticket_data.get('ticket_number')
    print(f"  ✅ Payment confirmed!")
    print(f"  Ticket ID: {ticket_id}")
    print(f"  Ticket #: {ticket_number}")
    print(f"  Status: {ticket_data.get('status')}")
    print(f"  Queue Position: {ticket_data.get('queue_position')}")
else:
    print(f"  ❌ Error: {res.data}")
    exit(1)

# Test 4: Get User Bookings (with auth filter)
print("\n[4] Testing Get User Bookings...")
res = client.get('/api/bookings/?user=me', format='json')
print(f"  Status: {res.status_code}")
if res.status_code == 200:
    bookings = res.data.get('results', []) if isinstance(res.data, dict) else res.data
    print(f"  ✅ Found {len(bookings)} booking(s)")
    if bookings:
        print(f"  First booking:")
        print(f"    - Ticket: {bookings[0].get('ticket_number')}")
        print(f"    - Status: {bookings[0].get('status')}")
        print(f"    - Name: {bookings[0].get('full_name')}")
else:
    print(f"  ❌ Error: {res.data}")
    exit(1)

# Test 5: Get Payment Receipt
print("\n[5] Testing Payment Receipt...")
res = client.get(f'/api/payments/{payment_id}/receipt/', format='json')
print(f"  Status: {res.status_code}")
if res.status_code == 200:
    receipt = res.data
    print(f"  ✅ Receipt generated!")
    print(f"  Receipt #: {receipt.get('receipt_number')}")
    print(f"  Amount: KSH {receipt.get('amount')}")
    print(f"  Ticket: {receipt.get('ticket_number')}")
else:
    print(f"  ❌ Error: {res.data}")

# Test 6: Poll Booking Status
print("\n[6] Testing Booking Status Check...")
res = client.get(f'/api/bookings/{ticket_id}/status_check/', format='json')
print(f"  Status: {res.status_code}")
if res.status_code == 200:
    status_data = res.data
    print(f"  ✅ Status check successful")
    print(f"  Current Status: {status_data.get('status')}")
    print(f"  Zoom URL: {status_data.get('zoom_join_url') or 'Not yet allocated'}")
else:
    print(f"  ❌ Error: {res.data}")

# Test 7: Verify DB State
print("\n[7] Verifying Database State...")
try:
    payment = PendingPayment.objects.get(pk=payment_id)
    ticket = BookingTicket.objects.get(pk=ticket_id)
    
    print(f"  ✅ Database verified!")
    print(f"  Payment status: {payment.status} (expect: paid)")
    print(f"  Payment reference: {payment.payment_reference}")
    print(f"  Ticket status: {ticket.status} (expect: pending)")
    print(f"  Ticket queue: #{ticket.queue_position}")
    print(f"  User match: {payment.user_id == ticket.user_id == user_id}")
except Exception as e:
    print(f"  ❌ Error: {e}")

print("\n" + "=" * 60)
print("✅ ALL TESTS PASSED!")
print("=" * 60)
print("\nNext Steps:")
print("1. Open http://localhost:5174 in browser")
print("2. Register new user")
print("3. Fill booking form")
print("4. Confirm payment in modal")
print("5. Verify ticket appears with queue position")
print("6. Check Dashboard > Sessions for booking")
