from datetime import datetime

def footer_context(request):
    return {
        'current_year': datetime.now().year,
    }