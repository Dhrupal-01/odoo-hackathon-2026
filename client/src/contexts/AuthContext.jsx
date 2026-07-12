import { startTransition, useEffect, useRef, useState } from 'react';
import { configureApiClientAuth } from '../services/apiClient';
import AuthContext from './authContextValue';
import {
  clearStoredAuthToken,
  fetchCurrentUser,
  getStoredAuthToken,
  login as loginRequest,
  setStoredAuthToken
} from '../services/authService';

export default function AuthProvider({ children }) {
  const initialToken = getStoredAuthToken();
  const tokenRef = useRef(initialToken);
  const [authState, setAuthState] = useState({
    status: 'loading',
    token: initialToken,
    user: null,
    error: null
  });

  useEffect(() => {
    configureApiClientAuth({
      getToken: () => tokenRef.current,
      onUnauthorized: () => {
        tokenRef.current = null;
        clearStoredAuthToken();

        startTransition(() => {
          setAuthState({
            status: 'unauthenticated',
            token: null,
            user: null,
            error: null
          });
        });

        if (window.location.pathname !== '/login') {
          window.location.assign('/login');
        }
      }
    });
  }, []);

  useEffect(() => {
    let ignore = false;

    async function bootstrapSession() {
      const storedToken = getStoredAuthToken();

      if (!storedToken) {
        if (!ignore) {
          setAuthState({
            status: 'unauthenticated',
            token: null,
            user: null,
            error: null
          });
        }
        return;
      }

      tokenRef.current = storedToken;

      try {
        const response = await fetchCurrentUser();
        if (ignore) {
          return;
        }

        setAuthState({
          status: 'authenticated',
          token: storedToken,
          user: response.data.user,
          error: null
        });
      } catch (error) {
        tokenRef.current = null;
        clearStoredAuthToken();

        if (!ignore) {
          setAuthState({
            status: 'unauthenticated',
            token: null,
            user: null,
            error
          });
        }
      }
    }

    bootstrapSession();

    return () => {
      ignore = true;
    };
  }, []);

  async function login(credentials) {
    startTransition(() => {
      setAuthState(current => ({
        ...current,
        status: 'loading',
        error: null
      }));
    });

    try {
      const response = await loginRequest(credentials);
      const { token, user } = response.data;

      tokenRef.current = token;
      setStoredAuthToken(token);

      setAuthState({
        status: 'authenticated',
        token,
        user,
        error: null
      });

      return { success: true, user };
    } catch (error) {
      tokenRef.current = null;
      clearStoredAuthToken();

      setAuthState({
        status: 'unauthenticated',
        token: null,
        user: null,
        error
      });

      throw error;
    }
  }

  function logout() {
    tokenRef.current = null;
    clearStoredAuthToken();
    setAuthState({
      status: 'unauthenticated',
      token: null,
      user: null,
      error: null
    });
  }

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        isAuthenticated: authState.status === 'authenticated',
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
