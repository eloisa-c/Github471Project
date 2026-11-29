from django.urls import path, include
from .views import index


urlpatterns = [
    path('', index),
    path('acount-creation', index),
    path('login', index),
    path('submit', index),
    path('stations', index),
    path('station/<str:station_id>', index),

    path('verified/report-creation', index),

    path('admin/users', index),
    path('admin/ban/<str:username>', index),
    path('admin/reports', index),
    path('admin/comments', index),
]
