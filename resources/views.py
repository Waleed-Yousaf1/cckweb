from django.shortcuts import render, get_object_or_404, redirect
from django.contrib import messages
from django.core.mail import send_mail, EmailMultiAlternatives
from django.template.loader import render_to_string
from django.conf import settings
from django.views.decorators.csrf import csrf_exempt
from django.utils.html import strip_tags
from django.http import JsonResponse, HttpResponse, Http404
from django.core.paginator import Paginator
from django.db.models import Count, Q

from .forms import ContactMessageForm
from .models import PhotoGallery, ContactInfo, FAQ, DownloadableFile


# Replace your existing download_center_view with this:
def download_center_view(request):
    """Display all active downloadable files"""
    files = DownloadableFile.objects.filter(is_active=True).order_by('-created_at')

    # Get some statistics
    total_files = files.count()
    total_downloads = sum(file.download_count for file in files)

    context = {
        'files': files,
        'total_files': total_files,
        'total_downloads': total_downloads,
    }

    return render(request, 'resources/download_center.html', context)


# Add this new view for handling file downloads
def download_file_view(request, file_id):
    """Handle file download and increment counter"""
    file_obj = get_object_or_404(DownloadableFile, id=file_id, is_active=True)

    try:
        # Increment download counter
        file_obj.increment_download_count()

        # Serve the file
        response = HttpResponse(file_obj.file.read(), content_type='application/octet-stream')
        response['Content-Disposition'] = f'attachment; filename="{file_obj.file.name.split("/")[-1]}"'
        return response

    except (FileNotFoundError, ValueError):
        raise Http404("File not found")


# Add this for AJAX search functionality
def search_files_ajax(request):
    """AJAX endpoint for searching files"""
    if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
        query = request.GET.get('q', '').strip()

        if query:
            files = DownloadableFile.objects.filter(
                is_active=True,
                title__icontains=query
            ).order_by('-created_at')
        else:
            files = DownloadableFile.objects.filter(is_active=True).order_by('-created_at')

        # Render partial template
        from django.template.loader import render_to_string
        html = render_to_string('resources/partials/file_list.html', {'files': files})

        return JsonResponse({
            'success': True,
            'html': html,
            'count': files.count()
        })

    return JsonResponse({'success': False, 'message': 'Invalid request'})



def lateral_result_view(request):
    return render(request, 'resources/lateral_result.html', {})








def photo_gallery_view(request):
    # Get all active photos
    photos = PhotoGallery.objects.filter(is_active=True).order_by('-created_at')

    # Get category counts for filter buttons
    category_counts = PhotoGallery.objects.filter(is_active=True).values('category').annotate(count=Count('category'))

    # Initialize counts
    sports_count = 0
    history_count = 0
    buildings_count = 0
    facilities_count = 0
    others_count = 0

    # Populate counts from query
    for item in category_counts:
        if item['category'] == 'sports':
            sports_count = item['count']
        elif item['category'] == 'history':
            history_count = item['count']
        elif item['category'] == 'buildings':
            buildings_count = item['count']
        elif item['category'] == 'facilities':
            facilities_count = item['count']
        elif item['category'] == 'others':
            others_count = item['count']

    context = {
        'photos': photos,
        'sports_count': sports_count,
        'history_count': history_count,
        'buildings_count': buildings_count,
        'facilities_count': facilities_count,
        'others_count': others_count,
    }

    return render(request, 'resources/photo_gallery.html', context)


# Alternative view with pagination for large galleries
from django.core.paginator import Paginator
from django.http import JsonResponse
from django.template.loader import render_to_string


