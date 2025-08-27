import React from 'react';
import './JokerModal.css';

function JokerModal({ card, onAction, onClose, isPrePlay }) {
  const [selectedAction, setSelectedAction] = React.useState('ordinary');
  const [selectedSuit, setSelectedSuit] = React.useState('spades');
  const [selectedType, setSelectedType] = React.useState('high');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (selectedAction === 'ordinary') {
      onAction('ordinary');
    } else if (selectedAction === 'take') {
      onAction('take');
    } else {
      onAction(selectedAction, selectedSuit, selectedType);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal joker-modal">
        <div className="modal-header">
          <h2>Play Joker</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          <div className="joker-preview">
            <div className={`joker-card ${card.value}`}>
              <div className="joker-content">
                <span className="joker-text">JOKER</span>
                <span className="joker-color">{card.value.toUpperCase()}</span>
              </div>
            </div>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Action</label>
              <div className="joker-actions">
                <button
                  type="button"
                  className={`action-button ${selectedAction === 'ordinary' ? 'selected' : ''}`}
                  onClick={() => setSelectedAction('ordinary')}
                >
                  Play as Ordinary
                </button>
                
                {isPrePlay ? (
                  <>
                    <button
                      type="button"
                      className={`action-button ${selectedAction === 'need' ? 'selected' : ''}`}
                      onClick={() => setSelectedAction('need')}
                    >
                      I Need a Card
                    </button>
                    <button
                      type="button"
                      className={`action-button ${selectedAction === 'give' ? 'selected' : ''}`}
                      onClick={() => setSelectedAction('give')}
                    >
                      I Am Giving
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className={`action-button ${selectedAction === 'take' ? 'selected' : ''}`}
                      onClick={() => setSelectedAction('take')}
                    >
                      Take
                    </button>
                    <button
                      type="button"
                      className={`action-button ${selectedAction === 'give' ? 'selected' : ''}`}
                      onClick={() => setSelectedAction('give')}
                    >
                      Give
                    </button>
                  </>
                )}
              </div>
            </div>
            
            {(selectedAction === 'need' || selectedAction === 'give') && (
              <>
                <div className="form-group">
                  <label>Suit</label>
                  <div className="suit-options">
                    {['spades', 'hearts', 'diamonds', 'clubs'].map(suit => (
                      <button
                        key={suit}
                        type="button"
                        className={`suit-button ${selectedSuit === suit ? 'selected' : ''}`}
                        onClick={() => setSelectedSuit(suit)}
                      >
                        <span className={`suit-icon ${suit}`}></span>
                        {suit.charAt(0).toUpperCase() + suit.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="form-group">
                  <label>Type</label>
                  <div className="type-options">
                    {['high', 'low', 'any'].map(type => (
                      <button
                        key={type}
                        type="button"
                        className={`type-button ${selectedType === type ? 'selected' : ''}`}
                        onClick={() => setSelectedType(type)}
                      >
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
            
            <div className="modal-actions">
              <button type="submit" className="submit-button">
                Play Joker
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

export default JokerModal;
