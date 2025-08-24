from django.db import models
from django_ckeditor_5.fields import CKEditor5Field

class StaffMember(models.Model):
    STAFF_TYPES = [
        ('faculty', 'Faculty Staff'),
        ('military', 'Military Staff'),
        ('admin', 'Administrative Staff'),
    ]

    staff_type = models.CharField(max_length=20, choices=STAFF_TYPES)
    name = models.CharField(max_length=100)
    position = models.CharField(max_length=100)
    subject = models.CharField(max_length=100, blank=True)
    qualifications = CKEditor5Field('Qualifications', config_name='extends')
    description = CKEditor5Field('Description', config_name='extends')
    picture = models.ImageField(upload_to='staff_pics/', blank=True)

    def __str__(self):
        return f"{self.name} ({self.get_staff_type_display()})"

    class Meta:
        verbose_name = "Staff Member"
        verbose_name_plural = "Staff Members"
        ordering = ['staff_type', 'name']