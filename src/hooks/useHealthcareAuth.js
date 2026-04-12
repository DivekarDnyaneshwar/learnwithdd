// ============================================================
// Healthcare Auth Hook
// Used by every protected page
// Checks session, verifies token, checks role permissions
// ============================================================

import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { canAccess } from '../lib/hcPermissions';

export default function useHealthcareAuth(requiredPage) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [user, setUser]         = useState(null);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      const token    = sessionStorage.getItem('qalab_hc_token');
      const userData = sessionStorage.getItem('qalab_hc_user');

      // No token — redirect to login
      if (!token || !userData) {
        router.replace('/healthcare/login');
        return;
      }

      let parsedUser = null;
      try {
        parsedUser = JSON.parse(userData);
      } catch {
        sessionStorage.clear();
        router.replace('/healthcare/login');
        return;
      }

      // Verify token with API
      try {
        const res = await fetch('/api/healthcare/auth/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });
        const data = await res.json();

        if (!data.success) {
          // Token invalid or expired
          sessionStorage.removeItem('qalab_hc_token');
          sessionStorage.removeItem('qalab_hc_user');
          router.replace('/healthcare/login?reason=session_expired');
          return;
        }

        // Token valid — check role permission for this page
        if (requiredPage && !canAccess(parsedUser.role, requiredPage)) {
          setAccessDenied(true);
          setUser(parsedUser);
          setChecking(false);
          return;
        }

        setUser(parsedUser);
        setChecking(false);

      } catch (err) {
        // Network error — allow access using local data
        if (requiredPage && !canAccess(parsedUser.role, requiredPage)) {
          setAccessDenied(true);
        }
        setUser(parsedUser);
        setChecking(false);
      }
    }

    checkAuth();
  }, []);

  return { checking, user, accessDenied };
}