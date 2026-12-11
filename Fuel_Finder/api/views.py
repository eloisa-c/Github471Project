from django.shortcuts import render
from django.db import connection
from rest_framework import generics, status
from .serializers import *
from .models import *

from rest_framework.views import APIView
from rest_framework.response import Response

import hashlib, datetime, random
from geopy.geocoders import Nominatim
from geopy.exc import GeocoderTimedOut, GeocoderServiceError


geolocator = Nominatim(user_agent="fuel-finder")

# Create your views here.
class RegionView(generics.ListAPIView):
    queryset = Region.objects.all()
    serializer_class = RegionSerializer

    def post(self, request, format=None):
        serializer = self.serializer_class(data=request.data)
        if not serializer.is_valid():
            return Response("Region Already Exists", status=status.HTTP_403_FORBIDDEN)

        # Check for admin perms (Throw 403 if not)
        user =  checkForAdminPerms(self.request.session.session_key)
        if user == None:
            return Response("You must be an admin to do this", status=status.HTTP_403_FORBIDDEN)


        region_code = serializer.data.get('region_code')

        region = Region(region_code=region_code, number_of_ev_stations=0, number_of_gas_stations=0, market_trends=None)
        region.save()

        return Response("Region Created", status=status.HTTP_201_CREATED)

class DeleteRegionView(APIView):
    serializer_class = RegionSerializer

    def post(self, request, format=None):
        serializer = self.serializer_class(data=request.data)
        serializer.is_valid()

        # Check for admin perms (Throw 403 if not)
        user =  checkForAdminPerms(self.request.session.session_key)
        if user == None:
            return Response("Must be admin", status=status.HTTP_403_FORBIDDEN)

        try: 
            region = Region.objects.raw("SELECT * FROM REGION WHERE region_code = %s", [serializer.data.get('region_code')])[0]
        except IndexError:
            return Response("Invalid Region", status=status.HTTP_404_NOT_FOUND)

        region.delete()
        
        return Response("Station Deleted", status=status.HTTP_200_OK)

class GetUserView(APIView):
    serializer_class = UserSerializer
    lookup_url_kwarg = 'username'

    def get(self, request, format=None):
        requesting_user = checkForAdminPerms(self.request.session.session_key)
        if (requesting_user == None):
            return Response("You Lack the permmisions to see this page", status=status.HTTP_403_FORBIDDEN)


        selected_user = request.GET.get(self.lookup_url_kwarg)

        try:
            user = User.objects.raw("SELECT * FROM USER WHERE username = %s", [selected_user])[0]
        except IndexError:
            return Response("Invalid User: " + str(selected_user), status=status.HTTP_404_NOT_FOUND)

        return Response(UserSerializer(user).data, status=status.HTTP_200_OK)

class UserView(APIView):
    serializer_class = UserSerializer

    def get(self, request, format=None):
        requesting_user = checkForAdminPerms(self.request.session.session_key)
        if (requesting_user == None):
            return Response("You Lack the permmisions to see this page", status=status.HTTP_403_FORBIDDEN)

        users = User.objects.raw("""
            SELECT * FROM USER 
            LEFT JOIN (SELECT username as admin_name FROM ADMIN) as a ON username = admin_name
            LEFT JOIN (SELECT username as verified_name FROM VERIFIED) as v ON username = verified_name
            WHERE username NOT IN (Select username FROM BANS)
            """)

        data = []
        for user in users:
            userinfo = UserSerializer(user).data
            userinfo["admin"] = False
            userinfo["verified"] = False

            if user.admin_name != None:
                userinfo["admin"] = True
            if user.verified_name != None:
                userinfo["verified"] = True

            data.append(userinfo)

        return Response(data, status=status.HTTP_200_OK)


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

