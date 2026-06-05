from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
# A ESTA LÍNEA LE FALTABA EL RankingView AL FINAL:
from .views import TeamViewSet, MatchViewSet, PredictionViewSet, RegisterView, RankingView, ChampionPredictionViewSet, AllPredictionsView
router = DefaultRouter()
router.register(r'teams', TeamViewSet)
router.register(r'matches', MatchViewSet)
router.register(r'predictions', PredictionViewSet, basename='prediction')
router.register(r'champion', ChampionPredictionViewSet, basename='champion') # <--- NUEVA RUTA

urlpatterns = [
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('register/', RegisterView.as_view(), name='auth_register'),
    path('ranking/', RankingView.as_view(), name='ranking'), 
    path('all-predictions/', AllPredictionsView.as_view(), name='all_predictions'), 
    
    path('', include(router.urls)),
]