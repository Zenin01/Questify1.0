from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models


class UserManager(BaseUserManager):
    """Custom user manager where email is the unique identifier."""
    
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user
    
    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(email, password, **extra_fields)


class User(AbstractUser):
    USER_TYPE_CHOICES = [
        ('student', 'Student'),
        ('professor', 'Professor'),
        ('alumni', 'Alumni'),
        ('industry_mentor', 'Industry Mentor'),
        ('recruiter', 'Recruiter'),
    ]
    
    email = models.EmailField(unique=True)
    username = models.CharField(max_length=150, unique=True, null=True, blank=True)
    first_name = models.CharField(max_length=150)
    last_name = models.CharField(max_length=150)
    
    # User type - primary role
    user_type = models.CharField(max_length=20, choices=USER_TYPE_CHOICES, default='student')
    
    # Legacy fields for backward compatibility
    is_student = models.BooleanField(default=True)
    is_mentor = models.BooleanField(default=False)
    is_faculty = models.BooleanField(default=False)
    
    # Academic Information
    college_tier = models.CharField(
        max_length=10,
        choices=[('tier1', 'Tier-1'), ('tier2', 'Tier-2'), ('tier3', 'Tier-3'), ('na', 'N/A')],
        default='tier3',
        blank=True
    )
    college_name = models.CharField(max_length=255, blank=True)
    degree = models.CharField(max_length=255, blank=True)  # B.Tech, M.Tech, PhD, etc.
    year_of_graduation = models.IntegerField(null=True, blank=True)
    current_year = models.IntegerField(null=True, blank=True)  # For students
    department = models.CharField(max_length=255, blank=True)
    specialization = models.CharField(max_length=255, blank=True)
    
    # Professional Information (for mentors, recruiters, alumni)
    company_name = models.CharField(max_length=255, blank=True)
    job_title = models.CharField(max_length=255, blank=True)
    years_of_experience = models.IntegerField(null=True, blank=True)
    industry = models.CharField(max_length=255, blank=True)
    linkedin_url = models.URLField(blank=True)
    github_url = models.URLField(blank=True)
    portfolio_url = models.URLField(blank=True)
    
    # Location
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    country = models.CharField(max_length=100, blank=True)
    
    # Profile
    profile_picture = models.ImageField(upload_to='profiles/', null=True, blank=True)
    bio = models.TextField(blank=True)
    skills = models.JSONField(default=list, blank=True)  # List of skills
    interests = models.JSONField(default=list, blank=True)  # List of interests
    
    # Settings
    is_anonymous_mode = models.BooleanField(default=False)
    is_verified = models.BooleanField(default=False)  # For verified mentors/professors
    is_active_mentor = models.BooleanField(default=False)  # For active mentors
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']
    
    objects = UserManager()
    
    def __str__(self):
        return self.email

