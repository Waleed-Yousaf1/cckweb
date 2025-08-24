from django.urls import path
from . import views

urlpatterns = [
    path('signup/', views.signup, name='signup'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('account/', views.account_view, name='account'),
    # new:
    path('account/edit/', views.edit_profile,   name='edit_profile'),
    path('account/password/', views.change_password, name='change_password'),
]






