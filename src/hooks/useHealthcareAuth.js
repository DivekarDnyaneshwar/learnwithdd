import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { canAccess } from '../lib/hcPermissions';

export default function useHealthcareAuth(requiredPage) {
  const router = useRouter();
  const [checking, setChecking]         = useState(true);
  const [user, setUser]                 = useState(null);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    // sessionStorage is only available in the browser
    // Never run this on the server
    if (typeof window === 'undefined') return;

    async function checkAuth() {
      let token    = null;
      let userData = null;

      try {
        token    = sessionStorage.getItem('learnwithdd_hc_token');
        userData = sessionStorage.getItem('learnwithdd_hc_user');
      } catch {
        router.replace('/healthcare/login');
        return;
      }

      // No token — send to login
      if (!token || !userData) {
        router.replace('/healthcare/login');
        return;
      }

      // Parse user safely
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
        const res  = await fetch('/api/healthcare/auth/verify', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ token }),
        });
        const data = await res.json();

        if (!data.success) {
          sessionStorage.removeItem('learnwithdd_hc_token');
          sessionStorage.removeItem('learnwithdd_hc_user');
          router.replace('/healthcare/login?reason=session_expired');
          return;
        }
      } catch {
        // Network error — trust local token
      }

      // Check role permission
      if (requiredPage && !canAccess(parsedUser.role, requiredPage)) {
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