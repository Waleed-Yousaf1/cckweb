from django.contrib import admin
from .models import House, HouseImage

class HouseImageInline(admin.TabularInline):
    model = HouseImage
    extra = 1

@admin.register(House)
class HouseAdmin(admin.ModelAdmin):
    list_display = ('name', 'color', 'master', 'tutor', 'nco', 'overall_position')
    search_fields = ('name',)
    inlines = [HouseImageInline]
    fieldsets = (
        ("Basic Info", {
            "fields": ("name", "color", "color_description", "logo", "intro_image", "introduction", "motto", "motto_description")
        }),
        ("Staff", {
            "fields": ("master", "tutor", "nco")
        }),
        ("Achievements (Current Year)", {
            "fields": (
                "academic", "co_curriculum", "extra_curriculum", "administration",
                "discipline", "drill_competition", "overall_position"
            )
        }),
    )