class ManageAcountView(APIView):
    serializer_class = RegionSerializer

    def post(self, request, format=None):
        serializer = self.serializer_class(data=request.data)
        serializer.is_valid()

        # Check for admin perms (Throw 403 if not)
        user =  getUserFromSession(self.request.session.session_key)
        if user == None:
            return Response("Must be logged in", status=status.HTTP_403_FORBIDDEN)

        try: 
            region = Region.objects.raw("SELECT * FROM REGION WHERE region_code = %s", [serializer.data.get('region_code')])[0]
        except IndexError:
            return Response("Invalid Region", status=status.HTTP_404_NOT_FOUND)

        user.region_code = region
        user.save(update_fields=['region_code'])

        return Response("Region Updated", status.HTTP_200_OK)

        
        
class ReportView(APIView):
    serializer_class = ReportSerializer

    def get(self, request, format=None):
        requesting_user = checkForAdminPerms(self.request.session.session_key)
        if (requesting_user == None):
            return Response("You Lack the permmisions to see this page", status=status.HTTP_403_FORBIDDEN)

        reports = Reports.objects.raw("SELECT * FROM REPORTS WHERE report_no NOT IN (Select report_no FROM OVERSEES WHERE remove_verdict = 1)")

        data = []
        for report in reports:
            reportinfo = ReportSerializer(report).data
            data.append(reportinfo)
        return Response(data, status=status.HTTP_200_OK)
                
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

        updateStationPrice(station.station_id)
        
        return Response(status=status.HTTP_201_CREATED)

class StationCommentView(APIView):
    lookup_url_kwarg = 'station_id'

    def get(self, request, format=None):
        station_id = request.GET.get(self.lookup_url_kwarg)
        comments = Comments.objects.raw("SELECT * FROM COMMENTS WHERE station_id = %s AND comment_id NOT IN (Select comment_id FROM MODERATES WHERE remove_verdict = 1)", [station_id])

        data = []
        for comment in comments:
            commentinfo = CommentSerializer(comment).data
            data.append(commentinfo)
        return Response(data, status=status.HTTP_200_OK)
    
class OverseeReport(APIView):
    serializer_class = OverseeReportSerializer

    def post(self, request, format=None):

        # get the user attached to the session (if there is not one respond with a 404_not_found)
        requesting_user = checkForAdminPerms(self.request.session.session_key)
        if (requesting_user == None):
            return Response("User Lacks Permision", status=status.HTTP_404_NOT_FOUND)

        serializer = self.serializer_class(data=request.data)
        if not serializer.is_valid():
            return Response("Report has already been overseen", status=status.HTTP_400_BAD_REQUEST)

        report_no = serializer.data.get('report_no')
        try:
            report = Reports.objects.raw("SELECT * FROM REPORTS WHERE report_no = %s", [report_no])[0]
        except IndexError:
            return Response("Invalid Report#: " + str(report_no), status=status.HTTP_404_NOT_FOUND)

        oversee_thing = Oversees(username=requesting_user, report_no=report, remove_verdict=True, reason="")
        oversee_thing.save()

        updateStationPrice(report.station.station_id)
        return Response("Report Removed", status=status.HTTP_200_OK)




        
class LoginView(APIView):
    serializer_class = LoginSerializer

    def post(self, request, format=None):
        # if the current user doesn't have a session with us establish it
        if not self.request.session.exists(self.request.session.session_key):
            self.request.session.create()


        serializer = self.serializer_class(data=request.data)
        serializer.is_valid()

        # if user is already loged in prevent them from logging in twice
        user = getUserFromSession(self.request.session.session_key)
        if user != None:
            return Response("You are already logged in", status=status.HTTP_403_FORBIDDEN)
        

        username = serializer.data.get('username')
        password = 'Salt_For_457_Project' + serializer.data.get('password_hash')

        # Hash the salted password
        password = hashlib.sha256(password.encode()).hexdigest()

        # Find a user with this username and password ( if it fails return with error code 403)
        try:
            user = User.objects.raw("SELECT * FROM USER WHERE username = %s AND password_hash = %s", [username, password])[0]
        except IndexError:
            return Response("Invalid Username or Password", status=status.HTTP_403_FORBIDDEN)


        # Check for ban 
        
        try:
            banned_user = Bans.objects.filter(username=user.username)[0]
            return Response("User Is Banned", status=status.HTTP_403_FORBIDDEN)
        except IndexError:
            pass
            

        # Insert Upgrading regular users to verified users here <<< TODO

        user.session_id = self.request.session.session_key
        user.save(update_fields=['session_id'])
        

        return Response("Login Completed", status=status.HTTP_202_ACCEPTED)


