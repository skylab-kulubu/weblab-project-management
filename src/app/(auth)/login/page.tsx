'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (res.ok) {
                // Cookie set by backend
                router.push('/');
            } else {
                setError(data.error || 'Giriş başarısız');
            }
        } catch (err) {
            setError('Bir hata oluştu');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'radial-gradient(circle at top left, #1e1b4b, #0f172a)',
            fontFamily: 'Outfit, sans-serif'
        }}>
            <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '3rem', position: 'relative', overflow: 'hidden' }}>

                {/* Glow Effect */}
                <div style={{
                    position: 'absolute', top: '-50%', left: '-50%', width: '200%', height: '200%',
                    background: 'radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)',
                    pointerEvents: 'none'
                }}></div>

                <div style={{ textAlign: 'center', marginBottom: '2rem', position: 'relative' }}>
                    <div style={{
                        width: '60px', height: '60px', margin: '0 auto 1rem',
                        background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                        borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 0 20px rgba(99,102,241,0.5)'
                    }}>
                        <Lock color="white" size={28} />
                    </div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Tekrar Hoşgeldin</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Proje yönetiminin geleceğine giriş yap.</p>
                </div>

                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'relative' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Email</label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="ornek@skylab.com"
                                style={{
                                    width: '100%', padding: '0.9rem 1rem 0.9rem 3rem',
                                    background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)',
                                    borderRadius: '0.75rem', color: 'white', outline: 'none', transition: 'all 0.2s'
                                }}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Şifre</label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                style={{
                                    width: '100%', padding: '0.9rem 1rem 0.9rem 3rem',
                                    background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)',
                                    borderRadius: '0.75rem', color: 'white', outline: 'none'
                                }}
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div style={{ padding: '0.75rem', borderRadius: '0.5rem', background: 'rgba(244, 63, 94, 0.1)', color: '#f43f5e', fontSize: '0.9rem', textAlign: 'center', border: '1px solid rgba(244, 63, 94, 0.2)' }}>
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', padding: '1rem', marginTop: '0.5rem', fontSize: '1rem', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}
                        disabled={loading}
                    >
                        {loading ? <Loader2 className="animate-spin" /> : <>Giriş Yap <ArrowRight size={18} /></>}
                    </button>
                </form>

                <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    Hesabın yok mu? <Link href="/register" style={{ color: '#6366f1', textDecoration: 'none' }}>Kayıt Ol</Link>
                </div>
            </div>
        </div>
    );
}
