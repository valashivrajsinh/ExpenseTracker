import React, { useEffect, useState, useCallback } from 'react';
import { 
  Grid, Card, CardContent, Typography, Button, Box, 
  Paper, CircularProgress, Alert, Divider, Chip,
  FormControl, InputLabel, Select, MenuItem, Stack,
  CardActions, Dialog, DialogTitle, DialogContent, 
  DialogContentText, DialogActions, Snackbar
} from '@mui/material';
import { 
  FilterAlt, Delete, Warning, EditNote, Sort, Search, 
  Category, DateRange, ClearAll
} from '@mui/icons-material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import api from '../utils/axios';

// Category badge colors
const getCategoryColor = (category) => {
  const colors = {
    'FOOD': '#4caf50',
    'TRANSPORTATION': '#2196f3',
    'UTILITIES': '#9c27b0',
    'ENTERTAINMENT': '#e91e63',
    'SHOPPING': '#ff9800',
    'OTHER': '#607d8b'
  };
  
  return colors[category] || '#607d8b';
};

const MotionCard = motion(Card);

function ViewExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    category: '',
    startDate: null,
    endDate: null,
    sortBy: 'date'
  });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, expenseId: null });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const fetchExpenses = useCallback(async () => {
    try {
      setLoading(true);
      
      // Create params object for the API request
      const params = {
        category: filter.category,
        sortBy: filter.sortBy
      };
      
      // Only add dates if they exist
      if (filter.startDate) {
        params.startDate = format(filter.startDate, 'yyyy-MM-dd');
      }
      
      if (filter.endDate) {
        params.endDate = format(filter.endDate, 'yyyy-MM-dd');
      }
      
      // Make the API request
      const res = await api.get('/expenses', { params });
      
      setExpenses(res.data);
    } catch (err) {
      console.error("Failed to fetch expenses:", err);
      toast.error("Failed to load expenses. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const handleDeleteClick = (id) => {
    setDeleteDialog({ open: true, expenseId: id });
  };

  const handleDeleteConfirm = async () => {
    try {
      
      // Real API call for production
      await api.delete(`/expenses/${deleteDialog.expenseId}`);
      setExpenses(prevExpenses => prevExpenses.filter(expense => expense.id !== deleteDialog.expenseId));
      setSnackbar({ open: true, message: 'Expense deleted successfully', severity: 'success' });
      setDeleteDialog({ open: false, expenseId: null });
    } catch (err) {
      console.error("Failed to delete expense:", err);
      setSnackbar({ open: true, message: 'Failed to delete expense', severity: 'error' });
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialog({ open: false, expenseId: null });
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilter(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateChange = (name, date) => {
    setFilter(prev => ({
      ...prev,
      [name]: date
    }));
  };

  const clearFilters = () => {
    setFilter({
      category: '',
      startDate: null,
      endDate: null,
      sortBy: 'date'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(parseFloat(amount));
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" fontWeight="500">
          All Expenses
        </Typography>
      </Box>

      <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <FilterAlt sx={{ mr: 1 }} color="primary" />
          <Typography variant="h6">Filters</Typography>
        </Box>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth variant="outlined">
              <InputLabel id="category-label">Category</InputLabel>
              <Select
                labelId="category-label"
                name="category"
                value={filter.category}
                onChange={handleFilterChange}
                label="Category"
              >
                <MenuItem value="">All Categories</MenuItem>
                <MenuItem value="FOOD">Food</MenuItem>
                <MenuItem value="TRANSPORTATION">Transportation</MenuItem>
                <MenuItem value="UTILITIES">Utilities</MenuItem>
                <MenuItem value="ENTERTAINMENT">Entertainment</MenuItem>
                <MenuItem value="SHOPPING">Shopping</MenuItem>
                <MenuItem value="OTHER">Other</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Start Date"
                value={filter.startDate}
                onChange={(date) => handleDateChange('startDate', date)}
                slotProps={{
                  textField: { 
                    variant: 'outlined', 
                    fullWidth: true,
                    inputProps: { placeholder: 'Start Date' }
                  }
                }}
              />
            </LocalizationProvider>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="End Date"
                value={filter.endDate}
                onChange={(date) => handleDateChange('endDate', date)}
                slotProps={{
                  textField: { 
                    variant: 'outlined', 
                    fullWidth: true,
                    inputProps: { placeholder: 'End Date' }
                  }
                }}
              />
            </LocalizationProvider>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth variant="outlined">
              <InputLabel id="sort-by-label">Sort By</InputLabel>
              <Select
                labelId="sort-by-label"
                name="sortBy"
                value={filter.sortBy}
                onChange={handleFilterChange}
                label="Sort By"
                startAdornment={<Sort sx={{ mr: 1 }} fontSize="small" />}
              >
                <MenuItem value="date">Sort by Date</MenuItem>
                <MenuItem value="amount">Sort by Amount</MenuItem>
                <MenuItem value="category">Sort by Category</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
          <Button 
            variant="outlined" 
            startIcon={<ClearAll />} 
            onClick={clearFilters}
            sx={{ mr: 1 }}
          >
            Clear Filters
          </Button>
          <Button 
            variant="contained" 
            startIcon={<Search />} 
            onClick={fetchExpenses}
          >
            Apply Filters
          </Button>
        </Box>
      </Paper>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Box>
          {expenses.length === 0 ? (
            <Alert 
              severity="info" 
              icon={<Search fontSize="inherit" />}
              sx={{ 
                borderRadius: 2, 
                p: 3, 
                display: 'flex', 
                alignItems: 'center',
                justifyContent: 'center',
                '& .MuiAlert-icon': { fontSize: '2rem', mr: 2 }
              }}
            >
              <Box>
                <Typography variant="h6">No expenses found</Typography>
                <Typography variant="body2">
                  No expenses match your current filters. Try adjusting your filters or add new expenses.
                </Typography>
              </Box>
            </Alert>
          ) : (
            <Grid container spacing={3}>
              {expenses.map((expense, index) => (
                <Grid item xs={12} sm={6} md={4} key={expense.id || index}>
                  <MotionCard
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05, duration: 0.3 }}
                    sx={{ 
                      height: '100%', 
                      borderRadius: 2,
                      borderLeft: expense.fraudulent ? '4px solid #f44336' : 'none',
                      boxShadow: expense.fraudulent 
                        ? '0 2px 14px rgba(244, 67, 54, 0.2)' 
                        : '0 2px 10px rgba(0, 0, 0, 0.08)'
                    }}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Typography variant="h6" component="div" sx={{ mr: 1 }}>
                          {expense.description || expense.category}
                        </Typography>
                        {expense.fraudulent && (
                          <Chip 
                            icon={<Warning fontSize="small" />} 
                            label="Suspicious" 
                            color="error" 
                            size="small"
                          />
                        )}
                      </Box>
                      
                      <Typography variant="h5" component="div" sx={{ mb: 2, color: 'primary.main', fontWeight: 500 }}>
                        {formatCurrency(expense.amount)}
                      </Typography>

                      <Divider sx={{ mb: 2 }} />
                      
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                        <Category fontSize="small" color="action" />
                        <Chip 
                          label={expense.category} 
                          size="small" 
                          sx={{ 
                            bgcolor: getCategoryColor(expense.category) + '20',
                            color: getCategoryColor(expense.category),
                            fontWeight: 500
                          }} 
                        />
                      </Stack>
                      
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                        <DateRange fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                          {new Date(expense.date).toLocaleDateString()}
                        </Typography>
                      </Stack>
                      
                      {expense.notes && (
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                            {expense.notes}
                          </Typography>
                        </Box>
                      )}
                    </CardContent>
                    
                    <CardActions sx={{ justifyContent: 'flex-end', pt: 0 }}>
                      <Button
                        size="small"
                        startIcon={<EditNote />}
                        sx={{ mr: 1 }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        startIcon={<Delete />}
                        color="error"
                        onClick={() => handleDeleteClick(expense.id)}
                      >
                        Delete
                      </Button>
                    </CardActions>
                  </MotionCard>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={handleDeleteCancel}
      >
        <DialogTitle>Delete Expense</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this expense? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for feedback */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity} 
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default ViewExpenses;
