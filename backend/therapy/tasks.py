"""
Background tasks for Gentle Mind Therapy.
Run the worker with: python manage.py qcluster
Tasks are scheduled via django-q2 (django_q).
"""
from django.conf import settings
from django.utils import timezone
from django.utils.html import strip_tags
from django.core.mail import send_mail, EmailMultiAlternatives
import logging

logger = logging.getLogger(__name__)


# ─── Email helpers ────────────────────────────────────────────────────────────

def _html_wrap(body_html: str) -> str:
    """Wrap body content in a consistent branded HTML email shell."""
    return f"""
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <style>
    body {{ font-family: 'Helvetica Neue', Arial, sans-serif; background: #F8F6F2; margin: 0; padding: 0; }}
    .wrapper {{ max-width: 580px; margin: 32px auto; background: white;
                border-radius: 16px; overflow: hidden;
                box-shadow: 0 4px 24px rgba(27,77,74,0.10); }}
    .header {{ background: linear-gradient(135deg, #1B4D4A, #4F8B7A);
               padding: 32px 40px; text-align: center; }}
    .header h1 {{ color: white; font-size: 22px; margin: 0;
                  font-family: Georgia, serif; font-weight: 600; }}
    .header p {{ color: rgba(255,255,255,0.75); font-size: 13px; margin: 6px 0 0; }}
    .body {{ padding: 36px 40px; color: #4A4A6A; line-height: 1.7; font-size: 15px; }}
    .card {{ background: #F0F7F4; border-radius: 12px; padding: 20px 24px; margin: 24px 0;
             border-left: 4px solid #4F8B7A; }}
    .card .label {{ font-size: 11px; font-weight: 700; color: #4F8B7A;
                    text-transform: uppercase; letter-spacing: 0.08em; }}
    .card .value {{ font-size: 18px; font-weight: 600; color: #1B4D4A; margin-top: 4px; }}
    .btn {{ display: inline-block; background: linear-gradient(135deg, #D4956A, #C67D4F);
            color: white; padding: 14px 32px; border-radius: 100px;
            font-weight: 600; font-size: 15px; text-decoration: none; margin: 24px 0 8px; }}
    .footer {{ background: #1B4D4A; padding: 20px 40px; text-align: center;
               color: rgba(255,255,255,0.55); font-size: 12px; }}
    table {{ width: 100%; border-collapse: collapse; margin: 16px 0; }}
    td {{ padding: 10px 0; border-bottom: 1px solid #EEE; font-size: 14px; }}
    td:first-child {{ color: #8A8AAA; width: 40%; }}
    td:last-child {{ font-weight: 600; color: #1B4D4A; }}
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <h1><img src="backend\media\media\Gemini_Generated_Image_yelj8pyelj8pyelj.png" alt="Gentle Mind Therapy"></h1>
      <p>Compassionate care for your mental wellbeing</p>
    </div>
    <div class="body">{body_html}</div>
    <div class="footer">
      © Gentle Mind Therapy · Nairobi, Kenya<br>
      This email was sent regarding your therapy session booking.
    </div>
  </div>
</body>
</html>"""


def _send_html(subject, body_html, recipient, from_email=None):
    from_email = from_email or settings.DEFAULT_FROM_EMAIL
    EMAIL_HOST_USER = settings.EMAIL_HOST_USER
    message = strip_tags(body_html)
    #msg = EmailMultiAlternatives(subject, plain, from_email, [recipient])
    msg = send_mail(subject, message, EMAIL_HOST_USER, recipient_list=[recipient], html_message=body_html)
    msg.attach_alternative(_html_wrap(body_html), "text/html")
    try:
        msg.send()
    except Exception as exc:
        logger.error(f"[Email] Failed to send to {recipient}: {exc}")


# ─── Task: booking confirmation (fire immediately after booking) ───────────────

def send_booking_confirmation(ticket_id: int):
    from .models import BookingTicket
    try:
        ticket = BookingTicket.objects.get(pk=ticket_id)
    except BookingTicket.DoesNotExist:
        return

    html = f"""
<p>Dear <strong>{ticket.full_name}</strong>,</p>
<p>Thank you for reaching out. We've received your therapy session request and created a
booking ticket for you. Our therapist will review your request and allocate a time slot shortly.</p>

<div class="card">
  <div class="label">Your Ticket Number</div>
  <div class="value" style="font-size:32px;">#{ticket.ticket_number}</div>
</div>

<table>
  <tr><td>Name</td><td>{ticket.full_name}</td></tr>
  <tr><td>Email</td><td>{ticket.email}</td></tr>
  <tr><td>Phone</td><td>{ticket.phone_number}</td></tr>
  <tr><td>Queue Position</td><td>#{ticket.queue_position}</td></tr>
  <tr><td>Status</td><td>⏳ Pending Allocation</td></tr>
</table>

<p>We use a <strong>first-come, first-served</strong> queue. You will receive another email
the moment your session time is confirmed.</p>
<p>With care,<br><strong>Gentle Mind Therapy Team</strong></p>
"""
    _send_html(
        subject=f"Booking Confirmed — Ticket #{ticket.ticket_number} | Gentle Mind Therapy",
        body_html=html,
        recipient=ticket.email,
    )
    logger.info(f"[Task] Sent booking confirmation for ticket #{ticket.ticket_number}")


# ─── Task: session allocated (fire when admin assigns date/time) ───────────────

