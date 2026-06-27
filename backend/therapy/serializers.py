from rest_framework import serializers
from .models import BookingTicket, Post, ChatMessage, LiveSession, Service, EBook, EBookPurchase
import bleach


def sanitize(text):
    """Strip all HTML tags – guards against stored XSS."""
    return bleach.clean(str(text), tags=[], strip=True) if text else text


class BookingTicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = BookingTicket
        fields = [
            'id', 'ticket_id', 'ticket_number', 'full_name', 'email',
            'phone_number', 'concern', 'status', 'allocated_time',
            'queue_position',
            # Zoom — only returned once allocated; join_url is safe to expose
            'zoom_join_url', 'zoom_meeting_id', 'zoom_password',
            'created_at',
        ]
        read_only_fields = [
            'ticket_id', 'ticket_number', 'queue_position', 'created_at',
            'zoom_join_url', 'zoom_meeting_id', 'zoom_password',
        ]

    def validate_full_name(self, value):
        return sanitize(value)

    def validate_concern(self, value):
        return sanitize(value)


class PostSerializer(serializers.ModelSerializer):
    media_file_url = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = ['id', 'title', 'content', 'post_type', 'media_file',
                  'media_file_url', 'thumbnail', 'live_stream_url',
                  'is_live', 'is_published', 'views', 'created_at']

    def get_media_file_url(self, obj):
        if obj.media_file:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.media_file.url)
        return None

    def validate_title(self, value):
        return sanitize(value)

    def validate_content(self, value):
        return sanitize(value)


class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = ['id', 'session_id', 'sender_name', 'sender_email',
                  'message', 'is_admin', 'created_at']
        read_only_fields = ['created_at', 'is_admin']

    def validate_message(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("Message cannot be empty.")
        if len(value) > 2000:
            raise serializers.ValidationError("Message too long (max 2000 chars).")
        return sanitize(value)

    def validate_sender_name(self, value):
        return sanitize(value)


class LiveSessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = LiveSession
        fields = ['id', 'title', 'description', 'stream_url', 'platform',
                  'is_active', 'started_at', 'ended_at', 'created_at']


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ['id', 'title', 'description', 'icon', 'price', 'duration',
                  'is_active', 'order']


class EBookSerializer(serializers.ModelSerializer):
    cover_image_url = serializers.SerializerMethodField()
    has_file = serializers.SerializerMethodField()

    class Meta:
        model = EBook
        fields = ['id', 'title', 'author', 'description', 'cover_image_url',
                  'has_file', 'price', 'pages', 'rating', 'review_count',
                  'is_published', 'purchase_count', 'created_at']

    def get_cover_image_url(self, obj):
        if obj.cover_image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.cover_image.url)
        return None

    def get_has_file(self, obj):
        return bool(obj.ebook_file)


class EBookAdminSerializer(EBookSerializer):
    class Meta(EBookSerializer.Meta):
        fields = EBookSerializer.Meta.fields + ['ebook_file', 'updated_at']


class EBookPurchaseSerializer(serializers.ModelSerializer):
    ebook_title = serializers.CharField(source='ebook.title', read_only=True)

    class Meta:
        model = EBookPurchase
        fields = ['id', 'ebook', 'ebook_title', 'buyer_name', 'buyer_email',
                  'download_token', 'is_paid', 'purchased_at']
        read_only_fields = ['download_token', 'is_paid', 'purchased_at']

    def validate_buyer_name(self, value):
        return sanitize(value)
