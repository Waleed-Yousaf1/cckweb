from django import forms
from .models import ContactMessage


class ContactMessageForm(forms.ModelForm):
    class Meta:
        model = ContactMessage
        fields = [
            'name', 'email', 'phone', 'subject', 'inquiry_type',
            'message', 'organization', 'city', 'country', 'subscribe_newsletter'
        ]

        widgets = {
            'name': forms.TextInput(attrs={
                'placeholder': 'Your Full Name *',
                'class': 'form-control',
                'required': True
            }),
            'email': forms.EmailInput(attrs={
                'placeholder': 'Your Email Address *',
                'class': 'form-control',
                'required': True
            }),
            'phone': forms.TextInput(attrs={
                'placeholder': 'Your Phone Number (Optional)',
                'class': 'form-control'
            }),
            'subject': forms.TextInput(attrs={
                'placeholder': 'Subject of your inquiry *',
                'class': 'form-control',
                'required': True
            }),
            'inquiry_type': forms.Select(attrs={
                'class': 'form-control'
            }),
            'message': forms.Textarea(attrs={
                'placeholder': 'Please describe your inquiry in detail *',
                'rows': 6,
                'class': 'form-control',
                'required': True
            }),
            'organization': forms.TextInput(attrs={
                'placeholder': 'Your School/Organization (Optional)',
                'class': 'form-control'
            }),
            'city': forms.TextInput(attrs={
                'placeholder': 'Your City (Optional)',
                'class': 'form-control'
            }),
            'country': forms.TextInput(attrs={
                'placeholder': 'Your Country (Optional)',
                'class': 'form-control'
            }),
            'subscribe_newsletter': forms.CheckboxInput(attrs={
                'class': 'form-check-input'
            }),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Add custom validation messages
        self.fields['name'].error_messages = {
            'required': 'Please enter your full name.'
        }
        self.fields['email'].error_messages = {
            'required': 'Please enter a valid email address.',
            'invalid': 'Please enter a valid email address.'
        }
        self.fields['subject'].error_messages = {
            'required': 'Please enter a subject for your inquiry.'
        }
        self.fields['message'].error_messages = {
            'required': 'Please enter your message.'
        }

    def clean_phone(self):
        phone = self.cleaned_data.get('phone')
        if phone:
            # Remove any non-digit characters for validation
            digits_only = ''.join(filter(str.isdigit, phone))
            if len(digits_only) < 10:
                raise forms.ValidationError('Please enter a valid phone number.')
        return phone

    def clean_message(self):
        message = self.cleaned_data.get('message')
        if message and len(message) < 10:
            raise forms.ValidationError('Please provide a more detailed message (at least 10 characters).')
        return message
