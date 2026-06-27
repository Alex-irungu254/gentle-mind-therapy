from django.db import models
from django.utils import timezone
from django.contrib.auth.models import User
import uuid
import os


def get_ebook_upload_path(instance, filename):
    ext = os.path.splitext(filename)[1].lower()
    return f"ebooks/{uuid.uuid4().hex}{ext}"


def get_ebook_cover_path(instance, filename):
    ext = os.path.splitext(filename)[1].lower()
    return f"ebook_covers/{uuid.uuid4().hex}{ext}"


class BookingTicket(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('allocated', 'Allocated'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    ticket_id = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    ticket_number = models.PositiveIntegerField(unique=True, editable=False)
    user = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name='bookings')
    full_name = models.CharField(max_length=255)
    email = models.EmailField()
    phone_number = models.CharField(max_length=20)
    concern = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    allocated_time = models.DateTimeField(null=True, blank=True)
    queue_position = models.PositiveIntegerField(null=True, blank=True)

    # Zoom fields — populated when admin assigns the session
    zoom_meeting_id = models.CharField(max_length=100, blank=True)
    zoom_join_url = models.URLField(blank=True)
    zoom_start_url = models.URLField(max_length=1000, blank=True)
    zoom_password = models.CharField(max_length=50, blank=True)

    # Google Calendar event ID for cancellation/update
    google_event_id = models.CharField(max_length=200, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['created_at']

    def save(self, *args, **kwargs):
        if not self.ticket_number:
            last = BookingTicket.objects.order_by('-ticket_number').first()
            self.ticket_number = (last.ticket_number + 1) if last else 1001
        if not self.queue_position:
            pending_count = BookingTicket.objects.filter(status='pending').count()
            self.queue_position = pending_count + 1
        super().save(*args, **kwargs)

    @classmethod
    def recalculate_queue(cls):
        for i, ticket in enumerate(cls.objects.filter(status='pending').order_by('created_at'), start=1):
            ticket.queue_position = i
            ticket.save(update_fields=['queue_position'])

    def __str__(self):
        return f"Ticket #{self.ticket_number} - {self.full_name}"


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    phone_number = models.CharField(max_length=30)
    created_at = models.DateTimeField(auto_now_add=True)
    profile_picture = models.ImageField(upload_to='profile_pictures/', null=True, blank=True)

    def __str__(self):
        return f"Profile for {self.user.username}"


class PendingPayment(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('failed', 'Failed'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='payments')
    full_name = models.CharField(max_length=255)
    email = models.EmailField()
    phone_number = models.CharField(max_length=20)
    concern = models.TextField(blank=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2, default=500)
    payment_reference = models.CharField(max_length=255, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    ticket = models.ForeignKey(BookingTicket, null=True, blank=True, on_delete=models.SET_NULL, related_name='pending_payments')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Payment #{self.pk} — {self.full_name} ({self.status})"


class Post(models.Model):
    POST_TYPES = [
        ('text', 'Text'),
        ('image', 'Image'),
        ('audio', 'Audio'),
        ('video', 'Video'),
        ('live', 'Live Stream'),
    ]

    title = models.CharField(max_length=255)
    content = models.TextField(blank=True)
    post_type = models.CharField(max_length=10, choices=POST_TYPES, default='text')
    media_file = models.FileField(upload_to='media/', null=True, blank=True)
    thumbnail = models.ImageField(upload_to='thumbnails/', null=True, blank=True)
    live_stream_url = models.URLField(blank=True, null=True)
    is_live = models.BooleanField(default=False)
    is_published = models.BooleanField(default=True)
    views = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.post_type.upper()}: {self.title}"


class ChatMessage(models.Model):
    session_id = models.CharField(max_length=100)
    sender_name = models.CharField(max_length=100)
    sender_email = models.EmailField(blank=True)
    message = models.TextField()
    is_admin = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"{self.sender_name}: {self.message[:50]}"


class LiveSession(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    stream_url = models.URLField(blank=True)
    platform = models.CharField(max_length=50, default='custom')
    is_active = models.BooleanField(default=False)
    started_at = models.DateTimeField(null=True, blank=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Live: {self.title}"


class Service(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField()
    icon = models.CharField(max_length=50, default='leaf')
    price = models.CharField(max_length=100, blank=True)
    duration = models.CharField(max_length=50, blank=True)
    is_active = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return self.title


class EBook(models.Model):
    title = models.CharField(max_length=255)
    author = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    cover_image = models.ImageField(upload_to=get_ebook_cover_path, null=True, blank=True)
    ebook_file = models.FileField(upload_to=get_ebook_upload_path)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    pages = models.PositiveIntegerField(default=0)
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=5.0)
    review_count = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField(default=True)
    purchase_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class EBookPurchase(models.Model):
    ebook = models.ForeignKey(EBook, on_delete=models.CASCADE, related_name='purchases')
    buyer_name = models.CharField(max_length=255)
    buyer_email = models.EmailField()
    download_token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    payment_reference = models.CharField(max_length=255, blank=True)
    is_paid = models.BooleanField(default=False)
    downloaded = models.BooleanField(default=False)
    purchased_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.buyer_email} → {self.ebook.title}"
