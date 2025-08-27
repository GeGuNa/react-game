import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import './PublicProfile.css';

function PublicProfile() {
  const { id } = useParams();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await axios.get(`/api/users/${id}`);
        setUserData(response.data);
      } catch (error) {
        console.error('Error fetching user data:', error);
        setError('User not found');
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [id]);

  if (loading) {
    return <div className="loading">Loading profile...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  if (!userData) {
    return <div className="error">User not found</div>;
  }

  const { user, stats } = userData;
  const winRate = stats.games_played > 0 
    ? ((stats.games_won / stats.games_played) * 100).toFixed(1) 
    : 0;

  return (
    <div className="public-profile">
      <div className="profile-header">
        <div className="profile-avatar">
          {user.avatar ? (
            <img src={user.avatar} alt={user.nickname || user.username} />
          ) : (
            <div className="avatar-placeholder">
              {(user.nickname || user.username).charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        
        <div className="profile-info">
          <h1>{user.nickname || user.username}</h1>
          <p className="profile-username">@{user.username}</p>
          <p className="member-since">Member since {new Date(user.created_at).toLocaleDateString()}</p>
        </div>
      </div>
      
      <div className="profile-stats">
        <h2>Statistics</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{stats.games_played}</div>
            <div className="stat-label">Games Played</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-value">{stats.games_won}</div>
            <div className="stat-label">Games Won</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-value">{stats.games_lost}</div>
            <div className="stat-label">Games Lost</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-value">{winRate}%</div>
            <div className="stat-label">Win Rate</div>
          </div>
        </div>
      </div>
      
      <div className="profile-activity">
        <h2>Recent Activity</h2>
        <div className="activity-list">
          {stats.games_played === 0 ? (
            <p>No games played yet</p>
          ) : (
            <p>This player has participated in {stats.games_played} games</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default PublicProfile;
