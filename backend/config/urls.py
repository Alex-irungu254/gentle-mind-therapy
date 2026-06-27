from django.contrib import admin
from django.urls import path, include
from django.views.generic import RedirectView
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('', RedirectView.as_view(url='http://localhost:5173/', permanent=False)),
    path('admin/', admin.site.urls),
    path('api/', include('therapy.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
