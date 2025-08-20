import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { 
  Box, Container, Typography, Paper, TextField, MenuItem, 
  Button, Grid, CircularProgress, Alert, Stack, Divider,
  InputAdornment
} from '@mui/material';
import { 
  Description, AttachMoney, Category as CategoryIcon,
  CalendarToday, Note, Save, Cancel
} from '@mui/icons-material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import api from '../utils/axios';

const MotionContainer = motion(Container);

function AddExpense() {
  const navigate = useNavigate();
  const { control, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      description: '',
      amount: '',
      category: '',
      date: new Date(),
      notes: ''
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (data) => {
    setIsLoading(true);
    setError('');

    try {
      // Format the date correctly for the API
      const formattedData = {
        ...data,
        date: format(data.date, 'yyyy-MM-dd'),
        amount: parseFloat(data.amount)
      };
      
      await api.post('/expenses', formattedData);
      toast.success('Expense added successfully!');
      navigate('/view-expenses');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to add expense. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error("Failed to add expense:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const categories = [
    { value: 'FOOD', label: 'Food' },
    { value: 'TRANSPORTATION', label: 'Transportation' },
    { value: 'UTILITIES', label: 'Utilities' },
    { value: 'ENTERTAINMENT', label: 'Entertainment' },
    { value: 'SHOPPING', label: 'Shopping' },
    { value: 'OTHER', label: 'Other' }
  ];

  return (
    <MotionContainer maxWidth="md" 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="500" sx={{ mb: 4 }}>
          Add New Expense
        </Typography>
        
        <Paper elevation={2} sx={{ p: 4, borderRadius: 2 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
          )}
          
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Controller
                  name="description"
                  control={control}
                  rules={{ required: 'Description is required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Description"
                      variant="outlined"
                      fullWidth
                      error={!!errors.description}
                      helperText={errors.description?.message}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Description />
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <Controller
                  name="amount"
                  control={control}
                  rules={{ 
                    required: 'Amount is required',
                    pattern: {
                      value: /^[0-9]+(\.[0-9]{1,2})?$/,
                      message: 'Enter a valid amount (e.g., 19.99)'
                    },
                    min: {
                      value: 0.01,
                      message: 'Amount must be greater than 0'
                    }
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Amount"
                      variant="outlined"
                      fullWidth
                      type="number"
                      inputProps={{ min: 0, step: "0.01" }}
                      error={!!errors.amount}
                      helperText={errors.amount?.message}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <AttachMoney />
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <Controller
                  name="category"
                  control={control}
                  rules={{ required: 'Category is required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      label="Category"
                      variant="outlined"
                      fullWidth
                      error={!!errors.category}
                      helperText={errors.category?.message}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <CategoryIcon />
                          </InputAdornment>
                        ),
                      }}
                    >
                      {categories.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>
              
              <Grid item xs={12}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <Controller
                    name="date"
                    control={control}
                    rules={{ required: 'Date is required' }}
                    render={({ field }) => (
                      <DatePicker
                        label="Date"
                        value={field.value}
                        onChange={(date) => field.onChange(date)}
                        slotProps={{
                          textField: { 
                            variant: 'outlined', 
                            fullWidth: true,
                            error: !!errors.date,
                            helperText: errors.date?.message,
                            InputProps: {
                              startAdornment: (
                                <InputAdornment position="start">
                                  <CalendarToday />
                                </InputAdornment>
                              ),
                            }
                          }
                        }}
                      />
                    )}
                  />
                </LocalizationProvider>
              </Grid>
              
              <Grid item xs={12}>
                <Controller
                  name="notes"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Notes (Optional)"
                      variant="outlined"
                      fullWidth
                      multiline
                      rows={3}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1.5 }}>
                            <Note />
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                />
              </Grid>
            </Grid>
            
            <Box sx={{ mt: 4 }}>
              <Divider sx={{ mb: 3 }} />
              
              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Button
                  variant="outlined"
                  color="inherit"
                  onClick={() => navigate(-1)}
                  startIcon={<Cancel />}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  startIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : <Save />}
                  disabled={isLoading}
                >
                  {isLoading ? 'Saving...' : 'Save Expense'}
                </Button>
              </Stack>
            </Box>
          </form>
        </Paper>
      </Box>
    </MotionContainer>
  );
}

export default AddExpense;
