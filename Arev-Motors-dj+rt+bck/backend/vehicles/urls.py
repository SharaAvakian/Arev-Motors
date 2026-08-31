from rest_framework.routers import DefaultRouter

from .views import BrandViewSet, VehicleViewSet

router = DefaultRouter()
router.register("vehicles", VehicleViewSet, basename="vehicle")
router.register("brands", BrandViewSet, basename="brand")

urlpatterns = router.urls
