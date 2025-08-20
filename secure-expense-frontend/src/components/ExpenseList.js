import React, { useState, useEffect } from 'react';
import api from '../utils/axios';
import { toast } from 'react-toastify';

function ExpenseList() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const response = await api.get('/expenses');
      setExpenses(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching expenses:', error);
      toast.error('Failed to load expenses. Please try again.');
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/expenses/${id}`);
      setExpenses(expenses.filter(expense => expense.id !== id));
      toast.success('Expense deleted successfully');
    } catch (error) {
      console.error('Error deleting expense:', error);
      toast.error('Failed to delete expense. Please try again.');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="expense-list">
      {expenses.length === 0 ? (
        <div className="no-expenses">No expenses found</div>
      ) : (
        <div className="expense-grid">
          {expenses.map(expense => (
            <div key={expense.id} className="expense-card">
              <h3>{expense.title}</h3>
              <div className="expense-details">
                <p className="amount">₹{expense.amount.toFixed(2)}</p>
                <p className="category">{expense.category}</p>
                <p className="date">{new Date(expense.date).toLocaleDateString()}</p>
              </div>
              <p className="description">{expense.description}</p>
              <div className="card-actions">
                <button
                  className="delete-btn"
                  onClick={() => handleDelete(expense.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ExpenseList;