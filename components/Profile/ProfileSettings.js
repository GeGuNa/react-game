import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './ProfileSettings.css';

function ProfileSettings() {
  const { currentUser } = useAuth();

  return (
    <div className="profile-settings">
      <div className="settings-header">
        <h1>Settings</h1>
      </div>
      
      <div className="settings-content">
        <div className="settings-section">
          <h2>Account Settings</h2>
          <div className="settings-links">
            <Link to="/profile" className="settings-link">
              <div className="link-icon">👤</div>
              <div className="link-content">
                <h3>Edit Profile</h3>
                <p>Update your profile information and avatar</p>
              </div>
            </Link>
            
            <Link to="/profile/settings" className="settings-link active">
              <div className="link-icon">🔒</div>
              <div className="link-content">
                <h3>Change Password</h3>
                <p>Change your account password</p>
              </div>
            </Link>
          </div>
        </div>
        
        <div className="settings-section">
          <h2>Game Preferences</h2>
          <div className="preferences">
            <div className="preference-item">
              <label>
                <input type="checkbox" defaultChecked />
                Enable sound effects
              </label>
            </div>
            <div className="preference-item">
              <label>
                <input type="checkbox" defaultChecked />
                Show card animations
              </label>
            </div>
            <div className="preference-item">
              <label>
                <input type="checkbox" defaultChecked />
                Enable chat notifications
              </label>
            </div>
          </div>
        </div>
        
        <div className="settings-section">
          <h2>About</h2>
          <div className="about-info">
            <p>Joker Game v1.0</p>
            <p>A multiplayer card game with unique joker mechanics</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfileSettings;
