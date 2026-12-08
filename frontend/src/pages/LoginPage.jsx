import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await api('/auth/login', { method: 'POST', body: { email, password } });
      login(data.user, data.token);
      navigate(data.user.role === 'doctor' ? '/doctor' : '/book');
    } catch (err) {
      setError(err.status ? err.message : 'Cannot reach the server');
    }
  };

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h1>Welcome back</h1>
      <p className="muted">Sign in to book and track your clinic visits.</p>
      <label>Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label>Password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </label>
      {error && <p className="error">{error}</p>}
      <button className="btn">Login</button>
    </form>
  );
}
