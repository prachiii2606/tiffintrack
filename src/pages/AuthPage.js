import React, { useState } from 'react';

export default function AuthPage({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('student');
  const [form, setForm] = useState({ name: '', email: '', password: '', college: '', businessName: '' });
  const [errors, setErrors] = useState({});

  const set = field => e => setForm(f => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    if (mode === 'signup' && !form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Min 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    onLogin(role, {
      name: form.name,
      email: form.email,
      college: form.college,
      businessName: form.businessName,
    });
  };

  const Field = ({ id, label, type = 'text', placeholder, icon }) => (
    <div className="input-group">
      <label htmlFor={id}>{label}</label>
      <div className={icon ? 'input-icon-wrap' : ''}>
        {icon && <span className="icon">{icon}</span>}
        <input id={id} type={type} placeholder={placeholder} value={form[id]} onChange={set(id)}
          style={errors[id] ? { borderColor: '#e74c3c', boxShadow: '0 0 0 3px rgba(231,76,60,0.1)' } : {}}
          onKeyDown={e => e.key === 'Enter' && submit()} />
      </div>
      {errors[id] && <span style={{ fontSize: 12, color: '#e74c3c', marginTop: 2 }}>⚠ {errors[id]}</span>}
    </div>
  );

  return (
    <div className="auth-bg">
      <div style={{ position: 'relative', zIndex: 1, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{ fontSize: 56, marginBottom: 10, filter: 'drop-shadow(0 6px 12px rgba(216,90,48,0.18))' }}>🍱</div>
          <h1 style={{ fontSize: 34, fontWeight: 900, color: 'var(--primary)', letterSpacing: -1.2, fontFamily: 'Nunito, sans-serif', lineHeight: 1 }}>
            TiffinTrack
          </h1>
          <p style={{ color: 'var(--text-3)', fontSize: 14, marginTop: 6, fontWeight: 400 }}>
            Home-cooked meals, delivered with love 🏡
          </p>
        </div>

        <div className="auth-card">
          {/* Mode segmented control */}
          <div className="seg-control" style={{ marginBottom: '1.5rem' }}>
            {['login', 'signup'].map(m => (
              <button key={m} className={`seg-btn ${mode === m ? 'active' : ''}`} onClick={() => { setMode(m); setErrors({}); }}>
                {m === 'login' ? '👋 Sign In' : '✨ Sign Up'}
              </button>
            ))}
          </div>

          {/* Role toggle */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', marginBottom: 7 }}>I am a...</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {[['student', '👨‍🎓', 'Student'], ['vendor', '👩‍🍳', 'Tiffin Vendor']].map(([r, icon, lbl]) => (
                <button key={r} onClick={() => setRole(r)}
                  className={role === r ? 'btn btn-primary' : 'btn'}
                  style={{ flex: 1, padding: '10px 12px', borderRadius: 'var(--r-md)', fontSize: 13.5 }}>
                  {icon} {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* Form fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {mode === 'signup' && <Field id="name" label="Full Name" placeholder="e.g. Rahul Mehta" icon="👤" />}
            <Field id="email" label="Email Address" type="email" placeholder="your@email.com" icon="✉️" />
            <Field id="password" label="Password" type="password" placeholder="Min. 6 characters" icon="🔒" />
            {mode === 'signup' && role === 'student' && (
              <Field id="college" label="College / Area" placeholder="e.g. MIT College, Pune" icon="🏫" />
            )}
            {mode === 'signup' && role === 'vendor' && (
              <Field id="businessName" label="Business / Kitchen Name" placeholder="e.g. Annapurna Home Kitchen" icon="🍳" />
            )}

            <button className="btn btn-primary btn-lg btn-full" style={{ marginTop: 6, borderRadius: 'var(--r-lg)' }} onClick={submit}>
              {mode === 'login' ? 'Sign In  →' : 'Create Account  →'}
            </button>
          </div>

          {/* Switch mode link */}
          <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'var(--text-3)' }}>
            {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
            <span style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}
              onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setErrors({}); }}>
              {mode === 'login' ? 'Sign Up' : 'Sign In'}
            </span>
          </p>
          <p style={{ textAlign: 'center', marginTop: 8, fontSize: 12, color: 'var(--text-3)' }}>
            Demo: fill in any details and click the button
          </p>
        </div>
      </div>
    </div>
  );
}