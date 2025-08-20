import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../lib/api.js';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const nav = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/auth/signup', { name, email, password });
      nav('/login');
    } catch (e) {
      setError(e.response?.data?.message || 'Signup failed');
    }
  }

  return (
    <div className="card">
      <h2>Sign up</h2>
      <form onSubmit={handleSubmit} className="row" style={{flexDirection:'column', alignItems:'stretch'}}>
        <input className="input" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
        <input className="input" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="input" placeholder="Password (min 6 chars)" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        {error && <div style={{color:'#fca5a5'}}>{error}</div>}
        <button className="btn" type="submit">Create account</button>
        <div>Already have an account? <Link to="/login">Log in</Link></div>
      </form>
    </div>
  );
}
