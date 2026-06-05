from rest_framework import viewsets, permissions
from .models import Team, Match, Prediction
from .serializers import TeamSerializer, MatchSerializer, PredictionSerializer, ChampionPredictionSerializer
from rest_framework import generics
from rest_framework.permissions import AllowAny
from .models import User, ChampionPrediction
from .serializers import RegisterSerializer
from rest_framework.views import APIView
from rest_framework.response import Response

class TeamViewSet(viewsets.ReadOnlyModelViewSet):
    # ReadOnly porque los equipos solo los crea el Administrador desde el panel
    queryset = Team.objects.all()
    serializer_class = TeamSerializer

class MatchViewSet(viewsets.ReadOnlyModelViewSet):
    # Retornamos los partidos ordenados por fecha
    queryset = Match.objects.all().order_by('kickoff_time')
    serializer_class = MatchSerializer

class PredictionViewSet(viewsets.ModelViewSet):
    serializer_class = PredictionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Cada participante solo puede ver y editar sus propios pronósticos
        return Prediction.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # Asignar automáticamente el pronóstico al usuario autenticado
        serializer.save(user=self.request.user)

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [AllowAny] # Permitir que cualquiera se registre
    serializer_class = RegisterSerializer

class RankingView(APIView):
    def get(self, request):
        # Obtener todos los usuarios (excluyendo al superusuario admin para que no estorbe en la tabla)
        # y ordenarlos por total_points de mayor a menor
        users = User.objects.filter(is_superuser=False).order_by('-total_points')
        
        ranking_data = []
        for index, user in enumerate(users):
            ranking_data.append({
                'position': index + 1,
                'username': user.username,
                'points': user.total_points
            })
            
        return Response(ranking_data)
    
class ChampionPredictionViewSet(viewsets.ModelViewSet):
    serializer_class = ChampionPredictionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ChampionPrediction.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # Bloqueo: Solo puede haber UN campeón por usuario
        if ChampionPrediction.objects.filter(user=self.request.user).exists():
            raise serializers.ValidationError("Ya has seleccionado a tu campeón del mundo. No puedes cambiarlo.")
        serializer.save(user=self.request.user)

class AllPredictionsView(APIView):
    def get(self, request):
        # Traemos todas las predicciones con los datos del usuario y el partido
        predictions = Prediction.objects.all().select_related('user', 'match__home_team', 'match__away_team')
        
        data = []
        for p in predictions:
            data.append({
                'id': p.id,
                'username': p.user.username,
                'match_id': p.match.id,
                'home_team': p.match.home_team.code,
                'away_team': p.match.away_team.code,
                'home_score': p.predicted_home_score,
                'away_score': p.predicted_away_score,
                'points': p.points_earned
            })
            
        return Response(data)