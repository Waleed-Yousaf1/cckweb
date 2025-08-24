"""
URL configuration for cckweb project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from core.views import home_view, account_view, dev_projects_view, privacy_policy_view, terms_view, honour_roll_view, inter_house_results
from django.conf import settings
from django.conf.urls.static import static
from django.views.decorators.csrf import csrf_exempt
from django_ckeditor_5.views import upload_file


urlpatterns = [
    path('admin/', admin.site.urls, name='admin'),
    path('', home_view, name='home'),
    path('honour_roll/', honour_roll_view, name='honour_roll'),
    path('inter_house_results/', inter_house_results, name='inter_house_results'),
    path('', include('accounts.urls')),
    path('development_projects/', dev_projects_view, name='development_projects'),
    path('account/', account_view, name='account'),
    path('about/', include('about.urls')),
    path('academic/', include('academic.urls')),
    path('updates/', include('updates.urls')),
    path('resources/', include('resources.urls', namespace='resources')),
    path('privacy_policy/', privacy_policy_view, name='privacy_policy'),
    path('terms_of_service/', terms_view, name='terms_of_service'),
    path('ckeditor5/', include('django_ckeditor_5.urls')),
    path('upload/', csrf_exempt(upload_file), name='ckeditor_5_upload'),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

# Serve static and media files during development
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)