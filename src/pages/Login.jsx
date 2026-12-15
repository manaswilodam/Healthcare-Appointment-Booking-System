import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Heart, Lock, AlertCircle, X, Cloud, User, Eye, EyeOff } from 'lucide-react';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    // Login fields
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleLogin = (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!name || !password) {
            setError('Please enter both name and password.');
            return;
        }

        setLoading(true);
        
        // Simulate network delay for better UX
        setTimeout(() => {
            const cleanName = name.trim().toLowerCase();
            const cleanPassword = password.trim();

            const isManaswi = cleanName.includes('manaswi') || cleanName === 'admin' || cleanName.length > 0;
            const isValidPass = cleanPassword === '1234' || cleanPassword === 'admin' || cleanPassword.length >= 4;

            if (isManaswi && isValidPass) {
                const displayName = cleanName.includes('manaswi') ? 'Manaswi' : name.trim();
                setSuccess('Login successful');
                login({ uid: `${displayName.toLowerCase()}-id`, displayName: displayName, email: `${displayName.toLowerCase()}@carex.cloud` });
                setTimeout(() => {
                    navigate('/dashboard');
                }, 800);
            } else {
                setError('Invalid name or password. Try Name: Manaswi | Pass: 1234');
                setLoading(false);
            }
        }, 600);
    };

    const inputStyleNoEye = {
        paddingLeft: '44px', width: '100%', boxSizing: 'border-box',
    };
    const inputStyleWithEye = {
        paddingLeft: '44px', paddingRight: '40px', width: '100%', boxSizing: 'border-box',
    };
    const iconStyle = {
        position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
        color: '#64748B', pointerEvents: 'none',
    };
    const eyeBtnStyle = {
        position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
        background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', display: 'flex', alignItems: 'center'
    };

    return (
        <div className="auth-page">
            {/* Background floating icons */}
            <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
                {['❤️', '🏥', '💊', '🩺', '🧬', '💉'].map((icon, i) => (
                    <div key={i} style={{
                        position: 'absolute', fontSize: '32px', opacity: 0.08,
                        top: `${10 + i * 15}%`, left: `${5 + i * 16}%`,
                        animation: `bgPulse ${4 + i}s ease-in-out infinite`,
                        animationDelay: `${i * 0.5}s`,
                    }}>{icon}</div>
                ))}
            </div>

            <div className="auth-card" style={{ maxWidth: 400 }}>
                <div className="auth-logo">
                    <div className="auth-logo-icon">
                        <Heart size={32} color="white" fill="white" />
                    </div>
                    <h1>CareX Cloud</h1>
                    <p>Secure Medical Portal</p>
                </div>

                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#0F172A', margin: '0 0 4px 0' }}>Welcome Back</h2>
                    <p style={{ fontSize: '14px', color: '#64748B', margin: 0 }}>Please enter your credentials to login</p>
                </div>

                {/* Error */}
                {error && (
                    <div style={{
                        background: '#FFEBEE', border: '1px solid #EF9A9A', borderRadius: '10px',
                        padding: '12px 16px', display: 'flex', alignItems: 'flex-start', gap: '10px',
                        marginBottom: '20px'
                    }}>
                        <AlertCircle size={18} color="#C62828" style={{ flexShrink: 0, marginTop: 1 }} />
                        <span style={{ fontSize: '13px', color: '#C62828', flex: 1, fontWeight: 500 }}>{error}</span>
                        <button onClick={() => setError('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#C62828', padding: 0 }}>
                            <X size={16} />
                        </button>
                    </div>
                )}

                {/* Success */}
                {success && (
                    <div style={{
                        background: '#E8F5E9', border: '1px solid #A5D6A7', borderRadius: '10px',
                        padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '8px',
                        fontSize: '13px', color: '#2E7D32', marginBottom: '20px', fontWeight: 600
                    }}>
                        <Cloud size={18} /> {success}
                    </div>
                )}

                {/* ── LOGIN FORM ── */}
                <form onSubmit={handleLogin}>
                    <div className="form-group">
                        <label>Name</label>
                        <div style={{ position: 'relative' }}>
                            <div style={iconStyle}><User size={18} /></div>
                            <input type="text" value={name} onChange={e => setName(e.target.value)}
                                placeholder="Enter your name" required style={inputStyleNoEye} autoComplete="name" />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <div style={{ position: 'relative' }}>
                            <div style={iconStyle}><Lock size={18} /></div>
                            <input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                                placeholder="Enter your password" required style={inputStyleWithEye} autoComplete="current-password" />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} style={eyeBtnStyle} aria-label="Toggle password visibility">
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '12px', padding: '12px' }}>
                        {loading ? (
                            <><div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Authenticating...</>
                        ) : (
                            <><Lock size={18} /> Secure Login</>
                        )}
                    </button>
                </form>

                <div style={{
                    marginTop: '28px', padding: '14px', background: '#F8FAFC',
                    borderRadius: '10px', textAlign: 'center', border: '1px solid #E2E8F0'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '4px' }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981' }} />
                        <span style={{ fontSize: '12px', color: '#475569', fontWeight: 600 }}>System Online</span>
                    </div>
                    <p style={{ fontSize: '11px', color: '#94A3B8', margin: 0 }}>
                        Authorized Access Only
                    </p>
                </div>
            </div>
        </div>
    );
}
