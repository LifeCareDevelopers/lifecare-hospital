from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import RegisterView, login_view, profile_view, DoctorViewSet, PatientViewSet, AppointmentViewSet, admin_dashboard

router = DefaultRouter()
router.register("doctors", DoctorViewSet)
router.register("patients", PatientViewSet)
router.register("appointments", AppointmentViewSet)
urlpatterns = [
    path("auth/register/", RegisterView.as_view()),
    path("auth/login/", login_view),
    path("auth/profile/", profile_view),
    path("admin/dashboard/", admin_dashboard),
    path("", include(router.urls)),
]
