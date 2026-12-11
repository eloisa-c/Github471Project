from django.urls import path
from .views import *

urlpatterns = [
    path('regions', RegionView.as_view()),
    path('delete-region', DeleteRegionView.as_view()),

    path('users', UserView.as_view()),
    path('get-user', GetUserView.as_view()),
    path('new-user', CreateUserView.as_view()),
    path('update-region', ManageAcountView.as_view()),

    path('ban', BanView.as_view()),

    path('all-reports', ReportView.as_view()),
    path('new-report', SubmitReportView.as_view()),

    path('login', LoginView.as_view()),
    path('logout', LogoutView.as_view()),

    path('stations', StationView.as_view()),
    path('stations-in-region', StationsInUserRegionView.as_view()), 
    path('get-station', GetStationView.as_view()),

    path('new-station', CreateStationView.as_view()),
    path('delete-station', DeleteStationView.as_view()),

    path('promote-verified', PromoteToVerifiedView.as_view()),
    path('promote-admin', PromoteToAdminView.as_view()),

    path('verified-status', VerifiedStatusView.as_view()),
    path('user-perms', UserPermsView.as_view()),

    path('new-comment', CreateCommentView.as_view()),
    path('all-comments', CommentView.as_view()),
    path('moderate-comment', ModerateCommentView.as_view()),
    path('station-comments', StationCommentView.as_view()),


    path('reports', ReportView.as_view()),
    path('remove-report', OverseeReport.as_view()),

    #fuel price paths
    path('fuel-prices', GetFuelPricesView.as_view()),
    path('geocode-location', GeocodeLocationView.as_view()),

    path("stations/lowest-regular/", LowestRegularGasStationView.as_view()),

    path('vehicle', VehicleView.as_view()),
    path('delete-vehicle', DeleteVehicleView.as_view()),
    
]
