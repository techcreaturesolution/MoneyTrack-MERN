import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { trackEvent } from '../lib/analytics';
import LoginView from '../components/LoginView';

export default function LoginPage({ onSessionChange }) {
  const navigate = useNavigate();
  const [authConfig, setAuthConfig] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function initLogin() {
      try {
        const cfgPromise = api.get('/auth/config').catch(() => ({ data: null }));
        const token = localStorage.getItem('moneytrack_token');
        if (token) {
          try {
            await api.get('/auth/me');
            if (!cancelled) {
              onSessionChange(true);
              navigate('/dashboard/', { replace: true });
              return;
            }
          } catch (err) {
            if (err?.response?.status === 401 || err?.response?.status === 403) {
              localStorage.removeItem('moneytrack_token');
              onSessionChange(false);
            }
          }
        }
        const cfgRes = await cfgPromise;
        if (!cancelled && cfgRes?.data) {
          setAuthConfig(cfgRes.data);
        }
      } finally {
        if (!cancelled) setChecking(false);
      }
    }
    initLogin();
    return () => {
      cancelled = true;
    };
  }, [navigate, onSessionChange]);

  function handleLoginSuccess(token, _loggedInUser, meta = {}) {
    localStorage.setItem('moneytrack_token', token);
    onSessionChange(true);
    if (meta.isNewUser) {
      trackEvent('sign_up', {
        method: meta.method || 'google',
        account_type: 'gmail',
      });
    } else {
      trackEvent('login', {
        method: meta.method || 'google',
      });
    }
    navigate('/dashboard/', { replace: true });
  }

  if (checking) {
    return (
      <div className="min-h-screen bg-[#162032] text-white flex items-center justify-center text-sm font-bold">
        Loading MoneySaving4U...
      </div>
    );
  }

  return <LoginView authConfig={authConfig} onLoginSuccess={handleLoginSuccess} />;
}
