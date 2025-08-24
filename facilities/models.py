from django.db import models
from staff.models import StaffMember
from django_ckeditor_5.fields import CKEditor5Field

class House(models.Model):
    name = models.CharField(max_length=100)
    color = models.CharField(max_length=7, help_text="Hex color code like #0E904D")
    logo = models.ImageField(upload_to='house_logos/')
    introduction = CKEditor5Field('Introduction', config_name='extends')
    motto = models.CharField(max_length=100)
    motto_description = CKEditor5Field('Motto Description', config_name='default')
    color_description = models.CharField(max_length=255)

    # Achievements (positions from 1 to 6)
    academic = models.PositiveSmallIntegerField(choices=[(i, f"{i} Position") for i in range(1, 7)])
    co_curriculum = models.PositiveSmallIntegerField(choices=[(i, f"{i} Position") for i in range(1, 7)])
    extra_curriculum = models.PositiveSmallIntegerField(choices=[(i, f"{i} Position") for i in range(1, 7)])
    administration = models.PositiveSmallIntegerField(choices=[(i, f"{i} Position") for i in range(1, 7)])
    discipline = models.PositiveSmallIntegerField(choices=[(i, f"{i} Position") for i in range(1, 7)])
    drill_competition = models.PositiveSmallIntegerField(choices=[(i, f"{i} Position") for i in range(1, 7)])
    overall_position = models.PositiveSmallIntegerField(choices=[(i, f"{i} Position") for i in range(1, 7)])

    # Staff assignments
    master = models.ForeignKey(StaffMember, on_delete=models.SET_NULL, null=True, blank=True, related_name='house_master_set')
    tutor = models.ForeignKey(StaffMember, on_delete=models.SET_NULL, null=True, blank=True, related_name='house_tutor_set')
    nco = models.ForeignKey(StaffMember, on_delete=models.SET_NULL, null=True, blank=True, related_name='house_nco_set')

    # Images
    intro_image = models.ImageField(upload_to='house_intro_images/', null=True, blank=True)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = "House"
        verbose_name_plural = "Houses"


class HouseImage(models.Model):
    house = models.ForeignKey(House, on_delete=models.CASCADE, related_name="carousel_images")
    image = models.ImageField(upload_to='house_carousel/')
    caption = CKEditor5Field('Caption', config_name='default', blank=True)

    def __str__(self):
        return f"{self.house.name} Image"

    class Meta:
        verbose_name = "House Image"
        verbose_name_plural = "House Images"