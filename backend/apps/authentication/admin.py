from django.contrib import admin
from django.contrib.auth.models import User
from django.contrib.auth.admin import UserAdmin

# Customize User admin if needed
admin.site.unregister(User)
admin.site.register(User, UserAdmin)