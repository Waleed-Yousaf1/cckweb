from django.contrib import admin
from django.urls import path, include
from about.views import about_view, mission_history_view


urlpatterns = [
    path('', about_view, name='about_page'),
    path('mission_and_history/', mission_history_view, name='mission_and_history'),
    path('campus_facilities/', include('facilities.urls')),
    path('leadership_staff_overview/', include('staff.urls')),
]
