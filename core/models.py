# models.py
from django.core.exceptions import ValidationError
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class HonourRoll(models.Model):
    year = models.CharField(max_length=20, unique=True, help_text="e.g., '2023-2024'")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Honour Roll"
        verbose_name_plural = "Honour Roll"
        ordering = ['-year']

    def __str__(self):
        return f"Honour Roll {self.year}"


class HonourRollEntry(models.Model):
    CATEGORY_CHOICES = [
        ('academics', 'Academics'),
        ('sports', 'Sports'),
        ('co_curricular', 'Co-curricular'),
        ('drill', 'Drill'),
        ('discipline', 'Discipline'),
        ('administration', 'Administration'),
    ]

    honour_roll = models.ForeignKey(HonourRoll, on_delete=models.CASCADE, related_name='entries')
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)

    # House positions (1-6)
    jh_position = models.IntegerField('JH Position', validators=[MinValueValidator(1), MaxValueValidator(6)])
    kh_position = models.IntegerField('KH Position', validators=[MinValueValidator(1), MaxValueValidator(6)])
    ih_position = models.IntegerField('IH Position', validators=[MinValueValidator(1), MaxValueValidator(6)])
    ah_position = models.IntegerField('AH Position', validators=[MinValueValidator(1), MaxValueValidator(6)])
    mh_position = models.IntegerField('MH Position', validators=[MinValueValidator(1), MaxValueValidator(6)])
    rh_position = models.IntegerField('RH Position', validators=[MinValueValidator(1), MaxValueValidator(6)])

    class Meta:
        unique_together = ['honour_roll', 'category']
        ordering = ['category']

    def __str__(self):
        return f"{self.get_category_display()} - {self.honour_roll.year}"

    def clean(self):
        from django.core.exceptions import ValidationError
        # Ensure all positions 1-6 are used exactly once
        positions = [
            self.jh_position, self.kh_position, self.ih_position,
            self.ah_position, self.mh_position, self.rh_position
        ]



        if not set(positions).issubset({1, 2, 3, 4, 5, 6}):
            raise ValidationError("All positions from 1 to 6 must be assigned.")

    def get_positions_dict(self):
        """Return positions as a dictionary for easy template access"""
        return {
            'JH': self.jh_position,
            'KH': self.kh_position,
            'IH': self.ih_position,
            'AH': self.ah_position,
            'MH': self.mh_position,
            'RH': self.rh_position,
        }


class HousePositions(models.Model):
    HOUSES = [
        ('jinnah', 'Jinnah'),
        ('khushal', 'Khushal'),
        ('iqbal', 'Iqbal'),
        ('ayub', 'Ayub'),
        ('munawar', 'Munawar'),
        ('rustam', 'Rustam'),

    ]

    year = models.CharField(max_length=20, unique=True, help_text="e.g., '2023-2024'")

    first_position = models.CharField(max_length=50, choices=HOUSES)
    second_position = models.CharField(max_length=50, choices=HOUSES)
    third_position = models.CharField(max_length=50, choices=HOUSES)
    fourth_position = models.CharField(max_length=50, choices=HOUSES)
    fifth_position = models.CharField(max_length=50, choices=HOUSES)
    sixth_position = models.CharField(max_length=50, choices=HOUSES)

    champion_image = models.ImageField(
        upload_to='house_champions/',
        null=True,
        blank=True,
        help_text="Upload the Champion House Emblem/Logo"
    )



    def clean(self):
        super().clean()
        positions = [
            self.first_position,
            self.second_position,
            self.third_position,
            self.fourth_position,
            self.fifth_position,
            self.sixth_position,
        ]
        # if any house repeats, set size < list size
        if len(set(positions)) != len(positions):
            raise ValidationError(
                "Each house may only occupy one position. "
                "Please make sure you haven’t assigned the same house twice."
            )



    class Meta:
        verbose_name = 'House Position'
        verbose_name_plural = 'House Positions'
