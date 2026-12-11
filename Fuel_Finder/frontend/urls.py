from django.urls import path, include
from .views import index


urlpatterns = [
    path('', index),
    path('account-creation', index),
    path('login', index),
    path('manage-account', index),
    path('cars', index),
    path('submit', index),
    path('stations', index),
    path('station/<str:station_id>', index),

    path('verified/report-creation/<str:station_id>', index),
    path('verified/comment-creation/<str:station_id>', index),

    path('admin/regions', index),
    path('admin/new-region', index),

    path('admin/users', index),
    path('admin/ban/<str:username>', index),
    path('admin/reports', index),
    path('admin/comments', index),
    path('admin/new-station', index),
    path('admin/stations', index),
    path('admin', index),
]