class LogoutView(APIView):

    def get(self, request, format=None):
        user = getUserFromSession(self.request.session.session_key)
        if user == None:
            return Response("User Not Logged in", status=status.HTTP_403_FORBIDDEN)

        user.session_id = None
        user.save(update_fields=['session_id'])

        return Response("Logout Completed", status=status.HTTP_200_OK)

class StationsInUserRegionView(APIView): 

    def get(self, request, format=None):
        user = getUserFromSession(self.request.session.session_key)

        if user == None:
            stations = FuelStation.objects.raw("SELECT * FROM FUEL_STATION")
        else:
            if user.region_code == None:
                stations = FuelStation.objects.raw("SELECT * FROM FUEL_STATION")
            else:
                stations = FuelStation.objects.raw("SELECT * FROM FUEL_STATION WHERE region_code = %s", [user.region_code.region_code])

        data = []
        for station in stations:
            data.append(StationSerializer(station).data)

        return Response(data, status=status.HTTP_200_OK)

class GeocodeLocationView(APIView):
    def post(self, request, format=None):
        location = request.data.get("location")

        if not location or not location.strip():
            return Response({"error": "Location is required"},status=status.HTTP_400_BAD_REQUEST)

        try:
            location_data = geolocator.geocode(location, timeout=10)
            if location_data is None:
                return Response({"error": "Location could not be found"},status=status.HTTP_404_NOT_FOUND)

            return Response({"latitude": location_data.latitude,"longitude": location_data.longitude}, status=status.HTTP_200_OK)
        
        except (GeocoderTimedOut, GeocoderServiceError):
            return Response({"error": "Geocoding service is temporarily unavailable"},status=status.HTTP_503_SERVICE_UNAVAILABLE)


class GetStationView(APIView):
    lookup_url_kwarg = 'station_id'

    def get(self, request, format=None):
        station_id = request.GET.get(self.lookup_url_kwarg)

        try:
            station = FuelStation.objects.raw("SELECT * FROM FUEL_STATION WHERE station_id = %s", [station_id])[0]
        except IndexError:
            return Response("Invalid Station ID: " + str(station_id), status=status.HTTP_404_NOT_FOUND)

        return Response(StationSerializer(station).data, status=status.HTTP_200_OK)
    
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

        try:
            location_data = geolocator.geocode(location, timeout=10)
            latitude = location_data.latitude
            longitude = location_data.longitude

        except:
            latitude = None
            longitude = None

        station = FuelStation(
            station_id=self.generate_station_id(),
            location=location,
            name=name,
            region_code=region_code,
            latitude=latitude,
            longitude=longitude
        )

        print("GEOCODED:", latitude, longitude)
        print("BEFORE SAVE:", station.latitude, station.longitude)
        station.save()
        station.refresh_from_db()
        print("AFTER SAVE:", station.latitude, station.longitude)

        return Response("Station Created", status=status.HTTP_201_CREATED)
        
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
        
        return Response("Station Deleted", status=status.HTTP_200_OK)




