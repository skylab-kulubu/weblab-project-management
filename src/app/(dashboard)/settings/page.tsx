'use client';

import React, { useState, useEffect } from 'react';
import { User, Bell, Lock, Moon, Save, LogOut, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import clsx from 'clsx';

export default function SettingsPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('profile');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [theme, setTheme] = useState('dark');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        // Load initial data
        fetch('/api/users/me')
            .then(res => res.json())
            .then(data => {
                if (data.name) setName(data.name);
                if (data.email) setEmail(data.email);
            });
    }, []);

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/login');
    };

    const handleSave = async () => {
        setLoading(true);
        setMessage('');

        if (newPassword && newPassword !== confirmPassword) {
            setMessage('Yeni şifreler uyuşmuyor.');
            setLoading(false);
            return;
        }

        try {
            const body: any = { name, email };
            if (currentPassword && newPassword) {
                body.currentPassword = currentPassword;
                body.newPassword = newPassword;
            }

            const res = await fetch('/api/users/me', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            const data = await res.json();
            if (res.ok) {
                setMessage('Değişiklikler başarıyla kaydedildi.');
                // Clear password fields on success
                setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
            } else {
                setMessage(data.error || 'Güncelleme başarısız.');
            }
        } catch (error) {
            setMessage('Bir hata oluştu.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={clsx("container animate-in", styles.container)}>
            <h1 className={styles.title}>Ayarlar</h1>

            <div className={styles.layout}>
                {/* Sidebar */}
                <div className={styles.sidebar}>
                    <div className={clsx("glass-panel", styles.menu)}>
                        {[
                            { id: 'profile', icon: User, label: 'Profil Bilgileri' },
                            { id: 'notifications', icon: Bell, label: 'Bildirimler' },
                            { id: 'security', icon: Lock, label: 'Güvenlik & Şifre' },
                            { id: 'appearance', icon: Moon, label: 'Görünüm' },
                        ].map((item) => (
                            <div
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={clsx(styles.menuItem, activeTab === item.id && styles.menuItemActive)}
                            >
                                <item.icon size={18} /> {item.label}
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={handleLogout}
                        className={clsx("btn glass-panel", styles.logoutBtn)}
                    >
                        <LogOut size={18} style={{ marginRight: '0.5rem' }} /> Çıkış Yap
                    </button>
                </div>

                {/* Content */}
                <div className={styles.content}>
                    <div className={clsx("glass-panel", styles.panel)}>
                        {activeTab === 'profile' && (
                            <div className="animate-in">
                                <h2 className={styles.panelTitle}>Profilini Düzenle</h2>
                                <div className={styles.profileHeader}>
                                    <div className={styles.avatarContainer}>
                                        <div className={styles.avatar}>
                                            {name ? name.split(' ').map(n => n[0]).join('').substring(0, 2) : 'U'}
                                        </div>
                                    </div>
                                    <button className="btn btn-secondary">Fotoğrafı Değiştir</button>
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Tam İsim</label>
                                    <input type="text" value={name} onChange={e => setName(e.target.value)} className={styles.input} />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>E-Posta Adresi</label>
                                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} className={styles.input} />
                                </div>
                            </div>
                        )}

                        {activeTab === 'notifications' && (
                            <div className="animate-in">
                                <h2 className={styles.panelTitle}>Bildirim Tercihleri</h2>
                                {['Yeni görev atandığında', 'Proje tamamlandığında', 'Biri seni etiketlediğinde', 'Haftalık proje raporları'].map((pref, i) => (
                                    <label key={i} className={styles.prefItem}>
                                        <input type="checkbox" defaultChecked className={styles.checkbox} />
                                        <span className={styles.prefLabel}>{pref}</span>
                                    </label>
                                ))}
                            </div>
                        )}

                        {activeTab === 'security' && (
                            <div className="animate-in">
                                <h2 className={styles.panelTitle}>Güvenlik</h2>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                    <div>
                                        <label className={styles.label}>Mevcut Şifre</label>
                                        <input
                                            type="password"
                                            value={currentPassword}
                                            onChange={e => setCurrentPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className={styles.input}
                                        />
                                    </div>
                                    <div>
                                        <label className={styles.label}>Yeni Şifre</label>
                                        <input
                                            type="password"
                                            value={newPassword}
                                            onChange={e => setNewPassword(e.target.value)}
                                            placeholder="Yeni şifrenizi girin"
                                            className={styles.input}
                                        />
                                    </div>
                                    <div>
                                        <label className={styles.label}>Yeni Şifre (Tekrar)</label>
                                        <input
                                            type="password"
                                            value={confirmPassword}
                                            onChange={e => setConfirmPassword(e.target.value)}
                                            placeholder="Yeni şifrenizi doğrulayın"
                                            className={styles.input}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'appearance' && (
                            <div className="animate-in">
                                <h2 className={styles.panelTitle}>Görünüm Ayarları</h2>
                                <div className={styles.themes}>
                                    <div
                                        onClick={() => setTheme('dark')}
                                        className={clsx(styles.themeOption, theme === 'dark' && styles.themeActive)}
                                    >
                                        <div className={clsx(styles.themePreview, styles.darkPreview)}></div>
                                        <div className={styles.themeLabel}>Karanlık Mod (Varsayılan)</div>
                                    </div>
                                    <div
                                        onClick={() => setTheme('light')}
                                        className={clsx(styles.themeOption, theme === 'light' && styles.themeActive)}
                                    >
                                        <div className={clsx(styles.themePreview, styles.lightPreview)}></div>
                                        <div className={styles.themeLabel}>Aydınlık Mod</div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className={styles.actions}>
                            {message && (
                                <span className={message.includes('başarıyla') ? styles.successMsg : styles.errorMsg}>
                                    {message.includes('başarıyla') && <Check size={16} style={{ display: 'inline', marginRight: 4 }} />}
                                    {message}
                                </span>
                            )}
                            <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
                                <Save size={18} /> {loading ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
