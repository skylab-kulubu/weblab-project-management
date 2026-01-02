'use client';

import React from 'react';
import { BarChart, PieChart, Activity, Download, Calendar } from 'lucide-react';

export default function ReportsPage() {
    return (
        <div className="container animate-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Raporlar</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Proje ilerlemesini ve takım performansını analiz et.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-secondary">
                        <Calendar size={18} /> Bu Ay
                    </button>
                    <button className="btn btn-primary">
                        <Download size={18} /> Dışa Aktar
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="glass-panel" style={{ padding: '1.5rem', height: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                    <BarChart size={64} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                    <h3>Görev Dağılımı</h3>
                    <p>Grafikler yakında eklenecek</p>
                </div>
                <div className="glass-panel" style={{ padding: '1.5rem', height: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                    <PieChart size={64} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                    <h3>Proje Durumları</h3>
                    <p>Grafikler yakında eklenecek</p>
                </div>
            </div>

            <div className="glass-panel" style={{ padding: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Activity size={20} color="var(--primary)" /> Son Aktiviteler
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                            <div>
                                <span style={{ fontWeight: 600 }}>Ali Yılmaz</span> bir görev tamamladı:
                                <span style={{ color: 'var(--primary)', marginLeft: '0.3rem' }}>Ana Sayfa Tasarımı</span>
                            </div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>2 saat önce</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
