# admin.py
from django.contrib import admin
from .models import (
    SSCResults, SSCPositionHolder, SSCClassResult,
    HSCResults, HSCPositionHolder, HSCClassResult
)


class SSCPositionHolderInline(admin.TabularInline):
    model = SSCPositionHolder
    extra = 1
    ordering = ['position']


class SSCClassResultInline(admin.TabularInline):
    model = SSCClassResult
    extra = 2
    max_num = 2


@admin.register(SSCResults)
class SSCResultsAdmin(admin.ModelAdmin):
    list_display = ['year', 'position_holders_count', 'created_at', 'updated_at']
    list_filter = ['year', 'created_at']
    search_fields = ['year']
    inlines = [SSCPositionHolderInline, SSCClassResultInline]

    def position_holders_count(self, obj):
        return obj.position_holders.count()

    position_holders_count.short_description = 'Position Holders'


@admin.register(SSCPositionHolder)
class SSCPositionHolderAdmin(admin.ModelAdmin):
    list_display = ['name', 'position', 'house', 'obtained_marks', 'total_marks', 'grade', 'ssc_results']
    list_filter = ['ssc_results__year', 'house', 'grade', 'position']
    search_fields = ['name', 'house']
    ordering = ['ssc_results__year', 'position']


@admin.register(SSCClassResult)
class SSCClassResultAdmin(admin.ModelAdmin):
    list_display = ['ssc_results', 'class_level', 'appeared', 'passed', 'a_plus', 'a_grade']
    list_filter = ['ssc_results__year', 'class_level']
    ordering = ['ssc_results__year', 'class_level']


class HSCPositionHolderInline(admin.TabularInline):
    model = HSCPositionHolder
    extra = 1
    ordering = ['group', 'position']


class HSCClassResultInline(admin.TabularInline):
    model = HSCClassResult
    extra = 2
    max_num = 2


@admin.register(HSCResults)
class HSCResultsAdmin(admin.ModelAdmin):
    list_display = ['year', 'position_holders_count', 'groups_with_holders', 'created_at', 'updated_at']
    list_filter = ['year', 'created_at']
    search_fields = ['year']
    inlines = [HSCPositionHolderInline, HSCClassResultInline]

    def position_holders_count(self, obj):
        return obj.position_holders.count()

    position_holders_count.short_description = 'Position Holders'

    def groups_with_holders(self, obj):
        groups = obj.position_holders.values_list('group', flat=True).distinct()
        group_names = []
        for group in groups:
            group_names.append(dict(HSCPositionHolder.GROUP_CHOICES).get(group, group))
        return ', '.join(group_names) if group_names else 'None'

    groups_with_holders.short_description = 'Groups'


@admin.register(HSCPositionHolder)
class HSCPositionHolderAdmin(admin.ModelAdmin):
    list_display = ['name', 'group', 'position', 'house', 'obtained_marks', 'total_marks', 'grade', 'hsc_results']
    list_filter = ['hsc_results__year', 'group', 'house', 'grade', 'position']
    search_fields = ['name', 'house']
    ordering = ['hsc_results__year', 'group', 'position']


@admin.register(HSCClassResult)
class HSCClassResultAdmin(admin.ModelAdmin):
    list_display = ['hsc_results', 'class_level', 'appeared', 'passed', 'a_plus', 'a_grade']
    list_filter = ['hsc_results__year', 'class_level']
    ordering = ['hsc_results__year', 'class_level']