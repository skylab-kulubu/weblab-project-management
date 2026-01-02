'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Layout, MessageSquare, List, Calendar, Settings, Loader2, Send, Plus, CheckCircle2, Clock, Circle, MoreHorizontal, User, Hash } from 'lucide-react';
import styles from './page.module.css';
import clsx from 'clsx';

const COLUMNS = [
    { id: 'TODO', title: 'Yapılacaklar', color: '#6366f1', icon: Circle },
    { id: 'IN_PROGRESS', title: 'Sürüyor', color: '#f59e0b', icon: Clock },
    { id: 'DONE', title: 'Tamamlandı', color: '#10b981', icon: CheckCircle2 },
];

export default function ProjectDetail() {
    const { id } = useParams();
    const [activeTab, setActiveTab] = useState('board');
    const [project, setProject] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Chat State
    const [messages, setMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [currentUser, setCurrentUser] = useState<any>(null); // To distinguish 'me'

    useEffect(() => {
        // Fetch Current User for Chat ID match (simple version)
        fetch('/api/users/me').then(res => res.json()).then(u => setCurrentUser(u)).catch(() => { });

        // API'dan Proje Detayı Çek
        fetch(`/api/projects/${id}`)
            .then(res => res.json())
            .then(data => {
                setProject(data);
                setLoading(false);
            })
            .catch(console.error);

        // Initial Message Load
        fetchMessages();

        // Polling for chat (Simple Real-time simulation)
        const interval = setInterval(fetchMessages, 3000);
        return () => clearInterval(interval);
    }, [id]);

    const fetchMessages = () => {
        fetch(`/api/projects/${id}/messages`)
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setMessages(data);
            });
    }

    const sendMessage = async () => {
        if (!newMessage.trim() || !currentUser) return;

        const tempMsg = {
            id: Date.now(),
            sender: { name: currentUser.name },
            content: newMessage,
            createdAt: new Date().toISOString()
        };

        // Optimistic UI
        setMessages(prev => [...prev, tempMsg]);
        setNewMessage('');

        await fetch(`/api/projects/${id}/messages`, {
            method: 'POST',
            body: JSON.stringify({ content: tempMsg.content, senderId: currentUser.id })
        });

        fetchMessages(); // Sync
    };

    if (loading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Loader2 className="animate-spin" size={32} color="var(--primary)" /></div>;
    if (!project || project.error) return <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '50vh', color: 'var(--text-muted)' }}>Proje bulunamadı.</div>;

    // Filter tasks belonging to this project (Mock logic: In real app, API returns project.tasks)
    const tasks = project.tasks || [];

    return (
        <div className={clsx("container animate-in", styles.container)}>
            {/* Project Header */}
            <div className={styles.header}>
                <div className={styles.titleArea}>
                    <div className={styles.projectIcon}>
                        {project.key}
                    </div>
                    <div>
                        <h1 className={styles.title}>{project.name}</h1>
                        <p className={styles.description}>{project.description}</p>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className={styles.tabs}>
                {[
                    { id: 'board', label: 'Kanban Panosu', icon: Layout },
                    { id: 'list', label: 'Liste', icon: List },
                    { id: 'chat', label: 'Sohbet', icon: MessageSquare },
                    { id: 'settings', label: 'Ayarlar', icon: Settings },
                ].map((tab) => (
                    <div
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={clsx(styles.tab, activeTab === tab.id && styles.activeTab)}
                    >
                        <tab.icon size={16} /> {tab.label}
                    </div>
                ))}
            </div>

            {/* Tab Content */}
            <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                {activeTab === 'board' && (
                    <div className={styles.boardContainer}>
                        <div className={styles.boardToolbar}>
                            <button className="btn btn-primary" style={{ fontSize: '0.85rem' }}>
                                <Plus size={16} /> Görev Ekle
                            </button>
                        </div>
                        <div className={styles.board}>
                            {COLUMNS.map((col) => (
                                <div key={col.id} className={styles.column}>
                                    <div className={styles.columnHeader} style={{ borderTop: `3px solid ${col.color}` }}>
                                        <div className={styles.columnTitle}>
                                            <col.icon size={16} color={col.color} />
                                            <span>{col.title}</span>
                                        </div>
                                        <span className={styles.taskCount}>
                                            {tasks.filter((t: any) => t.status === col.id).length}
                                        </span>
                                    </div>

                                    <div className={styles.columnContent}>
                                        {tasks.filter((t: any) => t.status === col.id).map((task: any) => (
                                            <div key={task.id} className={styles.taskCard}>
                                                {task.priority === 'URGENT' && <div className={clsx(styles.taskPriority, styles.urgent)}></div>}
                                                <h4 className={styles.taskTitle}>{task.title}</h4>

                                                <div className={styles.taskFooter}>
                                                    <div className={styles.taskMeta}>
                                                        <Calendar size={12} /> {task.due ? new Date(task.due).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : '-'}
                                                    </div>
                                                    <div className={styles.assignee}>EA</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'chat' && (
                    <div className={styles.chatContainer}>
                        <div className={styles.chatHeader}>
                            <Hash size={18} color="var(--text-muted)" />
                            <span>genel-sohbet</span>
                            <span className="badge badge-neutral" style={{ marginLeft: 'auto' }}>{messages.length} mesaj</span>
                        </div>
                        <div className={styles.messagesArea}>
                            {messages.map((msg) => {
                                const isMe = currentUser && msg.sender?.name === currentUser.name;
                                return (
                                    <div key={msg.id} className={clsx(isMe ? styles.sent : styles.received)} style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
                                        <div className={styles.messageSender}>{msg.sender?.name}</div>
                                        <div className={clsx(styles.messageBubble, isMe ? styles.messageSent : styles.messageReceived)}>
                                            {msg.content}
                                            <div className={styles.messageTime}>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                        <div className={styles.chatInputArea}>
                            <input
                                type="text"
                                placeholder="Mesajını buraya yaz..."
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                                className={styles.chatInput}
                            />
                            <button className="btn btn-primary" onClick={sendMessage}>
                                <Send size={18} />
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'list' && (
                    <div className="glass-panel" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                        <List size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                        <p>Liste görünümü yakında gelecek.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
