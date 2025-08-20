import React, { useEffect, useState } from "react";
import api from "../utils/axios";
import { Pie, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler // ✅ 1. Import the Filler plugin
} from "chart.js";
import "./Summary.css";

// ✅ 2. Register the Filler plugin
ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler // Register it here
);

function Summary() {
  const [expenseData, setExpenseData] = useState({
    expenses: [],
    categoryTotals: {},
    monthlyTotals: {},
    totalExpenses: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [timeRange, setTimeRange] = useState("month");

  useEffect(() => {
    const fetchExpenseData = async () => {
      try {
        setLoading(true);
        setError("");
        
        const res = await api.get('/expenses/analytics', {
          params: { timeRange }
        });
        
        setExpenseData({
          expenses: res.data.expenses || [],
          categoryTotals: res.data.categoryTotals || {},
          monthlyTotals: res.data.monthlyTotals || {},
          totalExpenses: res.data.totalExpenses || 0,
        });

      } catch (err) {
        console.error("Failed to fetch expense analytics:", err);
        setError("Failed to load expense data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchExpenseData();
  }, [timeRange]);

  if (loading) {
    return <div className="loading-state">Loading summary...</div>;
  }

  if (error) {
    return <div className="error-state">{error}</div>;
  }

  const categoryColors = [
    '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'
  ];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const categoryData = {
    labels: Object.keys(expenseData.categoryTotals),
    datasets: [{
      data: Object.values(expenseData.categoryTotals),
      backgroundColor: categoryColors,
      borderWidth: 1
    }]
  };

  const monthlyData = {
    labels: Object.keys(expenseData.monthlyTotals),
    datasets: [{
      label: 'Monthly Expenses',
      data: Object.values(expenseData.monthlyTotals),
      borderColor: '#36A2EB',
      backgroundColor: 'rgba(54, 162, 235, 0.1)',
      borderWidth: 2,
      fill: true,
      tension: 0.4
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: value => formatCurrency(value)
        }
      }
    }
  };

  return (
    <div className="summary-container">
      <div className="summary-header">
        <h1>Expense Summary</h1>
        <div className="time-range-selector">
          <button 
            className={`range-btn ${timeRange === 'month' ? 'active' : ''}`}
            onClick={() => setTimeRange('month')}
          >
            This Month
          </button>
          <button 
            className={`range-btn ${timeRange === 'year' ? 'active' : ''}`}
            onClick={() => setTimeRange('year')}
          >
            This Year
          </button>
          <button 
            className={`range-btn ${timeRange === 'all' ? 'active' : ''}`}
            onClick={() => setTimeRange('all')}
          >
            All Time
          </button>
        </div>
      </div>

      <div className="total-summary">
        <h2>Total Expenses: {formatCurrency(expenseData.totalExpenses)}</h2>
      </div>

      <div className="charts-grid">
        <div className="chart-container">
          <h3>Expenses by Category</h3>
          <div className="chart-wrapper">
            <Pie data={categoryData} options={chartOptions} />
          </div>
          <div className="category-legend">
            {Object.entries(expenseData.categoryTotals).map(([category, amount], index) => (
              <div key={category} className="legend-item">
                <span className="color-dot" style={{ backgroundColor: categoryColors[index] }}></span>
                <span className="category-name">{category}</span>
                <span className="amount">{formatCurrency(amount)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-container">
          <h3>Monthly Trend</h3>
          <div className="chart-wrapper">
            <Line data={monthlyData} options={chartOptions} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Summary;
