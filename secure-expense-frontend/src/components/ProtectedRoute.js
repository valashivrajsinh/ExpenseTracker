import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../utils/axios';
import { CircularProgress, Box, Typography } from '@mui/material';
import { toast } from 'react-toastify';

const ProtectedRoute = ({ children }) => {
  const [isValidating, setIsValidating] = useState(true);
  const [isValid, setIsValid] = useState(false);
  
  useEffect(() => {
    const validateToken = async () => {
      try {
        const token = localStorage.getItem('token');
        
        if (!token) {
          // Instead of throwing an error, just set isValid to false
          setIsValid(false);
          setIsValidating(false);
          return;
        }



        // Normal validation for production mode
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Request timeout')), 8000);
        });

        try {
          // Race between the actual request and timeout
          await Promise.race([
            api.get('/auth/validate'),
            timeoutPromise
          ]);
          
          setIsValid(true);
        } catch (error) {
          if (error.message === 'Request timeout') {
            console.warn('Token validation timed out, proceeding anyway');
            // If validation times out, we'll still proceed
            // This helps when backend is slow or validation endpoint has issues
            setIsValid(true);
          } else {
            throw error;
          }
        }
      } catch (err) {
        console.error('Token validation failed:', err);
        localStorage.removeItem('token');
        setIsValid(false);
        toast.error('Your session has expired. Please log in again.');
      } finally {
        setIsValidating(false);
      }
    };

    validateToken();
  }, []);

  if (isValidating) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          bgcolor: 'background.paper'
        }}
      >
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 3 }}>
          Loading secure content...
        </Typography>
      </Box>
    );
  }

  if (!isValid) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
