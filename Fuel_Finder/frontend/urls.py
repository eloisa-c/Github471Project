from django.urls import path, include
from .views import index


urlpatterns = [
    path('', index),
    path('acount-creation', index),
    path('submit', index),
]
