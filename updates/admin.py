from django.contrib import admin
from .models import Article, ArticleImage, JobOpening, EventImage, Event

class ArticleImageInline(admin.TabularInline):
    model = ArticleImage
    extra = 1

@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    inlines = [ArticleImageInline]

admin.site.register(ArticleImage)  # Optional if already inline



class EventImageInline(admin.TabularInline):
    model = EventImage
    extra = 1

@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ['title', 'date', 'status']
    prepopulated_fields = {"slug": ("name",)}
    inlines = [EventImageInline]


admin.site.register(JobOpening)

