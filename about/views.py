from django.shortcuts import render



def about_view(request):
    return render(request, 'about_page.html', {})


def mission_history_view(request):
    return render(request, 'mission_history.html', {})

