import React, { useState, useEffect } from 'react';
import { 
  Box, Container, Typography, 
  CircularProgress, Alert, Stack, Paper, 
  List, ListItem, Avatar, Button,
  Chip
} from '@mui/material';
import { 
  ReportProblem, Warning, Shield, Category as CategoryIcon,
  CalendarMonth, VisibilityOff
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import api from '../utils/axios';

const MotionListItem = motion(ListItem);
const MotionContainer = motion(Container);

function FraudReport() {
  const [fraudulentExpenses, setFraudulentExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFraudReport = async () => {
      try {
        const response = await api.get('/expenses/fraud-report');
        setFraudulentExpenses(response.data || []);
      } catch (err) {
        setError('Failed to load fraud report.');
        console.error('Fraud report fetch error:', err);
        toast.error('Failed to load fraud report');
      } finally {
        setLoading(false);
      }
    };

    fetchFraudReport();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const handleIgnoreFraudAlert = async (id) => {
    try {
      // Call API to mark as ignored
      await api.put(`/expenses/${id}/ignore-fraud`);
      
      // Remove from UI after successful API call
      setFraudulentExpenses(prevItems => prevItems.filter(item => item.id !== id));
      toast.success('Fraud alert ignored');
    } catch (err) {
      toast.error('Failed to ignore fraud alert');
      console.error('Error ignoring fraud alert:', err);
    }
  };

  const handleReportFraud = async (id) => {
    try {
      // Call API to confirm fraud
      await api.put(`/expenses/${id}/confirm-fraud`);
      
      // Remove from UI after successful API call
      setFraudulentExpenses(prevItems => prevItems.filter(item => item.id !== id));
      toast.success('Fraud reported successfully');
    } catch (err) {
      toast.error('Failed to report fraud');
      console.error('Error reporting fraud:', err);
    }
  };

  // Get color based on risk level
  const getRiskColor = (risk) => {
    switch(risk) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '50vh',
        flexDirection: 'column',
        gap: 2
      }}>
        <CircularProgress color="error" />
        <Typography variant="body1" color="text.secondary">
          Scanning for suspicious transactions...
        </Typography>
      </Box>
    );
  }

  return (
    <MotionContainer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Box sx={{ my: 4 }}>
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 2, 
          mb: 4,
          pb: 2,
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}>
          <Avatar sx={{ bgcolor: 'error.main' }}>
            <ReportProblem />
          </Avatar>
          <Typography variant="h4" component="h1" fontWeight="500">
            Fraudulent Transaction Report
          </Typography>
        </Box>
        
        {error && (
          <Alert severity="error" sx={{ mb: 4 }}>{error}</Alert>
        )}
        
        {fraudulentExpenses.length === 0 ? (
          <Paper 
            elevation={0}
            sx={{ 
              p: 6, 
              textAlign: 'center',
              bgcolor: 'success.50',
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'success.light'
            }}
          >
            <Box sx={{ mb: 3 }}>
              <Avatar 
                sx={{ 
                  width: 80, 
                  height: 80, 
                  bgcolor: 'success.light', 
                  mx: 'auto',
                  mb: 2
                }}
              >
                <Shield sx={{ fontSize: 40 }} />
              </Avatar>
              <Typography variant="h5" gutterBottom>
                No Suspicious Activity Detected
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Your account looks secure. We'll continue to monitor for any unusual activity.
              </Typography>
            </Box>
          </Paper>
        ) : (
          <Box>
            <Alert severity="warning" icon={<Warning />} sx={{ mb: 4 }}>
              <Typography variant="subtitle1" fontWeight={500}>
                We've identified {fraudulentExpenses.length} potentially fraudulent transactions
              </Typography>
              <Typography variant="body2">
                Please review these transactions and report any that you don't recognize.
              </Typography>
            </Alert>
            
            <Paper elevation={3} sx={{ borderRadius: 2 }}>
              <List disablePadding>
                {fraudulentExpenses.map((expense, index) => (
                  <React.Fragment key={expense.id}>
                    <MotionListItem 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      divider={index < fraudulentExpenses.length - 1}
                      sx={{ 
                        py: 3,
                        px: 3,
                        '&:hover': {
                          bgcolor: 'error.50'
                        }
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', width: '100%' }}>
                        <Avatar sx={{ bgcolor: 'error.main', mr: 2 }}>
                          <Warning />
                        </Avatar>
                        
                        <Box sx={{ flexGrow: 1 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="h6" component="div">
                              {expense.description || 'Unknown Transaction'}
                              <Chip 
                                label={expense.risk || 'unknown'} 
                                color={getRiskColor(expense.risk)}
                                size="small"
                                sx={{ ml: 1, textTransform: 'capitalize' }}
                              />
                            </Typography>
                            <Typography variant="h6" component="div" sx={{ fontWeight: 600, color: 'error.main' }}>
                              {formatCurrency(expense.amount)}
                            </Typography>
                          </Box>
                          
                          <Stack direction="row" spacing={4} sx={{ mb: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <CategoryIcon fontSize="small" color="action" sx={{ mr: 1 }} />
                              <Typography variant="body2" color="text.secondary">
                                {expense.category || 'Uncategorized'}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <CalendarMonth fontSize="small" color="action" sx={{ mr: 1 }} />
                              <Typography variant="body2" color="text.secondary">
                                {new Date(expense.date).toLocaleDateString()}
                              </Typography>
                            </Box>
                          </Stack>
                          
                          {expense.reason && (
                            <Alert severity="info" icon={false} sx={{ mb: 2, py: 0.5 }}>
                              <Typography variant="body2">
                                <strong>Reason flagged:</strong> {expense.reason}
                              </Typography>
                            </Alert>
                          )}
                          
                          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                            <Button 
                              size="small" 
                              variant="outlined" 
                              color="primary"
                              startIcon={<VisibilityOff />}
                              onClick={() => handleIgnoreFraudAlert(expense.id)}
                            >
                              Ignore Alert
                            </Button>
                            <Button 
                              size="small" 
                              variant="contained" 
                              color="error"
                              startIcon={<ReportProblem />}
                              onClick={() => handleReportFraud(expense.id)}
                            >
                              Report as Fraud
                            </Button>
                          </Stack>
                        </Box>
                      </Box>
                    </MotionListItem>
                  </React.Fragment>
                ))}
              </List>
            </Paper>
          </Box>
        )}
      </Box>
    </MotionContainer>
  );
}

export default FraudReport;