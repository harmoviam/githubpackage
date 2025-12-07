import React, { useEffect, useRef } from 'react';
import { initializeGoogleAuth, renderGoogleButton } from '../utils/googleAuth';

const GoogleSignInButton = ({ onSuccess, onError, text = 'Continue with Google' }) => {
  const buttonIdRef = useRef(`google-signin-${Date.now()}-${Math.random()}`);
  const googleClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!googleClientId) {
      console.warn('REACT_APP_GOOGLE_CLIENT_ID is not set. Google Sign-In will not work.');
      return;
    }

    const initAndRender = async () => {
      try {
        await initializeGoogleAuth();
        
        const element = document.getElementById(buttonIdRef.current);
        if (element) {
          renderGoogleButton(
            buttonIdRef.current,
            googleClientId,
            onSuccess,
            onError
          );
        }
      } catch (error) {
        console.error('Failed to initialize Google Auth:', error);
        if (onError) {
          onError(error);
        }
      }
    };

    // Small delay to ensure DOM is ready
    const timer = setTimeout(initAndRender, 100);
    return () => clearTimeout(timer);
  }, [googleClientId, onSuccess, onError]);

  if (!googleClientId) {
    return (
      <button 
        type="button" 
        className="btn btn-outline btn-block"
        disabled
        style={{ opacity: 0.5 }}
      >
        <i className="fab fa-google"></i>
        {text} (Not Configured)
      </button>
    );
  }

  return (
    <div 
      id={buttonIdRef.current}
      style={{ width: '100%', minHeight: '40px' }}
    />
  );
};

export default GoogleSignInButton;

