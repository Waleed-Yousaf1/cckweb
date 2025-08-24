from django.contrib import admin
from django.urls import path
from facilities.views import campus_facilities_view, parents_parlour_view, sports_view, cafe_view, library_view, gym_view, pool_view, college_hospital_view, house_overview, house_detail


urlpatterns = [
    path('', campus_facilities_view, name='campus_facilities'),
    path('parents_parlour/', parents_parlour_view, name='parents_parlour'),
    path('sports/', sports_view, name='sports'),
    path('cafe/', cafe_view, name='cafe'),
    path('library/', library_view, name='library'),
    path('gym/', gym_view, name='gym'),
    path('pool/', pool_view, name='pool'),
    path('college_hospital/', college_hospital_view, name='college_hospital'),
    path('houses/', house_overview, name='house_overview'),
    path('houses/<str:house_slug>/', house_detail, name='house_detail'),
]
