# views.py
from collections import defaultdict
from django.shortcuts import render, get_object_or_404
from .models import StaffMember


def leadership_staff_overview(request):
    return render(request, 'staff/leadership_and_staff_overview.html', {})


def staff_type_list(request, staff_type):
    members = StaffMember.objects.filter(staff_type=staff_type)
    if staff_type == 'faculty':
        # Group by subject
        grouped = defaultdict(list)
        for member in members:
            subject = member.subject if member.subject else "Other"
            grouped[subject].append(member)
        context = {
            'staff_type': staff_type.replace('_', ' ').title(),
            'grouped_members': dict(grouped),
            'is_faculty': True
        }
    else:
        context = {
            'staff_type': staff_type.replace('_', ' ').title(),
            'members': members,
            'is_faculty': False
        }
    return render(request, 'staff/staff_type_list.html', context)

# View for staff detail page
def staff_detail(request, staff_type, pk):
    staff = get_object_or_404(StaffMember, pk=pk, staff_type=staff_type)
    return render(request, 'staff/staff_detail.html', {
        'staff': staff
    })


def governor_view(request):
    return render(request, 'staff/governors.html', {})