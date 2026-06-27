from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .payment_views import PendingPaymentViewSet, PaymentInitiateView, PaymentConfirmView, PaymentStatusView

router = DefaultRouter()
router.register(r'', PendingPaymentViewSet, basename='payments')

urlpatterns = [
    path('initiate/', PaymentInitiateView.as_view(), name='payments-initiate'),
    path('confirm/', PaymentConfirmView.as_view(), name='payments-confirm'),
    path('', include(router.urls)),
]
