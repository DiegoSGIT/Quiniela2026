import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Container, Paper, Alert } from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import { keyframes } from '@emotion/react';
import api from '../api/axios';

// Animación de rebote físico (con aplastamiento sutil al tocar el piso)
const bounce = keyframes`
  0%, 100% { 
    transform: translateY(0) scaleY(0.9) scaleX(1.1); 
  }
  15% { 
    transform: translateY(-20px) scaleY(1.05) scaleX(0.95); 
  }
  50% { 
    transform: translateY(-100px) scale(1); 
  }
  85% { 
    transform: translateY(-20px) scaleY(1.05) scaleX(0.95); 
  }
`;

// Animación de giro para el balón
const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

const Register = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('register/', { username, email, password });
            // Redirigir al login después del éxito
            navigate('/login');
        } catch (err) {
            setError('Hubo un error al registrar. El nombre de usuario podría estar en uso.');
        }
    };

    return (
        <Box 
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #0a001a 0%, #00331a 100%)',
                padding: 2,
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            {/* Contenedor animado del balón */}
            <Box 
                sx={{ 
                    position: 'absolute',
                    top: '15%',
                    right: { xs: '10%', md: '25%' },
                    animation: `${bounce} 1.2s infinite cubic-bezier(0.28, 0.84, 0.42, 1)`
                }}
            >
                <Box 
                    sx={{ 
                        fontSize: { xs: '4rem', md: '6rem' },
                        lineHeight: 1,
                        animation: `${spin} 3s infinite linear`,
                        filter: 'drop-shadow(0px 10px 15px rgba(0, 255, 135, 0.3))'
                    }}
                >
                    ⚽️
                </Box>
            </Box>

            <Container component="main" maxWidth="xs" sx={{ zIndex: 1 }}>
                <Paper 
                    elevation={24} 
                    sx={{ 
                        p: 4, 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        backgroundColor: 'rgba(20, 20, 20, 0.7)'
                    }}
                >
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
                        UNIRSE
                    </Typography>
                    <Typography component="h2" variant="subtitle1" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
                        Crea tu cuenta para participar
                    </Typography>

                    {error && <Alert severity="error" sx={{ width: '100%', mb: 2 }}>{error}</Alert>}

                    <Box component="form" onSubmit={handleRegister} sx={{ mt: 1, width: '100%' }}>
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
                            label="Correo Electrónico"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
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
                                color: '#000',
                                '&:hover': {
                                    transform: 'scale(1.02)',
                                    transition: 'transform 0.2s ease-in-out'
                                }
                            }}
                        >
                            Crear Cuenta
                        </Button>
                        <Box textAlign="center">
                            <Link to="/login" style={{ color: '#00FF87', textDecoration: 'none', fontWeight: '500' }}>
                                ¿Ya tienes cuenta? Inicia sesión
                            </Link>
                        </Box>
                    </Box>
                </Paper>
            </Container>
        </Box>
    );
};

export default Register;