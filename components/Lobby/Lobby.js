import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './Lobby.css';

function Lobby() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    mode: 'ordinary',
    password: '',
    maxPlayers: 4,
    isTeamPlay: false
  });
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    try {
      const response = await axios.get('/api/games');
      setGames(response.data.games);
    } catch (error) {
      console.error('Error fetching games:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGame = async (e) => {
    e.preventDefault();
    
    try {
      const response = await axios.post('/api/games', formData);
      const gameId = response.data.game_id;
      
      // Navigate to the game
      navigate(`/game/${gameId}`);
    } catch (error) {
      console.error('Error creating game:', error);
      alert('Failed to create game');
    }
  };

  const handleJoinGame = async (gameId, password = '') => {
    try {
      await axios.post(`/api/games/${gameId}/join`, { password });
      
      // Navigate to the game
      navigate(`/game/${gameId}`);
    } catch (error) {
      console.error('Error joining game:', error);
      alert(error.response?.data?.error || 'Failed to join game');
    }
  };

  const onChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  return (
    <div className="lobby">
      <div className="lobby-header">
        <h1>Game Lobby</h1>
        <button 
          className="create-game-button"
          onClick={() => setShowCreateForm(!showCreateForm)}
        >
          {showCreateForm ? 'Cancel' : 'Create Game'}
        </button>
      </div>

      {showCreateForm && (
        <div className="create-game-form">
          <h2>Create New Game</h2>
          <form onSubmit={handleCreateGame}>
            <div className="form-group">
              <label htmlFor="name">Game Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={onChange}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="mode">Game Mode</label>
              <select
                id="mode"
                name="mode"
                value={formData.mode}
                onChange={onChange}
              >
                <option value="ordinary">Ordinary</option>
                <option value="nines">Nines</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="password">Password (Optional)</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={onChange}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="maxPlayers">Max Players</label>
              <select
                id="maxPlayers"
                name="maxPlayers"
                value={formData.maxPlayers}
                onChange={onChange}
              >
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
              </select>
            </div>
            
            <div className="form-group checkbox">
              <input
                type="checkbox"
                id="isTeamPlay"
                name="isTeamPlay"
                checked={formData.isTeamPlay}
                onChange={onChange}
              />
              <label htmlFor="isTeamPlay">Team Play</label>
            </div>
            
            <button type="submit">Create Game</button>
          </form>
        </div>
      )}

      <div className="games-list">
        <h2>Available Games</h2>
        
        {loading ? (
          <div className="loading">Loading games...</div>
        ) : games.length === 0 ? (
          <div className="no-games">No games available. Create a new game!</div>
        ) : (
          <div className="games-grid">
            {games.map(game => (
              <div key={game.id} className="game-card">
                <h3>{game.name}</h3>
                <div className="game-info">
                  <p><strong>Mode:</strong> {game.mode}</p>
                  <p><strong>Players:</strong> {game.current_players || 0}/{game.max_players}</p>
                  <p><strong>Creator:</strong> {game.creator_username}</p>
                  {game.password && <p><strong>Password Protected</strong></p>}
                  {game.is_team_play && <p><strong>Team Play</strong></p>}
                </div>
                
                <div className="game-actions">
                  {game.password ? (
                    <div className="password-join">
                      <input
                        type="password"
                        placeholder="Enter password"
                        id={`password-${game.id}`}
                      />
                      <button 
                        onClick={() => {
                          const passwordInput = document.getElementById(`password-${game.id}`);
                          handleJoinGame(game.id, passwordInput.value);
                        }}
                      >
                        Join
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => handleJoinGame(game.id)}
                      disabled={(game.current_players || 0) >= game.max_players}
                    >
                      {(game.current_players || 0) >= game.max_players ? 'Full' : 'Join'}
                    </button>
                  )}
                  
                  <button 
                    className="spectate-button"
                    onClick={() => navigate(`/game/${game.id}`)}
                  >
                    Spectate
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Lobby;
