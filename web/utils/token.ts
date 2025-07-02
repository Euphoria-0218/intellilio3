// Constants
const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

// SessionStorage for access token
function storeAccessToken(token: string): void {
  try {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
  } catch {

    // Fallback to memory storage if sessionStorage is full/not available
    if (typeof window !== 'undefined') {
      (window as any).__tempAccessToken = token;
    }
  }
}

function getAccessToken(): string | null {
  try {
    // Check sessionStorage first
    const token = sessionStorage.getItem(ACCESS_TOKEN_KEY);
    if (token) return token;
    
    // Fallback to memory storage if sessionStorage is empty
    if (typeof window !== 'undefined' && (window as any).__tempAccessToken) {
      return (window as any).__tempAccessToken;
    }
    
    return null;
  } catch  {
    return null;
  }
}

function hasAccessToken(): boolean {
  return getAccessToken() !== null;
}

function removeAccessToken(): void {
  try {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    // Also clear memory fallback
    if (typeof window !== 'undefined') {
      (window as any).__tempAccessToken = undefined;
    }
  } catch {
  }
}

// localStorage remains for refresh token (longer-lived)
function storeRefreshToken(token: string): void {
  try {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  } catch {
  }
}

function getRefreshToken(): string | null {
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  } catch  {
    return null;
  }
}

function hasRefreshToken(): boolean {
  return getRefreshToken() !== null;
}

function removeRefreshToken(): void {
  try {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  } catch {
  }
}

// Utility to clear all auth tokens
function clearAllTokens(): void {
  removeAccessToken();
  removeRefreshToken();
}

export {
  storeAccessToken,
  getAccessToken,
  hasAccessToken,
  removeAccessToken,
  storeRefreshToken,
  getRefreshToken,
  hasRefreshToken,
  removeRefreshToken,
  clearAllTokens
};