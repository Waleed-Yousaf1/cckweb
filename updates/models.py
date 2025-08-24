from django.db import models
from django_ckeditor_5.fields import CKEditor5Field
from django.utils.text import slugify
from django.urls import reverse
from django.utils import timezone


# ================ Articles model ================== #

class Article(models.Model):
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('published', 'Published'),
        ('archived', 'Archived'),
    ]

    article_name = models.CharField(max_length=50)
    title = models.CharField(max_length=255)
    slug = models.SlugField(unique=True, max_length=255)
    author = models.CharField(max_length=100)
    content = CKEditor5Field(config_name='extends')
    excerpt = CKEditor5Field(config_name='default', blank=True,
                             help_text="Brief summary for previews")
    thumbnail = models.ImageField(
        upload_to='article_thumbnails/',
        blank=True,
        null=True,
        help_text="Recommended size: 1200x630 pixels for optimal display"
    )
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='draft'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    published_at = models.DateTimeField(null=True, blank=True)
    featured = models.BooleanField(default=False)

    class Meta:
        ordering = ['-published_at']
        verbose_name = "Article"
        verbose_name_plural = "Articles"
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['status']),
            models.Index(fields=['featured']),
        ]

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        if self.status == 'published' and not self.published_at:
            self.published_at = timezone.now()
        super().save(*args, **kwargs)

    def get_absolute_url(self):
        return reverse('article_detail', kwargs={'slug': self.slug})


class ArticleImage(models.Model):
    article = models.ForeignKey(
        Article,
        on_delete=models.CASCADE,
        related_name='images'
    )
    image = models.ImageField(upload_to='article_images/')
    caption = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return f"Image for {self.article.title}"




# ================ Annual & Special Events model ================== #


class Event(models.Model):
    STATUS_CHOICES = [
        ('upcoming', 'Upcoming'),
        ('past', 'Past'),
        ('cancelled', 'Cancelled'),
    ]

    name = models.CharField(max_length=50, default='Event Name')
    title = models.CharField(max_length=255)
    slug = models.SlugField(unique=True, blank=True)
    description = CKEditor5Field(config_name='extends')
    excerpt = CKEditor5Field(config_name='default', blank=True,
                             help_text="Brief summary for previews")
    date = models.DateField()
    thumbnail = models.ImageField(
        upload_to='article_thumbnails/',
        blank=True,
        null=True,
        help_text="Recommended size: 1200x630 pixels for optimal display"
    )
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='upcoming'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date']
        verbose_name = "Event"
        verbose_name_plural = "Events"
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['status']),
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title

    def get_absolute_url(self):
        return reverse("event_detail", kwargs={"slug": self.slug})


class EventImage(models.Model):
    event = models.ForeignKey(Event, related_name='images', on_delete=models.CASCADE)
    image = models.ImageField(upload_to='events/')
    caption = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return f"Image for {self.event.title}"




# ================ Job Openings model ================== #


class JobOpening(models.Model):
    JOB_TYPES = [
        ('teaching', 'Teaching Position'),
        ('non-teaching', 'Non-Teaching Position'),
        ('administrative', 'Administrative Position'),
    ]

    title = models.CharField(max_length=255)
    slug = models.SlugField(unique=True, max_length=255)
    job_type = models.CharField(
        max_length=20,
        choices=JOB_TYPES,
        default='teaching'
    )
    scale = models.CharField(max_length=50)
    age_limit = models.CharField(max_length=50)
    qualification = CKEditor5Field(config_name='default')
    preference = CKEditor5Field(config_name='default', blank=True)
    description = CKEditor5Field(
        config_name='extends',
        blank=True,
        help_text="Detailed job description"
    )
    is_active = models.BooleanField(default=True)
    posted_on = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-posted_on']
        verbose_name = "Job Opening"
        verbose_name_plural = "Job Openings"
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['is_active'])
        ]

    def __str__(self):
        return f"{self.title} ({self.get_job_type_display()})"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(f"{self.title}-{self.scale}")
        super().save(*args, **kwargs)

    def get_absolute_url(self):
        return reverse('job_detail', kwargs={'slug': self.slug})

    @property
    def is_open(self):
        return self.is_active and (self.application_deadline >= timezone.now().date())