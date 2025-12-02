from django.core.management.base import BaseCommand
from accounts.models import User
from qa.models import Question, Answer
from communities.models import Community, Channel
from chat.models import ChatRoom, Message
from mentors.models import MentorProfile
from events.models import Event
from safevoice.models import AnonymousPost
from fun.models import Meme
import random
from datetime import datetime, timedelta


class Command(BaseCommand):
    help = 'Populate or clear demo data. Use --clear to remove all demo data, or run without args to populate'

    def add_arguments(self, parser):
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Clear all demo data from the database'
        )

    def handle(self, *args, **options):
        if options['clear']:
            self.clear_demo_data()
        else:
            self.populate_demo_data()

    def clear_demo_data(self):
        """Delete all demo users and related data"""
        self.stdout.write('🗑️  Clearing demo data...')
        
        demo_usernames = [
            'john_mentor', 'sarah_student', 'mike_expert', 
            'emma_learner', 'alex_dev'
        ]
        
        deleted_count = 0
        for username in demo_usernames:
            try:
                user = User.objects.get(username=username)
                user.delete()
                deleted_count += 1
            except User.DoesNotExist:
                pass
        
        self.stdout.write(self.style.SUCCESS(f'✅ Deleted {deleted_count} demo users and all related data'))
        self.stdout.write('')
        self.stdout.write('To add demo data back, run:')
        self.stdout.write('  python manage.py populate_data')

    def populate_demo_data(self):
        """Populate database with demo data"""
        self.stdout.write('📊 Starting data population...')

        # Create demo users
        users = []
        user_data = [
            {'username': 'john_mentor', 'email': 'john@example.com', 'first_name': 'John', 'last_name': 'Doe'},
            {'username': 'sarah_student', 'email': 'sarah@example.com', 'first_name': 'Sarah', 'last_name': 'Smith'},
            {'username': 'mike_expert', 'email': 'mike@example.com', 'first_name': 'Mike', 'last_name': 'Johnson'},
            {'username': 'emma_learner', 'email': 'emma@example.com', 'first_name': 'Emma', 'last_name': 'Wilson'},
            {'username': 'alex_dev', 'email': 'alex@example.com', 'first_name': 'Alex', 'last_name': 'Brown'},
        ]

        for user_info in user_data:
            if not User.objects.filter(username=user_info['username']).exists():
                user = User.objects.create_user(
                    username=user_info['username'],
                    email=user_info['email'],
                    password='demo123456',
                    first_name=user_info['first_name'],
                    last_name=user_info['last_name']
                )
                users.append(user)
            else:
                users.append(User.objects.get(username=user_info['username']))

        self.stdout.write(self.style.SUCCESS(f'✅ Created {len(users)} demo users'))

        # Create Mentor Profiles
        mentor_count = 0
        for i, user in enumerate(users[:3]):
            if not MentorProfile.objects.filter(user=user).exists():
                MentorProfile.objects.create(
                    user=user,
                    expertise=['Python', 'Django', 'Web Development'],
                    bio=f'Expert mentor with {random.randint(3, 15)} years of experience',
                    hourly_rate=50
                )
                mentor_count += 1

        self.stdout.write(self.style.SUCCESS(f'✅ Created {mentor_count} mentor profiles'))

        # Create Communities
        community_names = [
            'Web Developers', 'Data Scientists', 'Mobile App Developers',
            'AI/ML Enthusiasts', 'Python Programmers'
        ]

        community_count = 0
        for i, name in enumerate(community_names):
            if not Community.objects.filter(name=name).exists():
                community = Community.objects.create(
                    name=name,
                    description=f'Join our {name} community to share knowledge!',
                    created_by=users[i % len(users)]
                )

                # Create channels
                for ch_name in ['general', 'resources', 'announcements']:
                    Channel.objects.get_or_create(
                        community=community,
                        name=ch_name
                    )
                community_count += 1

        self.stdout.write(self.style.SUCCESS(f'✅ Created {community_count} communities'))

        # Create Questions
        question_titles = [
            'How to get started with Python?',
            'Best practices for React?',
            'Database optimization tips?',
            'How to use Django?',
            'Web development best practices?',
        ]

        question_count = 0
        for i, title in enumerate(question_titles):
            if not Question.objects.filter(title=title).exists():
                Question.objects.create(
                    title=title,
                    content=f'Detailed question about {title}. Looking for expert advice and best practices.',
                    author=users[i % len(users)],
                    tags=['tech', 'learning', 'help']
                )
                question_count += 1

        self.stdout.write(self.style.SUCCESS(f'✅ Created {question_count} questions'))

        # Create Chat Rooms
        room_count = 0
        for name in ['general', 'introductions', 'projects']:
            if not ChatRoom.objects.filter(name=name).exists():
                room = ChatRoom.objects.create(
                    name=name,
                    room_type='group'
                )
                room.participants.set(users[:3])

                # Add sample messages
                for j in range(2):
                    Message.objects.create(
                        room=room,
                        sender=users[j % len(users)],
                        content=f'Hello from {users[j].first_name}! Welcome to {name}.'
                    )
                room_count += 1

        self.stdout.write(self.style.SUCCESS(f'✅ Created {room_count} chat rooms'))

        # Create Events
        event_count = 0
        for i, title in enumerate(['Python Workshop', 'React Bootcamp', 'AI Summit']):
            if not Event.objects.filter(title=title).exists():
                Event.objects.create(
                    title=title,
                    description=f'Join us for an amazing {title} session!',
                    event_type='workshop',
                    host=users[i % len(users)],
                    scheduled_at=datetime.now() + timedelta(days=random.randint(7, 30))
                )
                event_count += 1

        self.stdout.write(self.style.SUCCESS(f'✅ Created {event_count} events'))

        # Create SafeVoice Posts
        post_count = 0
        for i, title in enumerate(['Mental health awareness', 'Work-life balance tips', 'Self-care practices']):
            if not AnonymousPost.objects.filter(title=title).exists():
                AnonymousPost.objects.create(
                    title=title,
                    content=f'Important discussion about {title}. Lets support each other.',
                    author=users[i % len(users)],
                    category='mental_health',
                    status='approved'
                )
                post_count += 1

        self.stdout.write(self.style.SUCCESS(f'✅ Created {post_count} SafeVoice posts'))

        # Create Memes
        meme_count = 0
        meme_captions = [
            'When your code works on first try',
            'Debugging at 2 AM be like...',
            'Production vs Development environment'
        ]
        for i, caption in enumerate(meme_captions):
            Meme.objects.create(
                author=users[i % len(users)],
                caption=caption
            )
            meme_count += 1

        self.stdout.write(self.style.SUCCESS(f'✅ Created {meme_count} memes'))

        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS('━' * 50))
        self.stdout.write(self.style.SUCCESS('✅ All demo data populated successfully!'))
        self.stdout.write(self.style.SUCCESS('━' * 50))
        self.stdout.write('')
        self.stdout.write('📊 Demo Data Summary:')
        self.stdout.write(f'  • Users: {len(users)}')
        self.stdout.write(f'  • Mentors: {mentor_count}')
        self.stdout.write(f'  • Communities: {community_count}')
        self.stdout.write(f'  • Questions: {question_count}')
        self.stdout.write(f'  • Chat Rooms: {room_count}')
        self.stdout.write(f'  • Events: {event_count}')
        self.stdout.write(f'  • SafeVoice Posts: {post_count}')
        self.stdout.write(f'  • Memes: {meme_count}')
        self.stdout.write('')
        self.stdout.write('🔑 Demo Credentials:')
        self.stdout.write('  Username: john_mentor (or any of the demo usernames)')
        self.stdout.write('  Password: demo123456')
        self.stdout.write('')
        self.stdout.write('🗑️  To remove all demo data, run:')
        self.stdout.write('  python manage.py populate_data --clear')
        self.stdout.write('')