class PromoteToVerifiedView(APIView): 
    serializer_class = PromoteToVerifiedSerializer

    def post(self, request, format=None):
        serializer = self.serializer_class(data=request.data)

        # Check for admin perms (Throw 403 if not)
        requesting_user =  checkForAdminPerms(self.request.session.session_key)
        if requesting_user == None:
            return Response("Lack of permmision", status=status.HTTP_403_FORBIDDEN)

        if not serializer.is_valid(): # Check if the requested user for promotion is already promoted aka can this be added to the table
            return Response("User Is already been Promoted", status=status.HTTP_403_FORBIDDEN)

        try:
            username = User.objects.raw("SELECT * FROM USER WHERE username = %s", [serializer.data.get('username')])[0]
        except IndexError:
            return Response("User does not exist", status=status.HTTP_404_NOT_FOUND)

        verified_guy = Verified(username=username, no_of_people_helped=0, no_of_reports_made=0)
        verified_guy.save()

        return Response("Promoted", status=status.HTTP_200_OK)



        
class PromoteToAdminView(APIView): 
    serializer_class = PromoteToAdminSerializer

    def post(self, request, format=None):
        serializer = self.serializer_class(data=request.data)

        # Check for admin perms (Throw 403 if not)
        requesting_user =  checkForAdminPerms(self.request.session.session_key)
        if requesting_user == None:
            return Response("Lack of permmision", status=status.HTTP_403_FORBIDDEN)

        if not serializer.is_valid(): # Check if the requested user for promotion is already promoted aka can this be added to the table
            return Response("User Is already been Promoted", status=status.HTTP_403_FORBIDDEN)
        
        salary = serializer.data.get('salary')
        try:
            username = User.objects.raw("SELECT * FROM USER WHERE username = %s", [serializer.data.get('username')])[0]
        except IndexError:
            return Response(status=status.HTTP_404_NOT_FOUND)
        
        
        admin_guy = Admin(username=username, salary=salary)
        admin_guy.save()

        return Response("Promoted", status=status.HTTP_200_OK)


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

class StationCommentView(APIView):
    lookup_url_kwarg = 'station_id'

    def get(self, request, format=None):
        station_id = request.GET.get(self.lookup_url_kwarg)
        comments = Comments.objects.raw("SELECT * FROM COMMENTS WHERE station_id = %s AND comment_id NOT IN (Select comment_id FROM MODERATES WHERE remove_verdict = 1)", [station_id])

        data = []
        for comment in comments:
            commentinfo = CommentSerializer(comment).data
            data.append(commentinfo)
        return Response(data, status=status.HTTP_200_OK)
    
class CommentView(APIView):
    serializer_class = CommentSerializer

    def get(self, request, format=None):
        requesting_user = checkForAdminPerms(self.request.session.session_key)
        if (requesting_user == None):
            return Response("You Lack the permmisions to see this page", status=status.HTTP_403_FORBIDDEN)

        comments = Comments.objects.raw("SELECT * FROM COMMENTS WHERE comment_id NOT IN (Select comment_id FROM MODERATES WHERE remove_verdict = 1)")

        data = []
        for comment in comments:
            commentinfo = CommentSerializer(comment).data
            data.append(commentinfo)
        return Response(data, status=status.HTTP_200_OK)

class ModerateCommentView(APIView):
    serializer_class = ModertateCommentSerializer

    def post(self, request, format=None):
        serializer = self.serializer_class(data=request.data)
        if not serializer.is_valid(): # Check if the requested user for promotion is already promoted aka can this be added to the table
            return Response("invalid request", status=status.HTTP_403_FORBIDDEN)
            
        # Check to see if the user is logged in and if they are an Admin 
        requesting_user = checkForAdminPerms(self.request.session.session_key)
        if requesting_user == None:
            return Response("You must be an admin to do this", status=status.HTTP_403_FORBIDDEN)

        # Grab comment
        comment_id = serializer.data.get('comment')
        try:
            comment = Comments.objects.raw("SELECT * FROM COMMENTS WHERE comment_id = %s", [comment_id])[0]
        except IndexError:
            return Response("Invalid comment_id", status=status.HTTP_404_NOT_FOUND)

        moderate = Moderates(username=requesting_user, comment=comment, remove_verdict=True, reason="")
        moderate.save()


        return Response("Comment Removed", status=status.HTTP_200_OK)

