import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { useAuth } from './AuthContext';
import toast from 'react-toastify';

const WebSocketContext = createContext();

export function useWebSocket() {
  return useContext(WebSocketContext);
}

export function WebSocketProvider({ children }) {
  const { currentUser, logout } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [gameState, setGameState] = useState(null);
  const [players, setPlayers] = useState([]);
  const [spectators, setSpectators] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [ledSuit, setLedSuit] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!currentUser) return;

    const token = localStorage.getItem('token');
    const ws = new WebSocket(`ws://localhost:8081?token=${token}`);
    
    ws.onopen = () => {
      console.log('WebSocket connected');
      setConnected(true);
      setSocket(ws);
      socketRef.current = ws;
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      handleWebSocketMessage(data);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setConnected(false);
      setSocket(null);
      socketRef.current = null;
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      toast.error('WebSocket connection error');
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, [currentUser]);

  const handleWebSocketMessage = (data) => {
    switch (data.type) {
      case 'connected':
        console.log('Connected to WebSocket server');
        break;
        
      case 'error':
        toast.error(data.message);
        break;
        
      case 'game_joined':
        setGameState(data.game);
        setPlayers(data.players);
        break;
        
      case 'game_started':
        setGameState(data.game);
        setPlayers(data.players);
        setCurrentPlayer(data.current_player);
        break;
        
      case 'hand_dealt':
        if (gameState) {
          setGameState(prev => ({
            ...prev,
            playerHand: data.hand
          }));
        }
        break;
        
      case 'declare_tricks':
        setCurrentPlayer(data.player_position);
        break;
        
      case 'tricks_declared':
        if (gameState) {
          setGameState(prev => ({
            ...prev,
            declarations: {
              ...prev.declarations,
              [data.player_id]: {
                tricks_declared: data.tricks,
                tricks_taken: 0,
                score: 0
              }
            }
          }));
        }
        break;
        
      case 'declare_trump':
        setCurrentPlayer(data.player_position);
        break;
        
      case 'trump_declared':
        if (gameState) {
          setGameState(prev => ({
            ...prev,
            trumpSuit: data.trump_suit
          }));
        }
        break;
        
      case 'play_card':
        setCurrentPlayer(data.player_position);
        setLedSuit(null); // Reset led suit for new trick
        break;
        
      case 'card_played':
        if (!ledSuit && data.card_suit !== 'joker') {
          setLedSuit(data.card_suit);
        }
        break;
        
      case 'joker_played':
      case 'joker_need_declared':
      case 'joker_give_declared':
      case 'joker_take_declared':
        // Handle joker actions
        break;
        
      case 'trick_won':
        // Update game state with trick winner
        break;
        
      case 'new_trick':
        setCurrentPlayer(data.leader_position);
        setLedSuit(null);
        break;
        
      case 'new_round':
        if (gameState) {
          setGameState(prev => ({
            ...prev,
            setNumber: data.set_number,
            roundNumber: data.round_number,
            dealerPosition: data.dealer_position,
            cardsPerPlayer: data.cards_per_player
          }));
        }
        setCurrentPlayer(data.current_player);
        break;
        
      case 'set_bonus':
        toast.info(`${data.username} earned a bonus of ${data.bonus} points!`);
        break;
        
      case 'game_finished':
        toast.success(`Game finished! Winner: ${data.winner_username}`);
        break;
        
      case 'player_joined':
        toast.info(`${data.username} joined the game`);
        break;
        
      case 'player_left':
        toast.info(`${data.username} left the game`);
        break;
        
      case 'player_disconnected':
        toast.warning(`${data.username} disconnected`);
        break;
        
      case 'bot_replaced_player':
        toast.warning(`Bot replaced ${data.username}`);
        break;
        
      case 'chat':
        setChatMessages(prev => [...prev, {
          user_id: data.user_id,
          username: data.username,
          message: data.message,
          timestamp: data.timestamp
        }]);
        break;
        
      case 'spectator_joined':
        toast.info(`${data.username} is now spectating`);
        break;
        
      case 'spectator_left':
        toast.info(`${data.username} stopped spectating`);
        break;
        
      default:
        console.log('Unhandled WebSocket message:', data);
    }
  };

  const joinGame = (gameId) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'join_game',
        game_id: gameId
      }));
    }
  };

  const leaveGame = () => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'leave_game'
      }));
    }
  };

  const startGame = () => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'start_game'
      }));
    }
  };

  const declareTricks = (tricks) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'declare_tricks',
        tricks: tricks
      }));
    }
  };

  const declareTrump = (trumpSuit) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'declare_trump',
        trump_suit: trumpSuit
      }));
    }
  };

  const playCard = (cardSuit, cardValue) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'play_card',
        card_suit: cardSuit,
        card_value: cardValue
      }));
    }
  };

  const useJoker = (action, suit = null, type = null) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      const message = {
        type: 'use_joker',
        action: action
      };
      
      if (suit) message.suit = suit;
      if (type) message.type = type;
      
      socket.send(JSON.stringify(message));
    }
  };

  const sendChatMessage = (message) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'chat',
        message: message
      }));
    }
  };

  const spectate = (gameId) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'spectate',
        game_id: gameId
      }));
    }
  };

  const stopSpectating = () => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'stop_spectating'
      }));
    }
  };

  const value = {
    socket,
    connected,
    gameState,
    players,
    spectators,
    chatMessages,
    currentPlayer,
    ledSuit,
    joinGame,
    leaveGame,
    startGame,
    declareTricks,
    declareTrump,
    playCard,
    useJoker,
    sendChatMessage,
    spectate,
    stopSpectating
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
}
