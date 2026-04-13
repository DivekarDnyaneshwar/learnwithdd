// ============================================================
// Payment Gateway API Keys Page
// Merchant only — view, generate, revoke API keys
// BUG: full secret key exposed in detail view — intentional
// ============================================================

import { useState, useEffect } from 'react';
import Head                    from 'next/head';
import PaymentLayout           from '../../components/PaymentLayout';
import { pgApi }               from '../../lib/pgApiClient';

const TEAL = '#0f766e';

// ── Key type badge ─────────────────────────────────────────
function KeyTypeBadge({ keyType }) {
  return (
    <span style={{
      fontSize:     '0.7rem',
      fontWeight:   700,
      padding:      '2px 8px',
      borderRadius: '20px',
      background:   keyType === 'live' ? '#fce7f3' : '#eef2ff',
      color:        keyType === 'live' ? '#9d174d'  : '#4f46e5',
      textTransform:'uppercase',
    }}>
      {keyType === 'live' ? '🔴 Live' : '🔵 Test'}
    </span>
  );
}

// ── Status badge ───────────────────────────────────────────
function KeyStatusBadge({ status }) {
  return (
    <span style={{
      fontSize:     '0.7rem',
      fontWeight:   600,
      padding:      '2px 8px',
      borderRadius: '20px',
      background:   status === 'active'
        ? 'var(--green-lt)'
        : 'var(--bg)',
      color:        status === 'active'
        ? 'var(--green)'
        : 'var(--text3)',
      textTransform:'capitalize',
    }}>
      {status === 'active' ? '✓ Active' : '✕ Revoked'}
    </span>
  );
}

