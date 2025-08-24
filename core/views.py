from django.shortcuts import render, get_object_or_404
from datetime import timezone
from datetime import datetime
from updates.models import Article
from core.models import HonourRoll, HonourRollEntry, HousePositions


def home_view(request):
    # existing context…
    admissions_open = True
    admissions_deadline = datetime(2025, 7, 29, tzinfo=timezone.utc)
    timestamp = int(admissions_deadline.timestamp())
    # Fetch latest 3 articles
    latest_articles = Article.objects.order_by('-created_at')[:3]

    return render(request, 'core/home.html', {
        'admissions_open': admissions_open,
        'admissions_timestamp': timestamp,
        'admissions_year': admissions_deadline.year,
        'latest_articles': latest_articles,
    })


def account_view(request):
    return render(request, 'core/account.html', {})

def dev_projects_view(request):
    return render(request, 'core/development_projects.html', {})


def inter_house_results(request):
    return render(request, 'core/inter_house_results.html', {})

def privacy_policy_view(request):
    return render(request, 'core/privacy_policy.html', {})


def terms_view(request):
    return render(request, 'core/terms_of_service.html', {})


def honour_roll_view(request, year=None):
    # Get the latest HonourRoll if no specific year is passed
    if year:
        honour_roll = get_object_or_404(HonourRoll, year=year)
    else:
        honour_roll = HonourRoll.objects.order_by('-year').first()

    # Get all HonourRollEntries related to the selected HonourRoll
    entries = HonourRollEntry.objects.filter(honour_roll=honour_roll).order_by('category')

    qs = HousePositions.objects.all()
    if qs.exists():
        housepositions = qs[0]

        positions = {
            'first_position': housepositions.first_position,
            'second_position': housepositions.second_position,
            'third_position': housepositions.third_position,
            'fourth_position': housepositions.fourth_position,
            'fifth_position': housepositions.fifth_position,
            'sixth_position': housepositions.sixth_position,
        }

        champion_img = housepositions.champion_image if housepositions.champion_image else None

    else:
        housepositions = None

        positions = {}

        champion_img = None

    # Organize data as a list of dictionaries for each category
    data = []
    for entry in entries:
        data.append({
            'category': entry.get_category_display(),
            'jh_position': entry.jh_position,
            'kh_position': entry.kh_position,
            'ih_position': entry.ih_position,
            'ah_position': entry.ah_position,
            'mh_position': entry.mh_position,
            'rh_position': entry.rh_position,
        })




    context = {
        'honour_roll': honour_roll,
        'entries': data,
        'positions': positions,
        'champion_image': champion_img,
    }

    return render(request, 'core/honour_roll.html', context)

