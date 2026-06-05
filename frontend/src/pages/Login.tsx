import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Container, Paper, Alert } from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await api.post('token/', { username, password });
            localStorage.setItem('token', response.data.access);
            localStorage.setItem('refresh', response.data.refresh);
            navigate('/dashboard');
        } catch (err) {
            setError('Credenciales incorrectas. Intenta de nuevo.');
        }
    };

    return (
        // Contenedor principal con fondo degradado deportivo
        <Box 
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #0a001a 0%, #00331a 100%)', // Degradado oscuro morado a verde
                padding: 2
            }}
        >
            <Container component="main" maxWidth="xs">
                <Paper 
                    elevation={24} 
                    sx={{ 
                        p: 4, 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center',
                        backdropFilter: 'blur(10px)', // Efecto cristal
                        border: '1px solid rgba(255, 255, 255, 0.1)', // Borde sutil brillante
                    }}
                >
                    {/* Título con degradado de colores */}
                    <Typography 
                        component="h1" 
                        variant="h3" 
                        gutterBottom 
                        sx={{ 
                            fontWeight: 900, 
                            background: 'linear-gradient(45deg, #00FF87, #9D00FF)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            mb: 0
                        }}
                    >
                        FIFA 2026
                    </Typography>
                    <Typography component="h2" variant="subtitle1" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
                        Quiniela Familiar
                    </Typography>
                    
                    {error && <Alert severity="error" sx={{ width: '100%', mb: 2 }}>{error}</Alert>}

                    <Box component="form" onSubmit={handleLogin} sx={{ mt: 1, width: '100%' }}>
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            label="Usuario"
                            autoFocus
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            variant="outlined"
                        />
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            label="Contraseña"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            variant="outlined"
                        />
                        <Button 
                            type="submit" 
                            fullWidth 
                            variant="contained" 
                            sx={{ 
                                mt: 4, 
                                mb: 3, 
                                py: 1.5,
                                fontSize: '1.1rem',
                                color: '#000', // Texto oscuro para contrastar con el botón verde neón
                                '&:hover': {
                                    transform: 'scale(1.02)',
                                    transition: 'transform 0.2s ease-in-out'
                                }
                            }}
                        >
                            Entrar a la Quiniela
                        </Button>
                        <Box textAlign="center">
                            <Link to="/register" style={{ color: '#00FF87', textDecoration: 'none', fontWeight: '500' }}>
                                ¿No tienes cuenta? Regístrate aquí
                            </Link>
                        </Box>
                    </Box>
                </Paper>
            </Container>
        </Box>
    );
};

export default Login;