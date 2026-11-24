from django.shortcuts import render
from rest_framework import generics, status
from .serializers import *
from .models import *

from rest_framework.views import APIView
from rest_framework.response import Response

import hashlib, datetime, random




# Create your views here.
class RegionView(generics.ListAPIView):
    queryset = Region.objects.all()
    serializer_class = RegionSerializer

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
            return Response("That Username is already taken", status=status.HTTP_403_FORBIDDEN)

        # Make sure the region field isn't empty
        username = serializer.data.get('username')
        password = 'Salt_For_457_Project' + serializer.data.get('password_hash')
        try: 
            region_code = Region.objects.raw("SELECT * FROM REGION WHERE region_code = %s", [serializer.data.get('region_code')])[0]
        except IndexError:
            return Response("Invalid Region", status=status.HTTP_404_NOT_FOUND)


        # Hash the password for storage
        password = hashlib.sha256(password.encode()).hexdigest()

        user = User(username=username, password_hash=password, region_code=region_code, join_date=datetime.date.today(), session_id=self.request.session.session_key)
        user.save()
        
            
        
        # Create User Here (will need to hash and salt password) ALSO going to need to add a session-key field to the database
        return Response("Created", status=status.HTTP_201_CREATED)


        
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

        # get the user attached to the session (if there is not one respond with a 404_not_found)
        user = checkForVerifiedPerms(self.request.session.session_key)
        if (user == None):
            return Response(self.request.session.session_key, status=status.HTTP_404_NOT_FOUND)


        # Checks to see if creating a report in the DB would be safe
        serializer = self.serializer_class(data=request.data)
        if not serializer.is_valid():
            return Response(status=status.HTTP_400_BAD_REQUEST)

        # Grab Values provided by user
        fuel_type = serializer.data.get('fuel_type')
        price_paid = serializer.data.get('price_paid')
        try: 
            station = FuelStation.objects.raw("SELECT * FROM FUEL_STATION WHERE station_id = %s", [serializer.data.get('station')])[0]
        except IndexError:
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
            user = User.objects.raw("SELECT * FROM USER WHERE username = %s AND password_hash = %s", [username, password])[0]
        except IndexError:
            return Response("Invalid Username or Password", status=status.HTTP_403_FORBIDDEN)


        # Insert Upgrading regular users to verified users here <<< TODO

        user.session_id = self.request.session.session_key
        user.save(update_fields=['session_id'])
        

        return Response("Login Completed", status=status.HTTP_202_ACCEPTED)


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

    def post(self, request, format=None): 
        serializer = self.serializer_class(data=request.data)
        if not serializer.is_valid():
            return Response(status=status.HTTP_403_FORBIDDEN)

        # Check for admin perms (Throw 403 if not)
        user =  checkForAdminPerms(self.request.session.session_key)
        if user == None:
            return Response(status=status.HTTP_403_FORBIDDEN)


        location = serializer.data.get('location')
        name = serializer.data.get('name')
        try:
            region_code = Region.objects.raw("SELECT * FROM REGION WHERE region_code = %s", [serializer.data.get('region_code')])[0]
        except IndexError:
            return Response(status=status.HTTP_404_NOT_FOUND)

        station = FuelStation(station_id=self.generate_station_id(), location=location, name=name, region_code=region_code)
        station.save()

        return Response(status=status.HTTP_201_CREATED)
        
class DeleteStationView(APIView): 
    serializer_class = DeleteStationSerializer

    def post(self, request, format=None):
        serializer = self.serializer_class(data=request.data)
        serializer.is_valid()

        # Check for admin perms (Throw 403 if not)
        user =  checkForAdminPerms(self.request.session.session_key)
        if user == None:
            return Response(status=status.HTTP_403_FORBIDDEN)

        try: 
            station = FuelStation.objects.raw("SELECT * FROM FUEL_STATION WHERE station_id = %s", [serializer.data.get('station_id')])[0]
        except IndexError:
            return Response(status=status.HTTP_404_NOT_FOUND)

        station.delete()
        
        return Response(status=status.HTTP_200_OK)




class PromoteToVerifiedView(APIView): 
    serializer_class = PromoteToVerifiedSerializer

    def post(self, request, format=None):
        serializer = self.serializer_class(data=request.data)
        if not serializer.is_valid(): # Check if the requested user for promotion is already promoted aka can this be added to the table
            return Response(status=status.HTTP_403_FORBIDDEN)

        # Check for admin perms (Throw 403 if not)
        requesting_user =  checkForAdminPerms(self.request.session.session_key)
        if requesting_user == None:
            return Response(status=status.HTTP_403_FORBIDDEN)

        try:
            username = User.objects.raw("SELECT * FROM USER WHERE username = %s", [serializer.data.get('username')])[0]
        except IndexError:
            return Response(status=status.HTTP_404_NOT_FOUND)

        verified_guy = Verified(username=username, no_of_people_helped=0, no_of_reports_made=0)
        verified_guy.save()

        return Response(status=status.HTTP_200_OK)



        
