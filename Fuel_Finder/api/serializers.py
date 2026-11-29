from rest_framework import serializers
from .models import *

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('username', 'join_date', 'region_code')

class CreateUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('username', 'password_hash', 'region_code')

class BanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bans
        fields = ('username', 'reason')


class ReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reports
        fields = ('report_no', 'fuel_type', 'price_paid', 'time_of_report', 'station', 'username')

class SubmitReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reports
        fields = ('fuel_type', 'price_paid', 'station')

class OverseeReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Oversees
        fields = ['report_no']



class LoginSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('username', 'password_hash')


class StationSerializer(serializers.ModelSerializer):
    class Meta:
        model = FuelStation
        fields = ('station_id', 'location', 'name', 'region_code')

class CreateStationSerializer(serializers.ModelSerializer):
    class Meta:
        model = FuelStation
        fields = ('name', 'location', 'region_code')

class DeleteStationSerializer(serializers.ModelSerializer):
    class Meta:
        model = FuelStation
        fields = ['station_id']



class PromoteToVerifiedSerializer(serializers.ModelSerializer):
    class Meta:
        model = Verified
        fields = ['username']

class PromoteToAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = Admin
        fields = ['username', 'salary']


class CommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comments
        fields = ['comment_id', 'content', 'station', 'comment_date', 'username']

class CreateCommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comments
        fields = ['content', 'station']

class ModertateCommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Moderates
        fields = ['comment']




class RegionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Region
        fields = ['region_code']




class BansSerializer(serializers.ModelSerializer):
    class Meta:
        model = Region
        fields = ['username', 'reason']



class PremiumGasPriceSerializer(serializers.ModelSerializer):
    class Meta:
        model = PremiumGas
        fields = ['price']


class DieselPriceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Diesel
        fields = ['price']

class EvChargePriceSerializer(serializers.ModelSerializer):
    class Meta:
        model = EvStation
        fields = ['price']

class RegularGasPriceSerializer(serializers.ModelSerializer):
    class Meta:
        model = RegularGas
        fields = ['price']
