from django.urls import path
from .views import download_center_view, photo_gallery_view, contact_us, lateral_result_view, ajax_send_message, search_files_ajax, download_file_view

app_name = 'resources'


urlpatterns = [
    path('download_center/', download_center_view, name='download_center'),
    path('download_center/search/', search_files_ajax, name='search_files'),  # New route
    path('download_center/file/<int:file_id>/', download_file_view, name='download_file'),  # New route
    path('download_center/lateral_entry_result/', lateral_result_view, name='lateral_result'),
    path('photo_gallery/', photo_gallery_view, name='photo_gallery'),
    path('contact_us/', contact_us, name='contact_us'),
    path('contact_us/ajax/send-message/', ajax_send_message, name='ajax_send_message'),
]


