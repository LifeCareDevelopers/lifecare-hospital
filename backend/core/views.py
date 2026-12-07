from django.contrib.auth.models import User
from django.db import IntegrityError
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Patient, Doctor, Appointment
from .serializers import RegisterSerializer, PatientSerializer, DoctorSerializer, AppointmentSerializer
from .permissions import IsStaffUser

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def login_view(request):
    from django.contrib.auth import authenticate
    username = request.data.get("username") or request.data.get("email")
    password = request.data.get("password")
    user = authenticate(username=username, password=password)
    if user is None and username and "@" in username:
        try:
            account = User.objects.get(email__iexact=username)
            user = authenticate(username=account.username, password=password)
        except User.DoesNotExist:
            user = None
    if user is None:
        return Response({"detail": "Invalid username/email or password."}, status=400)
    refresh = RefreshToken.for_user(user)
    return Response({
        "access": str(refresh.access_token), "refresh": str(refresh),
        "user": {"id": user.id, "username": user.username, "email": user.email, "is_staff": user.is_staff}
    })

@api_view(["GET"])
def profile_view(request):
    return Response({"id": request.user.id, "username": request.user.username,
                     "email": request.user.email, "is_staff": request.user.is_staff})

class DoctorViewSet(viewsets.ModelViewSet):
    queryset = Doctor.objects.all().order_by("name")
    serializer_class = DoctorSerializer
    def get_permissions(self):
        return [permissions.AllowAny()] if self.action == "list" or self.action == "retrieve" else [IsStaffUser()]

class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.all().order_by("-created_at")
    serializer_class = PatientSerializer
    def get_permissions(self):
        return [permissions.IsAuthenticated()] if self.action in ["list", "retrieve"] else [IsStaffUser()]
    def get_queryset(self):
        qs = super().get_queryset()
        if self.request.user.is_staff: return qs
        return qs.filter(user=self.request.user)

class AppointmentViewSet(viewsets.ModelViewSet):
    queryset = Appointment.objects.select_related("patient", "doctor").all().order_by("-appointment_date")
    serializer_class = AppointmentSerializer
    def get_queryset(self):
        qs = super().get_queryset()
        if self.request.user.is_staff: return qs
        return qs.filter(patient__user=self.request.user)
    def get_permissions(self):
        return [permissions.IsAuthenticated()]
    def perform_create(self, serializer):
        if not self.request.user.is_staff:
            patient = Patient.objects.get(user=self.request.user)
            serializer.save(patient=patient)
        else:
            serializer.save()
    def handle_exception(self, exc):
        response = super().handle_exception(exc)
        if isinstance(exc, IntegrityError):
            return Response({"detail": "This doctor already has an appointment at that time."}, status=409)
        return response

@api_view(["GET"])
@permission_classes([IsStaffUser])
def admin_dashboard(request):
    return Response({"total_patients": Patient.objects.count(),
                     "total_doctors": Doctor.objects.count(),
                     "total_appointments": Appointment.objects.count(),
                     "total_users": User.objects.count()})