def photo_gallery_with_pagination(request):
    photos_list = PhotoGallery.objects.filter(is_active=True).order_by('-created_at')

    # Apply category filter if requested
    category_filter = request.GET.get('category', 'all')
    if category_filter != 'all':
        photos_list = photos_list.filter(category=category_filter)

    # Apply search if requested
    search_query = request.GET.get('search', '')
    if search_query:
        photos_list = photos_list.filter(caption__icontains=search_query)

    # Paginate results
    paginator = Paginator(photos_list, 20)  # Show 20 photos per page
    page_number = request.GET.get('page', 1)
    photos = paginator.get_page(page_number)

    # If this is an AJAX request for more photos
    if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
        html = render_to_string('resources/photo_gallery_items.html', {'photos': photos})
        return JsonResponse({
            'html': html,
            'has_next': photos.has_next(),
            'next_page_number': photos.next_page_number() if photos.has_next() else None
        })

    # Get category counts for filter buttons
    category_counts = PhotoGallery.objects.filter(is_active=True).values('category').annotate(count=Count('category'))

    # Initialize and populate counts (same as above)
    sports_count = history_count = buildings_count = facilities_count = others_count = 0
    for item in category_counts:
        if item['category'] == 'sports':
            sports_count = item['count']
        elif item['category'] == 'history':
            history_count = item['count']
        elif item['category'] == 'buildings':
            buildings_count = item['count']
        elif item['category'] == 'facilities':
            facilities_count = item['count']
        elif item['category'] == 'others':
            others_count = item['count']

    context = {
        'photos': photos,
        'sports_count': sports_count,
        'history_count': history_count,
        'buildings_count': buildings_count,
        'facilities_count': facilities_count,
        'others_count': others_count,
    }

    return render(request, 'resources/photo_gallery.html', context)





def contact_us(request):
    """Main contact us view"""
    if request.method == 'POST':
        form = ContactMessageForm(request.POST)
        if form.is_valid():
            # Save the contact message
            contact_message = form.save(commit=False)

            # Add metadata
            contact_message.ip_address = get_client_ip(request)
            contact_message.user_agent = request.META.get('HTTP_USER_AGENT', '')
            contact_message.referrer = request.META.get('HTTP_REFERER', '')

            contact_message.save()

            # Send notification emails
            send_contact_notifications(contact_message)

            # Success message
            messages.success(
                request,
                'Thank you for contacting us! We have received your message and will respond within 24-48 hours.'
            )

            # Redirect to prevent form resubmission
            return redirect('contact:contact_us')
        else:
            messages.error(
                request,
                'Please correct the errors below and try again.'
            )
    else:
        form = ContactMessageForm()

    # Get contact information
    contact_info = ContactInfo.objects.filter(is_active=True)

    # Get FAQs
    faqs = FAQ.objects.filter(is_active=True)
    faq_categories = FAQ.CATEGORIES

    context = {
        'form': form,
        'contact_info': contact_info,
        'faqs': faqs,
        'faq_categories': faq_categories,
    }

    return render(request, 'resources/contact_us.html', context)


def send_contact_notifications(contact_message):
    """Send email notifications for new contact messages"""
    try:
        # Email to admin
        admin_subject = f'New Contact Message: {contact_message.subject}'
        admin_context = {
            'contact_message': contact_message,
            'admin_email': True,
        }

        admin_html_message = render_to_string('contact/emails/admin_notification.html', admin_context)
        admin_plain_message = strip_tags(admin_html_message)

        admin_email = EmailMultiAlternatives(
            subject=admin_subject,
            body=admin_plain_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[settings.CONTACT_EMAIL],
        )
        admin_email.attach_alternative(admin_html_message, "text/html")
        admin_email.send()

        # Confirmation email to user
        user_subject = 'Thank you for contacting Cadet College Kohat'
        user_context = {
            'contact_message': contact_message,
            'user_email': True,
        }

        user_html_message = render_to_string('contact/emails/user_confirmation.html', user_context)
        user_plain_message = strip_tags(user_html_message)

        user_email = EmailMultiAlternatives(
            subject=user_subject,
            body=user_plain_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[contact_message.email],
        )
        user_email.attach_alternative(user_html_message, "text/html")
        user_email.send()

    except Exception as e:
        print(f"Error sending contact notification emails: {e}")


def ajax_send_message(request):
    """AJAX endpoint for sending contact messages"""
    if request.method == 'POST':
        form = ContactMessageForm(request.POST)
        if form.is_valid():
            contact_message = form.save(commit=False)
            contact_message.ip_address = get_client_ip(request)
            contact_message.user_agent = request.META.get('HTTP_USER_AGENT', '')
            contact_message.save()

            # Send notifications
            send_contact_notifications(contact_message)

            return JsonResponse({
                'success': True,
                'message': 'Thank you for your message! We will respond within 24-48 hours.'
            })
        else:
            return JsonResponse({
                'success': False,
                'errors': form.errors
            })

    return JsonResponse({'success': False, 'message': 'Invalid request method.'})


def get_client_ip(request):
    """Get client IP address"""
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip
