import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="nav">
      <Link to="/" className="nav-brand">MediSlot</Link>
      <nav className="nav-links">
        {!token && <Link to="/">Login</Link>}
        {token && <Link to="/book">Book appointment</Link>}
        {token && <Link to="/my-appointments">My appointments</Link>}
        {token && role === 'doctor' && <Link to="/doctor">Doctor panel</Link>}
      </nav>
      {token && (
        <div className="nav-user">
          <span>{user?.name}</span>
          <button className="btn btn-ghost" onClick={handleLogout}>Log out</button>
        </div>
      )}
    </header>
  );
}
