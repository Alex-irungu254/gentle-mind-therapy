from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import BookingTicket, PendingPayment
from .payment_serializers import PendingPaymentSerializer
from .tasks import send_booking_confirmation
from .serializers import BookingTicketSerializer


class PendingPaymentViewSet(viewsets.ModelViewSet):
    queryset = PendingPayment.objects.all()
    serializer_class = PendingPaymentSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'post', 'head', 'options']

    def get_queryset(self):
        return self.queryset.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['get'])
    def receipt(self, request, pk=None):
        try:
            payment = self.get_queryset().get(pk=pk, status='paid')
        except PendingPayment.DoesNotExist:
            return Response({'detail': 'Receipt not found.'}, status=status.HTTP_404_NOT_FOUND)

        ticket = payment.ticket
        ticket_number = ticket.ticket_number if ticket else None
        return Response({
            'receipt_number': f'RCT-{payment.pk:06d}',
            'date': payment.created_at.isoformat(),
            'client_name': payment.full_name,
            'client_email': payment.email,
            'ticket_number': ticket_number,
            'amount': float(payment.amount),
            'status': payment.status.upper(),
        })


class PaymentInitiateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        data = request.data
        serializer = PendingPaymentSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        payment = serializer.save(user=request.user)
        return Response({
            'payment_id': payment.id,
            'status': 'pending',
            'message': 'Payment initiated. Complete the payment to confirm your booking.',
        }, status=status.HTTP_201_CREATED)


class PaymentConfirmView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        payment_id = request.data.get('payment_id')
        reference = request.data.get('reference')
        status_value = request.data.get('status')
        if not payment_id or not status_value:
            return Response({'detail': 'payment_id and status are required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            payment = PendingPayment.objects.get(pk=payment_id, user=request.user)
        except PendingPayment.DoesNotExist:
            return Response({'detail': 'Payment not found.'}, status=status.HTTP_404_NOT_FOUND)

        if status_value != 'success':
            payment.status = 'failed'
            payment.payment_reference = reference or ''
            payment.save(update_fields=['status', 'payment_reference'])
            return Response({'status': 'failed', 'detail': 'Payment failed.'}, status=status.HTTP_400_BAD_REQUEST)

        payment.status = 'paid'
        payment.payment_reference = reference or ''
        payment.save(update_fields=['status', 'payment_reference'])

        ticket = BookingTicket.objects.create(
            user=request.user,
            full_name=payment.full_name,
            email=payment.email,
            phone_number=payment.phone_number,
            concern=payment.concern,
        )
        payment.ticket = ticket
        payment.save(update_fields=['ticket'])

        try:
            send_booking_confirmation(ticket.pk)
        except Exception:
            pass

        return Response({
            'ticket': BookingTicketSerializer(ticket).data,
            'status': 'success',
        })


class PaymentStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        try:
            payment = PendingPayment.objects.get(pk=pk, user=request.user)
        except PendingPayment.DoesNotExist:
            return Response({'detail': 'Payment not found.'}, status=status.HTTP_404_NOT_FOUND)

        return Response({
            'status': payment.status,
            'ticket_id': payment.ticket.id if payment.ticket else None,
        })
