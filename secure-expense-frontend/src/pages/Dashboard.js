import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/axios';
import { 
  Grid, Card, CardContent, Typography, Button, Box, 
  Alert, Divider, Avatar, List, ListItem, ListItemText, 
  ListItemAvatar, Chip, IconButton, Skeleton
} from '@mui/material';
import { 
  AttachMoney, AddCircleOutline, Report, TrendingUp, CategoryRounded,
  ArrowUpward, Visibility, Warning
} from '@mui/icons-material';
import { Doughnut, Line } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, 
  LinearScale, PointElement, LineElement, Title } from 'chart.js';

// Register ChartJS components
ChartJS.register(
  ArcElement, 
  Tooltip, 
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title
);

function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalAmount: 0,
    monthlyTotal: 0,
    recentExpenses: [],
    categoryTotals: {},
    trendData: {
      labels: [],
      amounts: []
    },
    potentialFraudCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        
        // Production mode - make the actual API call
        const response = await api.get('/expenses/statistics'); 
        
        // Default trend data structure if not provided by backend
        const defaultTrendData = {
          labels: [],
          amounts: []
        };

        // Ensure that we have default empty arrays/objects if the backend sends null
        setStats({
          totalAmount: response.data.totalAmount || 0,
          monthlyTotal: response.data.monthlyTotal || 0,
          recentExpenses: response.data.recentExpenses || [],
          categoryTotals: response.data.categoryTotals || {},
          trendData: response.data.trendData || defaultTrendData,
          potentialFraudCount: response.data.potentialFraudCount || 0
        });
        setError('');
      } catch (err) {
        setError('Failed to load dashboard data. Please try again later.');
        console.error('Dashboard data fetch error:', err);
      } finally {
        // Always set loading to false, whether the API call succeeds or fails
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  // Prepare chart data for category breakdown
  const categoryChartData = {
    labels: Object.keys(stats.categoryTotals),
    datasets: [
      {
        data: Object.values(stats.categoryTotals),
        backgroundColor: [
          '#1976d2', '#00c853', '#ff9800', '#e91e63', '#9c27b0', '#607d8b'
        ],
        borderColor: ['#fff'],
        borderWidth: 2,
      },
    ],
  };

  // Prepare trend chart data
  const trendChartData = {
    labels: stats.trendData.labels,
    datasets: [
      {
        label: 'Monthly Spending',
        data: stats.trendData.amounts,
        borderColor: '#1976d2',
        backgroundColor: 'rgba(25, 118, 210, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  // Chart options
  const doughnutOptions = {
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          boxWidth: 15,
          padding: 15
        }
      }
    },
    cutout: '70%',
    responsive: true,
    maintainAspectRatio: false
  };

  const lineOptions = {
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        mode: 'index',
        intersect: false,
      }
    },
    scales: {
      x: {
        grid: {
          display: false,
        }
      },
      y: {
        grid: {
          borderDash: [5, 5],
        },
        beginAtZero: true
      }
    },
    responsive: true,
    maintainAspectRatio: false
  };

  // Generate random color for category chips
  const getCategoryColor = (category) => {
    const colors = {
      'Food': '#4caf50',
      'Transport': '#2196f3',
      'Shopping': '#ff9800',
      'Entertainment': '#e91e63',
      'Bills': '#9c27b0',
      'Other': '#607d8b'
    };
    
    return colors[category] || '#607d8b';
  };

  if (loading) {
    return (
      <Box sx={{ pt: 2 }}>
        <Grid container spacing={3}>
          {/* Skeleton for cards */}
          {[1, 2, 3, 4].map((item) => (
            <Grid item xs={12} sm={6} md={3} key={item}>
              <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 2 }} />
            </Grid>
          ))}
          
          {/* Skeleton for charts */}
          <Grid item xs={12} md={8}>
            <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2, mt: 2 }} />
          </Grid>
          <Grid item xs={12} md={4}>
            <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2, mt: 2 }} />
          </Grid>
          
          {/* Skeleton for recent expenses */}
          <Grid item xs={12}>
            <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2, mt: 2 }} />
          </Grid>
        </Grid>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="500">
          Dashboard
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<AddCircleOutline />}
          onClick={() => navigate('/add-expense')}
        >
          New Expense
        </Button>
      </Box>
      
      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      
      {/* Summary Cards */}
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', borderRadius: 2, boxShadow: '0 2px 10px rgba(0, 0, 0, 0.08)' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                  <AttachMoney />
                </Avatar>
                <Typography variant="h6" component="div">
                  Total Spent
                </Typography>
              </Box>
              <Typography variant="h4" component="div" fontWeight="500">
                {formatCurrency(stats.totalAmount)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', borderRadius: 2, boxShadow: '0 2px 10px rgba(0, 0, 0, 0.08)' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'secondary.main', mr: 2 }}>
                  <TrendingUp />
                </Avatar>
                <Typography variant="h6" component="div">
                  This Month
                </Typography>
              </Box>
              <Typography variant="h4" component="div" fontWeight="500">
                {formatCurrency(stats.monthlyTotal)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card 
            sx={{ 
              height: '100%', 
              cursor: 'pointer', 
              borderRadius: 2, 
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.08)',
              transition: 'transform 0.2s, box-shadow 0.2s',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 6px 20px rgba(0, 0, 0, 0.1)',
              }
            }}
            onClick={() => navigate('/add-expense')}
          >
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                  <AddCircleOutline />
                </Avatar>
                <Typography variant="h6" component="div">
                  Add New Expense
                </Typography>
              </Box>
              <Typography variant="body1" color="text.secondary">
                Record a new transaction quickly
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card 
            sx={{ 
              height: '100%', 
              cursor: 'pointer', 
              borderRadius: 2, 
              bgcolor: stats.potentialFraudCount > 0 ? 'error.50' : 'background.paper',
              border: stats.potentialFraudCount > 0 ? '1px solid' : 'none',
              borderColor: 'error.light',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.08)',
              transition: 'transform 0.2s, box-shadow 0.2s',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 6px 20px rgba(0, 0, 0, 0.1)',
              }
            }}
            onClick={() => navigate('/fraud-report')}
          >
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'error.main', mr: 2 }}>
                  <Report />
                </Avatar>
                <Typography variant="h6" component="div" sx={{ display: 'flex', alignItems: 'center' }}>
                  Fraud Report
                  {stats.potentialFraudCount > 0 && (
                    <Chip 
                      label={stats.potentialFraudCount} 
                      color="error" 
                      size="small" 
                      sx={{ ml: 1 }} 
                    />
                  )}
                </Typography>
              </Box>
              <Typography variant="body1" color={stats.potentialFraudCount > 0 ? "error" : "text.secondary"}>
                {stats.potentialFraudCount > 0 
                  ? `${stats.potentialFraudCount} suspicious transactions found!` 
                  : 'No suspicious activity detected'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* Charts and Data */}
      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} md={8}>
          <Card sx={{ height: '100%', borderRadius: 2, boxShadow: '0 2px 10px rgba(0, 0, 0, 0.08)' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <TrendingUp sx={{ mr: 1 }} /> Spending Trends
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ height: 300 }}>
                <Line data={trendChartData} options={lineOptions} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', borderRadius: 2, boxShadow: '0 2px 10px rgba(0, 0, 0, 0.08)' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <CategoryRounded sx={{ mr: 1 }} /> Expense Categories
              </Typography>
              <Divider sx={{ my: 2 }} />
              {Object.keys(stats.categoryTotals).length > 0 ? (
                <Box sx={{ height: 300, display: 'flex', justifyContent: 'center' }}>
                  <Doughnut data={categoryChartData} options={doughnutOptions} />
                </Box>
              ) : (
                <Box sx={{ height: 300, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <Typography color="text.secondary">No category data available</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* Recent Expenses */}
      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 2, boxShadow: '0 2px 10px rgba(0, 0, 0, 0.08)' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" gutterBottom sx={{ mb: 0 }}>
                  Recent Expenses
                </Typography>
                <Button 
                  variant="text" 
                  endIcon={<Visibility />}
                  onClick={() => navigate('/view-expenses')}
                >
                  View All
                </Button>
              </Box>
              
              <Divider sx={{ mb: 2 }} />
              
              {stats.recentExpenses.length > 0 ? (
                <List>
                  {stats.recentExpenses.map((expense, index) => (
                    <React.Fragment key={expense.id || index}>
                      <ListItem 
                        alignItems="flex-start"
                        secondaryAction={
                          <Box>
                            <Typography variant="h6" component="span" fontWeight="500">
                              {formatCurrency(expense.amount)}
                            </Typography>
                            {expense.amount > 1000 && (
                              <Typography component="span" color="error" sx={{ ml: 1 }}>
                                <ArrowUpward fontSize="small" />
                              </Typography>
                            )}
                          </Box>
                        }
                        sx={{
                          py: 1.5,
                          px: 0,
                        }}
                      >
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: getCategoryColor(expense.category) }}>
                            {expense.category?.charAt(0) || 'E'}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography variant="subtitle1" component="span" fontWeight="500">
                              {expense.description || 'No Description'}
                              {expense.isSuspicious && (
                                <IconButton size="small" color="error" sx={{ ml: 1 }}>
                                  <Warning fontSize="small" />
                                </IconButton>
                              )}
                            </Typography>
                          }
                          secondary={
                            <Box component="div">
                              <Typography component="span" variant="body2" color="text.secondary">
                                {expense.date || '2025-08-15'} · 
                              </Typography>
                              <Chip 
                                label={expense.category || 'Other'} 
                                size="small" 
                                sx={{ 
                                  ml: 1, 
                                  bgcolor: getCategoryColor(expense.category) + '20',
                                  color: getCategoryColor(expense.category),
                                  fontWeight: 500
                                }}
                              />
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < stats.recentExpenses.length - 1 && <Divider component="li" />}
                    </React.Fragment>
                  ))}
                </List>
              ) : (
                <Box sx={{ py: 4, textAlign: 'center' }}>
                  <Typography color="text.secondary" sx={{ mb: 2 }}>
                    No recent expenses to display
                  </Typography>
                  <Button 
                    variant="outlined" 
                    startIcon={<AddCircleOutline />}
                    onClick={() => navigate('/add-expense')}
                  >
                    Add Your First Expense
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default Dashboard;