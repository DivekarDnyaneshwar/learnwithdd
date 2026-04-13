// ============================================================
// E-Commerce Auth Hook
// Used by every protected ecommerce page
// Checks session, verifies token, enforces role permissions
// SSR-safe — never accesses sessionStorage on server
// ============================================================

import { useEffect, useState } from 'react';
import { useRouter }           from 'next/router';
import { ecCanAccess }         from '../lib/ecPermissions';

export default function useEcommerceAuth(requiredPage) {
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
        token    = sessionStorage.getItem('learnwithdd_ec_token');
        userData = sessionStorage.getItem('learnwithdd_ec_user');
      } catch {
        router.replace('/ecommerce/login');
        return;
      }

      // No token — redirect to login
      if (!token || !userData) {
        router.replace('/ecommerce/login');
        return;
      }

      // Parse user safely
      let parsedUser = null;
      try {
        parsedUser = JSON.parse(userData);
      } catch {
        sessionStorage.removeItem('learnwithdd_ec_token');
        sessionStorage.removeItem('learnwithdd_ec_user');
        router.replace('/ecommerce/login');
        return;
      }

      // Verify token with API
      try {
        const res  = await fetch('/api/ecommerce/auth/verify', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ token }),
        });
        const data = await res.json();

        if (!data.success) {
          // Token invalid or expired
          sessionStorage.removeItem('learnwithdd_ec_token');
          sessionStorage.removeItem('learnwithdd_ec_user');
          router.replace('/ecommerce/login?reason=session_expired');
          return;
        }

        // Update user data from server response
        parsedUser = {
          ...parsedUser,
          ...data.data,
        };

      } catch {
        // Network error — trust local session data
        // This allows offline usage
      }

      // Check role permission for this page
      if (requiredPage && !ecCanAccess(parsedUser.role, requiredPage)) {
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