class PromoteToAdminView(APIView): 
    serializer_class = PromoteToAdminSerializer

    def post(self, request, format=None):
        serializer = self.serializer_class(data=request.data)
        if not serializer.is_valid(): # Check if the requested user for promotion is already promoted aka can this be added to the table
            return Response(status=status.HTTP_403_FORBIDDEN)

        # Check for admin perms (Throw 403 if not)
        requesting_user =  checkForAdminPerms(self.request.session.session_key)
        if requesting_user == None:
            return Response(status=status.HTTP_403_FORBIDDEN)

        
        salary = serializer.data.get('salary')
        try:
            username = User.objects.raw("SELECT * FROM USER WHERE username = %s", [serializer.data.get('username')])[0]
        except IndexError:
            return Response(status=status.HTTP_404_NOT_FOUND)
        
        
        admin_guy = Admin(username=username, salary=salary)
        admin_guy.save()

        return Response(status=status.HTTP_200_OK)


class CreateCommentView(APIView):
    serializer_class = CreateCommentSerializer

    def generate_comment_no(self):
        len = 2147483647
        while True:
            code = random.randrange(len)
            if (Comments.objects.filter(comment_id=code).count() == 0):
                break
        return code

    def post(self, request, format=None):
        serializer = self.serializer_class(data=request.data)
        if not serializer.is_valid(): # Check if the requested user for promotion is already promoted aka can this be added to the table
            return Response(status=status.HTTP_403_FORBIDDEN)
            
        # Check to see if the user is logged in and if they are verified 
        user = checkForVerifiedPerms(self.request.session.session_key)
        if user == None:
            return Response(status=status.HTTP_403_FORBIDDEN)

        # Grab user input
        content = serializer.data.get('content')
        try: 
            station = FuelStation.objects.raw("SELECT * FROM FUEL_STATION WHERE station_id = %s", [serializer.data.get('station')])[0]
        except IndexError:
            return Response(status=status.HTTP_404_NOT_FOUND)

        # insert into DB
        comment = Comments(comment_id=self.generate_comment_no(), comment_date=datetime.datetime.now(), 
                            content=content , station=station, username=user)
        comment.save()

        return Response(status=status.HTTP_200_OK)

        


class GetGasPricesView(APIView): 
    serializer_class = PromoteToAdminSerializer

    def post(self, request, format=None): # TODO
        "SELECT * FROM FUEL_STATION"





### Helper Functions 


def getUserFromSession(sessionID):
    # get the user attached to the session (if there is not one respond with a 404_not_found)
    try:
        return User.objects.raw("SELECT * FROM USER WHERE session_id = %s", [sessionID])[0]
    except IndexError:
        return None

def checkForAdminPerms(sessionID):
    user = getUserFromSession(sessionID)
    if (user == None):
        return None

    try:
        Admin.objects.raw("SELECT * FROM ADMIN WHERE username = %s", [user.username])[0]
    except IndexError:
        return None
    
    return user



def checkForVerifiedPerms(sessionID):
    user = getUserFromSession(sessionID)
    if (user == None):
        return None

    try:
        Verified.objects.raw("SELECT * FROM VERIFIED WHERE username = %s", [user.username])[0]
    except IndexError:
        # TODO Check if user is eligable to become verified 

        return None

    return user


def updateStationPrice(station_id): # TODO add some sort of date contraint on whats considered for the avg price
    Regular_price = Reports.objects.raw("SELECT AVG(price_paid) FROM REPORTS WHERE station_id = %s AND fuel_type = 'REGULAR' GROUP BY station_id", [station_id])[0]
    Premium_price = Reports.objects.raw("SELECT AVG(price_paid) FROM REPORTS WHERE station_id = %s AND fuel_type = 'PREMIUM_GAS' GROUP BY station_id", [station_id])[0]
    diesel_price = Reports.objects.raw("SELECT AVG(price_paid) FROM REPORTS WHERE station_id = %s AND fuel_type = 'DIESEL' GROUP BY station_id", [station_id])[0]
    ev_price = Reports.objects.raw("SELECT AVG(price_paid) FROM REPORTS WHERE station_id = %s AND fuel_type = 'EV_STATION' GROUP BY station_id", [station_id])[0]
    
    # Get Station
    try: 
        station = FuelStation.objects.raw("SELECT * FROM FUEL_STATION WHERE station_id = %s", [serializer.data.get('station')])[0]
    except IndexError:
        return None

    # Update DB

    try:
        regular_gas = RegularGas.objects.raw("SELECT * FROM REGULAR_GAS WHERE station_id = %s", [station_id])[0]
        regular_gas.price = Regular_price
        regular_gas.save(update_fields=['price'])
    except IndexError:
        regular_gas = RegularGas(id=0, price=int(Regular_price), station_id=station)
        regular_gas.save()



    try:
        premium_gas = PremiumGas.objects.raw("SELECT * FROM PREMIUM_GAS WHERE station_id = %s", [station_id])[0]
        premium_gas.price = Premium_price
        premium_gas.save(update_fields=['price'])
    except IndexError:
        premium_gas = PremiumGas(id=0, price=int(Premium_price), station_id=station)
        premium_gas.save()



    try:
        diesel_gas = Diesel.objects.raw("SELECT * FROM DIESEL WHERE station_id = %s", [station_id])[0]
        diesel_gas.price = diesel_price
        diesel_gas.save(update_fields=['price'])
    except IndexError:
        diesel_gas = Diesel(id=0, price=int(diesel_price), station_id=station)
        diesel_gas.save()




    try:
        ev_gas = EvStation.objects.raw("SELECT * FROM EV_STATION WHERE station_id = %s", [station_id])[0]
        ev_gas.price = ev_gas
        ev_gas.save(update_fields=['price'])
    except IndexError:
        ev_gas = EvStation(id=0, price=int(ev_gas), station_id=station)
        ev_gas.save()
        