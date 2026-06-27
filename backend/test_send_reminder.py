#!/usr/bin/env python
"""
Find the most recently allocated booking and trigger the 24-hour reminder task.
Run: .\venv4\Scripts\activate.ps1 ; python test_send_reminder.py
"""
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from therapy.tasks import send_session_reminder
from therapy.models import BookingTicket

# Find most recently allocated ticket
ticket = BookingTicket.objects.filter(status='allocated').order_by('-allocated_time').first()
if not ticket:
    print('No allocated tickets found.')
    raise SystemExit(1)

print('Found allocated ticket:', ticket.ticket_number, 'id=', ticket.id)

# Call reminder task
send_session_reminder(ticket.id)
print('Reminder task executed for ticket id', ticket.id)
