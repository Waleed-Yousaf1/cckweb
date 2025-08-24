# models.py
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class SSCResults(models.Model):
    year = models.IntegerField(unique=True, validators=[MinValueValidator(2000), MaxValueValidator(2100)])
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "SSC Results"
        verbose_name_plural = "SSC Results"
        ordering = ['-year']

    def __str__(self):
        return f"SSC Results {self.year}"


class SSCPositionHolder(models.Model):
    ssc_results = models.ForeignKey(SSCResults, on_delete=models.CASCADE, related_name='position_holders')
    position = models.IntegerField(validators=[MinValueValidator(1)])
    name = models.CharField(max_length=200)
    house = models.CharField(max_length=100)
    obtained_marks = models.IntegerField(validators=[MinValueValidator(0)])
    total_marks = models.IntegerField(validators=[MinValueValidator(1)])
    grade = models.CharField(max_length=10)

    class Meta:
        ordering = ['position']
        unique_together = ['ssc_results', 'position']

    def __str__(self):
        return f"{self.name} - Position {self.position} ({self.ssc_results.year})"

    @property
    def marks_display(self):
        return f"{self.obtained_marks}/{self.total_marks} - {self.grade}"


class SSCClassResult(models.Model):
    CLASS_CHOICES = [
        ('IX', 'Class IX'),
        ('X', 'Class X'),
    ]

    ssc_results = models.ForeignKey(SSCResults, on_delete=models.CASCADE, related_name='class_results')
    class_level = models.CharField(max_length=2, choices=CLASS_CHOICES)
    appeared = models.IntegerField(null=True, blank=True, validators=[MinValueValidator(0)])
    passed = models.IntegerField(null=True, blank=True, validators=[MinValueValidator(0)])
    a_plus = models.IntegerField(null=True, blank=True, validators=[MinValueValidator(0)])
    a_grade = models.IntegerField(null=True, blank=True, validators=[MinValueValidator(0)])
    b_grade = models.IntegerField(null=True, blank=True, validators=[MinValueValidator(0)])
    c_grade = models.IntegerField(null=True, blank=True, validators=[MinValueValidator(0)])
    d_grade = models.IntegerField(null=True, blank=True, validators=[MinValueValidator(0)])
    top_positions = models.TextField(blank=True, help_text="Description of top 3 positions")

    class Meta:
        unique_together = ['ssc_results', 'class_level']
        ordering = ['class_level']

    def __str__(self):
        return f"Class {self.class_level} - {self.ssc_results.year}"


class HSCResults(models.Model):
    year = models.IntegerField(unique=True, validators=[MinValueValidator(2000), MaxValueValidator(2100)])
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "HSSC Results"
        verbose_name_plural = "HSSC Results"
        ordering = ['-year']

    def __str__(self):
        return f"HSSC Results {self.year}"


class HSCPositionHolder(models.Model):
    GROUP_CHOICES = [
        ('pre_medical', 'Pre-Medical Group'),
        ('pre_engineering', 'Pre-Engineering Group'),
        ('computer_science', 'Computer Science Group'),
    ]

    hsc_results = models.ForeignKey(HSCResults, on_delete=models.CASCADE, related_name='position_holders')
    group = models.CharField(max_length=20, choices=GROUP_CHOICES)
    position = models.IntegerField(validators=[MinValueValidator(1)])
    name = models.CharField(max_length=200)
    house = models.CharField(max_length=100)
    obtained_marks = models.IntegerField(validators=[MinValueValidator(0)])
    total_marks = models.IntegerField(validators=[MinValueValidator(1)])
    grade = models.CharField(max_length=10)

    class Meta:
        ordering = ['group', 'position']
        unique_together = ['hsc_results', 'group', 'position']

    def __str__(self):
        return f"{self.name} - {self.get_group_display()} Position {self.position} ({self.hsc_results.year})"

    @property
    def marks_display(self):
        return f"{self.obtained_marks}/{self.total_marks} - {self.grade}"


class HSCClassResult(models.Model):
    CLASS_CHOICES = [
        ('XI', 'Class XI'),
        ('XII', 'Class XII'),
    ]

    hsc_results = models.ForeignKey(HSCResults, on_delete=models.CASCADE, related_name='class_results')
    class_level = models.CharField(max_length=3, choices=CLASS_CHOICES)
    appeared = models.IntegerField(null=True, blank=True, validators=[MinValueValidator(0)])
    passed = models.IntegerField(null=True, blank=True, validators=[MinValueValidator(0)])
    a_plus = models.IntegerField(null=True, blank=True, validators=[MinValueValidator(0)])
    a_grade = models.IntegerField(null=True, blank=True, validators=[MinValueValidator(0)])
    b_grade = models.IntegerField(null=True, blank=True, validators=[MinValueValidator(0)])
    c_grade = models.IntegerField(null=True, blank=True, validators=[MinValueValidator(0)])
    d_grade = models.IntegerField(null=True, blank=True, validators=[MinValueValidator(0)])
    top_positions = models.TextField(blank=True, help_text="Description of top 3 positions")

    class Meta:
        unique_together = ['hsc_results', 'class_level']
        ordering = ['class_level']

    def __str__(self):
        return f"Class {self.class_level} - {self.hsc_results.year}"