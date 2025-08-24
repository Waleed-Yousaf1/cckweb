from django.shortcuts import render, get_object_or_404
from .models import House




def campus_facilities_view(request):
    return render(request, "facilities/campus_facilities.html", {})


def parents_parlour_view(request):
    return render(request, "facilities/parents_parlour.html", {})

def sports_view(request):
    return render(request, "facilities/sports.html", {})



def cafe_view(request):
    return render(request, "facilities/cafe.html", {})

def library_view(request):
    return render(request, "facilities/library.html", {})

def gym_view(request):
    return render(request, "facilities/gym.html", {})

def pool_view(request):
    return render(request, "facilities/pool.html", {})

def college_hospital_view(request):
    return render(request, "facilities/college_hospital.html", {})

# List all houses
def house_overview(request):
    houses = House.objects.all()
    return render(request, 'facilities/house_overview.html', {'houses': houses})

# Detailed view of one house
def house_detail(request, house_slug):
    house = get_object_or_404(House, name=house_slug)
    return render(request, 'facilities/house_detail.html', {'house': house})





