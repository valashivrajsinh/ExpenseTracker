# Secure Expense Tracker

A comprehensive full-stack application for securely tracking personal expenses with fraud detection capabilities. This application features a Spring Boot backend and React frontend with Material UI.

## Project Overview

The Secure Expense Tracker is designed to help users manage their personal finances securely with advanced features like:

- **Secure Authentication**: JWT-based authentication system
- **Expense Tracking**: Add, view, edit, and delete expenses
- **Categorization**: Organize expenses by categories
- **Data Visualization**: Visual representation of spending patterns
- **Fraud Detection**: Automatic flagging of suspicious transactions
- **User Profile Management**: View and update personal information

## Table of Contents

- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Features](#features)
- [Installation](#installation)
- [Backend API Documentation](#backend-api-documentation)
- [Frontend Structure](#frontend-structure)
- [Security Features](#security-features)
- [Future Enhancements](#future-enhancements)
- [License](#license)

## Tech Stack

### Backend
- **Java 17**
- **Spring Boot 3.5.3**
- **Spring Security** with JWT authentication
- **Spring Data JPA**
- **H2 Database** (for development)
- **Maven** for dependency management

### Frontend
- **React 18**
- **Material UI** for component design
- **Chart.js** for data visualization
- **Axios** for API communication
- **React Router** for navigation
- **Framer Motion** for animations
- **React Toastify** for notifications

## Architecture

The application follows a modern microservices architecture:

### Backend Architecture
- **Controller Layer**: Handles HTTP requests and responses
- **Service Layer**: Contains business logic
- **Repository Layer**: Data access layer
- **Model Layer**: Entity definitions
- **DTO Layer**: Data transfer objects for API responses
- **Security Layer**: JWT authentication and authorization

### Frontend Architecture
- **Component-Based Structure**: Reusable UI components
- **State Management**: React hooks for local state
- **API Service Layer**: Centralized API communication
- **Route Protection**: Authentication-based route guards
- **Responsive Design**: Mobile-first approach

## Features

### User Authentication
- Secure signup and login
- JWT token-based authentication
- Password hashing with BCrypt
- Protected routes

### Expense Management
- Add new expenses with categories
- View all expenses with filtering and sorting
- Edit existing expenses
- Delete expenses

### Dashboard
- Visual summary of expenses
- Category breakdown using pie charts
- Monthly spending trends using line charts
- Recent transactions list

### Fraud Detection
- Automatic flagging of suspicious transactions
- Risk level assessment (high, medium, low)
- Option to report or ignore flagged transactions
- Fraud analytics

### User Profile
- View and edit personal information
- Change password securely
- Account management

## Installation

### Prerequisites
- Java 17 or higher
- Node.js 16 or higher
- npm 8 or higher
- Maven 3.6 or higher

### Backend Setup

1. Clone the repository
   ```bash
   git clone https://github.com/yourusername/secure-expense-tracker.git
   cd secure-expense-tracker
   ```

2. Configure application properties
   ```
   # src/main/resources/application.properties
   spring.datasource.url=jdbc:h2:mem:testdb
   spring.datasource.username=sa
   spring.datasource.password=
   server.port=8081
   jwt.secret=your_jwt_secret_key
   ```

3. Build and run the backend
   ```bash
   cd secure-expense-tracker
   ./mvnw spring-boot:run
   ```
   The backend will be available at http://localhost:8081/api/

### Frontend Setup

1. Install dependencies
   ```bash
   cd secure-expense-frontend
   npm install
   ```

2. Configure API endpoint (if needed)
   ```javascript
   // src/utils/axios.js
   const instance = axios.create({
     baseURL: 'http://localhost:8081/api',
     ...
   });
   ```

3. Run the frontend development server
   ```bash
   npm start
   ```
   The application will be available at http://localhost:3000/

## Backend API Documentation

### Authentication Endpoints
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Authenticate user and get JWT token
- `GET /api/auth/validate` - Validate JWT token

### Expense Endpoints
- `GET /api/expenses` - Get all expenses for the authenticated user
- `POST /api/expenses` - Create a new expense
- `PUT /api/expenses/{id}` - Update an existing expense
- `DELETE /api/expenses/{id}` - Delete an expense
- `GET /api/expenses/statistics` - Get expense statistics and summary
- `GET /api/expenses/analytics` - Get detailed expense analytics
- `GET /api/expenses/fraud-report` - Get potentially fraudulent transactions
- `PUT /api/expenses/{id}/ignore-fraud` - Mark a transaction as not fraudulent
- `PUT /api/expenses/{id}/confirm-fraud` - Report and handle a fraudulent transaction

### User Endpoints
- `GET /api/user/profile` - Get the authenticated user's profile information
- `PUT /api/user/profile` - Update user profile information

## Frontend Structure

```
src/
├── components/       # Reusable UI components
│   ├── ExpenseForm.js
│   ├── ExpenseList.js
│   ├── Layout.js
│   ├── Navbar.js
│   └── ...
├── pages/            # Page components
│   ├── Dashboard.js
│   ├── AddExpense.js
│   ├── ViewExpenses.js
│   ├── FraudReport.js
│   ├── Profile.js
│   └── ...
├── utils/            # Utility functions
│   ├── axios.js      # API configuration
│   └── ...
├── App.js            # Main application component
└── index.js          # Entry point
```

## Security Features

The application implements several security best practices:

1. **Authentication**: JWT-based authentication with token expiration
2. **Authorization**: Role-based access control for API endpoints
3. **Input Validation**: Server-side validation of all inputs
4. **Password Security**: BCrypt password hashing
5. **CORS Protection**: Configured for specific origins
6. **CSRF Protection**: Implemented for form submissions
7. **Fraud Detection**: AI-based transaction monitoring
8. **Error Handling**: Secure error messages

## Future Enhancements

- Multi-factor authentication
- Export/import of expense data
- Budget planning and alerts
- Receipt scanning and OCR
- Integration with banking APIs
- Mobile application
- Advanced fraud detection algorithms
- Expense categorization using machine learning

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Contributors

- [Vala Shivrajsinh](https://github.com/valashivrajsinh)

## Acknowledgments

- [Spring Boot](https://spring.io/projects/spring-boot)
- [React](https://reactjs.org/)
- [Material UI](https://mui.com/)
- [Chart.js](https://www.chartjs.org/)
