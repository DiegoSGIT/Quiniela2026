from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone
from django.db.models import Sum
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone # Asegúrate de tener esta importación arriba

class User(AbstractUser):
    total_points = models.IntegerField(default=0)
    is_admin = models.BooleanField(default=False)

    def __str__(self):
        return self.username

class Team(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=3, unique=True)
    flag_url = models.URLField(blank=True, null=True)
    group_name = models.CharField(max_length=1, blank=True, null=True)

    def __str__(self):
        return self.name

class TournamentPhase(models.Model):
    name = models.CharField(max_length=50)
    is_knockout = models.BooleanField(default=False)

    def __str__(self):
        return self.name

class Match(models.Model):
    STATUS_CHOICES = [
        ('SCHEDULED', 'Programado'),
        ('IN_PLAY', 'En Juego'),
        ('FINISHED', 'Finalizado'),
        ('SUSPENDED', 'Suspendido'),
    ]

    home_team = models.ForeignKey(Team, related_name='home_matches', on_delete=models.CASCADE)
    away_team = models.ForeignKey(Team, related_name='away_matches', on_delete=models.CASCADE)
    phase = models.ForeignKey(TournamentPhase, on_delete=models.CASCADE)
    kickoff_time = models.DateTimeField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='SCHEDULED')
    home_score = models.IntegerField(null=True, blank=True)
    away_score = models.IntegerField(null=True, blank=True)

    def is_locked(self):
        return timezone.now() >= self.kickoff_time

    def __str__(self):
        return f"{self.home_team.code} vs {self.away_team.code}"
    
    

class Prediction(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='predictions')
    match = models.ForeignKey(Match, on_delete=models.CASCADE, related_name='predictions')
    predicted_home_score = models.IntegerField()
    predicted_away_score = models.IntegerField()
    points_earned = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'match')

    def __str__(self):
        return f"{self.user.username}: {self.match} ({self.predicted_home_score}-{self.predicted_away_score})"

class ChampionPrediction(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='champion_prediction')
    predicted_team = models.ForeignKey(Team, on_delete=models.CASCADE)
    is_locked = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.user.username} -> {self.predicted_team.name}"

class ScoringRule(models.Model):
    exact_match_points = models.IntegerField(default=5)
    winner_points = models.IntegerField(default=3)
    champion_points = models.IntegerField(default=20)
    
    def save(self, *args, **kwargs):
        if not self.pk and ScoringRule.objects.exists():
            return
        super().save(*args, **kwargs)

# ==========================================
# MOTOR DE CÁLCULO DE PUNTOS AUTOMÁTICO
# ==========================================

@receiver(post_save, sender=Match)
def calculate_points(sender, instance, **kwargs):
    if instance.status == 'FINISHED' and instance.home_score is not None and instance.away_score is not None:
        
        predictions = Prediction.objects.filter(match=instance)
        
        for pred in predictions:
            points = 0
            
            actual_diff = instance.home_score - instance.away_score
            pred_diff = pred.predicted_home_score - pred.predicted_away_score
            
            # REGLA 1: ¿Le atinó al RESULTADO (Ganador o Empate)? -> 1 PUNTO
            if (actual_diff > 0 and pred_diff > 0) or \
               (actual_diff < 0 and pred_diff < 0) or \
               (actual_diff == 0 and pred_diff == 0):
                
                points += 1 # Suma el punto base
                
                # REGLA 2: ¿Además le atinó al MARCADOR EXACTO? -> +1 PUNTO EXTRA (Total: 2)
                if pred.predicted_home_score == instance.home_score and pred.predicted_away_score == instance.away_score:
                    points += 1 # Suma el punto extra
            
            # Guardamos los puntos en el pronóstico
            pred.points_earned = points
            pred.save()
            
            # REGLA 3: Recalcular el gran total del usuario (Los 3 puntos del campeón se sumarán al final del torneo)
            user = pred.user
            total_matches = Prediction.objects.filter(user=user).aggregate(total_pts=Sum('points_earned'))['total_pts'] or 0
            
            user.total_points = total_matches
            user.save()