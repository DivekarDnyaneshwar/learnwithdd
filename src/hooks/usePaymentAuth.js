import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export default function usePaymentAuth() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token    = sessionStorage.getItem('pg_token');
    const userData = sessionStorage.getItem('pg_user');

    if (!token || !userData) {
      router.replace('/payments/login');
      return;
    }

    fetch('/api/payments/auth/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
    })
      .then(r => r.json())
      .then(data => {
        if (!data.success) {
          sessionStorage.removeItem('pg_token');
          sessionStorage.removeItem('pg_user');
          router.replace('/payments/login');
        } else {
          setUser(JSON.parse(userData));
          setChecking(false);
        }
      })
      .catch(() => {
        setUser(JSON.parse(userData));
        setChecking(false);
      });
  }, []);

  return { checking, user };
}