import React from 'react';
import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Expenses from './pages/Expenses.jsx';
import { getToken, clearToken } from './lib/auth.js';

function PrivateRoute({ children }) {
  const token = getToken();
  return token ? children : <Navigate to="/login" />;
}

function Navbar() {
  const nav = useNavigate();
  const token = getToken();
  return (
    <div className="nav">
      <div><Link to="/">💸 Expense Tracker</Link></div>
      <div className="row" style={{justifyContent:'flex-end'}}>
        {token ? (<>
          <Link to="/dashboard" className="badge">Dashboard</Link>
          <Link to="/expenses" className="badge">Expenses</Link>
          <button className="btn secondary" onClick={()=>{ clearToken(); nav('/login'); }}>Logout</button>
        </>) : (<>
          <Link to="/login" className="badge">Login</Link>
          <Link to="/signup" className="badge">Signup</Link>
        </>)}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="container">
      <Navbar />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard/></PrivateRoute>} />
        <Route path="/expenses" element={<PrivateRoute><Expenses/></PrivateRoute>} />
      </Routes>
    </div>
  );
}
