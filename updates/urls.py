from django.urls import path
from .views import articles_overview, article_detail, events_overview, career_opportunities_view, event_detail

app_name = 'updates'
urlpatterns = [
    path('special_events/', events_overview, name='events'),
    path('special_events/<slug:slug>/', event_detail, name='event_detail'),
    path('career_opportunities/', career_opportunities_view, name='career_opportunities'),
    path('articles/', articles_overview, name='articles'),
    path('article/<slug:slug>/', article_detail, name='article_detail'),
]