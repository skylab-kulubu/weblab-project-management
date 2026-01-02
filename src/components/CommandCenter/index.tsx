'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Command, CheckSquare, User, Hash, Plus, ArrowRight } from 'lucide-react';


export default function CommandCenter() {
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<any[]>([]);
    const inputRef = useRef<HTMLInputElement>(null);

    // Klavye Kısayolu (Ctrl+K veya Cmd+K)
    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setIsOpen((open) => !open);
            }
        };
        document.addEventListener('keydown', down);
        return () => document.removeEventListener('keydown', down);
    }, []);

    // Odaklanma
    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    // Arama ve Komut İşleme
    useEffect(() => {
        if (!query) {
            setResults([
                { type: 'nav', label: 'Ana Sayfaya Git', icon: ArrowRight, action: () => router.push('/') },
                { type: 'nav', label: 'Projeler', icon: Hash, action: () => router.push('/projects') },
                { type: 'nav', label: 'Görevlerim', icon: CheckSquare, action: () => router.push('/tasks') },
                { type: 'action', label: 'Yeni Görev Oluştur', icon: Plus, action: () => router.push('/tasks?new=true') },
            ]);
            return;
        }

        // Basit filtreleme (Gerçekte API araması yapılabilir)
        const lowerQuery = query.toLowerCase();

        // Simüle edilmiş arama sonuçları
        const mockResults = [
            { type: 'project', label: 'Skylab Etkinlik Sistemi', icon: Hash, action: () => router.push('/projects/SKY') },
            { type: 'task', label: 'Veritabanı Şeması Tasarımı', icon: CheckSquare, action: () => { } },
            { type: 'user', label: 'Ersel A.', icon: User, action: () => router.push('/team') },
        ].filter(i => i.label.toLowerCase().includes(lowerQuery));

        setResults(mockResults);

    }, [query, router]);

    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
            zIndex: 9999, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: '15vh'
        }} onClick={() => setIsOpen(false)} className="animate-in">

            <div
                onClick={e => e.stopPropagation()}
                className="glass-panel"
                style={{ width: '640px', maxWidth: '90%', padding: '0', overflow: 'hidden', boxShadow: '0 25px 60px rgba(0,0,0,0.6)' }}
            >
                <div style={{ display: 'flex', alignItems: 'center', padding: '1.25rem', borderBottom: '1px solid var(--border-color)' }}>
                    <Search size={22} color="var(--text-muted)" />
                    <input
                        ref={inputRef}
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="Neye ihtiyacın var?"
                        style={{
                            flex: 1, background: 'transparent', border: 'none', color: 'var(--text-main)',
                            fontSize: '1.2rem', marginLeft: '1rem', outline: 'none', fontWeight: 500
                        }}
                    />
                    <div className="badge badge-neutral">ESC</div>
                </div>

                <div style={{ maxHeight: '420px', overflowY: 'auto', padding: '0.75rem' }}>
                    {results.length === 0 && (
                        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Sonuç bulunamadı.</div>
                    )}

                    {results.map((res, index) => (
                        <div
                            key={index}
                            onClick={() => { res.action(); setIsOpen(false); }}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.85rem 1rem',
                                borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'all 0.2s',
                                color: 'var(--text-main)', fontSize: '0.95rem'
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.background = 'var(--active-item)';
                                e.currentTarget.style.color = 'var(--primary)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.background = 'transparent';
                                e.currentTarget.style.color = 'var(--text-main)';
                            }}
                        >
                            <res.icon size={18} />
                            <span style={{ fontWeight: 500 }}>{res.label}</span>
                            {res.type === 'project' && <span className="badge badge-neutral" style={{ marginLeft: 'auto', fontSize: '0.65rem' }}>PROJE</span>}
                            {res.type === 'task' && <span className="badge badge-neutral" style={{ marginLeft: 'auto', fontSize: '0.65rem' }}>GÖREV</span>}
                            {res.type === 'nav' && <span style={{ marginLeft: 'auto', opacity: 0.4 }}><ArrowRight size={14} /></span>}
                        </div>
                    ))}
                </div>

                <div style={{ padding: '0.75rem 1.25rem', background: 'rgba(0,0,0,0.3)', borderTop: '1px solid var(--border-color)', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', gap: '1.5rem', justifyContent: 'flex-end' }}>
                    <span><b style={{ color: 'var(--text-main)' }}>↑↓</b> gezin</span>
                    <span><b style={{ color: 'var(--text-main)' }}>↵</b> seç</span>
                </div>
            </div>
        </div>
    );
}