// ── Generate Key Modal ─────────────────────────────────────
function GenerateKeyModal({ onSuccess, onClose }) {
  const [name,        setName]        = useState('');
  const [keyType,     setKeyType]     = useState('test');
  const [permissions, setPermissions] = useState([
    'payment.create',
    'payment.read',
  ]);
  const [errors,  setErrors]  = useState({});
  const [loading, setLoading] = useState(false);
  const [alert,   setAlert]   = useState('');

  const ALL_PERMISSIONS = [
    { id: 'payment.create',  label: 'Create Payments',      desc: 'Initiate new payment transactions'  },
    { id: 'payment.read',    label: 'Read Payments',        desc: 'View transaction history and details'},
    { id: 'refund.create',   label: 'Create Refunds',       desc: 'Request refunds for transactions'   },
    { id: 'settlement.read', label: 'Read Settlements',     desc: 'View settlement information'        },
    { id: 'webhook.manage',  label: 'Manage Webhooks',      desc: 'Configure webhook endpoints'        },
  ];

  function togglePermission(perm) {
    setPermissions(prev =>
      prev.includes(perm)
        ? prev.filter(p => p !== perm)
        : [...prev, perm]
    );
    if (errors.permissions) {
      setErrors({ ...errors, permissions: '' });
    }
  }

  async function submit() {
    setErrors({});
    setAlert('');

    const e = {};
    if (!name.trim()) e.name = 'Key name is required.';
    else if (name.trim().length < 3) e.name = 'Name must be at least 3 characters.';
    else if (name.trim().length > 50) e.name = 'Name cannot exceed 50 characters.';
    if (permissions.length === 0) e.permissions = 'Select at least one permission.';

    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setLoading(true);
    const { ok, data } = await pgApi.generateApiKey({
      name:        name.trim(),
      keyType,
      permissions,
    });
    setLoading(false);

    if (!ok) {
      if (data.errors?.length > 0) {
        const apiErrors = {};
        data.errors.forEach(err => { apiErrors[err.field] = err.message; });
        setErrors(apiErrors);
      } else {
        setAlert(data.message);
      }
      return;
    }

    onSuccess(data.data);
  }

  const inp = field => ({
    width:        '100%',
    padding:      '9px 12px',
    fontFamily:   "'Inter', sans-serif",
    fontSize:     '0.875rem',
    color:        'var(--text)',
    border:       `1.5px solid ${errors[field] ? 'var(--red)' : 'var(--border2)'}`,
    borderRadius: '8px',
    background:   'var(--white)',
    outline:      'none',
  });

  const FE = ({ field }) => errors[field] ? (
    <div style={{ fontSize: '0.72rem', color: 'var(--red)', marginTop: '3px' }}>
      ⚠ {errors[field]}
    </div>
  ) : null;

  return (
    <div style={{
      position:       'fixed',
      inset:          0,
      background:     'rgba(0,0,0,0.5)',
      zIndex:         1000,
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'center',
      padding:        '20px',
    }}>
      <div style={{
        background:   'var(--white)',
        borderRadius: '14px',
        padding:      '28px',
        width:        '100%',
        maxWidth:     '520px',
        maxHeight:    '90vh',
        overflow:     'auto',
      }}>
        <div style={{
          display:        'flex',
          justifyContent: 'space-between',
          alignItems:     'center',
          marginBottom:   '20px',
        }}>
          <h2 style={{
            fontSize:  '1.05rem',
            fontWeight:700,
            color:     'var(--text)',
          }}>
            Generate New API Key
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border:     'none',
              fontSize:   '1.2rem',
              cursor:     'pointer',
              color:      'var(--text3)',
            }}
          >
            ✕
          </button>
        </div>

        {alert && (
          <div style={{
            padding:      '8px 12px',
            borderRadius: '7px',
            background:   'var(--red-lt)',
            color:        'var(--red)',
            border:       '1px solid #fecaca',
            fontSize:     '0.82rem',
            marginBottom: '14px',
          }}>
            ⚠ {alert}
          </div>
        )}

        {/* Key name */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{
            display:      'block',
            fontSize:     '0.82rem',
            fontWeight:   600,
            color:        'var(--text)',
            marginBottom: '5px',
          }}>
            Key Name <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <input
            data-testid="input-key-name"
            type="text"
            placeholder="e.g. Production Key, Mobile App Key"
            value={name}
            onChange={e => {
              setName(e.target.value);
              if (errors.name) setErrors({ ...errors, name: '' });
            }}
            style={inp('name')}
          />
          <FE field="name" />
        </div>

        {/* Key type */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{
            display:      'block',
            fontSize:     '0.82rem',
            fontWeight:   600,
            color:        'var(--text)',
            marginBottom: '8px',
          }}>
            Key Type
          </label>
          <div style={{ display: 'flex', gap: '10px' }}>
            {[
              {
                id:   'test',
                icon: '🔵',
                label:'Test Key',
                desc: 'For development and testing',
                bg:   '#eef2ff',
                color:'#4f46e5',
              },
              {
                id:   'live',
                icon: '🔴',
                label:'Live Key',
                desc: 'For production use',
                bg:   '#fce7f3',
                color:'#9d174d',
              },
            ].map(type => (
              <button
                key={type.id}
                data-testid={`type-${type.id}`}
                onClick={() => setKeyType(type.id)}
                style={{
                  flex:         1,
                  padding:      '12px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.82rem',
                  background:   keyType === type.id ? type.bg : 'var(--white)',
                  color:        keyType === type.id ? type.color : 'var(--text2)',
                  border:       `1.5px solid ${keyType === type.id ? type.color : 'var(--border2)'}`,
                  borderRadius: '8px',
                  cursor:       'pointer',
                  textAlign:    'left',
                  transition:   'all 0.15s',
                }}
              >
                <div style={{
                  fontSize:     '1.2rem',
                  marginBottom: '4px',
                }}>
                  {type.icon}
                </div>
                <div style={{ fontWeight: 700, marginBottom: '2px' }}>
                  {type.label}
                </div>
                <div style={{ fontSize: '0.72rem', opacity: 0.75 }}>
                  {type.desc}
                </div>
              </button>
            ))}
          </div>

          {keyType === 'live' && (
            <div style={{
              marginTop:    '8px',
              padding:      '8px 12px',
              background:   '#fef9c3',
              border:       '1px solid #fde047',
              borderRadius: '6px',
              fontSize:     '0.75rem',
              color:        '#854d0e',
            }}>
              ⚠ Live keys process real payments. Keep your secret key secure.
            </div>
          )}
        </div>

        {/* Permissions */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display:      'block',
            fontSize:     '0.82rem',
            fontWeight:   600,
            color:        'var(--text)',
            marginBottom: '8px',
          }}>
            Permissions <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <div style={{
            display:       'flex',
            flexDirection: 'column',
            gap:           '6px',
          }}>
            {ALL_PERMISSIONS.map(perm => (
              <div
                key={perm.id}
                onClick={() => togglePermission(perm.id)}
                style={{
                  display:      'flex',
                  alignItems:   'center',
                  gap:          '10px',
                  padding:      '10px 12px',
                  borderRadius: '8px',
                  cursor:       'pointer',
                  background:   permissions.includes(perm.id)
                    ? '#f0fdfa'
                    : 'var(--bg)',
                  border:       `1.5px solid ${
                    permissions.includes(perm.id)
                      ? '#ccfbf1'
                      : 'var(--border)'
                  }`,
                  transition:   'all 0.15s',
                }}
              >
                <div style={{
                  width:          '18px',
                  height:         '18px',
                  borderRadius:   '4px',
                  border:         `2px solid ${
                    permissions.includes(perm.id)
                      ? TEAL
                      : 'var(--border2)'
                  }`,
                  background:     permissions.includes(perm.id)
                    ? TEAL
                    : 'var(--white)',
                  display:        'flex',
                  alignItems:     'center',
                  justifyContent: 'center',
                  fontSize:       '0.65rem',
                  color:          '#fff',
                  flexShrink:     0,
                  transition:     'all 0.15s',
                }}>
                  {permissions.includes(perm.id) && '✓'}
                </div>
                <div>
                  <div style={{
                    fontSize:  '0.82rem',
                    fontWeight:600,
                    color:     'var(--text)',
                  }}>
                    {perm.label}
                  </div>
                  <div style={{
                    fontSize: '0.72rem',
                    color:    'var(--text3)',
                  }}>
                    {perm.desc}
                  </div>
                </div>
                <code style={{
                  marginLeft:   'auto',
                  fontSize:     '0.65rem',
                  fontFamily:   "'JetBrains Mono', monospace",
                  color:        'var(--text3)',
                  background:   'var(--bg)',
                  padding:      '2px 6px',
                  borderRadius: '4px',
                  flexShrink:   0,
                }}>
                  {perm.id}
                </code>
              </div>
            ))}
          </div>
          <FE field="permissions" />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            data-testid="btn-generate"
            onClick={submit}
            disabled={loading}
            style={{
              flex:         1,
              padding:      '10px',
              fontFamily:   "'Inter', sans-serif",
              fontSize:     '0.875rem',
              fontWeight:   600,
              background:   loading ? '#5eead4' : TEAL,
              color:        '#fff',
              border:       'none',
              borderRadius: '8px',
              cursor:       loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Generating...' : 'Generate API Key'}
          </button>
          <button
            onClick={onClose}
            style={{
              flex:         1,
              padding:      '10px',
              fontFamily:   "'Inter', sans-serif",
              fontSize:     '0.875rem',
              fontWeight:   600,
              background:   'var(--bg)',
              color:        'var(--text2)',
              border:       '1.5px solid var(--border2)',
              borderRadius: '8px',
              cursor:       'pointer',
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ── New key reveal modal ───────────────────────────────────
function NewKeyReveal({ keyData, onClose }) {
  const [copied, setCopied] = useState({});

  function copyToClipboard(text, field) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied({ ...copied, [field]: true });
      setTimeout(() => setCopied(prev => ({ ...prev, [field]: false })), 2000);
    });
  }

  const KeyRow = ({ label, value, field }) => (
    <div style={{ marginBottom: '12px' }}>
      <label style={{
        display:      'block',
        fontSize:     '0.75rem',
        fontWeight:   600,
        color:        'var(--text3)',
        textTransform:'uppercase',
        letterSpacing:'0.4px',
        marginBottom: '5px',
      }}>
        {label}
      </label>
      <div style={{
        display:      'flex',
        alignItems:   'center',
        gap:          '8px',
      }}>
        <code style={{
          flex:         1,
          padding:      '8px 12px',
          fontFamily:   "'JetBrains Mono', monospace",
          fontSize:     '0.78rem',
          color:        'var(--text)',
          background:   'var(--bg)',
          borderRadius: '7px',
          border:       '1px solid var(--border)',
          overflow:     'hidden',
          textOverflow: 'ellipsis',
          whiteSpace:   'nowrap',
          display:      'block',
        }}>
          {value}
        </code>
        <button
          onClick={() => copyToClipboard(value, field)}
          style={{
            padding:      '8px 12px',
            fontFamily:   "'Inter', sans-serif",
            fontSize:     '0.75rem',
            fontWeight:   600,
            background:   copied[field] ? 'var(--green-lt)' : '#f0fdfa',
            color:        copied[field] ? 'var(--green)'    : TEAL,
            border:       `1px solid ${copied[field] ? '#bbf7d0' : '#ccfbf1'}`,
            borderRadius: '7px',
            cursor:       'pointer',
            whiteSpace:   'nowrap',
          }}
        >
          {copied[field] ? '✓ Copied' : 'Copy'}
        </button>
      </div>
    </div>
  );

  return (
    <div style={{
      position:       'fixed',
      inset:          0,
      background:     'rgba(0,0,0,0.6)',
      zIndex:         1000,
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'center',
      padding:        '20px',
    }}>
      <div style={{
        background:   'var(--white)',
        borderRadius: '14px',
        padding:      '28px',
        width:        '100%',
        maxWidth:     '540px',
      }}>
        <div style={{
          textAlign:    'center',
          marginBottom: '24px',
        }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🔑</div>
          <h2 style={{
            fontSize:     '1.1rem',
            fontWeight:   700,
            color:        'var(--text)',
            marginBottom: '6px',
          }}>
            API Key Generated Successfully!
          </h2>
          <p style={{
            fontSize:   '0.82rem',
            color:      'var(--text2)',
            lineHeight: 1.5,
          }}>
            Your secret key is shown below. Copy it now — it will never
            be shown in full again.
          </p>
        </div>

        <div style={{
          padding:      '12px 14px',
          background:   'var(--red-lt)',
          border:       '1px solid #fecaca',
          borderRadius: '8px',
          fontSize:     '0.78rem',
          color:        'var(--red)',
          fontWeight:   500,
          marginBottom: '20px',
        }}>
          ⚠ Store your secret key securely. After closing this modal,
          you will only see the first 12 characters.
        </div>

        <div style={{
          background:   'var(--bg)',
          borderRadius: '10px',
          padding:      '16px',
          marginBottom: '20px',
        }}>
          <div style={{
            display:        'flex',
            gap:            '8px',
            marginBottom:   '14px',
          }}>
            <KeyTypeBadge keyType={keyData.keyType} />
            <span style={{
              fontSize:   '0.82rem',
              fontWeight: 600,
              color:      'var(--text)',
              alignSelf:  'center',
            }}>
              {keyData.name}
            </span>
          </div>

          <KeyRow
            label="Public Key"
            value={keyData.publicKey}
            field="publicKey"
          />
          <KeyRow
            label="Secret Key (shown once)"
            value={keyData.secretKey}
            field="secretKey"
          />

          <div style={{ marginTop: '12px' }}>
            <div style={{
              fontSize:      '0.72rem',
              fontWeight:    700,
              color:         'var(--text3)',
              textTransform: 'uppercase',
              letterSpacing: '0.4px',
              marginBottom:  '6px',
            }}>
              Permissions
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {keyData.permissions?.map(p => (
                <code key={p} style={{
                  fontSize:     '0.72rem',
                  fontFamily:   "'JetBrains Mono', monospace",
                  color:        TEAL,
                  background:   '#f0fdfa',
                  padding:      '2px 8px',
                  borderRadius: '4px',
                  border:       '1px solid #ccfbf1',
                }}>
                  {p}
                </code>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          style={{
            width:        '100%',
            padding:      '11px',
            fontFamily:   "'Inter', sans-serif",
            fontSize:     '0.9rem',
            fontWeight:   600,
            background:   TEAL,
            color:        '#fff',
            border:       'none',
            borderRadius: '8px',
            cursor:       'pointer',
          }}
        >
          I've saved my keys — Close
        </button>
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────
export default function ApiKeys() {
  const [keys,        setKeys]        = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [showGenerate,setShowGenerate]= useState(false);
  const [newKey,      setNewKey]      = useState(null);
  const [revoking,    setRevoking]    = useState(null);
  const [alert,       setAlert]       = useState('');
  const [alertType,   setAlertType]   = useState('success');
  const [revealed,    setRevealed]    = useState({});

  useEffect(() => {
    loadKeys();
  }, []);

  async function loadKeys() {
    setLoading(true);
    const { ok, data } = await pgApi.getApiKeys();
    if (ok) setKeys(data.data.keys || []);
    setLoading(false);
  }

  async function handleRevoke(key) {
    setRevoking(key.id);
    const { ok, data } = await pgApi.revokeApiKey(key.id);
    setRevoking(null);

    if (!ok) {
      showAlert(
        data.errors?.[0]?.message || data.message,
        'error'
      );
      return;
    }

    showAlert(
      `API key "${key.name}" has been revoked.`,
      'success'
    );
    loadKeys();
  }

  function showAlert(msg, type = 'success') {
    setAlert(msg);
    setAlertType(type);
    setTimeout(() => setAlert(''), 4000);
  }

  const liveKeys = keys.filter(k => k.keyType === 'live');
  const testKeys = keys.filter(k => k.keyType === 'test');

  const KeyCard = ({ k }) => {
    const isRevealed = revealed[k.id];

    return (
      <div style={{
        background:   k.status === 'revoked' ? 'var(--bg)' : 'var(--white)',
        border:       '1.5px solid var(--border)',
        borderRadius: '12px',
        padding:      '20px',
        opacity:      k.status === 'revoked' ? 0.7 : 1,
      }}>
        {/* Header */}
        <div style={{
          display:        'flex',
          justifyContent: 'space-between',
          alignItems:     'flex-start',
          marginBottom:   '14px',
        }}>
          <div>
            <div style={{
              display:      'flex',
              alignItems:   'center',
              gap:          '8px',
              marginBottom: '4px',
            }}>
              <span style={{
                fontSize:  '0.95rem',
                fontWeight:700,
                color:     'var(--text)',
              }}>
                {k.name}
              </span>
              <KeyTypeBadge keyType={k.keyType} />
              <KeyStatusBadge status={k.status} />
            </div>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize:   '0.68rem',
              color:      'var(--text3)',
            }}>
              {k.id}
            </div>
          </div>

          {k.status === 'active' && (
            <button
              data-testid={`btn-revoke-${k.id}`}
              onClick={() => handleRevoke(k)}
              disabled={revoking === k.id}
              style={{
                padding:      '5px 12px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.75rem',
                fontWeight:   600,
                background:   'var(--red-lt)',
                color:        'var(--red)',
                border:       '1px solid #fecaca',
                borderRadius: '6px',
                cursor:       revoking === k.id
                  ? 'not-allowed'
                  : 'pointer',
                flexShrink:   0,
              }}
            >
              {revoking === k.id ? 'Revoking...' : 'Revoke'}
            </button>
          )}
        </div>

        {/* Bug note */}
        <div style={{
          padding:      '6px 10px',
          background:   '#fef9c3',
          border:       '1px solid #fde047',
          borderRadius: '6px',
          fontSize:     '0.72rem',
          color:        '#854d0e',
          marginBottom: '14px',
        }}>
          <span style={{ fontWeight: 700 }}>⚠ Bug:</span>
          {' '}Clicking "Reveal" exposes the full secret key in the UI.
        </div>

        {/* Keys */}
        <div style={{ marginBottom: '14px' }}>
          {/* Public key */}
          <div style={{ marginBottom: '10px' }}>
            <div style={{
              fontSize:      '0.72rem',
              fontWeight:    600,
              color:         'var(--text3)',
              textTransform: 'uppercase',
              letterSpacing: '0.4px',
              marginBottom:  '4px',
            }}>
              Public Key
            </div>
            <div style={{
              display:      'flex',
              alignItems:   'center',
              gap:          '8px',
            }}>
              <code style={{
                flex:         1,
                padding:      '7px 10px',
                fontFamily:   "'JetBrains Mono', monospace",
                fontSize:     '0.72rem',
                color:        'var(--text2)',
                background:   'var(--bg)',
                borderRadius: '6px',
                border:       '1px solid var(--border)',
                overflow:     'hidden',
                textOverflow: 'ellipsis',
                whiteSpace:   'nowrap',
                display:      'block',
              }}>
                {k.publicKey}
              </code>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(k.publicKey);
                  showAlert('Public key copied!', 'success');
                }}
                style={{
                  padding:      '7px 10px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.72rem',
                  fontWeight:   600,
                  background:   '#f0fdfa',
                  color:        TEAL,
                  border:       '1px solid #ccfbf1',
                  borderRadius: '6px',
                  cursor:       'pointer',
                  whiteSpace:   'nowrap',
                  flexShrink:   0,
                }}
              >
                Copy
              </button>
            </div>
          </div>

          {/* Secret key */}
          <div>
            <div style={{
              fontSize:      '0.72rem',
              fontWeight:    600,
              color:         'var(--text3)',
              textTransform: 'uppercase',
              letterSpacing: '0.4px',
              marginBottom:  '4px',
              display:       'flex',
              alignItems:    'center',
              gap:           '6px',
            }}>
              Secret Key
              <span style={{
                display:      'inline-flex',
                fontSize:     '0.62rem',
                fontWeight:   600,
                padding:      '1px 5px',
                borderRadius: '4px',
                background:   '#fef9c3',
                color:        '#854d0e',
                border:       '1px solid #fde047',
              }}>
                ⚠ Bug
              </span>
            </div>
            <div style={{
              display:    'flex',
              alignItems: 'center',
              gap:        '8px',
            }}>
              <code style={{
                flex:         1,
                padding:      '7px 10px',
                fontFamily:   "'JetBrains Mono', monospace",
                fontSize:     '0.72rem',
                color:        'var(--text2)',
                background:   'var(--bg)',
                borderRadius: '6px',
                border:       '1px solid var(--border)',
                overflow:     'hidden',
                textOverflow: 'ellipsis',
                whiteSpace:   'nowrap',
                display:      'block',
              }}>
                {isRevealed ? k.secretKey : k.secretKey}
              </code>
              <button
                data-testid={`btn-reveal-${k.id}`}
                onClick={() => setRevealed(prev => ({
                  ...prev,
                  [k.id]: !prev[k.id],
                }))}
                style={{
                  padding:      '7px 10px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.72rem',
                  fontWeight:   600,
                  background:   isRevealed ? 'var(--red-lt)' : 'var(--bg)',
                  color:        isRevealed ? 'var(--red)'    : 'var(--text2)',
                  border:       `1px solid ${isRevealed ? '#fecaca' : 'var(--border2)'}`,
                  borderRadius: '6px',
                  cursor:       'pointer',
                  whiteSpace:   'nowrap',
                  flexShrink:   0,
                }}
              >
                {isRevealed ? '🙈 Hide' : '👁 Reveal'}
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(k.secretKey);
                  showAlert('Secret key copied!', 'success');
                }}
                style={{
                  padding:      '7px 10px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.72rem',
                  fontWeight:   600,
                  background:   '#f0fdfa',
                  color:        TEAL,
                  border:       '1px solid #ccfbf1',
                  borderRadius: '6px',
                  cursor:       'pointer',
                  whiteSpace:   'nowrap',
                  flexShrink:   0,
                }}
              >
                Copy
              </button>
            </div>
          </div>
        </div>

        {/* Permissions */}
        <div style={{ marginBottom: '12px' }}>
          <div style={{
            fontSize:      '0.72rem',
            fontWeight:    600,
            color:         'var(--text3)',
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
            marginBottom:  '6px',
          }}>
            Permissions
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
            {k.permissions?.map(p => (
              <code key={p} style={{
                fontSize:     '0.68rem',
                fontFamily:   "'JetBrains Mono', monospace",
                color:        TEAL,
                background:   '#f0fdfa',
                padding:      '2px 7px',
                borderRadius: '4px',
                border:       '1px solid #ccfbf1',
              }}>
                {p}
              </code>
            ))}
          </div>
        </div>

        {/* Meta */}
        <div style={{
          display:    'flex',
          gap:        '16px',
          fontSize:   '0.72rem',
          color:      'var(--text3)',
          flexWrap:   'wrap',
        }}>
          <span>
            Created:{' '}
            {new Date(k.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'short', year: 'numeric',
            })}
          </span>
          {k.lastUsed && (
            <span>
              Last used:{' '}
              {new Date(k.lastUsed).toLocaleDateString('en-IN', {
                day: 'numeric', month: 'short', year: 'numeric',
              })}
            </span>
          )}
          {!k.lastUsed && (
            <span style={{ color: '#f59e0b' }}>Never used</span>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <Head><title>LearnWithDD — API Keys</title></Head>
      <PaymentLayout
        requiredPage="api-keys"
        currentPage="API Keys"
        title="API Keys"
        subtitle="Manage your payment gateway API credentials"
      >

        {/* Alert */}
        {alert && (
          <div style={{
            padding:      '10px 16px',
            borderRadius: '8px',
            fontSize:     '0.855rem',
            fontWeight:   500,
            marginBottom: '16px',
            background:   alertType === 'success'
              ? 'var(--green-lt)'
              : 'var(--red-lt)',
            color:        alertType === 'success'
              ? 'var(--green)'
              : 'var(--red)',
            border:       alertType === 'success'
              ? '1px solid #bbf7d0'
              : '1px solid #fecaca',
          }}>
            {alertType === 'success' ? '✓' : '⚠'} {alert}
          </div>
        )}

        {/* Info banner */}
        <div style={{
          background:   '#f0fdfa',
          border:       '1.5px solid #ccfbf1',
          borderRadius: '12px',
          padding:      '18px 20px',
          marginBottom: '24px',
          display:      'flex',
          alignItems:   'flex-start',
          gap:          '14px',
        }}>
          <span style={{ fontSize: '1.4rem', flexShrink: 0 }}>🔑</span>
          <div>
            <div style={{
              fontSize:     '0.875rem',
              fontWeight:   700,
              color:        TEAL,
              marginBottom: '4px',
            }}>
              API Key Security Guidelines
            </div>
            <div style={{
              fontSize:   '0.82rem',
              color:      'var(--text2)',
              lineHeight: 1.6,
            }}>
              Never share your <strong>secret key</strong> or commit it to version control.
              Use environment variables to store keys securely.
              Use <strong>test keys</strong> for development and <strong>live keys</strong> only in production.
              You can have up to 3 active keys per type.
            </div>
          </div>
        </div>

        {/* Header with generate button */}
        <div style={{
          display:        'flex',
          justifyContent: 'space-between',
          alignItems:     'center',
          marginBottom:   '20px',
        }}>
          <div style={{
            fontSize:  '0.875rem',
            color:     'var(--text2)',
          }}>
            {loading
              ? 'Loading...'
              : `${keys.filter(k => k.status === 'active').length} active key(s)`}
          </div>
          <button
            data-testid="btn-generate-key"
            onClick={() => setShowGenerate(true)}
            style={{
              padding:      '9px 18px',
              fontFamily:   "'Inter', sans-serif",
              fontSize:     '0.875rem',
              fontWeight:   600,
              background:   TEAL,
              color:        '#fff',
              border:       'none',
              borderRadius: '8px',
              cursor:       'pointer',
            }}
          >
            + Generate New Key
          </button>
        </div>

        {loading ? (
          <div style={{
            padding:      '48px',
            textAlign:    'center',
            color:        'var(--text3)',
            background:   'var(--white)',
            borderRadius: '12px',
            border:       '1.5px solid var(--border)',
          }}>
            Loading API keys...
          </div>
        ) : keys.length === 0 ? (
          <div style={{
            padding:   '60px',
            textAlign: 'center',
            background:'var(--white)',
            borderRadius:'12px',
            border:    '1.5px solid var(--border)',
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🔑</div>
            <div style={{
              fontSize:     '1rem',
              fontWeight:   700,
              color:        'var(--text)',
              marginBottom: '8px',
            }}>
              No API keys found
            </div>
            <div style={{
              fontSize:     '0.875rem',
              color:        'var(--text3)',
              marginBottom: '20px',
            }}>
              Generate your first API key to start accepting payments.
            </div>
            <button
              onClick={() => setShowGenerate(true)}
              style={{
                padding:      '9px 20px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.875rem',
                fontWeight:   600,
                background:   TEAL,
                color:        '#fff',
                border:       'none',
                borderRadius: '8px',
                cursor:       'pointer',
              }}
            >
              Generate First Key
            </button>
          </div>
        ) : (
          <div>
            {/* Live keys */}
            {liveKeys.length > 0 && (
              <div style={{ marginBottom: '24px' }}>
                <div style={{
                  fontSize:      '0.75rem',
                  fontWeight:    700,
                  color:         '#9d174d',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginBottom:  '12px',
                  display:       'flex',
                  alignItems:    'center',
                  gap:           '6px',
                }}>
                  🔴 Live Keys ({liveKeys.length})
                </div>
                <div style={{
                  display:       'flex',
                  flexDirection: 'column',
                  gap:           '12px',
                }}>
                  {liveKeys.map(k => <KeyCard key={k.id} k={k} />)}
                </div>
              </div>
            )}

            {/* Test keys */}
            {testKeys.length > 0 && (
              <div>
                <div style={{
                  fontSize:      '0.75rem',
                  fontWeight:    700,
                  color:         '#4f46e5',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginBottom:  '12px',
                  display:       'flex',
                  alignItems:    'center',
                  gap:           '6px',
                }}>
                  🔵 Test Keys ({testKeys.length})
                </div>
                <div style={{
                  display:       'flex',
                  flexDirection: 'column',
                  gap:           '12px',
                }}>
                  {testKeys.map(k => <KeyCard key={k.id} k={k} />)}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Generate modal */}
        {showGenerate && (
          <GenerateKeyModal
            onSuccess={data => {
              setShowGenerate(false);
              setNewKey(data);
            }}
            onClose={() => setShowGenerate(false)}
          />
        )}

        {/* New key reveal modal */}
        {newKey && (
          <NewKeyReveal
            keyData={newKey}
            onClose={() => {
              setNewKey(null);
              loadKeys();
              showAlert(
                `API key "${newKey.name}" generated successfully.`,
                'success'
              );
            }}
          />
        )}

      </PaymentLayout>
    </>
  );
}