from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Patient, Doctor, Appointment

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    phone = serializers.CharField(write_only=True)
    class Meta:
        model = User
        fields = ["id", "username", "email", "password", "first_name", "last_name", "phone"]
    def create(self, validated_data):
        phone = validated_data.pop("phone")
        password = validated_data.pop("password")
        user = User.objects.create_user(password=password, **validated_data)
        Patient.objects.create(
            user=user, full_name=f"{user.first_name} {user.last_name}".strip() or user.username,
            email=user.email, phone=phone
        )
        return user

class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = "__all__"
        read_only_fields = ["user", "created_at"]

class DoctorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Doctor
        fields = "__all__"

class AppointmentSerializer(serializers.ModelSerializer):
    patient = serializers.PrimaryKeyRelatedField(queryset=Patient.objects.all(), required=False)
    patient_name = serializers.CharField(source="patient.full_name", read_only=True)
    doctor_name = serializers.CharField(source="doctor.name", read_only=True)
    class Meta:
        model = Appointment
        fields = "__all__"
    def validate(self, attrs):
        from datetime import date
        if attrs.get("appointment_date", date.today()) < date.today():
            raise serializers.ValidationError("Appointment date cannot be in the past.")
        return attrs
