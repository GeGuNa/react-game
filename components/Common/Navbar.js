import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

function Navbar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          Joker Game
        </Link>
        
        <div className="navbar-menu">
          {currentUser ? (
            <>
              <Link to="/" className="navbar-link">Lobby</Link>
              <Link to="/leaderboard" className="navbar-link">Leaderboard</Link>
              <div className="navbar-dropdown">
                <button className="navbar-dropdown-button">
                  {currentUser.nickname || currentUser.username}
                </button>
                <div className="navbar-dropdown-content">
                  <Link to="/profile">My Profile</Link>
                  <Link to="/profile/settings">Settings</Link>
                  <button onClick={handleLogout} className="navbar-logout">
                    Logout
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">Login</Link>
              <Link to="/register" className="navbar-link">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
