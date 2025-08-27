import React from 'react';
import './Card.css';

function Card({ card, onClick, canPlay, isPlayable, ledSuit }) {
  const getCardImage = () => {
    if (card.suit === 'joker') {
      return card.value === 'red' 
        ? '/images/cards/joker_red.png' 
        : '/images/cards/joker_black.png';
    }
    
    const suitMap = {
      'spades': 'S',
      'hearts': 'H',
      'diamonds': 'D',
      'clubs': 'C'
    };
    
    const valueMap = {
      '6': '6', '7': '7', '8': '8', '9': '9', '10': '10',
      'J': 'J', 'Q': 'Q', 'K': 'K', 'A': 'A'
    };
    
    return `/images/cards/${valueMap[card.value]}${suitMap[card.suit]}.png`;
  };

  const getCardClass = () => {
    let classes = 'card';
    
    if (isPlayable) {
      classes += ' playable';
    }
    
    if (ledSuit && card.suit !== ledSuit && card.suit !== 'joker') {
      classes += ' dimmed';
    }
    
    if (card.suit === 'joker') {
      classes += ' joker';
    }
    
    return classes;
  };

  return (
    <div 
      className={getCardClass()}
      onClick={() => canPlay && onClick(card)}
    >
      <img src={getCardImage()} alt={`${card.value} of ${card.suit}`} />
    </div>
  );
}

export default Card;
