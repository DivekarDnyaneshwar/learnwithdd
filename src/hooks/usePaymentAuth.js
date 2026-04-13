// ============================================================
// Payment Gateway Auth Hook
// Used by every protected payment page
// Checks session, verifies token, enforces role permissions
// SSR-safe — never accesses sessionStorage on server
// ============================================================

import { useEffect, useState } from 'react';
import { useRouter }           from 'next/router';
import { pgCanAccess }         from '../lib/pgPermissions';

export default function usePaymentAuth(requiredPage) {
  const router = useRouter();

  const [checking,     setChecking]     = useState(true);
  const [user,         setUser]         = useState(null);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    // Guard: never run on server
    if (typeof window === 'undefined') return;

    async function checkAuth() {
      let token    = null;
      let userData = null;

      // Safely read from sessionStorage
      try {
        token    = sessionStorage.getItem('learnwithdd_pg_token');
        userData = sessionStorage.getItem('learnwithdd_pg_user');
      } catch {
        router.replace('/payment/login');
        return;
      }

      // No token — redirect to login
      if (!token || !userData) {
        router.replace('/payment/login');
        return;
      }

      // Parse user safely
      let parsedUser = null;
      try {
        parsedUser = JSON.parse(userData);
      } catch {
        sessionStorage.removeItem('learnwithdd_pg_token');
        sessionStorage.removeItem('learnwithdd_pg_user');
        router.replace('/payment/login');
        return;
      }

      // Verify token with API
      try {
        const res  = await fetch('/api/payment/auth/verify', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ token }),
        });
        const data = await res.json();

        if (!data.success) {
          sessionStorage.removeItem('learnwithdd_pg_token');
          sessionStorage.removeItem('learnwithdd_pg_user');
          router.replace('/payment/login?reason=session_expired');
          return;
        }

        // Update user data from server
        parsedUser = { ...parsedUser, ...data.data };

      } catch {
        // Network error — trust local session
      }

      // Check role permission for this page
      if (requiredPage && !pgCanAccess(parsedUser.role, requiredPage)) {
        setAccessDenied(true);
        setUser(parsedUser);
        setChecking(false);
        return;
      }

      setUser(parsedUser);
      setChecking(false);
    }

    checkAuth();
  }, []);

  return { checking, user, accessDenied };
}