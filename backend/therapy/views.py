import mimetypes
import os
import logging
from datetime import timedelta

from django.conf import settings
from django.http import FileResponse, Http404
from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django.core.mail import send_mail


from .models import (BookingTicket, Post, ChatMessage, LiveSession,
                     Service, EBook, EBookPurchase)
from .serializers import (BookingTicketSerializer, PostSerializer,
                          ChatMessageSerializer, LiveSessionSerializer,
                          ServiceSerializer, EBookSerializer,
                          EBookAdminSerializer, EBookPurchaseSerializer)
from .tasks import send_booking_confirmation, send_session_allocated, send_session_reminder

logger = logging.getLogger(__name__)


# ─── helpers ─────────────────────────────────────────────────────────────────

def _schedule_reminder(ticket):
    """Queue a 24-hour reminder via django-q if available, else skip gracefully."""
    if not ticket.allocated_time:
        return
    remind_at = ticket.allocated_time - timedelta(hours=24)
    if remind_at <= timezone.now():
        return  # Session is less than 24h away; send immediately
    try:
        from django_q.tasks import schedule, Schedule
        schedule(
            'therapy.tasks.send_session_reminder',
            ticket.pk,
            schedule_type=Schedule.ONCE,
            next_run=remind_at,
            name=f'reminder_ticket_{ticket.pk}',
        )
    except ImportError:
        logger.warning("[Reminder] django-q not installed; reminder not scheduled.")
    except Exception as exc:
        logger.error(f"[Reminder] Failed to schedule for ticket #{ticket.ticket_number}: {exc}")


def _create_zoom_meeting(ticket):
    """Try to create a Zoom meeting and attach details to ticket. Silent on failure."""
    if not all([settings.ZOOM_ACCOUNT_ID, settings.ZOOM_CLIENT_ID, settings.ZOOM_CLIENT_SECRET]):
        logger.info("[Zoom] Credentials not configured — skipping Zoom meeting creation.")
        return
    try:
        from .zoom_service import ZoomService
        svc = ZoomService()
        meeting = svc.create_meeting(
            topic=f"Therapy Session — {ticket.full_name}",
            start_time=ticket.allocated_time,
            duration_minutes=60,
            agenda=ticket.concern[:200] if ticket.concern else "",
            client_email=ticket.email,
        )
        ticket.zoom_meeting_id = str(meeting.get('id', ''))
        ticket.zoom_join_url = meeting.get('join_url', '')
        ticket.zoom_start_url = meeting.get('start_url', '')
        ticket.zoom_password = meeting.get('password', '')
        ticket.save(update_fields=[
            'zoom_meeting_id', 'zoom_join_url', 'zoom_start_url', 'zoom_password'
        ])
        logger.info(f"[Zoom] Created meeting {ticket.zoom_meeting_id} for ticket #{ticket.ticket_number}")
    except Exception as exc:
        logger.error(f"[Zoom] Failed for ticket #{ticket.ticket_number}: {exc}")


def _create_google_calendar_event(ticket):
    """Try to create a Google Calendar event. Silent on failure."""
    try:
        from .google_calendar_service import GoogleCalendarService
        from datetime import timedelta
        gcal = GoogleCalendarService()
        end_time = ticket.allocated_time + timedelta(hours=1)
        description = (
            f"Client: {ticket.full_name}\n"
            f"Email: {ticket.email}\n"
            f"Phone: {ticket.phone_number}\n"
        )
        if ticket.zoom_join_url:
            description += f"\nZoom Join URL: {ticket.zoom_join_url}"
        event = gcal.create_event(
            summary=f"Therapy — {ticket.full_name}",
            description=description,
            start_time=ticket.allocated_time,
            end_time=end_time,
            attendees=[ticket.email, settings.ADMIN_EMAIL],
            location=ticket.zoom_join_url or "Online",
        )
        event_id = event.get('id', '')
        ticket.google_event_id = event_id
        ticket.save(update_fields=['google_event_id'])
        logger.info(f"[GCal] Created event {event_id} for ticket #{ticket.ticket_number}")
    except ImportError:
        logger.info("[GCal] google-api libraries not installed — skipping calendar event.")
    except Exception as exc:
        logger.error(f"[GCal] Failed for ticket #{ticket.ticket_number}: {exc}")


# ─── Booking ─────────────────────────────────────────────────────────────────

