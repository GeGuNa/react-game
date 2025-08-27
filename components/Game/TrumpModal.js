import React from 'react';
import './TrumpModal.css';

function TrumpModal({ onDeclare, onClose }) {
  const [selectedTrump, setSelectedTrump] = React.useState('none');

  const handleSubmit = (e) => {
    e.preventDefault();
    onDeclare(selectedTrump);
  };

  return (
    <div className="modal-overlay">
      <div className="modal trump-modal">
        <div className="modal-header">
          <h2>Declare Trump</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="trump-options">
              <button
                type="button"
                className={`trump-button ${selectedTrump === 'none' ? 'selected' : ''}`}
                onClick={() => setSelectedTrump('none')}
              >
                <div className="no-trump-icon">🚫</div>
                <span>No Trump</span>
              </button>
              
              {['spades', 'hearts', 'diamonds', 'clubs'].map(suit => (
                <button
                  key={suit}
                  type="button"
                  className={`trump-button ${selectedTrump === suit ? 'selected' : ''}`}
                  onClick={() => setSelectedTrump(suit)}
                >
                  <span className={`suit-icon ${suit}`}></span>
                  <span>{suit.charAt(0).toUpperCase() + suit.slice(1)}</span>
                </button>
              ))}
            </div>
            
            <div className="modal-actions">
              <button type="submit" className="submit-button">
                Declare Trump
              </button>
              <button type="button" className="cancel-button" onClick={onClose}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default TrumpModal;
