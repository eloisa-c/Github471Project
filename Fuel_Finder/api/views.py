from django.shortcuts import render
from rest_framework import generics, status
from .serializers import *
from .models import *

from rest_framework.views import APIView
from rest_framework.response import Response

import hashlib, datetime, random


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

        # Checks to see if creating a user in the DB would be safe (Therefore if the user already exists this will trigger)
        if not serializer.is_valid():
            return Response(status=status.HTTP_403_FORBIDDEN)

        # Make sure the region field isn't empty
        try: 
            username = serializer.data.get('username')
            password = 'Salt_For_457_Project' + serializer.data.get('password_hash')
            region_code = Region.objects.get(region_code = serializer.data.get('region_code'))
        except Region.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)


        # Hash the password for storage
        password = hashlib.sha256(password.encode()).hexdigest()

        user = User(username=username, password_hash=password, region_code=region_code, join_date=datetime.date.today(), session_id=self.request.session.session_key)
        user.save()
        
            
        
        # Create User Here (will need to hash and salt password) ALSO going to need to add a session-key field to the database
        return Response(status=status.HTTP_201_CREATED)


        
class ReportView(generics.ListAPIView):
    queryset = Reports.objects.all()
    serializer_class = ReportSerializer
                
class SubmitReportView(APIView):
    serializer_class = SubmitReportSerializer

    def generate_report_no(self):
        len = 2147483647
        while True:
            code = random.randrange(len)
            if (Reports.objects.filter(report_no=code).count() == 0):
                break
        return code

    def post(self, request, format=None):

        # get the user attached to the session (if there is not respond with 404_not_found)
        try:
            user = User.objects.get(session_id = self.request.session.session_key)
        except User.DoesNotExist, User.MultipleObjectsReturned:
            return Response(self.request.session.session_key, status=status.HTTP_404_NOT_FOUND)

        # Check if the User is verified (Throw 404 if not)
        try:
            Verified.objects.get(username=user.username)
        except Verified.DoesNotExist:
            return Response(status=status.HTTP_403_FORBIDDEN)

        self.generate_report_no()

        # Checks to see if creating a report in the DB would be safe
        serializer = self.serializer_class(data=request.data)
        if not serializer.is_valid():
            return Response(status=status.HTTP_400_BAD_REQUEST)

        # Grab Values provided by user
        try: 
            fuel_type = serializer.data.get('fuel_type')
            price_paid = serializer.data.get('price_paid')
            station = FuelStation.objects.get(station_id = serializer.data.get('station'))
        except FuelStation.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

        # Make Report
        report = Reports(report_no=self.generate_report_no(), fuel_type=fuel_type, price_paid=price_paid, time_of_report=datetime.datetime.now(), station=station, username=user)
        report.save() 

        
        return Response(status=status.HTTP_201_CREATED)

        
class LoginView(APIView):
    serializer_class = LoginSerializer

    def post(self, request, format=None):
        # if the current user doesn't have a session with us establish it
        if not self.request.session.exists(self.request.session.session_key):
            self.request.session.create()


        serializer = self.serializer_class(data=request.data)
        serializer.is_valid()
        

        username = serializer.data.get('username')
        password = 'Salt_For_457_Project' + serializer.data.get('password_hash')

        # Hash the salted password
        password = hashlib.sha256(password.encode()).hexdigest()

        # Find a user with this username and password ( if it fails return with error code 403)
        try:
            user = User.objects.get(username=username, password_hash=password)
        except User.DoesNotExist:
            return Response(status=status.HTTP_403_FORBIDDEN)


        # Insert Upgrading regular users to verified users here <<<

        user.session_id = self.request.session.session_key
        user.save(update_fields=['session_id'])
        

        return Response(status=status.HTTP_202_ACCEPTED)


class StationView(generics.ListAPIView):
    queryset = FuelStation.objects.all()
    serializer_class = StationSerializer

class CreateStationView(APIView):
    serializer_class = CreateStationSerializer

    def generate_station_id(self):
        len = 2147483647
        while True:
            code = random.randrange(len)
            if (FuelStation.objects.filter(station_id=code).count() == 0):
                break
        return code

    def post(self, request, format=None): # Add Check for admin perms TODO
        serializer = self.serializer_class(data=request.data)
        if not serializer.is_valid():
            return Response(status=status.HTTP_403_FORBIDDEN)

        try:
            location = serializer.data.get('location')
            name = serializer.data.get('name')
            region_code = Region.objects.get(region_code = serializer.data.get('region_code'))
        except Region.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

        station = FuelStation(station_id=self.generate_station_id(), location=location, name=name, region_code=region_code)
        station.save()

        return Response(status=status.HTTP_201_CREATED)
        
class DeleteStationView(APIView): # NOT FUNCTIONAL YET <<< TODO Add Check for admin perms
    serializer_class = DeleteStationSerializer

    def post(self, request, format=None):
        serializer = self.serializer_class(data=request.data)
        serializer.is_valid()

        try: 
            station = FuelStation.objects.get(station_id = serializer.data.get('station_id'))
        except FuelStation.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

        station.delete()
        
        return Response(status=status.HTTP_200_OK)
