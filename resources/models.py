from django.db import models
from django_ckeditor_5.fields import CKEditor5Field
from django.utils.text import slugify
from django.utils import timezone
from django.urls import reverse
import os


class PhotoGallery(models.Model):
    CATEGORY_CHOICES = [
        ('sports', 'Sports'),
        ('history', 'History'),
        ('buildings', 'Buildings'),
        ('facilities', 'Facilities'),
        ('others', 'Others'),
    ]

    image = models.ImageField(upload_to='gallery/')
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='others')
    caption = models.TextField(blank=True, null=True, help_text="Optional caption for the image")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True, help_text="Uncheck to hide from gallery")

    class Meta:
        verbose_name = "Photo Gallery Image"
        verbose_name_plural = "Photo Gallery Images"
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.get_category_display()} - {self.caption[:50] if self.caption else 'No caption'}"

    @property
    def alt_text(self):
        """Generate alt text for accessibility"""
        if self.caption:
            return self.caption[:100]
        return f"{self.get_category_display()} image from Cadet College Kohat"




class ContactMessage(models.Model):
    INQUIRY_TYPES = [
        ('admission', 'Admission Inquiry'),
        ('academic', 'Academic Information'),
        ('facilities', 'Facilities & Campus'),
        ('careers', 'Career Opportunities'),
        ('general', 'General Inquiry'),
        ('complaint', 'Complaint/Feedback'),
        ('media', 'Media & Press'),
        ('alumni', 'Alumni Relations'),
    ]

    PRIORITY_LEVELS = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('urgent', 'Urgent'),
    ]

    STATUS_CHOICES = [
        ('new', 'New'),
        ('in_progress', 'In Progress'),
        ('resolved', 'Resolved'),
        ('closed', 'Closed'),
    ]

    # Contact Information
    name = models.CharField(max_length=100, verbose_name="Full Name")
    email = models.EmailField(verbose_name="Email Address")
    phone = models.CharField(max_length=20, blank=True, null=True, verbose_name="Phone Number")

    # Message Details
    subject = models.CharField(max_length=200, verbose_name="Subject")
    inquiry_type = models.CharField(max_length=20, choices=INQUIRY_TYPES, default='general',
                                    verbose_name="Inquiry Type")
    message = models.TextField(verbose_name="Message")

    # Additional Information
    organization = models.CharField(max_length=100, blank=True, null=True, verbose_name="Organization/School")
    city = models.CharField(max_length=50, blank=True, null=True, verbose_name="City")
    country = models.CharField(max_length=50, blank=True, null=True, verbose_name="Country")

    # Internal Management
    priority = models.CharField(max_length=10, choices=PRIORITY_LEVELS, default='medium')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='new')
    assigned_to = models.CharField(max_length=100, blank=True, null=True)

    # Metadata
    ip_address = models.GenericIPAddressField(blank=True, null=True)
    user_agent = models.TextField(blank=True, null=True)
    referrer = models.URLField(blank=True, null=True)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    responded_at = models.DateTimeField(blank=True, null=True)

    # Newsletter subscription
    subscribe_newsletter = models.BooleanField(default=False, verbose_name="Subscribe to Newsletter")

    class Meta:
        ordering = ['-created_at']
        verbose_name = "Contact Message"
        verbose_name_plural = "Contact Messages"

    def __str__(self):
        return f"{self.name} - {self.subject}"

    @property
    def is_recent(self):
        return (timezone.now() - self.created_at).days < 7

    @property
    def response_time(self):
        if self.responded_at:
            return self.responded_at - self.created_at
        return None


class ContactInfo(models.Model):
    """Model for managing contact information"""
    department = models.CharField(max_length=100, verbose_name="Department/Office")
    title = models.CharField(max_length=200, verbose_name="Contact Title")
    phone = models.CharField(max_length=20, blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    office_hours = models.CharField(max_length=200, blank=True, null=True)
    is_primary = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order', 'department']
        verbose_name = "Contact Information"
        verbose_name_plural = "Contact Information"

    def __str__(self):
        return f"{self.department} - {self.title}"


class FAQ(models.Model):
    """Frequently Asked Questions"""
    CATEGORIES = [
        ('admission', 'Admission'),
        ('academic', 'Academic'),
        ('facilities', 'Facilities'),
        ('fees', 'Fees & Payment'),
        ('general', 'General'),
    ]

    question = models.CharField(max_length=300)
    answer = models.TextField()
    category = models.CharField(max_length=20, choices=CATEGORIES, default='general')
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', 'question']
        verbose_name = "FAQ"
        verbose_name_plural = "FAQs"

    def __str__(self):
        return self.question





# ============== Download Center ================= #


class DownloadableFile(models.Model):
    title = models.CharField(
        max_length=200,
        help_text="Title of the downloadable file"
    )
    description = models.TextField(
        help_text="Brief description of the file content"
    )
    file = models.FileField(
        upload_to='download_center/',
        help_text="Upload the file to be downloaded"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(
        default=True,
        help_text="Uncheck to hide this file from the download center"
    )
    download_count = models.PositiveIntegerField(
        default=0,
        help_text="Number of times this file has been downloaded"
    )

    class Meta:
        ordering = ['-created_at']
        verbose_name = "Downloadable File"
        verbose_name_plural = "Downloadable Files"

    def __str__(self):
        return self.title

    def get_file_size(self):
        """Return file size in human-readable format"""
        if self.file:
            try:
                size = self.file.size
                for unit in ['B', 'KB', 'MB', 'GB']:
                    if size < 1024.0:
                        return f"{size:.1f} {unit}"
                    size /= 1024.0
                return f"{size:.1f} TB"
            except (OSError, ValueError):
                return "Unknown"
        return "No file"

    def get_file_extension(self):
        """Return file extension"""
        if self.file:
            return os.path.splitext(self.file.name)[1].upper().replace('.', '')
        return ""

    def increment_download_count(self):
        """Increment download counter"""
        self.download_count += 1
        self.save(update_fields=['download_count'])