class BookingTicketViewSet(viewsets.ModelViewSet):
    queryset = BookingTicket.objects.all()
    serializer_class = BookingTicketSerializer
    permission_classes = [IsAuthenticated]

    def get_permissions(self):
        if self.action == 'queue':
            return [AllowAny()]
        if self.action == 'allocate_time':
            return [IsAdminUser()]
        return [permission() for permission in self.permission_classes]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.is_staff:
            return queryset
        return queryset.filter(user=self.request.user)

    def perform_create(self, serializer):
        ticket = serializer.save(user=self.request.user)
        # Fire confirmation email immediately (sync — fast, always works)
        try:
            send_booking_confirmation(ticket.pk)
        except Exception as exc:
            logger.error(f"[Email] Booking confirmation failed for #{ticket.ticket_number}: {exc}")

    @action(detail=True, methods=['patch'])
    def allocate_time(self, request, pk=None):
        """
        Admin calls PATCH /api/bookings/<id>/allocate_time/
        Body: { "allocated_time": "2026-06-25T10:00:00+03:00" }
        Steps:
          1. Save time + status
          2. Create Zoom meeting
          3. Create Google Calendar event
          4. Email client + admin
          5. Schedule 24h reminder
        """
        ticket = self.get_object()
        allocated_time = request.data.get('allocated_time')
        if not allocated_time:
            return Response({'error': 'allocated_time is required'}, status=400)

        ticket.allocated_time = allocated_time
        ticket.status = 'allocated'
        ticket.save(update_fields=['allocated_time', 'status'])

        # Zoom → then Calendar → then Email (order matters: email includes Zoom link)
        _create_zoom_meeting(ticket)
        _create_google_calendar_event(ticket)

        try:
            send_session_allocated(ticket.pk)
        except Exception as exc:
            logger.error(f"[Email] session_allocated failed: {exc}")

        _schedule_reminder(ticket)

        # Return full updated ticket
        return Response(BookingTicketSerializer(ticket).data)

    @action(detail=False, methods=['get'], permission_classes=[AllowAny])
    def queue(self, request):
        tickets = BookingTicket.objects.filter(status='pending').order_by('created_at')
        return Response(BookingTicketSerializer(tickets, many=True).data)

    @action(detail=True, methods=['get'])
    def status_check(self, request, pk=None):
        """Client polls this to get real-time status + Zoom link once allocated."""
        ticket = self.get_object()
        data = BookingTicketSerializer(ticket).data
        # Include zoom join url if allocated
        if ticket.zoom_join_url:
            data['zoom_join_url'] = ticket.zoom_join_url
            data['zoom_meeting_id'] = ticket.zoom_meeting_id
            data['zoom_password'] = ticket.zoom_password
        return Response(data)


# ─── Posts ───────────────────────────────────────────────────────────────────

class PostViewSet(viewsets.ModelViewSet):
    queryset = Post.objects.filter(is_published=True)
    serializer_class = PostSerializer

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.views += 1
        instance.save(update_fields=['views'])
        return Response(self.get_serializer(instance).data)

    @action(detail=False, methods=['get'])
    def by_type(self, request):
        post_type = request.query_params.get('type', 'text')
        posts = self.queryset.filter(post_type=post_type)
        return Response(self.get_serializer(posts, many=True).data)


# ─── Chat ────────────────────────────────────────────────────────────────────

class ChatMessageViewSet(viewsets.ModelViewSet):
    queryset = ChatMessage.objects.all().order_by('created_at')
    serializer_class = ChatMessageSerializer

    def get_queryset(self):
        session_id = self.request.query_params.get('session_id')
        if session_id:
            return self.queryset.filter(session_id=session_id)
        return self.queryset


# ─── Live Session ─────────────────────────────────────────────────────────────

class LiveSessionViewSet(viewsets.ModelViewSet):
    queryset = LiveSession.objects.all()
    serializer_class = LiveSessionSerializer

    @action(detail=False, methods=['get'])
    def active(self, request):
        live = LiveSession.objects.filter(is_active=True).first()
        if live:
            return Response(self.get_serializer(live).data)
        return Response({'is_active': False}, status=200)

    @action(detail=True, methods=['post'])
    def start(self, request, pk=None):
        session = self.get_object()
        session.is_active = True
        session.started_at = timezone.now()
        session.save()
        return Response({'status': 'live started'})

    @action(detail=True, methods=['post'])
    def end(self, request, pk=None):
        session = self.get_object()
        session.is_active = False
        session.ended_at = timezone.now()
        session.save()
        return Response({'status': 'live ended'})


# ─── Services ────────────────────────────────────────────────────────────────

class ServiceViewSet(viewsets.ModelViewSet):
    queryset = Service.objects.filter(is_active=True)
    serializer_class = ServiceSerializer


# ─── EBooks ──────────────────────────────────────────────────────────────────

class EBookViewSet(viewsets.ModelViewSet):
    queryset = EBook.objects.filter(is_published=True)
    serializer_class = EBookSerializer

    def get_serializer_class(self):
        if self.request.user and self.request.user.is_staff:
            return EBookAdminSerializer
        return EBookSerializer

    def get_queryset(self):
        if self.request and self.request.user and self.request.user.is_staff:
            return EBook.objects.all()
        return EBook.objects.filter(is_published=True)


class EBookPurchaseViewSet(viewsets.ModelViewSet):
    queryset = EBookPurchase.objects.all()
    serializer_class = EBookPurchaseSerializer
    http_method_names = ['get', 'post', 'head', 'options']


class EBookDownloadView(APIView):
    def get(self, request, token):
        try:
            purchase = EBookPurchase.objects.select_related('ebook').get(
                download_token=token, is_paid=True,
            )
        except EBookPurchase.DoesNotExist:
            raise Http404("Invalid or unpaid download link.")

        ebook = purchase.ebook
        if not ebook.ebook_file:
            raise Http404("File not found.")

        file_path = ebook.ebook_file.path
        if not os.path.exists(file_path):
            raise Http404("File not found on disk.")

        purchase.downloaded = True
        purchase.save(update_fields=['downloaded'])

        content_type, _ = mimetypes.guess_type(file_path)
        response = FileResponse(open(file_path, 'rb'), content_type=content_type or 'application/octet-stream')
        safe_title = "".join(c for c in ebook.title if c.isalnum() or c in " _-").strip()
        response['Content-Disposition'] = f'attachment; filename="{safe_title}.pdf"'
        response['X-Content-Type-Options'] = 'nosniff'
        return response