class BanView(APIView):
    serializer_class = BanSerializer

    def post(self, request, format=None):
        serializer = self.serializer_class(data=request.data)
        requesting_user = checkForAdminPerms(self.request.session.session_key)
        if (requesting_user == None):
            return Response("You Lack the permmisions to do this", status=status.HTTP_403_FORBIDDEN)

        if not serializer.is_valid(): # user is already banned
            return Response("User is already banned", status=status.HTTP_403_FORBIDDEN)

        # Get banned user
        try:
            banned_user = User.objects.raw("SELECT * FROM USER WHERE username = %s", [serializer.data.get('username')])[0]
        except IndexError:
            return Response("Invalid User: " + str(ban_target), status=status.HTTP_404_NOT_FOUND)


        # Get Admin user
        try:
            admin = Admin.objects.raw("SELECT * FROM ADMIN WHERE username = %s", [requesting_user.username])[0]
        except IndexError:
            return Response("Invalid Admin: " + str(requesting_user.username), status=status.HTTP_404_NOT_FOUND)

 

        reason = serializer.data.get('reason')
        ban = Bans(username=banned_user, reason=reason, ban_date=datetime.datetime.now(), moderator=admin)
        ban.save()

        
        return Response(banned_user.username + " has been banned", status=status.HTTP_200_OK)

    

class VehicleView(APIView):
    serializer_class = VehicleSerializer

    def get(self, request, format=None):
        user = getUserFromSession(self.request.session.session_key)
        if user == None:
            return Response("You must be an logged in to do this", status=status.HTTP_403_FORBIDDEN)

        vheicles = Vehicle.objects.filter(username=user)

        data = []
        for vheicle in vheicles:
            data.append(VehicleSerializer(vheicle).data)
        
        return Response(data, status=status.HTTP_200_OK)
        


    def post(self, request, format=None):
        serializer = self.serializer_class(data=request.data)
        if not serializer.is_valid():
            return Response("Car Already Exists", status=status.HTTP_403_FORBIDDEN)

        # Check for user
        user = getUserFromSession(self.request.session.session_key)
        if user == None:
            return Response("You must be an logged in to do this", status=status.HTTP_403_FORBIDDEN)


        vehicle_model = serializer.data.get('vehicle_model')

        vehicle = Vehicle(username=user, vehicle_model=vehicle_model)
        vehicle.save()

        return Response("Vehicle Added", status=status.HTTP_201_CREATED)

class DeleteVehicleView(APIView):
    serializer_class = VehicleSerializer

    def post(self, request, format=None):
        serializer = self.serializer_class(data=request.data)
        serializer.is_valid()

        # Check for user
        user = getUserFromSession(self.request.session.session_key)
        if user == None:
            return Response("You must be an logged in to do this", status=status.HTTP_403_FORBIDDEN)


        vehicle_model = serializer.data.get('vehicle_model')

        vehicle = Vehicle.objects.filter(username=user, vehicle_model=vehicle_model)
        vehicle.delete()

        return Response("Vehicle deleted", status=status.HTTP_200_OK)


class VerifiedStatusView(APIView):
    def get(self, request, format=None):
        session_key = request.session.session_key
        user = checkForVerifiedPerms(session_key) if session_key else None
        if user is None:
            return Response({"verified": False}, status=status.HTTP_200_OK)
        return Response(
            {"verified": True, "username": user.username},
            status=status.HTTP_200_OK,
        )

class UserPermsView(APIView):
    def get(self, request, format=None):
        data = {
            "LoggedIn" : True, 
            "Verified" : True,
            "Admin" : True,
        }

        user = getUserFromSession(request.session.session_key)
        if user == None:
            data["LoggedIn"] = False
            data["Verified"] = False
            data["Admin"] = False
            return Response(data, status=status.HTTP_200_OK)

        try:
            Verified.objects.raw("SELECT * FROM VERIFIED WHERE username = %s", [user.username])[0]
        except IndexError:
            data["Verified"] = False

        try:
            Admin.objects.raw("SELECT * FROM ADMIN WHERE username = %s", [user.username])[0]
        except IndexError:
            data["Admin"] = False

        return Response(data, status=status.HTTP_200_OK)


