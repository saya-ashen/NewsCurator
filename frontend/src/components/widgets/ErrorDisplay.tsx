import React, { useState } from 'react';
import { VscError } from 'react-icons/vsc';
import './ErrorDisplay.css';

interface ErrorDisplayProps {
  error: {
    message: string;
    stack?: string;
  };
  title?: string;
}

export function ErrorDisplay({
  error,
  title = 'An Unexpected Error Occurred',
}: ErrorDisplayProps) {
  const [isDetailsVisible, setIsDetailsVisible] = useState(false);

  const toggleDetails = () => {
    setIsDetailsVisible(!isDetailsVisible);
  };

  return (
    <div className="error-container">
      <div className="error-header">
        <VscError className="error-icon" />
        <h3 className="error-title">{title}</h3>
      </div>
      <p className="error-message">{error.message}</p>
      {error.stack && (
        <div className="error-details-container">
          <button onClick={toggleDetails} className="details-toggle-button">
            {isDetailsVisible ? 'Hide Details' : 'Show Details'}
          </button>
          {isDetailsVisible && (
            <pre className="error-stack-trace">{error.stack}</pre>
          )}
        </div>
      )}
    </div>
  );
}