def send_session_allocated(ticket_id: int):
    from .models import BookingTicket
    try:
        ticket = BookingTicket.objects.get(pk=ticket_id)
    except BookingTicket.DoesNotExist:
        return

    from django.utils.formats import date_format
    import pytz

    nairobi = pytz.timezone('Africa/Nairobi')
    dt = ticket.allocated_time
    if dt and timezone.is_aware(dt):
        dt_local = dt.astimezone(nairobi)
        dt_display = dt_local.strftime('%A, %d %B %Y at %I:%M %p (EAT)')
    else:
        dt_display = str(ticket.allocated_time)

    # Build Zoom block if meeting exists
    zoom_block = ""
    if ticket.zoom_join_url:
        zoom_block = f"""
<div class="card" style="border-left-color: #2563EB; background: #EBF3FF;">
  <div class="label" style="color:#2563EB;">Zoom Meeting Details</div>
  <table style="margin:12px 0 0;">
    <tr><td>Meeting ID</td><td>{ticket.zoom_meeting_id}</td></tr>
    <tr><td>Password</td><td>{ticket.zoom_password}</td></tr>
  </table>
  <a href="{ticket.zoom_join_url}" class="btn" style="margin-top:16px;display:inline-block;">
    Join Zoom Meeting →
  </a>
</div>
<p style="font-size:13px;color:#8A8AAA;">
  The meeting link becomes active at your scheduled time. Please join 5 minutes early.
</p>
"""

    html = f"""
<p>Dear <strong>{ticket.full_name}</strong>,</p>
<p>Great news — your therapy session has been scheduled! Please find your appointment details below.</p>

<div class="card">
  <div class="label">Session Date & Time</div>
  <div class="value">{dt_display}</div>
</div>

<table>
  <tr><td>Ticket #</td><td>#{ticket.ticket_number}</td></tr>
  <tr><td>Status</td><td>✅ Confirmed</td></tr>
</table>

{zoom_block}

<p>If you need to reschedule or have any questions, please reply to this email or contact us directly.</p>
<p>With care,<br><strong>Gentle Mind Therapy Team</strong></p>
"""
    _send_html(
        subject=f"Session Confirmed — {dt_display} | Gentle Mind Therapy",
        body_html=html,
        recipient=ticket.email,
    )

    # Also notify admin
    admin_html = f"""
<p>A session has been allocated for a client.</p>
<table>
  <tr><td>Client</td><td>{ticket.full_name}</td></tr>
  <tr><td>Email</td><td>{ticket.email}</td></tr>
  <tr><td>Phone</td><td>{ticket.phone_number}</td></tr>
  <tr><td>Ticket #</td><td>#{ticket.ticket_number}</td></tr>
  <tr><td>Scheduled</td><td>{dt_display}</td></tr>
</table>
{'<p><a href="' + ticket.zoom_start_url + '" class="btn">Open Zoom Host Link →</a></p>' if ticket.zoom_start_url else ''}
"""
    _send_html(
        subject=f"[Admin] Session Allocated — {ticket.full_name} #{ticket.ticket_number}",
        body_html=admin_html,
        recipient=settings.ADMIN_EMAIL,
    )
    logger.info(f"[Task] Sent session-allocated emails for ticket #{ticket.ticket_number}")


# ─── Task: 24-hour reminder (scheduled for session_time - 24h) ────────────────

def send_session_reminder(ticket_id: int):
    from .models import BookingTicket
    try:
        ticket = BookingTicket.objects.get(pk=ticket_id)
    except BookingTicket.DoesNotExist:
        return

    if ticket.status in ('cancelled', 'completed'):
        return  # No reminder if cancelled

    import pytz
    nairobi = pytz.timezone('Africa/Nairobi')
    dt = ticket.allocated_time
    if dt and timezone.is_aware(dt):
        dt_local = dt.astimezone(nairobi)
        dt_display = dt_local.strftime('%A, %d %B %Y at %I:%M %p (EAT)')
    else:
        dt_display = str(ticket.allocated_time)

    zoom_block = ""
    if ticket.zoom_join_url:
        zoom_block = f"""
<div class="card" style="border-left-color: #2563EB; background: #EBF3FF;">
  <div class="label" style="color:#2563EB;">Your Zoom Link</div>
  <a href="{ticket.zoom_join_url}" class="btn" style="display:inline-block;margin-top:12px;">
    Join Meeting →
  </a>
  <p style="font-size:13px;margin-top:8px;color:#4A4A6A;">
    Meeting ID: {ticket.zoom_meeting_id} &nbsp;|&nbsp; Password: {ticket.zoom_password}
  </p>
</div>"""

    # Client reminder
    html = f"""
<p>Dear <strong>{ticket.full_name}</strong>,</p>
<p>⏰ This is a friendly reminder that your therapy session is <strong>tomorrow</strong>.</p>

<div class="card">
  <div class="label">Your Session</div>
  <div class="value">{dt_display}</div>
</div>

{zoom_block}

<p>Please make sure you are in a quiet, private space 5–10 minutes before your session starts.</p>
<p>See you soon,<br><strong>Gentle Mind Therapy Team</strong></p>
"""
    _send_html(
        subject=f"Reminder: Your therapy session is tomorrow — {dt_display}",
        body_html=html,
        recipient=ticket.email,
    )

    # Admin reminder
    admin_html = f"""
<p>Session reminder — you have an appointment tomorrow.</p>
<table>
  <tr><td>Client</td><td>{ticket.full_name}</td></tr>
  <tr><td>Email</td><td>{ticket.email}</td></tr>
  <tr><td>Phone</td><td>{ticket.phone_number}</td></tr>
  <tr><td>Time</td><td>{dt_display}</td></tr>
</table>
{'<p><a href="' + ticket.zoom_start_url + '" class="btn">Open Host Link →</a></p>' if ticket.zoom_start_url else ''}
"""
    _send_html(
        subject=f"[Reminder] Tomorrow: {ticket.full_name} — {dt_display}",
        body_html=admin_html,
        recipient=settings.ADMIN_EMAIL,
    )
    logger.info(f"[Task] Sent reminders for ticket #{ticket.ticket_number}")
