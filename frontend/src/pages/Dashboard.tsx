import React, { useEffect, useState } from 'react';
import { 
    Box, Typography, Container, Card, CardContent, 
    TextField, Button, Chip, AppBar, Toolbar, Tabs, Tab,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
    FormControl, InputLabel, Select, MenuItem 
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import SportsSoccerIcon from '@mui/icons-material/SportsSoccer';
import StarIcon from '@mui/icons-material/Star';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

interface Team { id: number; name: string; code: string; flag_url: string | null; group_name: string; }
interface Match { id: number; home_team: Team; away_team: Team; kickoff_time: string; status: string; is_locked: boolean; phase_name?: string; }
interface RankingUser { position: number; username: string; points: number; }
interface PublicPrediction { id: number; username: string; match_id: number; home_team: string; away_team: string; home_score: number; away_score: number; points: number; }

const Dashboard = () => {
    const [matches, setMatches] = useState<Match[]>([]);
    const [teams, setTeams] = useState<Team[]>([]);
    const [scores, setScores] = useState<Record<number, { home: string, away: string, isSubmitted: boolean }>>({});
    const [ranking, setRanking] = useState<RankingUser[]>([]);
    const [allPredictions, setAllPredictions] = useState<PublicPrediction[]>([]);
    
    const [selectedChampionId, setSelectedChampionId] = useState<string>('');
    const [submittedChampion, setSubmittedChampion] = useState<Team | null>(null);
    
    const [selectedPhase, setSelectedPhase] = useState<string>('Todas');
    const [currentTab, setCurrentTab] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [matchesRes, predictionsRes, rankingRes, teamsRes, championRes, allPredsRes] = await Promise.all([
                    api.get('matches/'),
                    api.get('predictions/'),
                    api.get('ranking/'),
                    api.get('teams/'),
                    api.get('champion/'),
                    api.get('all-predictions/')
                ]);
                
                setMatches(matchesRes.data);
                setRanking(rankingRes.data);
                setAllPredictions(allPredsRes.data);
                
                const sortedTeams = teamsRes.data.sort((a: Team, b: Team) => a.name.localeCompare(b.name));
                setTeams(sortedTeams);

                if (championRes.data.length > 0) {
                    setSubmittedChampion(championRes.data[0].team_details);
                }

                const existingScores: Record<number, { home: string, away: string, isSubmitted: boolean }> = {};
                predictionsRes.data.forEach((pred: any) => {
                    existingScores[pred.match] = {
                        home: pred.predicted_home_score.toString(),
                        away: pred.predicted_away_score.toString(),
                        isSubmitted: true
                    };
                });
                
                setScores(existingScores);
            } catch (error) {
                navigate('/login');
            }
        };
        fetchData();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('refresh');
        navigate('/login');
    };

    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        setCurrentTab(newValue);
    };

    const formatDate = (dateString: string) => {
        const options: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString('es-MX', options);
    };

    const handleScoreChange = (matchId: number, team: 'home' | 'away', value: string) => {
        const cleanValue = value.replace(/[^0-9]/g, '');
        setScores(prev => ({ ...prev, [matchId]: { ...prev[matchId] || { home: '', away: '', isSubmitted: false }, [team]: cleanValue } }));
    };

    const preventInvalidKeys = (e: React.KeyboardEvent) => {
        if (['-', '+', 'e', 'E', '.', ','].includes(e.key)) e.preventDefault();
    };

    const handleSavePrediction = async (matchId: number) => {
        const matchScores = scores[matchId];
        if (!matchScores || matchScores.home === '' || matchScores.away === '') {
            alert('Por favor ingresa ambos marcadores.');
            return;
        }
        try {
            await api.post('predictions/', { match: matchId, predicted_home_score: parseInt(matchScores.home), predicted_away_score: parseInt(matchScores.away) });
            setScores(prev => ({ ...prev, [matchId]: { ...prev[matchId], isSubmitted: true } }));
            
            const allPredsRes = await api.get('all-predictions/');
            setAllPredictions(allPredsRes.data);
            
            alert('¡Pronóstico guardado!');
        } catch (error: any) {
            alert('Error al guardar pronóstico.');
        }
    };

    const handleChampionChange = (event: any) => {
        setSelectedChampionId(event.target.value);
    };

    const handleSaveChampion = async () => {
        if (!selectedChampionId) {
            alert('Por favor selecciona un equipo primero.');
            return;
        }
        try {
            const response = await api.post('champion/', { team: parseInt(selectedChampionId) });
            setSubmittedChampion(response.data.team_details);
            alert('¡Campeón del Mundo guardado y bloqueado con éxito!');
        } catch (error: any) {
            alert(error.response?.data?.[0] || 'Error al guardar el campeón.');
        }
    };

    const uniquePhases = Array.from(new Set(matches.map(m => m.phase_name || 'Partidos')));
    
    const displayedMatches = selectedPhase === 'Todas' 
        ? matches 
        : matches.filter(m => (m.phase_name || 'Partidos') === selectedPhase);

    return (
        <Box sx={{ minHeight: '100vh', background: '#050505', pb: 5 }}>
            <AppBar 
                position="static" 
                sx={{ 
                    backgroundImage: 'linear-gradient(to right, rgba(15, 15, 15, 0.9), rgba(157, 0, 255, 0.7)), url(https://images.unsplash.com/photo-1518605368461-1e12522774db?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
                    borderBottom: '2px solid #00FF87'
                }}
            >
                <Toolbar sx={{ py: 1.5 }}>
                    <SportsSoccerIcon sx={{ mr: 2, fontSize: 36, color: '#00FF87' }} />
                    <Typography 
                        variant="h4" 
                        component="div" 
                        sx={{ 
                            flexGrow: 1, 
                            fontWeight: '900', 
                            color: 'white', 
                            letterSpacing: '2px', 
                            textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                            fontStyle: 'italic'
                        }}
                    >
                        QUINIELA <span style={{ color: '#00FF87' }}>2026</span>
                    </Typography>
                    <Button 
                        color="inherit" 
                        onClick={handleLogout} 
                        endIcon={<LogoutIcon />} 
                        sx={{ 
                            fontWeight: 'bold', 
                            background: 'rgba(0,0,0,0.4)', 
                            backdropFilter: 'blur(5px)',
                            borderRadius: 2, 
                            px: 3,
                            border: '1px solid rgba(255,255,255,0.2)',
                            '&:hover': { background: 'rgba(255,255,255,0.1)' } 
                        }}
                    >
                        SALIR
                    </Button>
                </Toolbar>
            </AppBar>

            <Container maxWidth="lg" sx={{ mt: 4 }}>
                <Box sx={{ borderBottom: 1, borderColor: 'rgba(255,255,255,0.1)', mb: 4, display: 'flex', overflowX: 'auto' }}>
                    <Tabs value={currentTab} onChange={handleTabChange} textColor="primary" indicatorColor="primary" variant="scrollable" scrollButtons="auto">
                        <Tab icon={<SportsSoccerIcon />} iconPosition="start" label="PARTIDOS" sx={{ fontWeight: 'bold', fontSize: '1rem' }} />
                        <Tab icon={<EmojiEventsIcon />} iconPosition="start" label="RANKING" sx={{ fontWeight: 'bold', fontSize: '1rem' }} />
                        <Tab icon={<VisibilityIcon />} iconPosition="start" label="EVIDENCIA" sx={{ fontWeight: 'bold', fontSize: '1rem' }} />
                    </Tabs>
                </Box>

                {currentTab === 0 && (
                    <>
                        <Card sx={{ background: 'linear-gradient(135deg, rgba(157,0,255,0.2) 0%, rgba(0,255,135,0.1) 100%)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)', borderRadius: 4, mb: 5, p: 2 }}>
                            <CardContent sx={{ textAlign: 'center' }}>
                                <Typography variant="h5" sx={{ color: 'white', fontWeight: 'bold', mb: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                                    <StarIcon sx={{ color: '#FFD700' }} /> PREDICCIÓN DE CAMPEÓN (Vale 3 pts) <StarIcon sx={{ color: '#FFD700' }} />
                                </Typography>
                                
                                {submittedChampion ? (
                                    <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                        {submittedChampion.flag_url && <img src={submittedChampion.flag_url} width="80" alt="flag" style={{ borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.5)', marginBottom: '15px' }}/>}
                                        <Typography variant="h4" sx={{ color: '#00FF87', fontWeight: '900' }}>{submittedChampion.name}</Typography>
                                        <Typography variant="subtitle1" sx={{ color: 'gray', mt: 1 }}>Elección bloqueada</Typography>
                                    </Box>
                                ) : (
                                    <Box sx={{ mt: 3, maxWidth: 500, mx: 'auto' }}>
                                        <FormControl fullWidth variant="outlined" sx={{ mb: 3 }}>
                                            <InputLabel sx={{ color: 'gray' }}>Selecciona tu país campeón</InputLabel>
                                            <Select value={selectedChampionId} onChange={handleChampionChange} label="Selecciona tu país campeón" sx={{ color: 'white', background: 'rgba(0,0,0,0.5)', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' } }}>
                                                {teams.map((team) => (
                                                    <MenuItem key={team.id} value={team.id.toString()}>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                            {team.flag_url ? <img src={team.flag_url} width="24" alt="flag"/> : '🏳️'}
                                                            {team.name}
                                                        </Box>
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                        <Button variant="contained" fullWidth onClick={handleSaveChampion} sx={{ background: 'linear-gradient(45deg, #FFD700, #FFA500)', color: '#000', fontWeight: '900', py: 1.5 }}>
                                            GUARDAR CAMPEÓN DEL MUNDO
                                        </Button>
                                        <Typography variant="caption" sx={{ color: 'gray', display: 'block', mt: 1 }}>* Solo puedes hacer esto una vez.</Typography>
                                    </Box>
                                )}
                            </CardContent>
                        </Card>

                        {matches.length > 0 && (
                            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 5 }}>
                                <FormControl variant="outlined" sx={{ minWidth: 250 }}>
                                    <InputLabel sx={{ color: '#00FF87', fontWeight: 'bold' }}>Filtrar por Jornada/Fase</InputLabel>
                                    <Select 
                                        value={selectedPhase} 
                                        onChange={(e) => setSelectedPhase(e.target.value)} 
                                        label="Filtrar por Jornada/Fase" 
                                        sx={{ 
                                            color: 'white', 
                                            background: 'rgba(30,30,30,0.8)', 
                                            fontWeight: 'bold',
                                            '& .MuiOutlinedInput-notchedOutline': { borderColor: '#00FF87' },
                                            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#9D00FF' },
                                            '& .MuiSvgIcon-root': { color: '#00FF87' }
                                        }}
                                    >
                                        <MenuItem value="Todas" sx={{ fontWeight: 'bold' }}>Todas las Fases</MenuItem>
                                        {uniquePhases.map((phase) => (
                                            <MenuItem key={phase} value={phase}>{phase}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Box>
                        )}

                        {/* --- SOLUCIÓN: CONTENEDOR FLEXBOX EN LUGAR DE GRID --- */}
                        <Box 
                            sx={{ 
                                display: 'flex', 
                                flexWrap: 'wrap', 
                                justifyContent: 'center', 
                                gap: 4, 
                                width: '100%' 
                            }}
                        >
                            {displayedMatches.length === 0 ? (
                                <Typography sx={{ color: 'gray', width: '100%', textAlign: 'center', mt: 5 }}>No hay partidos para esta fase.</Typography>
                            ) : (
                                displayedMatches.map((match) => {
                                    const isCardLocked = match.is_locked || scores[match.id]?.isSubmitted;
                                    return (
                                        <Box key={match.id} sx={{ width: '100%', maxWidth: 360, display: 'flex' }}>
                                            <Card sx={{ 
                                                width: '100%',
                                                background: isCardLocked ? 'rgba(15, 15, 15, 0.8)' : 'rgba(30, 30, 30, 0.6)', 
                                                backdropFilter: 'blur(10px)', 
                                                border: isCardLocked ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(255, 255, 255, 0.1)', 
                                                borderRadius: 4, 
                                                p: 1, 
                                                transition: 'transform 0.2s', 
                                                opacity: isCardLocked ? 0.7 : 1, 
                                                '&:hover': { transform: isCardLocked ? 'none' : 'translateY(-5px)', border: isCardLocked ? '' : '1px solid #9D00FF' } 
                                            }}>
                                                <CardContent sx={{ p: 2 }}>
                                                    <Box sx={{ display: 'block', width: '100%', textAlign: 'center', mb: 3 }}>
                                                        <Box sx={{ display: 'block', mb: 1.5 }}>
                                                            <Chip 
                                                                label={`Grupo ${match.home_team.group_name || '-'}`} 
                                                                size="small" 
                                                                sx={{ background: '#9D00FF', color: 'white', fontWeight: 'bold', fontSize: '0.85rem', px: 0.5 }} 
                                                            />
                                                        </Box>
                                                        <Box sx={{ display: 'block' }}>
                                                            <Typography variant="caption" sx={{ color: '#00FF87', fontWeight: 'bold', fontSize: '0.85rem', letterSpacing: '0.5px' }}>
                                                                {formatDate(match.kickoff_time)}
                                                            </Typography>
                                                        </Box>
                                                    </Box>

                                                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', rowGap: 2, justifyItems: 'center', alignItems: 'center', mb: 3 }}>
                                                        <Box display="flex" flexDirection="column" alignItems="center" width="100%">
                                                            <Typography component="div" sx={{ display: 'block', width: '100%', textAlign: 'center', color: 'gray', fontSize: '0.65rem', fontWeight: 'bold', letterSpacing: '1px', mb: 1 }}>LOCAL</Typography>
                                                            {match.home_team.flag_url ? <img src={match.home_team.flag_url} width="45" alt="flag" style={{ borderRadius: '4px', boxShadow: '0 2px 4px rgba(0,0,0,0.5)' }}/> : <Typography fontSize={24}>🏳️</Typography>}
                                                            <Typography variant="subtitle2" fontWeight="900" color="white" mt={0.5}>{match.home_team.code}</Typography>
                                                        </Box>

                                                        <Box></Box>

                                                        <Box display="flex" flexDirection="column" alignItems="center" width="100%">
                                                            <Typography component="div" sx={{ display: 'block', width: '100%', textAlign: 'center', color: 'gray', fontSize: '0.65rem', fontWeight: 'bold', letterSpacing: '1px', mb: 1 }}>VISITA</Typography>
                                                            {match.away_team.flag_url ? <img src={match.away_team.flag_url} width="45" alt="flag" style={{ borderRadius: '4px', boxShadow: '0 2px 4px rgba(0,0,0,0.5)' }}/> : <Typography fontSize={24}>🏳️</Typography>}
                                                            <Typography variant="subtitle2" fontWeight="900" color="white" mt={0.5}>{match.away_team.code}</Typography>
                                                        </Box>

                                                        <TextField type="number" variant="outlined" inputProps={{ inputMode: 'numeric', pattern: '[0-9]*', style: { textAlign: 'center', fontSize: '1.4rem', color: '#00FF87', padding: '10px 5px', fontWeight: 'bold' } }} sx={{ width: '65px', background: 'rgba(0,0,0,0.6)', borderRadius: 2, '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' } }} disabled={isCardLocked} value={scores[match.id]?.home || ''} onChange={(e) => handleScoreChange(match.id, 'home', e.target.value)} onKeyDown={preventInvalidKeys} placeholder="0" />
                                                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', fontWeight: '900', fontSize: '1.2rem', px: 1 }}>VS</Typography>
                                                        <TextField type="number" variant="outlined" inputProps={{ inputMode: 'numeric', pattern: '[0-9]*', style: { textAlign: 'center', fontSize: '1.4rem', color: '#00FF87', padding: '10px 5px', fontWeight: 'bold' } }} sx={{ width: '65px', background: 'rgba(0,0,0,0.6)', borderRadius: 2, '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' } }} disabled={isCardLocked} value={scores[match.id]?.away || ''} onChange={(e) => handleScoreChange(match.id, 'away', e.target.value)} onKeyDown={preventInvalidKeys} placeholder="0" />
                                                    </Box>

                                                    <Button fullWidth variant="contained" disabled={isCardLocked} onClick={() => handleSavePrediction(match.id)} sx={{ background: isCardLocked ? 'rgba(255,255,255,0.05)' : 'linear-gradient(45deg, #00FF87, #00b35c)', color: isCardLocked ? 'gray' : '#000', fontWeight: '900', py: 1.5, borderRadius: 2.5 }}>
                                                        {scores[match.id]?.isSubmitted ? 'PRONÓSTICO ENVIADO' : match.is_locked ? 'PARTIDO CERRADO' : 'GUARDAR PRONÓSTICO'}
                                                    </Button>
                                                </CardContent>
                                            </Card>
                                        </Box>
                                    );
                                })
                            )}
                        </Box>
                    </>
                )}

                {currentTab === 1 && (
                    <TableContainer component={Paper} sx={{ background: 'rgba(30, 30, 30, 0.6)', backdropFilter: 'blur(10px)', borderRadius: 4, border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                        <Table aria-label="Ranking Table">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ color: 'gray', fontWeight: 'bold' }}>Posición</TableCell>
                                    <TableCell sx={{ color: 'gray', fontWeight: 'bold' }}>Participante</TableCell>
                                    <TableCell align="right" sx={{ color: 'gray', fontWeight: 'bold' }}>Puntos</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {ranking.map((user) => (
                                    <TableRow key={user.username}>
                                        <TableCell sx={{ color: 'white', fontSize: '1.2rem' }}>{user.position === 1 ? '🥇' : user.position === 2 ? '🥈' : user.position === 3 ? '🥉' : `#${user.position}`}</TableCell>
                                        <TableCell sx={{ color: '#00FF87', fontWeight: 'bold', fontSize: '1.2rem' }}>{user.username}</TableCell>
                                        <TableCell align="right" sx={{ color: 'white', fontWeight: 'bold', fontSize: '1.2rem' }}>{user.points}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}

                {currentTab === 2 && (
                    <TableContainer component={Paper} sx={{ background: 'rgba(30, 30, 30, 0.6)', backdropFilter: 'blur(10px)', borderRadius: 4, border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                        <Table aria-label="Evidencia Table" size="small">
                            <TableHead>
                                <TableRow sx={{ background: 'rgba(0,0,0,0.5)' }}>
                                    <TableCell sx={{ color: 'gray', fontWeight: 'bold', py: 2 }}>Usuario</TableCell>
                                    <TableCell sx={{ color: 'gray', fontWeight: 'bold', py: 2 }}>Partido</TableCell>
                                    <TableCell align="center" sx={{ color: 'gray', fontWeight: 'bold', py: 2 }}>Pronóstico Registrado</TableCell>
                                    <TableCell align="right" sx={{ color: 'gray', fontWeight: 'bold', py: 2 }}>Puntos Ganados</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {allPredictions.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} align="center" sx={{ color: 'gray', py: 4 }}>Aún no hay pronósticos registrados.</TableCell>
                                    </TableRow>
                                ) : (
                                    allPredictions.map((pred) => (
                                        <TableRow key={pred.id} hover sx={{ '&:hover': { backgroundColor: 'rgba(255,255,255,0.05)' } }}>
                                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>{pred.username}</TableCell>
                                            <TableCell sx={{ color: '#9D00FF', fontWeight: 'bold' }}>{pred.home_team} vs {pred.away_team}</TableCell>
                                            <TableCell align="center" sx={{ color: '#00FF87', fontWeight: '900', letterSpacing: '2px', fontSize: '1.1rem' }}>
                                                {pred.home_score} - {pred.away_score}
                                            </TableCell>
                                            <TableCell align="right" sx={{ color: 'white' }}>
                                                {pred.points > 0 ? <Chip label={`+${pred.points} pts`} size="small" color="success" /> : '-'}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </Container>
        </Box>
    );
};

export default Dashboard;