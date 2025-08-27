import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Leaderboard.css';

function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState('all');

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await axios.get('/api/leaderboard');
      setLeaderboard(response.data.leaderboard);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `#${rank}`;
    }
  };

  if (loading) {
    return <div className="loading">Loading leaderboard...</div>;
  }

  return (
    <div className="leaderboard">
      <div className="leaderboard-header">
        <h1>Leaderboard</h1>
        <div className="leaderboard-filters">
          <select 
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
          >
            <option value="all">All Time</option>
            <option value="month">This Month</option>
            <option value="week">This Week</option>
          </select>
        </div>
      </div>
      
      <div className="leaderboard-content">
        <div className="leaderboard-table">
          <div className="table-header">
            <div className="header-rank">Rank</div>
            <div className="header-player">Player</div>
            <div className="header-games">Games</div>
            <div className="header-wins">Wins</div>
            <div className="header-losses">Losses</div>
            <div className="header-winrate">Win Rate</div>
          </div>
          
          <div className="table-body">
            {leaderboard.map((player, index) => (
              <div key={player.id} className="table-row">
                <div className="cell-rank">
                  <span className="rank-icon">{getRankIcon(index + 1)}</span>
                </div>
                
                <div className="cell-player">
                  <div className="player-info">
                    {player.avatar ? (
                      <img src={player.avatar} alt={player.nickname || player.username} className="player-avatar" />
                    ) : (
                      <div className="avatar-placeholder">
                        {(player.nickname || player.username).charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="player-name">
                      {player.nickname || player.username}
                    </div>
                  </div>
                </div>
                
                <div className="cell-games">{player.games_played}</div>
                <div className="cell-wins">{player.games_won}</div>
                <div className="cell-losses">{player.games_lost}</div>
                <div className="cell-winrate">{player.win_rate}%</div>
              </div>
            ))}
          </div>
        </div>
        
        {leaderboard.length === 0 && (
          <div className="no-leaderboard">
            <p>No players found on the leaderboard</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Leaderboard;
