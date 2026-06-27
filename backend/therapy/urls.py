from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BookingTicketViewSet, PostViewSet, ChatMessageViewSet, LiveSessionViewSet, ServiceViewSet, EBookViewSet, EBookPurchaseViewSet, EBookDownloadView

router = DefaultRouter()
router.register(r'bookings', BookingTicketViewSet)
router.register(r'posts', PostViewSet)
router.register(r'chat', ChatMessageViewSet)
router.register(r'live', LiveSessionViewSet)
router.register(r'services', ServiceViewSet)
router.register(r'ebooks', EBookViewSet)
router.register(r'ebooks-purchase', EBookPurchaseViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('auth/', include('therapy.auth_urls')),
    path('payments/', include('therapy.payment_urls')),
    path('ebooks/download/<uuid:token>/', EBookDownloadView.as_view(), name='ebook-download'),
]
