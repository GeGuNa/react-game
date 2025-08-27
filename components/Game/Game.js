import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWebSocket } from '../../contexts/WebSocketContext';
import { useAuth } from '../../contexts/AuthContext';
import Card from './Card';
import Chat from './Chat';
import JokerModal from './JokerModal';
import TrumpModal from './TrumpModal';
import TricksModal from './TricksModal';
import './Game.css';

function Game() {
  const { gameId } = useParams();
  const { 
    connected, 
    gameState, 
    players, 
    spectators, 
    chatMessages, 
    currentPlayer, 
    ledSuit,
    joinGame, 
    startGame, 
    declareTricks, 
    declareTrump, 
    playCard, 
    useJoker, 
    sendChatMessage 
  } = useWebSocket();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  const [showJokerModal, setShowJokerModal] = useState(false);
  const [showTrumpModal, setShowTrumpModal] = useState(false);
  const [showTricksModal, setShowTricksModal] = useState(false);
  const [selectedCard, setSelectedCard] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [isSpectating, setIsSpectating] = useState(false);
  const gameAreaRef = useRef(null);

  useEffect(() => {
    if (connected && gameId) {
      joinGame(gameId);
    }
  }, [connected, gameId, joinGame]);

  useEffect(() => {

    if (players.length > 0) {
      const isPlayer = players.some(p => p.user_id === currentUser.id);
      setIsSpectating(!isPlayer);
    }
  }, [players, currentUser.id]);

  const handleStartGame = () => {
    startGame();
  };

  const handleDeclareTricks = (tricks) => {
    declareTricks(tricks);
    setShowTricksModal(false);
  };

  const handleDeclareTrump = (trumpSuit) => {
    declareTrump(trumpSuit);
    setShowTrumpModal(false);
  };

  const handleCardClick = (card) => {
    if (isSpectating) return;
    
    const player = players.find(p => p.user_id === currentUser.id);
    if (!player || player.position !== currentPlayer) return;
    
    if (card.suit === 'joker') {
      setSelectedCard(card);
      setShowJokerModal(true);
    } else {

      if (ledSuit && card.suit !== ledSuit) {
    
        const playerHand = gameState?.playerHand || [];
        const hasLedSuit = playerHand.some(c => c.suit === ledSuit);
        
        if (hasLedSuit) {
          return;
        }
      }
      
      playCard(card.suit, card.value);
    }
  };

  const handleJokerAction = (action, suit = null, type = null) => {
    useJoker(action, suit, type);
    setShowJokerModal(false);
    setSelectedCard(null);
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (chatInput.trim()) {
      sendChatMessage(chatInput);
      setChatInput('');
    }
  };

  const getPlayerPosition = (position) => {

    const positions = {
      1: 'bottom',    // Current user
      2: 'left',      // Left side
      3: 'top',       // Top side
      4: 'right'      // Right side
    };
    return positions[position] || 'bottom';
  };

  const getPlayerHand = (playerId) => {
    if (playerId === currentUser.id && gameState?.playerHand) {
      return gameState.playerHand;
    }
    return [];
  };

  const canPlayCard = (card) => {
    if (isSpectating) return false;
    
    const player = players.find(p => p.user_id === currentUser.id);
    if (!player || player.position !== currentPlayer) return false;
    
    if (ledSuit && card.suit !== ledSuit) {
      const playerHand = gameState?.playerHand || [];
      const hasLedSuit = playerHand.some(c => c.suit === ledSuit);
      return !hasLedSuit;
    }
    
    return true;
  };

  const renderPlayer = (player) => {
    const position = getPlayerPosition(player.position);
    const isCurrentPlayer = player.user_id === currentUser.id;
    const hand = getPlayerHand(player.user_id);
    const isCurrentTurn = player.position === currentPlayer;
    
    return (
      <div key={player.user_id} className={`player player-${position} ${isCurrentTurn ? 'current-turn' : ''}`}>
        <div className="player-info">
          <div className="player-avatar">
            {player.avatar ? (
              <img src={player.avatar} alt={player.nickname || player.username} />
            ) : (
              <div className="avatar-placeholder">
                {(player.nickname || player.username).charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="player-details">
            <div className="player-name">{player.nickname || player.username}</div>
            {gameState?.declarations?.[player.user_id] && (
              <div className="player-declaration">
                Declared: {gameState.declarations[player.user_id].tricks_declared !== null 
                  ? gameState.declarations[player.user_id].tricks_declared 
                  : 'PASS'}
              </div>
            )}
          </div>
        </div>
        
        {position === 'bottom' && (
          <div className="player-hand">
            {hand.map((card, index) => (
              <Card
                key={index}
                card={card}
                onClick={() => handleCardClick(card)}
                canPlay={canPlayCard(card)}
                isPlayable={canPlayCard(card)}
                ledSuit={ledSuit}
              />
            ))}
          </div>
        )}
        
        {position !== 'bottom' && (
          <div className="player-cards-count">
            {hand.length} cards
          </div>
        )}
      </div>
    );
  };

  const renderGameControls = () => {
    if (isSpectating) return null;
    
    const player = players.find(p => p.user_id === currentUser.id);
    if (!player) return null;
    
    if (gameState?.status === 'waiting') {
      return (
        <div className="game-controls">
          <button 
            className="start-game-button"
            onClick={handleStartGame}
            disabled={players.length < (gameState?.maxPlayers || 4)}
          >
            Start Game
          </button>
        </div>
      );
    }
    
    if (player.position === currentPlayer) {
      if (!gameState?.trumpSuit) {
        if (!gameState?.declarations?.[currentUser.id]) {
          return (
            <div className="game-controls">
              <button 
                className="declare-button"
                onClick={() => setShowTricksModal(true)}
              >
                Declare Tricks
              </button>
            </div>
          );
        } else if (players.every(p => gameState?.declarations?.[p.user_id])) {
          return (
            <div className="game-controls">
              <button 
                className="declare-button"
                onClick={() => setShowTrumpModal(true)}
              >
                Declare Trump
              </button>
            </div>
          );
        }
      }
    }
    
    return null;
  };

  if (!connected) {
    return (
      <div className="game-container">
        <div className="connecting">Connecting to game...</div>
      </div>
    );
  }

  return (
    <div className="game-container">
      <div className="game-area" ref={gameAreaRef}>

        <div className="game-table">

          {players.map(renderPlayer)}
          
          {/* Center area for played cards */}
          <div className="table-center">
            {gameState?.trumpSuit && gameState.trumpSuit !== 'none' && (
              <div className="trump-indicator">
                Trump: <span className={`trump-suit ${gameState.trumpSuit}`}></span>
              </div>
            )}
            
            <div className="played-cards">
             
            </div>
          </div>
        </div>
        
    
        {renderGameControls()}
        
      
        {spectators.length > 0 && (
          <div className="spectators">
            <h3>Spectators ({spectators.length})</h3>
            <div className="spectators-list">
              {spectators.map(spectator => (
                <div key={spectator.user_id} className="spectator">
                  {spectator.avatar ? (
                    <img src={spectator.avatar} alt={spectator.nickname || spectator.username} />
                  ) : (
                    <div className="avatar-placeholder">
                      {(spectator.nickname || spectator.username).charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span>{spectator.nickname || spectator.username}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        
      
        <Chat 
          messages={chatMessages}
          onSendMessage={handleChatSubmit}
          chatInput={chatInput}
          setChatInput={setChatInput}
        />
      </div>
      
    
      {showJokerModal && (
        <JokerModal
          card={selectedCard}
          onAction={handleJokerAction}
          onClose={() => {
            setShowJokerModal(false);
            setSelectedCard(null);
          }}
          isPrePlay={!ledSuit}
        />
      )}
      
      {showTrumpModal && (
        <TrumpModal
          onDeclare={handleDeclareTrump}
          onClose={() => setShowTrumpModal(false)}
        />
      )}
      
      {showTricksModal && (
        <TricksModal
          onDeclare={handleDeclareTricks}
          onClose={() => setShowTricksModal(false)}
          cardsPerPlayer={gameState?.cardsPerPlayer || 9}
        />
      )}
    </div>
  );
}

export default Game;
