from django.urls import path
from staff.views import leadership_staff_overview,staff_type_list, staff_detail, governor_view

urlpatterns = [
    path('', leadership_staff_overview, name='leadership_staff_overview'),
    path('governors/', governor_view, name='governors'),
    path('<str:staff_type>/', staff_type_list, name='staff_type_list'),
    path('<str:staff_type>/<int:pk>/', staff_detail, name='staff_detail'),
]