class LowestRegularGasStationView(APIView):
    def get(self, request):
        lowest = (
            RegularGas.objects.select_related("station")
            .filter(price__isnull=False)
            .order_by("price")
            .first()
        )
        if not lowest:
            return Response(None, status=status.HTTP_200_OK)

        fs = lowest.station
        return Response({
            "station_id": fs.station_id,
            "name": fs.name,
            "location": fs.location,
            "price": lowest.price,
        })


class GetFuelPricesView(APIView): 
    #serializer_class = FuelPriceSerializer
    lookup_url_kwarg = 'station_id'
    def get(self, request, format=None):
        station_id = request.GET.get(self.lookup_url_kwarg)

        if station_id is None:
            return Response(station_id, status=status.HTTP_400_BAD_REQUEST)

        try:
            station = FuelStation.objects.raw("SELECT * FROM FUEL_STATION WHERE station_id = %s",[station_id])[0]
        except IndexError:
            return Response({"error": "Invalid station ID"}, status=status.HTTP_404_NOT_FOUND)

        try:
            regular = RegularGas.objects.raw("SELECT * FROM REGULAR_GAS WHERE station_id = %s AND price IS NOT NULL",[station_id])[0]
            regular = FuelPriceSerializer(regular).data
        except IndexError:
            regular = None

        try:
            premium = PremiumGas.objects.raw("SELECT * FROM PREMIUM_GAS WHERE station_id = %s AND price IS NOT NULL", [station_id])[0]
            premium = FuelPriceSerializer(premium).data
        except IndexError:
            premium = None

        try:
            diesel = Diesel.objects.raw("SELECT * FROM DIESEL WHERE station_id = %s AND price IS NOT NULL", [station_id])[0]
            diesel = FuelPriceSerializer(diesel).data
        except IndexError:
            diesel = None

        try:
            ev = EvStation.objects.raw("SELECT * FROM EV_STATION WHERE station_id = %s AND price IS NOT NULL",[station_id])[0]
            ev = FuelPriceSerializer(ev).data
        except IndexError:
            ev = None

        data = {
            "station_id": station.station_id,
            "prices": {
                "regular": regular,
                "premium": premium,
                "diesel": diesel,
                "ev": ev
            }
        }
        return Response(data, status=status.HTTP_200_OK)





    
### Helper Functions 


def getUserFromSession(sessionID):
    # get the user attached to the session (if there is not one respond with a 404_not_found)
    try:
        # Check if banned
        user = User.objects.raw("SELECT * FROM USER WHERE session_id = %s", [sessionID])[0]

        try:
            banned_user = Bans.objects.filter(username=user.username)[0]
            # Log the user out if banned
            user.session_id = None
            user.save(update_fields=['session_id'])
            return None
        except IndexError:
            pass

        return user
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
        # TODO Check if user is eligible to become verified 

        return None

    return user


#need helpers for generating an id when one doesnt exist
def generate_regular_gas_id():
    while True:
        code = random.randrange(2147483647)
        if not RegularGas.objects.filter(id=code).exists():
            return code

def generate_premium_gas_id():
    while True:
        code = random.randrange(2147483647)
        if not PremiumGas.objects.filter(id=code).exists():
            return code

def generate_diesel_id():
    while True:
        code = random.randrange(2147483647)
        if not Diesel.objects.filter(id=code).exists():
            return code

def generate_ev_id():
    while True:
        code = random.randrange(2147483647)
        if not EvStation.objects.filter(id=code).exists():
            return code



