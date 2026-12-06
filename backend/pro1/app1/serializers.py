
from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework import serializers

from .models import Doctor, Patient, Appointment

User = get_user_model()


class DoctorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Doctor
        fields = '__all__'


class PatientSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=6,
        required=False
    )

    bloodGroup = serializers.CharField(
        source='blood_group',
        required=False,
        allow_blank=True
    )

    class Meta:
        model = Patient
        fields = [
            'id',
            'name',
            'email',
            'phone',
            'age',
            'gender',
            'address',
            'bloodGroup',
            'password'
        ]

    def validate_email(self, value):
        email = value.strip().lower()

        patients = Patient.objects.filter(email__iexact=email)

        if self.instance:
            patients = patients.exclude(pk=self.instance.pk)

        if patients.exists():
            raise serializers.ValidationError(
                'This email is already registered.'
            )

        users = User.objects.filter(email__iexact=email)

        if self.instance and self.instance.user_id:
            users = users.exclude(pk=self.instance.user_id)

        if users.exists():
            raise serializers.ValidationError(
                'An account with this email already exists.'
            )

        return email

    @transaction.atomic
    def create(self, validated_data):
        password = validated_data.pop('password', None)

        if not password:
            raise serializers.ValidationError({
                'password': 'Password is required.'
            })

        email = validated_data['email']

        user = User.objects.create_user(
            username=email,
            email=email,
            password=password,
            first_name=validated_data['name']
        )

        return Patient.objects.create(
            user=user,
            **validated_data
        )

    @transaction.atomic
    def update(self, instance, validated_data):
        validated_data.pop('password', None)

        patient = super().update(instance, validated_data)

        if patient.user_id:
            user = patient.user
            user.email = patient.email
            user.username = patient.email
            user.first_name = patient.name
            user.save(
                update_fields=['email', 'username', 'first_name']
            )

        return patient


class AppointmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Appointment
        fields = '__all__'
