from django.urls import path
from knox import views as knox_views
from .views import RegisterView, LoginView, GetUserView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='auth_register'),
    path('login/', LoginView.as_view(), name='auth_login'),
    path('logout/', knox_views.LogoutView.as_view(), name='auth_logout'),
    path('logout-all/', knox_views.LogoutAllView.as_view(), name='auth_logout_all'),
    path('user/', GetUserView.as_view(), name='auth_user'),
]