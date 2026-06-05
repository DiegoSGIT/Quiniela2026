from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Team, TournamentPhase, Match, Prediction, ChampionPrediction, ScoringRule

# Registrar el usuario personalizado
admin.site.register(User, UserAdmin)

# Registrar los demás modelos del negocio
admin.site.register(Team)
admin.site.register(TournamentPhase)
admin.site.register(Match)
admin.site.register(Prediction)
admin.site.register(ChampionPrediction)
admin.site.register(ScoringRule)