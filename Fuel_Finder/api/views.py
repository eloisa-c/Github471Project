from django.shortcuts import render
from rest_framework import generics, status
from .serializers import UserSerializer, CreateUserSerializer
from .models import User

from rest_framework.views import APIView
from rest_framework.response import Response


# Create your views here.
class UserView(generics.ListAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer


class CreateUserView(APIView):
    serializer_class = CreateUserSerializer

    def post(self, request, format=None):
        # if the current user doesn't have a session with us establish it
        if not self.request.session.exists(self.request.session.session_key):
            self.request.session.create()

        serializer = self.serializer_class(data=request.data)
        if serializer.is_valid():
            username = serializer.data.get('username')
            password = serializer.data.get('password_hash')
            region_code = serializer.data.get('region_code')
            
            # Check if user already exists 
            queryset = User.objects.filter(username=username)
            if queryset.exists():
                return Response(status=status.HTTP_403_FORBIDDEN)

            else:
                # Create User Here (will need to hash and salt password) ALSO going to need to add a session-key field to the database
                return Response(status=status.HTTP_201_CREATED)
                

            
