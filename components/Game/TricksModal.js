import React from 'react';
import './TricksModal.css';

function TricksModal({ onDeclare, onClose, cardsPerPlayer }) {
  const [selectedTricks, setSelectedTricks] = React.useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    onDeclare(selectedTricks);
  };

  const getTrickOptions = () => {
    const options = [];
    
   
    options.push({ value: null, label: 'PASS' });
    
  
    const maxTricks = Math.min(cardsPerPlayer, 9);
    for (let i = 1; i <= maxTricks; i++) {
      options.push({ value: i, label: i.toString() });
    }
    
    return options;
  };

  return (
    <div className="modal-overlay">
      <div className="modal tricks-modal">
        <div className="modal-header">
          <h2>Declare Tricks</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="tricks-info">
              <p>Cards per player: {cardsPerPlayer}</p>
              <p>How many tricks will you take?</p>
            </div>
            
            <div className="tricks-options">
              {getTrickOptions().map(option => (
                <button
                  key={option.value ?? 'pass'}
                  type="button"
                  className={`trick-button ${selectedTricks === option.value ? 'selected' : ''}`}
                  onClick={() => setSelectedTricks(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            
            <div className="modal-actions">
              <button 
                type="submit" 
                className="submit-button"
                disabled={selectedTricks === null}
              >
                Declare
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

export default TricksModal;
