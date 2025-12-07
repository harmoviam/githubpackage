// Google OAuth utility functions
// This uses Google's Identity Services library (loaded via script tag)

let googleAuthInitialized = false;

// Initialize Google OAuth
export function initializeGoogleAuth() {
  if (googleAuthInitialized) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    // Check if script is already loaded
    if (window.google && window.google.accounts) {
      googleAuthInitialized = true;
      resolve();
      return;
    }

    // Load Google Identity Services script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      googleAuthInitialized = true;
      resolve();
    };
    script.onerror = () => {
      reject(new Error('Failed to load Google Identity Services'));
    };
    document.head.appendChild(script);
  });
}

// Sign in with Google
export function signInWithGoogle(clientId, callback) {
  if (!window.google || !window.google.accounts) {
    return Promise.reject(new Error('Google Identity Services not loaded'));
  }

  return new Promise((resolve, reject) => {
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response) => {
        if (response.credential) {
          resolve(response.credential);
        } else {
          reject(new Error('Google sign-in failed'));
        }
      },
    });

    window.google.accounts.id.prompt((notification) => {
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
        // Fallback: render button
        if (callback) {
          callback();
        }
      }
    });
  });
}

// Render Google Sign-In button
export function renderGoogleButton(elementId, clientId, onSuccess, onError) {
  if (!window.google || !window.google.accounts) {
    console.error('Google Identity Services not loaded');
    if (onError) onError(new Error('Google Identity Services not loaded'));
    return;
  }

  window.google.accounts.id.initialize({
    client_id: clientId,
    callback: async (response) => {
      try {
        if (response.credential) {
          await onSuccess(response.credential);
        } else {
          if (onError) onError(new Error('No credential received'));
        }
      } catch (error) {
        if (onError) onError(error);
      }
    },
  });

  window.google.accounts.id.renderButton(
    document.getElementById(elementId),
    {
      theme: 'outline',
      size: 'large',
      width: '100%',
      text: 'signin_with',
      locale: 'en',
    }
  );
}

