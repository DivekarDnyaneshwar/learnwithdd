// ============================================================
// Payment Gateway - API Keys Page
// Path: /pages/payment/api-keys.jsx
// Protected page (Merchant)
// Features:
// - View API keys
// - Regenerate keys
// ============================================================

import { useEffect, useState } from 'react';
import PaymentLayout           from '../../components/PaymentLayout';

export default function ApiKeysPage() {

  const [apiKey, setApiKey]       = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [loading, setLoading]     = useState(true);
  const [message, setMessage]     = useState('');

  // ── Load keys ───────────────────────────────────────────
  useEffect(() => {
    loadKeys();
  }, []);

  function loadKeys() {
    // Simulated keys (no backend)
    setApiKey('pk_test_123456789');
    setSecretKey('sk_test_987654321');
    setLoading(false);
  }

  // ── Regenerate keys ─────────────────────────────────────
  function regenerateKeys() {

    const newApiKey    = 'pk_test_' + Math.random().toString(36).substring(2, 10);
    const newSecretKey = 'sk_test_' + Math.random().toString(36).substring(2, 10);

    setApiKey(newApiKey);
    setSecretKey(newSecretKey);

    setMessage('API keys regenerated successfully');
  }

  // ── Copy helper ─────────────────────────────────────────
  function copyToClipboard(value) {
    navigator.clipboard.writeText(value);
    setMessage('Copied to clipboard');
  }

  if (loading) {
    return (
      <PaymentLayout>
        <div>Loading API keys...</div>
      </PaymentLayout>
    );
  }

  return (
    <PaymentLayout>

      <h1>API Keys</h1>

      {/* Keys Display */}
      <div style={boxStyle}>

        <div style={fieldStyle}>
          <label>Public Key</label>
          <div style={keyBox}>
            {apiKey}
          </div>
          <button onClick={() => copyToClipboard(apiKey)}>
            Copy
          </button>
        </div>

        <div style={fieldStyle}>
          <label>Secret Key</label>
          <div style={keyBox}>
            {secretKey}
          </div>
          <button onClick={() => copyToClipboard(secretKey)}>
            Copy
          </button>
        </div>

        <div style={{ marginTop: 20 }}>
          <button onClick={regenerateKeys}>
            Regenerate Keys
          </button>
        </div>

        {message && (
          <div style={{ marginTop: 10, color: 'green' }}>
            {message}
          </div>
        )}

      </div>

      {/* QA Bug */}
      <div style={bugStyle}>
        BUG: Keys are generated on frontend, no backend validation, keys not persisted
      </div>

    </PaymentLayout>
  );
}

// ── Styles ────────────────────────────────────────────────
const boxStyle = {
  background: '#fff',
  padding: 20,
  border: '1px solid #e5e7eb',
  borderRadius: 10,
  maxWidth: 600
};

const fieldStyle = {
  marginBottom: 20
};

const keyBox = {
  padding: 10,
  background: '#f3f4f6',
  border: '1px solid #ddd',
  borderRadius: 6,
  marginTop: 5,
  marginBottom: 5,
  wordBreak: 'break-all'
};

const bugStyle = {
  marginTop: 20,
  padding: 10,
  background: '#fef9c3',
  border: '1px solid #fde047'
};