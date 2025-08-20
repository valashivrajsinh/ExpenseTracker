import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import {
  Container, Box, Paper, Typography, TextField, Button, 
  Link, InputAdornment, IconButton, Alert, CircularProgress,
  Grid, Avatar, useTheme
} from '@mui/material';
import { 
  Visibility, VisibilityOff, Email, Lock, Person, 
  AccountCircle, ChevronRight
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
// We're using direct axios instead of the api instance

const MotionContainer = motion(Container);
const MotionPaper = motion(Paper);

function Signup() {
  const theme = useTheme();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData(prev => ({ 
      ...prev, 
      [e.target.name]: e.target.value 
    }));
    setError('');
  };

  const handleClickShowPassword = (field) => {
    if (field === 'password') {
      setShowPassword(!showPassword);
    } else {
      setShowConfirmPassword(!showConfirmPassword);
    }
  };

  const validateForm = () => {
    // Check if passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    
    // Check password strength
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return false;
    }
    
    // Additional validation can be added here
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      const payload = {
        email: formData.email,
        name: formData.name,
        password: formData.password,
        role: 'USER'
      };
      
      console.log("Signup payload:", payload);
      
      // Create API instance with correct backend URL
      const axiosInstance = axios.create({
        baseURL: 'http://localhost:8081',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 5000, // 5 second timeout
      });
            
      const response = await axiosInstance.post('/api/auth/signup', payload);

      if (response.data && response.data.token) {
        localStorage.setItem('token', response.data.token);
        toast.success('Account created successfully!');
        navigate('/dashboard', { replace: true });
      } else if (response.data && response.status === 200) {
        // Some APIs might not return a token directly on signup
        toast.success('Account created successfully! Please log in.');
        navigate('/login', { replace: true });
      } else {
        throw new Error('Registration response invalid');
      }
    } catch (err) {
      localStorage.removeItem('token');
      
      let errorMessage = 'Registration failed. Please try again.';
      
      console.error("Signup error details:", err);
      
      if (err.response) {
        // Server responded with error
        console.error("Error response data:", err.response.data);
        console.error("Error response status:", err.response.status);
        console.error("Error response headers:", err.response.headers);
        
        if (err.response.status === 403) {
          errorMessage = "Registration failed: The server is denying access to registration. This may be due to:";
          errorMessage += "\n- Registration might be disabled";
          errorMessage += "\n- CORS policy restrictions";
          errorMessage += "\n- The server might require additional authentication";
          errorMessage += "\n\nPlease contact the administrator.";
        } else if (err.response.data?.message) {
          errorMessage = err.response.data.message;
        } else if (err.response.data) {
          errorMessage = typeof err.response.data === 'string' ? err.response.data : JSON.stringify(err.response.data);
        }
      } else if (err.request) {
        // No response from server
        errorMessage = "Cannot connect to the server. Please ensure it's running on http://localhost:8081";
      } else {
        // Other errors
        errorMessage = err.message || errorMessage;
      }
      
      setError(errorMessage);
      toast.error(errorMessage);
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
            Create Your Account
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
            id="name"
            label="Full Name"
            name="name"
            autoComplete="name"
            autoFocus
            value={formData.name}
            onChange={handleChange}
            disabled={loading}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Person color="action" />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email Address"
            name="email"
            autoComplete="email"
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
            autoComplete="new-password"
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
                    onClick={() => handleClickShowPassword('password')}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <TextField
            margin="normal"
            required
            fullWidth
            name="confirmPassword"
            label="Confirm Password"
            type={showConfirmPassword ? 'text' : 'password'}
            id="confirmPassword"
            autoComplete="new-password"
            value={formData.confirmPassword}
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
                    aria-label="toggle confirm password visibility"
                    onClick={() => handleClickShowPassword('confirmPassword')}
                    edge="end"
                  >
                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            sx={{ 
              mt: 3, 
              mb: 3,
              py: 1.2,
              borderRadius: 2
            }}
            endIcon={!loading && <ChevronRight />}
          >
            {loading ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              'Create Account'
            )}
          </Button>

          <Grid container justifyContent="center">
            <Grid item>
              <Typography variant="body2" align="center">
                Already have an account?{' '}
                <Link component={RouterLink} to="/login" variant="body2">
                  Login
                </Link>
              </Typography>
            </Grid>
          </Grid>
        </Box>
      </MotionPaper>
    </MotionContainer>
  );
}

export default Signup;
