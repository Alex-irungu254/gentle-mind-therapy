from rest_framework import serializers
from .models import PendingPayment
import bleach


def sanitize(value):
    return bleach.clean(str(value), tags=[], strip=True) if value else value


class PendingPaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = PendingPayment
        fields = ['id', 'user', 'full_name', 'email', 'phone_number', 'concern',
                  'amount', 'payment_reference', 'status', 'ticket', 'created_at']
        read_only_fields = ['id', 'user', 'status', 'ticket', 'created_at']

    def validate_full_name(self, value):
        return sanitize(value)

    def validate_email(self, value):
        return sanitize(value)

    def validate_phone_number(self, value):
        return sanitize(value)

    def validate_concern(self, value):
        return sanitize(value)
