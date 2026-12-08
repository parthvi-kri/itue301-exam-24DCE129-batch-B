import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">✚ MediSlot</Link>
      {token && (
        <div className="links">
          {role === 'patient' && <Link to="/book">Book</Link>}
          {role === 'patient' && <Link to="/my-appointments">My Appointments</Link>}
          {role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}
          <span className="muted">{user.name}</span>
          <button className="btn ghost" onClick={handleLogout}>Logout</button>
        </div>
      )}
    </nav>
  );
}
