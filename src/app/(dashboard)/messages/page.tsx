'use client';

import React from 'react';
import { Mail, Search, MessageSquare, User } from 'lucide-react';
import styles from './page.module.css';
import clsx from 'clsx';

export default function MessagesPage() {
    return (
        <div className={clsx("container animate-in", styles.container)}>
            <div className={styles.header}>
                <h1 className={styles.title}>Mesajlar</h1>
                <p className={styles.subtitle}>Ekip arkadaşlarınla doğrudan iletişim kur.</p>
            </div>

            <div className={styles.layout}>
                {/* Sidebar List */}
                <div className={clsx("glass-panel", styles.msgSidebar)}>
                    <div className={styles.searchBox}>
                        <Search size={16} className={styles.searchIcon} />
                        <input type="text" placeholder="Görüşme ara..." className={styles.searchInput} />
                    </div>
                    <div className={styles.conversations}>
                        {[1, 2, 3].map((i) => (
                            <div key={i} className={styles.conversationItem}>
                                <div className={styles.avatar}>U{i}</div>
                                <div className={styles.msgInfo}>
                                    <div className={styles.msgName}>Kullanıcı {i}</div>
                                    <div className={styles.msgPreview}>Merhaba, proje dosyalarını...</div>
                                </div>
                                <div className={styles.time}>10:30</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Chat Area - Empty State for now */}
                <div className={clsx("glass-panel", styles.chatArea)}>
                    <div className={styles.emptyState}>
                        <MessageSquare size={48} className={styles.emptyIcon} />
                        <h3>Bir görüşme seçin</h3>
                        <p>veya yeni bir mesaj başlatın</p>
                        <button className="btn btn-primary" style={{ marginTop: '1rem' }}>
                            <Mail size={16} /> Yeni Mesaj
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
