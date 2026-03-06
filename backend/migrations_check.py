import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.db import connection

print("✅ Django settings loaded successfully!")
print(f"Database engine: {connection.vendor}")