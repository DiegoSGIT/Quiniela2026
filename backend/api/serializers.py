from django.contrib.auth.models import User
from django.utils import timezone
from rest_framework import serializers
from .models import Team, Match, Prediction, ChampionPrediction

class TeamSerializer(serializers.ModelSerializer):
    class Meta:
        model = Team
        fields = '__all__'

class MatchSerializer(serializers.ModelSerializer):
    # Anidamos los equipos para que React reciba toda la info (nombre, bandera, etc.)
    home_team = TeamSerializer(read_only=True)
    away_team = TeamSerializer(read_only=True)
    # Extraemos el nombre de la fase para el selector del Dashboard
    phase_name = serializers.CharField(source='phase.name', read_only=True) 

    class Meta:
        model = Match
        fields = ['id', 'home_team', 'away_team', 'phase', 'phase_name', 'kickoff_time', 'status', 'is_locked', 'home_score', 'away_score']

class PredictionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Prediction
        fields = '__all__'
        # Bloqueamos estos campos para que los usuarios no se puedan asignar puntos solos
        read_only_fields = ['user', 'points_earned']

    # Función de validación: Candado de Seguridad Anti-Trampas
    def validate(self, data):
        match = data.get('match')
        
        # Si la hora actual superó la hora del partido, bloqueamos el guardado en la base de datos
        if match and timezone.now() >= match.kickoff_time:
            raise serializers.ValidationError(
                "¡Trampa detectada! El partido ya ha comenzado. No se aceptan más pronósticos."
            )
            
        return data

class ChampionPredictionSerializer(serializers.ModelSerializer):
    # Anidamos el equipo para que React pueda mostrar la bandera del campeón seleccionado
    team_details = TeamSerializer(source='team', read_only=True)
    
    class Meta:
        model = ChampionPrediction
        fields = ['id', 'user', 'team', 'team_details']
        read_only_fields = ['user']

class RegisterSerializer(serializers.ModelSerializer):
    # Hacemos que la contraseña solo se pueda escribir, no leer (por seguridad)
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password']

    def create(self, validated_data):
        # Usamos create_user para que Django encripte la contraseña automáticamente (hash)
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password']
        )
        return user