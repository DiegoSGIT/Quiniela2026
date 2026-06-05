from django.core.management.base import BaseCommand
from api.models import Team, TournamentPhase, Match
from django.utils import timezone
from datetime import timedelta

class Command(BaseCommand):
    help = 'Carga los 48 equipos del Mundial 2026, fases y un partido de prueba'

    def handle(self, *args, **kwargs):
        self.stdout.write(self.style.WARNING('Iniciando carga de datos FIFA...'))

        # 1. Crear la Fase de Grupos
        phase, created = TournamentPhase.objects.get_or_create(
            name="Fase de Grupos", 
            defaults={'is_knockout': False}
        )

        # 2. Diccionario con los 48 equipos (Ejemplo proyectado 2026)
        # 2. Diccionario con los 48 equipos oficiales del Mundial 2026
        teams_data = [
            # Grupo A
            {"name": "México", "code": "MEX", "group": "A", "flag": "https://flagcdn.com/w320/mx.png"},
            {"name": "Sudáfrica", "code": "RSA", "group": "A", "flag": "https://flagcdn.com/w320/za.png"},
            {"name": "Corea del Sur", "code": "KOR", "group": "A", "flag": "https://flagcdn.com/w320/kr.png"},
            {"name": "República Checa", "code": "CZE", "group": "A", "flag": "https://flagcdn.com/w320/cz.png"},
            
            # Grupo B
            {"name": "Canadá", "code": "CAN", "group": "B", "flag": "https://flagcdn.com/w320/ca.png"},
            {"name": "Bosnia y Herzegovina", "code": "BIH", "group": "B", "flag": "https://flagcdn.com/w320/ba.png"},
            {"name": "Catar", "code": "QAT", "group": "B", "flag": "https://flagcdn.com/w320/qa.png"},
            {"name": "Suiza", "code": "SUI", "group": "B", "flag": "https://flagcdn.com/w320/ch.png"},
            
            # Grupo C
            {"name": "Brasil", "code": "BRA", "group": "C", "flag": "https://flagcdn.com/w320/br.png"},
            {"name": "Marruecos", "code": "MAR", "group": "C", "flag": "https://flagcdn.com/w320/ma.png"},
            {"name": "Haití", "code": "HAI", "group": "C", "flag": "https://flagcdn.com/w320/ht.png"},
            {"name": "Escocia", "code": "SCO", "group": "C", "flag": "https://flagcdn.com/w320/gb-sct.png"},
            
            # Grupo D
            {"name": "Estados Unidos", "code": "USA", "group": "D", "flag": "https://flagcdn.com/w320/us.png"},
            {"name": "Paraguay", "code": "PAR", "group": "D", "flag": "https://flagcdn.com/w320/py.png"},
            {"name": "Australia", "code": "AUS", "group": "D", "flag": "https://flagcdn.com/w320/au.png"},
            {"name": "Turquía", "code": "TUR", "group": "D", "flag": "https://flagcdn.com/w320/tr.png"},
            
            # Grupo E
            {"name": "Alemania", "code": "GER", "group": "E", "flag": "https://flagcdn.com/w320/de.png"},
            {"name": "Curazao", "code": "CUW", "group": "E", "flag": "https://flagcdn.com/w320/cw.png"},
            {"name": "Costa de Marfil", "code": "CIV", "group": "E", "flag": "https://flagcdn.com/w320/ci.png"},
            {"name": "Ecuador", "code": "ECU", "group": "E", "flag": "https://flagcdn.com/w320/ec.png"},
            
            # Grupo F
            {"name": "Países Bajos", "code": "NED", "group": "F", "flag": "https://flagcdn.com/w320/nl.png"},
            {"name": "Japón", "code": "JPN", "group": "F", "flag": "https://flagcdn.com/w320/jp.png"},
            {"name": "Suecia", "code": "SWE", "group": "F", "flag": "https://flagcdn.com/w320/se.png"},
            {"name": "Túnez", "code": "TUN", "group": "F", "flag": "https://flagcdn.com/w320/tn.png"},
            
            # Grupo G
            {"name": "Bélgica", "code": "BEL", "group": "G", "flag": "https://flagcdn.com/w320/be.png"},
            {"name": "Egipto", "code": "EGY", "group": "G", "flag": "https://flagcdn.com/w320/eg.png"},
            {"name": "Irán", "code": "IRN", "group": "G", "flag": "https://flagcdn.com/w320/ir.png"},
            {"name": "Nueva Zelanda", "code": "NZL", "group": "G", "flag": "https://flagcdn.com/w320/nz.png"},
            
            # Grupo H
            {"name": "España", "code": "ESP", "group": "H", "flag": "https://flagcdn.com/w320/es.png"},
            {"name": "Cabo Verde", "code": "CPV", "group": "H", "flag": "https://flagcdn.com/w320/cv.png"},
            {"name": "Arabia Saudita", "code": "KSA", "group": "H", "flag": "https://flagcdn.com/w320/sa.png"},
            {"name": "Uruguay", "code": "URU", "group": "H", "flag": "https://flagcdn.com/w320/uy.png"},
            
            # Grupo I
            {"name": "Francia", "code": "FRA", "group": "I", "flag": "https://flagcdn.com/w320/fr.png"},
            {"name": "Senegal", "code": "SEN", "group": "I", "flag": "https://flagcdn.com/w320/sn.png"},
            {"name": "Irak", "code": "IRQ", "group": "I", "flag": "https://flagcdn.com/w320/iq.png"},
            {"name": "Noruega", "code": "NOR", "group": "I", "flag": "https://flagcdn.com/w320/no.png"},
            
            # Grupo J
            {"name": "Argentina", "code": "ARG", "group": "J", "flag": "https://flagcdn.com/w320/ar.png"},
            {"name": "Argelia", "code": "ALG", "group": "J", "flag": "https://flagcdn.com/w320/dz.png"},
            {"name": "Austria", "code": "AUT", "group": "J", "flag": "https://flagcdn.com/w320/at.png"},
            {"name": "Jordania", "code": "JOR", "group": "J", "flag": "https://flagcdn.com/w320/jo.png"},
            
            # Grupo K
            {"name": "Portugal", "code": "POR", "group": "K", "flag": "https://flagcdn.com/w320/pt.png"},
            {"name": "RD Congo", "code": "COD", "group": "K", "flag": "https://flagcdn.com/w320/cd.png"},
            {"name": "Uzbekistán", "code": "UZB", "group": "K", "flag": "https://flagcdn.com/w320/uz.png"},
            {"name": "Colombia", "code": "COL", "group": "K", "flag": "https://flagcdn.com/w320/co.png"},
            
            # Grupo L
            {"name": "Inglaterra", "code": "ENG", "group": "L", "flag": "https://flagcdn.com/w320/gb-eng.png"},
            {"name": "Croacia", "code": "CRO", "group": "L", "flag": "https://flagcdn.com/w320/hr.png"},
            {"name": "Ghana", "code": "GHA", "group": "L", "flag": "https://flagcdn.com/w320/gh.png"},
            {"name": "Panamá", "code": "PAN", "group": "L", "flag": "https://flagcdn.com/w320/pa.png"},
        ]

        # Insertar equipos evitando duplicados
        for t in teams_data:
            Team.objects.get_or_create(
                code=t['code'],
                defaults={'name': t['name'], 'group_name': t['group'], 'flag_url': t['flag']}
            )

        self.stdout.write(self.style.SUCCESS('Equipos creados exitosamente.'))

        # 3. Crear partido inaugural de prueba (México vs Sudáfrica)
        mexico = Team.objects.get(code="MEX")
        sudafrica = Team.objects.get(code="RSA")
        
        # Partido programado para dentro de 3 días
        future_date = timezone.now() + timedelta(days=3)

        Match.objects.get_or_create(
            home_team=mexico,
            away_team=sudafrica,
            phase=phase,
            defaults={'kickoff_time': future_date, 'status': 'SCHEDULED'}
        )

        self.stdout.write(self.style.SUCCESS('¡Base de datos inicializada al 100%!'))