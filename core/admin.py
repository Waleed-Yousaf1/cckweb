# admin.py
from django.contrib import admin
from .models import HonourRoll, HonourRollEntry, HousePositions

class HonourRollEntryInline(admin.TabularInline):
    model = HonourRollEntry
    extra = 0
    fields = [
        'category', 'jh_position', 'kh_position', 'ih_position',
        'ah_position', 'mh_position', 'rh_position'
    ]

@admin.register(HonourRoll)
class HonourRollAdmin(admin.ModelAdmin):
    list_display = ['year', 'created_at', 'updated_at']
    inlines = [HonourRollEntryInline]
    search_fields = ['year']

    def get_inline_instances(self, request, obj=None):
        inline_instances = super().get_inline_instances(request, obj)
        if obj is None:  # Creating new HonourRoll
            return []
        return inline_instances

    def save_related(self, request, form, formsets, change):
        super().save_related(request, form, formsets, change)
        # If this is a new HonourRoll, create default entries for all categories
        if not change:  # New object
            honour_roll = form.instance
            categories = ['academics', 'sports', 'co_curricular', 'drill', 'discipline', 'administration']
            for category in categories:
                if not HonourRollEntry.objects.filter(honour_roll=honour_roll, category=category).exists():
                    HonourRollEntry.objects.create(
                        honour_roll=honour_roll,
                        category=category,
                        jh_position=1,
                        kh_position=2,
                        ih_position=3,
                        ah_position=4,
                        mh_position=5,
                        rh_position=6
                    )

@admin.register(HonourRollEntry)
class HonourRollEntryAdmin(admin.ModelAdmin):
    list_display = ['honour_roll', 'category', 'jh_position', 'kh_position', 'ih_position', 'ah_position', 'mh_position', 'rh_position']
    list_filter = ['honour_roll', 'category']
    list_editable = ['jh_position', 'kh_position', 'ih_position', 'ah_position', 'mh_position', 'rh_position']
    ordering = ['honour_roll', 'category']



@admin.register(HousePositions)
class HousePositionsAdmin(admin.ModelAdmin):
    list_display = ['year', 'first_position', 'second_position', 'third_position', 'fourth_position', 'fifth_position', 'sixth_position', 'champion_image']
