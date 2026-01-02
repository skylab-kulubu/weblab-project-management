'use client';

import React, { useEffect, useState } from 'react';
import { UserPlus, Filter, MoreHorizontal, Loader2, Search } from 'lucide-react';

export default function TeamPage() {
    const [members, setMembers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetch('/api/users')
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setMembers(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const filteredMembers = members.filter(m =>
        (m.name?.toLowerCase() || '').includes(search.toLowerCase()) ||
        (m.title?.toLowerCase() || '').includes(search.toLowerCase())
    );

    if (loading) return <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Loader2 className="animate-spin" size={32} color="var(--primary)" /></div>;

    return (
        <div className="container animate-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Takım</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Proje ekibini yönet ({members.length} Üye)</p>
                </div>
                <button className="btn btn-primary">
                    <UserPlus size={18} /> Üye Davet Et
                </button>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                    <div className="input-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '300px', padding: '0.5rem 1rem' }}>
                        <Search size={16} color="var(--text-muted)" />
                        <input
                            type="text"
                            placeholder="İsim veya role göre ara..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ background: 'transparent', border: 'none', outline: 'none', color: 'white', width: '100%' }}
                        />
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                    {filteredMembers.map(member => (
                        <div key={member.id} style={{
                            background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)',
                            borderRadius: '1rem', padding: '1.5rem', display: 'flex', flexDirection: 'column',
                            alignItems: 'center', textAlign: 'center', position: 'relative', transition: 'all 0.2s'
                        }} className="card-hover">
                            <button style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                                <MoreHorizontal size={20} />
                            </button>

                            <div style={{
                                width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold',
                                color: 'white', marginBottom: '1rem', overflow: 'hidden'
                            }}>
                                {member.avatarUrl ? <img src={member.avatarUrl} alt={member.name} style={{ width: '100%', height: '100%' }} /> : (member.name ? member.name.substring(0, 2).toUpperCase() : 'U')}
                            </div>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.2rem' }}>{member.name || 'İsimsiz'}</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>{member.title || 'Rol yok'}</p>

                            <div style={{ marginTop: 'auto', width: '100%', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'center' }}>
                                <span className={`badge ${member.status === 'Online' ? 'badge-success' : 'badge-neutral'}`}>
                                    {member.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
