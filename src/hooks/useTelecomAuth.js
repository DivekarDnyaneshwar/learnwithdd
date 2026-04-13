import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export default function useTelecomAuth() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [agent, setAgent] = useState(null);

  useEffect(() => {
    const token = sessionStorage.getItem('learnwithdd_telecom_token');
    const userData = sessionStorage.getItem('learnwithdd_telecom_user');

    if (!token || !userData) {
      router.replace('/telecom/login');
      return;
    }

    // Verify token with API
    fetch('/api/telecom/auth/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(r => r.json())
      .then(data => {
        if (!data.success) {
          sessionStorage.removeItem('learnwithdd_telecom_token');
          sessionStorage.removeItem('learnwithdd_telecom_user');
          router.replace('/telecom/login');
        } else {
          setAgent(JSON.parse(userData));
          setChecking(false);
        }
      })
      .catch(() => {
        // If API fails fall back to local token check
        setAgent(JSON.parse(userData));
        setChecking(false);
      });
  }, []);

  return { checking, agent };
}