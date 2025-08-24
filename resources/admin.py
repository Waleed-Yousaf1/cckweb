from django.contrib import admin
from django.utils.html import format_html
from django.db.models import Count
from .models import PhotoGallery, ContactMessage, ContactInfo, FAQ, DownloadableFile
from django.urls import reverse
from django.utils.safestring import mark_safe



@admin.register(PhotoGallery)
class PhotoGalleryAdmin(admin.ModelAdmin):
    list_display = ['image_preview', 'caption_preview', 'category', 'is_active', 'created_at']
    list_filter = ['category', 'is_active', 'created_at']
    search_fields = ['caption']
    list_editable = ['is_active']
    list_per_page = 20
    ordering = ['-created_at']

    fieldsets = (
        ('Image Information', {
            'fields': ('image', 'caption')
        }),
        ('Categorization', {
            'fields': ('category',)
        }),
        ('Settings', {
            'fields': ('is_active',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )

    readonly_fields = ['created_at', 'updated_at']

    def image_preview(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" width="60" height="40" style="object-fit: cover; border-radius: 4px;" />',
                obj.image.url
            )
        return "No Image"

    image_preview.short_description = "Preview"

    def caption_preview(self, obj):
        if obj.caption:
            return obj.caption[:50] + "..." if len(obj.caption) > 50 else obj.caption
        return "No caption"

    caption_preview.short_description = "Caption"

    # Custom actions
    actions = ['make_active', 'make_inactive']

    def make_active(self, request, queryset):
        updated = queryset.update(is_active=True)
        self.message_user(request, f"{updated} photos were successfully activated.")

    make_active.short_description = "Activate selected photos"

    def make_inactive(self, request, queryset):
        updated = queryset.update(is_active=False)
        self.message_user(request, f"{updated} photos were successfully deactivated.")

    make_inactive.short_description = "Deactivate selected photos"

    class Media:
        css = {
            'all': ('admin/css/photo_gallery_admin.css',)
        }
        js = ('admin/js/photo_gallery_admin.js',)







# =============== Contact Page ================== #

@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = [
        'name', 'email', 'subject', 'inquiry_type', 'status',
        'priority', 'is_recent', 'created_at'
    ]
    list_filter = [
        'status', 'priority', 'inquiry_type', 'created_at',
        'subscribe_newsletter'
    ]
    search_fields = ['name', 'email', 'subject', 'message']
    readonly_fields = [
        'ip_address', 'user_agent', 'referrer', 'created_at',
        'updated_at', 'response_time_display'
    ]
    list_editable = ['status', 'priority']
    date_hierarchy = 'created_at'

    fieldsets = (
        ('Contact Information', {
            'fields': ('name', 'email', 'phone', 'organization', 'city', 'country')
        }),
        ('Message Details', {
            'fields': ('subject', 'inquiry_type', 'message', 'subscribe_newsletter')
        }),
        ('Management', {
            'fields': ('status', 'priority', 'assigned_to', 'responded_at')
        }),
        ('Technical Information', {
            'fields': ('ip_address', 'user_agent', 'referrer'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'response_time_display'),
            'classes': ('collapse',)
        }),
    )

    def is_recent(self, obj):
        if obj.is_recent:
            return format_html('<span style="color: green;">✓ Recent</span>')
        return format_html('<span style="color: gray;">-</span>')

    is_recent.short_description = 'Recent'

    def response_time_display(self, obj):
        if obj.response_time:
            return obj.response_time
        return "Not responded yet"

    response_time_display.short_description = 'Response Time'

    actions = ['mark_as_resolved', 'mark_as_in_progress', 'mark_as_high_priority']

    def mark_as_resolved(self, request, queryset):
        queryset.update(status='resolved')
        self.message_user(request, f"{queryset.count()} messages marked as resolved.")

    mark_as_resolved.short_description = "Mark selected messages as resolved"

    def mark_as_in_progress(self, request, queryset):
        queryset.update(status='in_progress')
        self.message_user(request, f"{queryset.count()} messages marked as in progress.")

    mark_as_in_progress.short_description = "Mark selected messages as in progress"

    def mark_as_high_priority(self, request, queryset):
        queryset.update(priority='high')
        self.message_user(request, f"{queryset.count()} messages marked as high priority.")

    mark_as_high_priority.short_description = "Mark selected messages as high priority"


@admin.register(ContactInfo)
class ContactInfoAdmin(admin.ModelAdmin):
    list_display = ['department', 'title', 'phone', 'email', 'is_primary', 'is_active', 'order']
    list_editable = ['is_primary', 'is_active', 'order']
    list_filter = ['is_primary', 'is_active']
    search_fields = ['department', 'title', 'email']

    fieldsets = (
        ('Basic Information', {
            'fields': ('department', 'title', 'phone', 'email')
        }),
        ('Additional Details', {
            'fields': ('address', 'office_hours')
        }),
        ('Display Options', {
            'fields': ('is_primary', 'is_active', 'order')
        }),
    )


@admin.register(FAQ)
class FAQAdmin(admin.ModelAdmin):
    list_display = ['question', 'category', 'order', 'is_active', 'created_at']
    list_editable = ['order', 'is_active']
    list_filter = ['category', 'is_active', 'created_at']
    search_fields = ['question', 'answer']

    fieldsets = (
        ('FAQ Content', {
            'fields': ('question', 'answer', 'category')
        }),
        ('Display Options', {
            'fields': ('order', 'is_active')
        }),
    )




# =========== Download Center =============== #

# admin.py - Add this to your existing admin.py in the resources app



@admin.register(DownloadableFile)
class DownloadableFileAdmin(admin.ModelAdmin):
    list_display = [
        'title',
        'file_type_display',
        'file_size_display',
        'download_count',
        'is_active',
        'created_at',
        'file_preview'
    ]
    list_filter = [
        'is_active',
        'created_at',
        'updated_at'
    ]
    search_fields = [
        'title',
        'description'
    ]
    readonly_fields = [
        'download_count',
        'created_at',
        'updated_at',
        'file_info_display'
    ]

    fieldsets = (
        ('File Information', {
            'fields': ('title', 'description', 'file')
        }),
        ('Settings', {
            'fields': ('is_active',)
        }),
        ('Statistics', {
            'fields': ('download_count', 'created_at', 'updated_at', 'file_info_display'),
            'classes': ('collapse',)
        }),
    )

    def file_type_display(self, obj):
        """Display file type with colored badge"""
        file_type = obj.get_file_extension()
        if not file_type:
            return '-'

        color_map = {
            'PDF': '#dc2626',
            'DOC': '#2563eb', 'DOCX': '#2563eb',
            'XLS': '#059669', 'XLSX': '#059669',
            'PPT': '#dc2626', 'PPTX': '#dc2626',
            'ZIP': '#7c3aed', 'RAR': '#7c3aed',
            'JPG': '#ea580c', 'JPEG': '#ea580c', 'PNG': '#ea580c', 'GIF': '#ea580c',
        }

        color = color_map.get(file_type, '#64748b')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 8px; '
            'border-radius: 12px; font-size: 0.75rem; font-weight: bold;">{}</span>',
            color, file_type
        )

    file_type_display.short_description = 'File Type'

    def file_size_display(self, obj):
        """Display file size in human readable format"""
        return obj.get_file_size()

    file_size_display.short_description = 'File Size'

    def file_preview(self, obj):
        """Display download link for admin"""
        if obj.file:
            url = reverse('resources:download_file', args=[obj.id])
            return format_html(
                '<a href="{}" target="_blank" style="color: #667eea; text-decoration: none;">'
                '<i class="fas fa-download"></i> Download</a>',
                url
            )
        return '-'

    file_preview.short_description = 'Preview'

    def file_info_display(self, obj):
        """Display detailed file information"""
        if not obj.file:
            return 'No file uploaded'

        try:
            file_path = obj.file.path
            file_url = obj.file.url
            file_size = obj.get_file_size()
            file_type = obj.get_file_extension()

            return format_html(
                '<div style="background: #f8fafc; padding: 1rem; border-radius: 8px; '
                'border: 1px solid #e2e8f0;">'
                '<p><strong>File Path:</strong> {}</p>'
                '<p><strong>File URL:</strong> <a href="{}" target="_blank">{}</a></p>'
                '<p><strong>File Size:</strong> {}</p>'
                '<p><strong>File Type:</strong> {}</p>'
                '</div>',
                file_path, file_url, file_url, file_size, file_type
            )
        except Exception as e:
            return f'Error reading file info: {str(e)}'

    file_info_display.short_description = 'File Information'

    def get_queryset(self, request):
        """Optimize queryset for admin list view"""
        return super().get_queryset(request).select_related()

    class Media:
        css = {
            'all': ('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css',)
        }


# Additional admin customizations
admin.site.site_header = "Cadet College Kohat - Admin"
admin.site.site_title = "CCK Admin"
