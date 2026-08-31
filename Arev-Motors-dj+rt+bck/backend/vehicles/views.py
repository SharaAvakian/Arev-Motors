from rest_framework import viewsets

from .models import Brand, Vehicle
from .serializers import BrandSerializer, VehicleSerializer


class BrandViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Brand.objects.all().order_by("name")
    serializer_class = BrandSerializer


class VehicleViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = VehicleSerializer

    def get_queryset(self):
        queryset = (
            Vehicle.objects.filter(status=Vehicle.Status.IN_STOCK)
            .select_related("model", "model__brand")
            .prefetch_related("images")
        )
        brand_id = self.request.query_params.get("brand")
        if brand_id:
            queryset = queryset.filter(model__brand_id=brand_id)
        return queryset
