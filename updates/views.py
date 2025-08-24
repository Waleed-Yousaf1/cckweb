from django.shortcuts import render, get_object_or_404
from .models import Article, JobOpening, Event
from django.utils import timezone
from datetime import datetime, timedelta

def download_center_view(request):
    return render(request, 'updates/articles_overview.html', {})


def articles_overview(request):
    articles = Article.objects.order_by('-created_at')  # latest first
    featured_articles = articles.filter(featured=True)[:2]
    return render(request, 'updates/articles_overview.html', {'articles': articles,
                                                              'featured_articles': featured_articles})

def article_detail(request, slug):
    article = get_object_or_404(Article, slug=slug)
    return render(request, 'updates/article_details.html', {'article': article})


def events_overview(request):
    today = timezone.now().date()

    # Get all events
    events = Event.objects.all()

    # Get upcoming events
    upcoming_events = events.filter(status='upcoming')
    cancelled_events = events.filter(status='cancelled')
    past_events = events.filter(status='past')

    # Get featured events (you can add a featured field or use upcoming events)
    featured_events = upcoming_events[:2]  # Show 2 featured events

    return render(request, 'updates/events_overview.html', {
        'events': events,
        'upcoming_events': upcoming_events,
        'cancelled_events': cancelled_events,
        'past_events': past_events,
        'featured_events': featured_events,
    })

def event_detail(request, slug):
    event = get_object_or_404(Event, slug=slug)
    return render(request, 'updates/event_details.html', {'event': event})


def career_opportunities_view(request):
    job_openings = JobOpening.objects.all()
    return render(request, 'updates/career_opportunities.html', {
        'job_openings': job_openings
    })

