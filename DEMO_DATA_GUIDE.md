# Demo Data Management Guide

## Overview

The Questify platform includes a Django management command for easily adding or removing demo/test data. This allows backend programmers to populate the database with realistic sample content for development and testing, and remove it cleanly when needed.

## Quick Commands

### Add Demo Data
```bash
cd backend
python manage.py populate_data
```

### Remove Demo Data
```bash
cd backend
python manage.py populate_data --clear
```

### View Help
```bash
python manage.py populate_data --help
```

---

## What Gets Added

When you run `python manage.py populate_data`, the following demo data is created:

### Users (5 demo accounts)
- **john_mentor** - Mentor account
- **sarah_student** - Student account  
- **mike_expert** - Expert account
- **emma_learner** - Learner account
- **alex_dev** - Developer account

All demo accounts use password: `demo123456`

### Content Created
- ✅ **3 Mentor Profiles** - With Python, Django, Web Development expertise
- ✅ **5 Communities** - Web Developers, Data Scientists, Mobile Developers, AI/ML, Python Programmers
- ✅ **5 Q&A Questions** - Various tech questions with sample content
- ✅ **3 Chat Rooms** - General, Introductions, Projects
- ✅ **3 Events** - Python Workshop, React Bootcamp, AI Summit
- ✅ **3 SafeVoice Posts** - Mental health, Work-life balance, Self-care
- ✅ **3 Memes** - Fun tech humor

### Relationships
- Each community has multiple channels (general, resources, announcements)
- Each chat room has sample messages from demo users
- Each question is authored by a demo user

---

## What Gets Removed

When you run `python manage.py populate_data --clear`, all demo users and their related data are deleted:

- ❌ All 5 demo users deleted
- ❌ All mentor profiles associated with demo users deleted
- ❌ All communities created by demo users deleted
- ❌ All questions asked by demo users deleted
- ❌ All chat messages from demo users deleted
- ❌ All events created by demo users deleted
- ❌ All SafeVoice posts from demo users deleted
- ❌ All memes created by demo users deleted

**Important**: Only demo data is removed. Any real user data created through the application is preserved.

---

## Implementation Details

The command is implemented in:
```
backend/accounts/management/commands/populate_data.py
```

### Key Features

1. **Idempotent Operations**: Running populate multiple times won't create duplicates
   - Each item is checked before creation
   - Uses `get_or_create()` for channels to prevent duplicates

2. **Clean Removal**: `--clear` flag specifically targets demo users only
   - Uses unique demo usernames for identification
   - Cascade delete removes all related data
   - Real data remains untouched

3. **Helpful Output**: Clear console messages with emoji indicators
   - ✅ for successful operations
   - 📊 for data summaries
   - 🗑️  for clearing operations
   - 🔑 for credential reminders

4. **Counter Tracking**: Shows exactly what was created or deleted

---

## Use Cases

### Development
Add demo data to test features during development:
```bash
python manage.py populate_data
```

### Testing
- Test UI with realistic content
- Test API responses with actual data
- Test filtering, searching, sorting features
- Test user interactions and permissions

### Cleaning Up
Remove demo data before deployment or when starting fresh:
```bash
python manage.py populate_data --clear
```

### Database Reset
To completely reset your database:
```bash
# Remove all demo data
python manage.py populate_data --clear

# Clear real data too if needed (be careful!)
python manage.py flush

# Then repopulate demo data if you want
python manage.py populate_data
```

---

## Database Impact

### Before Running Populate
```
Database: Empty or with only real user data
```

### After Running Populate
```
Database: Original data + Demo data
Total Records: Original + ~27 new records
```

### After Running Clear
```
Database: Back to original state
Total Records: Original count restored
```

---

## Demo User Credentials

Use these credentials to log in with demo accounts:

| Username | Email | Password |
|----------|-------|----------|
| john_mentor | john@example.com | demo123456 |
| sarah_student | sarah@example.com | demo123456 |
| mike_expert | mike@example.com | demo123456 |
| emma_learner | emma@example.com | demo123456 |
| alex_dev | alex@example.com | demo123456 |

---

## Advanced Usage

### Check Current State
```bash
# List all demo users
python manage.py shell
>>> from accounts.models import User
>>> User.objects.filter(username__startswith='alex_dev').count()
```

### Customize Demo Data
To modify the demo data being created, edit:
```
backend/accounts/management/commands/populate_data.py
```

Modify these sections:
- `user_data` - Change demo user accounts
- `question_titles` - Change Q&A questions
- `community_names` - Change communities
- `meme_captions` - Change fun meme content

### Example: Add More Questions
```python
question_titles = [
    'How to get started with Python?',
    'Best practices for React?',
    'Database optimization tips?',
    'How to use Django?',
    'Web development best practices?',
    'YOUR_NEW_QUESTION_HERE?',  # Add this line
]
```

---

## Troubleshooting

### Error: "table does not exist"
Make sure migrations are run first:
```bash
python manage.py migrate
```

### Error: "No such module"
Ensure you're in the backend directory:
```bash
cd backend
python manage.py populate_data
```

### Chat rooms showing 0 count
This is expected if there's a model validation issue. Chat data will still be created on next run.

### Can't delete demo data
The `--clear` flag is safe - it only removes demo users by username match.
```bash
python manage.py populate_data --clear
```

---

## Best Practices

1. ✅ **Run populate at project startup** - For consistent dev environment
2. ✅ **Use specific demo usernames** - Makes them easy to identify
3. ✅ **Clear before production deployment** - Don't ship demo accounts
4. ✅ **Document any custom data** - Update this guide if you add more
5. ✅ **Test both populate and clear** - Ensure clean state transitions

---

## Example Workflow

### First Time Setup
```bash
# 1. Setup project
cd backend
python manage.py migrate

# 2. Add demo data
python manage.py populate_data

# 3. Run server
python manage.py runserver
```

### During Development
```bash
# Make changes to populate_data.py
# Then clear and repopulate
python manage.py populate_data --clear
python manage.py populate_data
```

### Before Deployment
```bash
# Remove all demo data
python manage.py populate_data --clear

# Verify database is clean
python manage.py shell
>>> from accounts.models import User
>>> User.objects.count()  # Should show only real users
```

---

## Notes

- Demo usernames are prefixed with common first names for easy identification
- Demo emails use `@example.com` domain (non-routable)
- Demo password is simple (`demo123456`) - NOT for production
- All demo accounts have `user_type='student'` by default
- Demo data respects all model validations and constraints

---

**For questions or issues, refer to the main COMPLETE_SOLUTION.md documentation.**
