from django.contrib.auth.forms import PasswordChangeForm
from django.http import JsonResponse
from django.shortcuts import render, redirect
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login, logout, update_session_auth_hash
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_POST


def signup(request):
    if request.method == "POST":
        username = request.POST['username']
        email = request.POST['email']
        password1 = request.POST['password1']
        password2 = request.POST['password2']

        if password1 != password2:
            messages.error(request, "Passwords do not match!")
            return redirect('signup')

        # Check if username exists
        if User.objects.filter(username=username).exists():
            messages.error(request, "Username already used!")
            return redirect('signup')

        # Check if email exists
        if User.objects.filter(email=email).exists():
            messages.error(request, "Email already associated with an account!")
            return redirect('signup')

        # Create user
        myuser = User.objects.create_user(username=username, email=email, password=password1)
        myuser.save()

        messages.success(request, "Account created successfully. Login to continue.")
        return redirect('login')

    return render(request, 'accounts/signup.html')

def login_view(request):
    if request.method == "POST":
        username = request.POST['username']
        password = request.POST['pass']

        user = authenticate(username=username, password=password)

        if user is not None:
            login(request, user)
            return redirect('home')
        else:
            messages.error(request, "Invalid credentials!")
            return redirect('login')

    return render(request, 'accounts/login.html')

def logout_view(request):
    logout(request)
    messages.info(request, "Logged out successfully.")
    return redirect('home')

@login_required(login_url='login')
def account_view(request):
    # Simply render a template that shows user info
    return render(request, 'accounts/account.html')


@login_required(login_url='login')
def edit_profile(request):
    if request.method == 'POST':
        user = request.user
        # grab the POSTed values
        user.first_name = request.POST.get('first_name', user.first_name)
        user.last_name  = request.POST.get('last_name', user.last_name)
        user.email      = request.POST.get('email', user.email)

        # You could add extra validation here (e.g. unique email)
        user.save()
        messages.success(request, "Your profile has been updated.")
    return redirect('account')

@login_required(login_url='login')
def change_password(request):
    if request.method == 'POST':
        form = PasswordChangeForm(request.user, request.POST)
        if form.is_valid():
            user = form.save()  # hashes & saves new password
            update_session_auth_hash(request, user)  # keep them logged in
            messages.success(request, "Your password was successfully updated.")
        else:
            # collect and display form errors
            for field_errors in form.errors.values():
                for err in field_errors:
                    messages.error(request, err)
    return redirect('account')
