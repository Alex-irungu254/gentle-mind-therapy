from django.contrib import admin
from django.utils.html import format_html
from django.utils import timezone
from django.contrib import messages
from .models import BookingTicket, Post, ChatMessage, LiveSession, Service, EBook, EBookPurchase


@admin.register(BookingTicket)
class BookingTicketAdmin(admin.ModelAdmin):
    list_display = ['ticket_number', 'full_name', 'email', 'phone_number',
                    'status', 'queue_position', 'allocated_time', 'has_zoom', 'created_at']
    list_filter = ['status']
    search_fields = ['full_name', 'email', 'phone_number', 'ticket_number']
    ordering = ['created_at']
    readonly_fields = ['ticket_id', 'ticket_number', 'queue_position', 'created_at',
                       'zoom_meeting_id', 'zoom_join_url', 'zoom_start_url', 'zoom_password',
                       'google_event_id', 'zoom_host_link_display']
    actions = ['mark_completed', 'mark_cancelled', 'schedule_and_notify']

    fieldsets = (
        ('Client Info', {
            'fields': ('ticket_id', 'ticket_number', 'full_name', 'email', 'phone_number', 'concern')
        }),
        ('Queue', {
            'fields': ('status', 'queue_position', 'allocated_time')
        }),
        ('Zoom Meeting', {
            'fields': ('zoom_meeting_id', 'zoom_join_url', 'zoom_start_url', 'zoom_password', 'zoom_host_link_display'),
            'classes': ('collapse',),
        }),
        ('Google Calendar', {
            'fields': ('google_event_id',),
            'classes': ('collapse',),
        }),
        ('Timestamps', {
            'fields': ('created_at',),
            'classes': ('collapse',),
        }),
    )

    def has_zoom(self, obj):
        if obj.zoom_join_url:
            return format_html('<span style="color:green;font-weight:600;">✓ Zoom</span>')
        return format_html(
            '<span style="color:{};">{}</span>',
            '#aaa',
            '—'
)
    has_zoom.short_description = "Zoom"

    def zoom_host_link_display(self, obj):
        if obj.zoom_start_url:
            return format_html('<a href="{}" target="_blank" style="color:#2563EB;font-weight:600;">Open Host Link →</a>', obj.zoom_start_url)
        return "No Zoom meeting yet"
    zoom_host_link_display.short_description = "Host Link"

    def mark_completed(self, request, queryset):
        queryset.update(status='completed')
        BookingTicket.recalculate_queue()
        self.message_user(request, f"{queryset.count()} ticket(s) marked as completed.")
    mark_completed.short_description = "✅ Mark as Completed"

    def mark_cancelled(self, request, queryset):
        queryset.update(status='cancelled')
        BookingTicket.recalculate_queue()
        self.message_user(request, f"{queryset.count()} ticket(s) marked as cancelled.")
    mark_cancelled.short_description = "❌ Mark as Cancelled"

    def schedule_and_notify(self, request, queryset):
        """
        Bulk action: assign allocated_time = now + 1 day as a demo.
        In production the admin sets the time via inline editing / change view.
        This action is for quick scheduling of already-time-set tickets.
        """
        from therapy.views import _create_zoom_meeting, _create_google_calendar_event, _schedule_reminder
        from therapy.tasks import send_session_allocated

        count = 0
        for ticket in queryset.filter(status='allocated', allocated_time__isnull=False):
            _create_zoom_meeting(ticket)
            _create_google_calendar_event(ticket)
            try:
                send_session_allocated(ticket.pk)
            except Exception as exc:
                self.message_user(request, f"Email error for #{ticket.ticket_number}: {exc}", level=messages.WARNING)
            _schedule_reminder(ticket)
            count += 1
        self.message_user(request, f"Notified {count} client(s) with Zoom details and calendar events.")
    schedule_and_notify.short_description = "📧 Send Zoom + Notifications"


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ['title', 'post_type', 'is_published', 'is_live', 'views', 'created_at', 'thumbnail_preview']
    list_filter = ['post_type', 'is_published', 'is_live']
    search_fields = ['title', 'content']
    list_editable = ['is_published']

    def thumbnail_preview(self, obj):
        if obj.thumbnail:
            return format_html('<img src="{}" style="height:50px;border-radius:6px;"/>', obj.thumbnail.url)
        return "—"
    thumbnail_preview.short_description = "Thumbnail"


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ['sender_name', 'session_id', 'short_message', 'is_admin', 'created_at']
    list_filter = ['is_admin']
    search_fields = ['sender_name', 'message']

    def short_message(self, obj):
        return obj.message[:80]
    short_message.short_description = "Message"


@admin.register(LiveSession)
class LiveSessionAdmin(admin.ModelAdmin):
    list_display = ['title', 'platform', 'is_active', 'started_at', 'ended_at']
    list_filter = ['is_active', 'platform']
    actions = ['start_session', 'end_session']

    def start_session(self, request, queryset):
        queryset.update(is_active=True, started_at=timezone.now())
        self.message_user(request, f"Started {queryset.count()} live session(s).")
    start_session.short_description = "▶️ Start live session"

    def end_session(self, request, queryset):
        queryset.update(is_active=False, ended_at=timezone.now())
        self.message_user(request, f"Ended {queryset.count()} live session(s).")
    end_session.short_description = "⏹️ End live session"


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ['title', 'price', 'duration', 'is_active', 'order']
    list_editable = ['order', 'is_active']


@admin.register(EBook)
class EBookAdmin(admin.ModelAdmin):
    list_display = ['cover_preview', 'title', 'author', 'price', 'pages',
                    'purchase_count', 'is_published', 'created_at']
    list_filter = ['is_published']
    search_fields = ['title', 'author']
    list_editable = ['is_published']
    readonly_fields = ['purchase_count', 'created_at', 'updated_at', 'cover_preview']
    fieldsets = (
        ('Book Details', {'fields': ('title', 'author', 'description', 'cover_image', 'cover_preview')}),
        ('File & Pricing', {'fields': ('ebook_file', 'price', 'pages')}),
        ('Stats & Publishing', {'fields': ('rating', 'review_count', 'purchase_count', 'is_published', 'created_at', 'updated_at')}),
    )

    def cover_preview(self, obj):
        if obj.cover_image:
            return format_html('<img src="{}" style="height:60px;border-radius:6px;"/>', obj.cover_image.url)
        return "—"
    cover_preview.short_description = "Cover"


@admin.register(EBookPurchase)
class EBookPurchaseAdmin(admin.ModelAdmin):
    list_display = ['buyer_email', 'buyer_name', 'ebook', 'is_paid', 'downloaded', 'purchased_at']
    list_filter = ['is_paid', 'downloaded']
    search_fields = ['buyer_email', 'buyer_name']
    readonly_fields = ['download_token', 'purchased_at']
    list_editable = ['is_paid']
