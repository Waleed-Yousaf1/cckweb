from django_ckeditor_5.views import image_upload
from django.core.files.storage import default_storage
from django.http import JsonResponse
import os


def custom_upload_function(request):
    if request.method == 'POST' and request.FILES.get('upload'):
        upload = request.FILES['upload']

        # Create directory if it doesn't exist
        file_path = os.path.join('ckeditor_uploads', upload.name)
        path = default_storage.save(file_path, upload)

        # Get the full URL to the uploaded file
        url = default_storage.url(path)

        return JsonResponse({
            'url': url,
            'uploaded': '1',
            'fileName': upload.name
        })
    return JsonResponse({'error': 'Invalid request'}, status=400)