import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import {
  Container, Box, Paper, Typography, TextField, Button, 
  Link, InputAdornment, IconButton, Alert, CircularProgress,
  Grid, Avatar, useTheme
} from '@mui/material';
import { 
  Visibility, VisibilityOff, Email, Lock, AccountCircle 
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
// We're using direct axios instead of the api instance

const MotionContainer = motion(Container);
const MotionPaper = motion(Paper);

function Login() {
  const theme = useTheme();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ 
    email: '', 
    password: '' 
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData(prev => ({ 
      ...prev, 
      [e.target.name]: e.target.value 
    }));
    setError('');
  };

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      
      // Real API call
      const axiosInstance = axios.create({
        baseURL: 'http://localhost:8081/api',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 5000 // 5 second timeout
      });
      
      const res = await axiosInstance.post('/auth/login', formData);
      if (res.data && res.data.token) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user_email', formData.email);
        toast.success('Login successful!');
        navigate('/dashboard');
      } else {
        setError('Invalid response from server');
        toast.error('Login failed: Invalid server response');
      }
    } catch (err) {
      let errorMessage = 'Login failed. Please check your credentials and try again.';
      
      if (err.response) {
        console.error("Error response data:", err.response.data);
        console.error("Error response status:", err.response.status);
        
        if (err.response.status === 403) {
          errorMessage = "Login failed: The server is denying access. This may be due to:";
          errorMessage += "\n- CORS policy restrictions";
          errorMessage += "\n- Invalid credentials";
          errorMessage += "\nPlease check your credentials or contact the administrator.";
        } else if (err.response.data?.message) {
          errorMessage = err.response.data.message;
        }
      } else if (err.request) {
        // No response received
        errorMessage = "Cannot connect to the server. Please ensure it's running on http://localhost:8081";
      }
      
      setError(errorMessage);
      toast.error(`Login failed: ${errorMessage}`);
      console.error("Login error details:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <MotionContainer 
      maxWidth="sm" 
      sx={{ 
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <MotionPaper 
        elevation={3} 
        sx={{ 
          p: 4, 
          borderRadius: 2,
          width: '100%',
          maxWidth: '450px'
        }}
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <Box sx={{ 
          mb: 3, 
          display: 'flex', 
          flexDirection: 'column',
          alignItems: 'center',
        }}>
          <Avatar 
            sx={{ 
              mb: 1, 
              width: 70, 
              height: 70, 
              bgcolor: theme.palette.primary.main 
            }}
          >
            <AccountCircle fontSize="large" />
          </Avatar>
          <Typography 
            variant="h4" 
            component="h1" 
            sx={{ 
              fontWeight: 600, 
              mb: 1 
            }}
          >
            ExpenseTracker
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary" 
            sx={{ mb: 2 }}
          >
            Secure Financial Management
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email Address"
            name="email"
            autoComplete="email"
            autoFocus
            value={formData.email}
            onChange={handleChange}
            disabled={loading}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Email color="action" />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            id="password"
            autoComplete="current-password"
            value={formData.password}
            onChange={handleChange}
            disabled={loading}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Lock color="action" />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={handleClickShowPassword}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Box sx={{ mt: 1, mb: 2, textAlign: 'right' }}>
            <Link component={RouterLink} to="/forgot-password" variant="body2">
              Forgot Password?
            </Link>
          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            sx={{ 
              mt: 2, 
              mb: 3,
              py: 1.2,
              borderRadius: 2
            }}
          >
            {loading ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              'Login'
            )}
          </Button>

          <Grid container justifyContent="center">
            <Grid item>
              <Typography variant="body2" align="center">
                Don't have an account?{' '}
                <Link component={RouterLink} to="/signup" variant="body2">
                  Create Account
                </Link>
              </Typography>
            </Grid>
          </Grid>
        </Box>
      </MotionPaper>
    </MotionContainer>
  );
}

export default Login;