def updateStationPrice(station_id): # TODO add some sort of date contraint on whats considered for the avg price ALSO exclude reports that have been overseen with a remove verdict of true
    
    
    # Get Station
    try: 
        station = FuelStation.objects.raw("SELECT * FROM FUEL_STATION WHERE station_id = %s",[station_id])[0]
    except IndexError:
        return None

    #get avgs
    #reg

    with connection.cursor() as cursor:
        cursor.execute("""
        SELECT AVG(price_paid)
        FROM REPORTS
        WHERE station_id = %s
        AND fuel_type = 'regular'
        AND time_of_report >= NOW() - INTERVAL 30 DAY
        AND report_no NOT IN (
            SELECT report_no
            FROM OVERSEES
            WHERE remove_verdict = 1
        )
        """,[station_id])
        Regular_price = cursor.fetchone()[0]

        cursor.execute("""
        SELECT AVG(price_paid)
        FROM REPORTS
        WHERE station_id = %s
        AND fuel_type = 'premium_gas'
        AND time_of_report >= NOW() - INTERVAL 30 DAY
        AND report_no NOT IN (
            SELECT report_no
            FROM OVERSEES
            WHERE remove_verdict = 1
        )
        """, [station_id])
        Premium_price = cursor.fetchone()[0]

        cursor.execute("""
        SELECT AVG(price_paid)
        FROM REPORTS
        WHERE station_id = %s
        AND fuel_type = 'diesel'
        AND time_of_report >= NOW() - INTERVAL 30 DAY
        AND report_no NOT IN (
            SELECT report_no
            FROM OVERSEES
            WHERE remove_verdict = 1
        )
        """, [station_id])
        diesel_price = cursor.fetchone()[0]

        cursor.execute("""
        SELECT AVG(price_paid)
        FROM REPORTS
        WHERE station_id = %s
        AND fuel_type = 'ev_station'
        AND time_of_report >= NOW() - INTERVAL 30 DAY
        AND report_no NOT IN (
            SELECT report_no
            FROM OVERSEES
            WHERE remove_verdict = 1
        )
        """, [station_id])
        ev_price = cursor.fetchone()[0]

    #update prices
    if Regular_price is not None:
        try:
            regular_gas = RegularGas.objects.raw("SELECT * FROM REGULAR_GAS WHERE station_id = %s", [station_id])[0]
            regular_gas.price = Regular_price
            regular_gas.save(update_fields=['price'])

        except IndexError:
            regular_gas = RegularGas(id=generate_regular_gas_id(),price=Regular_price, station=station)
            regular_gas.save()
    else:
        RegularGas.objects.filter(station_id=station_id).update(price=None)

    if Premium_price is not None:
        try:
            premium_gas = PremiumGas.objects.raw("SELECT * FROM PREMIUM_GAS WHERE station_id = %s", [station_id])[0]
            premium_gas.price = Premium_price
            premium_gas.save(update_fields=['price'])
        except IndexError:
            premium_gas = PremiumGas(id=generate_premium_gas_id(),price=Premium_price, station=station)
            premium_gas.save()
    else:
        PremiumGas.objects.filter(station_id=station_id).update(price=None)

    if diesel_price is not None:
        try:
            diesel_gas = Diesel.objects.raw("SELECT * FROM DIESEL WHERE station_id = %s", [station_id])[0]
            diesel_gas.price = diesel_price
            diesel_gas.save(update_fields=['price'])
        except IndexError:
            diesel_gas = Diesel(id=generate_diesel_id(),price=diesel_price, station=station)
            diesel_gas.save()
    else:
        Diesel.objects.filter(station_id=station_id).update(price=None)
        
    if ev_price is not None:
        try:
            ev_gas = EvStation.objects.raw("SELECT * FROM EV_STATION WHERE station_id = %s", [station_id])[0]
            ev_gas.price = ev_price
            ev_gas.save(update_fields=['price'])
        except IndexError:
            ev_gas = EvStation(id=generate_ev_id(),price=ev_price, station=station)
            ev_gas.save()
    else:
        EvStation.objects.filter(station_id=station_id).update(price=None)
        