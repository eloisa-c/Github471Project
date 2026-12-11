# This is an auto-generated Django model module.
# You'll have to do the following manually to clean this up:
#   * Rearrange models' order
#   * Make sure each model has one field with primary_key=True
#   * Make sure each ForeignKey and OneToOneField has `on_delete` set to the desired behavior
#   * Remove `managed = False` lines if you wish to allow Django to create, modify, and delete the table
# Feel free to rename the models, but don't rename db_table values or field names.
from django.db import models

class Region(models.Model):
    region_code = models.CharField(primary_key=True, max_length=255)
    number_of_ev_stations = models.IntegerField(blank=True, null=True)
    number_of_gas_stations = models.IntegerField(blank=True, null=True)
    market_trends = models.TextField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'region'

class User(models.Model):
    username = models.CharField(primary_key=True, max_length=255)
    password_hash = models.CharField(max_length=64, blank=True, null=True)
    join_date = models.DateField(blank=True, null=True)
    region_code = models.ForeignKey(Region, models.DB_SET_NULL, db_column='region_code', blank=True, null=True)
    session_id = models.CharField(max_length=50)

    class Meta:
        managed = False
        db_table = 'user'

class Vehicle(models.Model):
    pk = models.CompositePrimaryKey('username', 'vehicle_model')
    username = models.OneToOneField(User, models.DB_CASCADE, db_column='username')
    vehicle_model = models.CharField(max_length=255, blank=True, null=False)

    class Meta:
        managed = False
        db_table = 'vehicle'

class Admin(models.Model):
    username = models.OneToOneField('User', models.DB_CASCADE, db_column='username', primary_key=True)
    salary = models.IntegerField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'admin'


class Regular(models.Model):
    username = models.OneToOneField('User', models.DB_CASCADE, db_column='username', primary_key=True)
    date_when_verified = models.DateField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'regular'


class Verified(models.Model):
    username = models.OneToOneField(User, models.DB_CASCADE, db_column='username', primary_key=True)
    no_of_people_helped = models.IntegerField(blank=True, null=True)
    no_of_reports_made = models.IntegerField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'verified'




class FuelStation(models.Model):
    station_id = models.IntegerField(primary_key=True)
    location = models.CharField(max_length=255)
    name = models.CharField(max_length=255)
    region_code = models.ForeignKey('Region', models.DB_SET_NULL, db_column='region_code', blank=True, null=True)

    latitude = models.DecimalField(max_digits=10,decimal_places=7,blank=True,null=True)
    longitude = models.DecimalField(max_digits=10,decimal_places=7,blank=True,null=True)

    class Meta:
        managed = False
        db_table = 'fuel_station'


class PremiumGas(models.Model):
    id = models.IntegerField(primary_key=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    station = models.ForeignKey(FuelStation, models.DB_CASCADE)

    class Meta:
        managed = False
        db_table = 'premium_gas'


class RegularGas(models.Model):
    id = models.IntegerField(primary_key=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    station = models.ForeignKey(FuelStation, models.DB_CASCADE)

    class Meta:
        managed = False
        db_table = 'regular_gas'


class EvStation(models.Model):
    id = models.IntegerField(primary_key=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    station = models.ForeignKey('FuelStation', models.DB_CASCADE)

    class Meta:
        managed = False
        db_table = 'ev_station'


class Diesel(models.Model):
    id = models.IntegerField(primary_key=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    station = models.ForeignKey('FuelStation', models.DB_CASCADE)

    class Meta:
        managed = False
        db_table = 'diesel'


class Reports(models.Model):
    report_no = models.IntegerField(primary_key=True)
    fuel_type = models.CharField(max_length=255)
    price_paid = models.FloatField()
    time_of_report = models.DateField()
    station = models.ForeignKey(FuelStation, models.DB_CASCADE)
    username = models.ForeignKey('User', models.DB_SET_NULL, db_column='username', blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'reports'


class Comments(models.Model):
    comment_id = models.IntegerField(primary_key=True)
    comment_date = models.DateField(blank=True, null=True)
    content = models.TextField(blank=True, null=True)
    station = models.ForeignKey('FuelStation', models.DB_CASCADE)
    username = models.ForeignKey('User', models.DB_CASCADE, db_column='username')

    class Meta:
        managed = False
        db_table = 'comments'


class Bans(models.Model):
    pk = models.CompositePrimaryKey('username', 'moderator')
    username = models.ForeignKey('User', models.DO_NOTHING, db_column='username')
    moderator = models.ForeignKey(Admin, models.DO_NOTHING, db_column='moderator')
    ban_date = models.DateField(blank=True, null=True)
    reason = models.TextField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'bans'


class Moderates(models.Model):
    pk = models.CompositePrimaryKey('username', 'comment_id')
    username = models.ForeignKey('User', models.DB_CASCADE, db_column='username')
    comment = models.ForeignKey(Comments, models.DB_CASCADE)
    remove_verdict = models.IntegerField(blank=True, null=True)
    reason = models.TextField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'moderates'


class Oversees(models.Model):
    pk = models.CompositePrimaryKey('username', 'report_no')
    username = models.ForeignKey('User', models.DB_CASCADE, db_column='username')
    report_no = models.ForeignKey('Reports', models.DB_CASCADE, db_column='report_no')
    remove_verdict = models.IntegerField(blank=True, null=True)
    reason = models.TextField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'oversees'








class Favorites(models.Model):
    pk = models.CompositePrimaryKey('username', 'station_id')
    username = models.ForeignKey('User', models.DB_CASCADE, db_column='username')
    station = models.ForeignKey('FuelStation', models.DB_CASCADE)

    class Meta:
        managed = False
        db_table = 'favorites'















