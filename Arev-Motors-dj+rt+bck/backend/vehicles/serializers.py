from rest_framework import serializers

from .models import Brand, Vehicle, VehicleImage, VehicleModel


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ["id", "name"]


class VehicleModelSerializer(serializers.ModelSerializer):
    brand = BrandSerializer(read_only=True)

    class Meta:
        model = VehicleModel
        fields = ["id", "brand", "name"]


class VehicleImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = VehicleImage
        fields = ["id", "image", "caption"]


class VehicleSerializer(serializers.ModelSerializer):
    """Public-facing shape. Deliberately leaves out `vin` and `owner` —
    those matter once a specific customer owns the car, not for browsing
    public inventory."""

    model = VehicleModelSerializer(read_only=True)
    images = VehicleImageSerializer(many=True, read_only=True)

    class Meta:
        model = Vehicle
        fields = ["id", "model", "year", "color", "status", "images"]
