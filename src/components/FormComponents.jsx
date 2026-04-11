export function FormCard({ children, maxWidth = '520px' }) {
  return (
    <div style={{
      background: 'var(--white)', border: '1.5px solid var(--border)',
      borderRadius: '12px', padding: '28px', maxWidth,
    }}>{children}</div>
  );
}

export function FormGroup({ children }) {
  return <div style={{ marginBottom: '16px' }}>{children}</div>;
}

export function FormRow({ children }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
      {children}
    </div>
  );
}

export function Label({ children, required, bug }) {
  return (
    <label style={{
      display: 'block', fontSize: '0.82rem', fontWeight: 600,
      color: 'var(--text)', marginBottom: '6px',
    }}>
      {children}
      {required && <span style={{ color: 'var(--red)', marginLeft: '2px' }}>*</span>}
      {bug && (
        <span style={{
          display: 'inline-flex', alignItems: 'center',
          fontSize: '0.68rem', fontWeight: 600, padding: '2px 7px',
          borderRadius: '4px', background: '#fef9c3',
          color: '#854d0e', border: '1px solid #fde047', marginLeft: '8px',
        }}>⚠ Bug</span>
      )}
    </label>
  );
}

export function Input({ id, name, type = 'text', placeholder, value, onChange, testId }) {
  return (
    <input
      id={id} name={name} type={type}
      placeholder={placeholder} value={value}
      onChange={onChange} data-testid={testId}
      style={{
        width: '100%', padding: '9px 12px',
        fontFamily: "'Inter', sans-serif", fontSize: '0.875rem',
        color: 'var(--text)', border: '1.5px solid var(--border2)',
        borderRadius: '8px', background: 'var(--white)', outline: 'none',
      }}
    />
  );
}

export function Select({ id, name, value, onChange, testId, children }) {
  return (
    <select
      id={id} name={name} value={value}
      onChange={onChange} data-testid={testId}
      style={{
        width: '100%', padding: '9px 12px',
        fontFamily: "'Inter', sans-serif", fontSize: '0.875rem',
        color: 'var(--text)', border: '1.5px solid var(--border2)',
        borderRadius: '8px', background: 'var(--white)',
        outline: 'none', cursor: 'pointer',
      }}
    >{children}</select>
  );
}

export function Hint({ children }) {
  return (
    <div style={{ fontSize: '0.75rem', color: 'var(--text3)', marginTop: '5px' }}>
      {children}
    </div>
  );
}

export function BtnPrimary({ children, onClick, testId }) {
  return (
    <button onClick={onClick} data-testid={testId} style={{
      width: '100%', padding: '10px 20px',
      fontFamily: "'Inter', sans-serif", fontSize: '0.9rem',
      fontWeight: 600, background: 'var(--blue)', color: '#fff',
      border: 'none', borderRadius: '8px', cursor: 'pointer', marginTop: '4px',
    }}>{children}</button>
  );
}

export function BtnSecondary({ children, onClick, testId }) {
  return (
    <button onClick={onClick} data-testid={testId} style={{
      width: '100%', padding: '10px 20px',
      fontFamily: "'Inter', sans-serif", fontSize: '0.9rem',
      fontWeight: 600, background: 'var(--bg)', color: 'var(--text2)',
      border: '1.5px solid var(--border2)', borderRadius: '8px',
      cursor: 'pointer', marginTop: '8px',
    }}>{children}</button>
  );
}

export function Alert({ type, children }) {
  const s = {
    info:    { background: 'var(--blue-lt)',  color: '#1e40af',      border: '1px solid var(--blue-mid)' },
    error:   { background: 'var(--red-lt)',   color: 'var(--red)',   border: '1px solid #fecaca' },
    success: { background: 'var(--green-lt)', color: 'var(--green)', border: '1px solid #bbf7d0' },
    warning: { background: '#fef9c3',         color: '#854d0e',      border: '1px solid #fde047' },
  };
  return (
    <div style={{
      padding: '10px 14px', borderRadius: '8px',
      fontSize: '0.82rem', fontWeight: 500,
      marginBottom: '16px', ...s[type],
    }}>{children}</div>
  );
}