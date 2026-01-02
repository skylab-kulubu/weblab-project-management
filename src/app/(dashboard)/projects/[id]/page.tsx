'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Layout, MessageSquare, List, Calendar, Settings, Loader2, Send, Plus, CheckCircle2, Clock, Circle, MoreHorizontal, User, Hash, Users, FileText, MoreVertical, FileIcon, Download, Trash2, Archive, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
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

    // GitHub Repo Edit State
    // GitHub Repo Edit State
    const [isGithubModalOpen, setIsGithubModalOpen] = useState(false);
    const [repoInput, setRepoInput] = useState('');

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

    const updateProjectData = async (data: any) => {
        try {
            const res = await fetch(`/api/projects/${id}`, {
                method: 'PATCH',
                body: JSON.stringify(data)
            });
            if (res.ok) {
                toast.success('Proje güncellendi!');
                // Refresh project data
                const updated = await res.json();
                setProject({ ...project, ...updated });
            } else {
                toast.error('GÜncelleme yapılırken hata oluştu.');
            }
        } catch (err) {
            console.error(err);
            toast.error('Bağlantı hatası.');
        }
    }

    const handleUpdateProject = async (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        const name = formData.get('name');
        const description = formData.get('description');
        await updateProjectData({ name, description });
    };

    const handleDeleteProject = async () => {
        if (!confirm('Projeyi silmek istediğinize emin misiniz? Bu işlem geri alınamaz.')) return;
        try {
            const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
            if (res.ok) {
                window.location.href = '/projects';
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Loader2 className="animate-spin" size={32} color="var(--primary)" /></div>;
    if (!project || project.error) return <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '50vh', color: 'var(--text-muted)' }}>Proje bulunamadı.</div>;

    // Filter tasks belonging to this project (Mock logic: In real app, API returns project.tasks)
    const tasks = project.tasks || [];

    return (
        <div className={clsx("container animate-in", styles.container)}>
            {/* Premium Header */}
            <div className={styles.header}>
                <div className={styles.titleArea}>
                    <div className={styles.projectIcon}>
                        {project.key}
                    </div>
                    <div>
                        <h1 className={styles.title}>{project.name}</h1>
                        <p className={styles.description}>{project.description || 'Bu proje için henüz bir açıklama girilmemiş.'}</p>

                        <div className={styles.metaTags}>
                            <span className="badge badge-neutral">
                                <User size={12} style={{ marginRight: 4 }} />
                                {project.creator?.name || 'Bilinmiyor'}
                            </span>
                            <span className={clsx("badge", project.status === 'ACTIVE' ? "badge-success" : "badge-neutral")}>
                                {project.status === 'ACTIVE' ? 'Aktif' : project.status}
                            </span>
                            {project.endDate && (
                                <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                                    <Clock size={12} style={{ marginRight: 4 }} />
                                    Deadline: {new Date(project.endDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <button className="btn btn-ghost btn-icon">
                    <MoreHorizontal size={24} />
                </button>
            </div>

            {/* Modern Tabs */}
            <div className={styles.tabs}>
                {[
                    { id: 'board', label: 'Kanban', icon: Layout },
                    { id: 'team', label: 'Takım', icon: Users },
                    { id: 'chat', label: 'Sohbet', icon: MessageSquare },
                    { id: 'files', label: 'Dosyalar', icon: FileText },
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
                                    <div className={styles.columnHeader}>
                                        <div className={styles.columnTitle}>
                                            <div style={{ width: 10, height: 10, borderRadius: '50%', background: col.color }}></div>
                                            <span>{col.title}</span>
                                        </div>
                                        <span className={styles.taskCount}>
                                            {tasks.filter((t: any) => t.status === col.id).length}
                                        </span>
                                    </div>

                                    <div className={styles.columnContent}>
                                        {tasks.filter((t: any) => t.status === col.id).map((task: any) => {
                                            // Mock Priority Color
                                            const priorityColor = task.priority === 'URGENT' ? '#ef4444' : task.priority === 'HIGH' ? '#f59e0b' : '#3b82f6';

                                            return (
                                                <div key={task.id} className={styles.taskCard}>
                                                    <div className={styles.cardPriorityLine} style={{ background: priorityColor }}></div>

                                                    <h4 className={styles.taskTitle}>{task.title}</h4>

                                                    {/* Mock Tags */}
                                                    <div className={styles.taskTags}>
                                                        <span className={styles.tag}>Backend</span>
                                                        <span className={styles.tag}>API</span>
                                                    </div>

                                                    <div className={styles.taskFooter}>
                                                        <div className={styles.taskMeta}>
                                                            <Calendar size={12} />
                                                            {task.due ? new Date(task.due).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : 'Tarih yok'}
                                                        </div>
                                                        <div className={styles.assignee}>
                                                            {task.assignee?.name?.[0] || 'U'}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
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
                            <span>{project.key?.toLowerCase() || 'genel'}-{String(id || '0000').substring(0, 4)}</span>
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

                {activeTab === 'team' && (
                    <div className="glass-panel" style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem' }}>
                            {/* Derive Team from Assignments + Creator */}
                            {(() => {
                                const members = new Map();
                                if (project.creator) {
                                    members.set(project.creator.id, { ...project.creator, role: 'Proje Yöneticisi' });
                                }
                                project.tasks?.forEach((t: any) => {
                                    if (t.assignee && !members.has(t.assignee.id)) {
                                        members.set(t.assignee.id, { ...t.assignee, role: 'Katılımcı' });
                                    }
                                });

                                const teamList = Array.from(members.values());

                                if (teamList.length === 0) return <div style={{ color: 'var(--text-muted)' }}>Henüz ekip üyesi yok.</div>

                                return teamList.map((member: any) => (
                                    <div key={member.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid var(--border-color)' }}>
                                        <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(45deg, var(--primary), var(--secondary, #ec4899))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'white' }}>
                                            {member.name?.[0] || 'U'}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 600 }}>{member.name}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{member.role || member.title || 'Üye'}</div>
                                        </div>
                                    </div>
                                ));
                            })()}
                        </div>
                    </div>
                )}



                {activeTab === 'files' && (
                    <div className={styles.filesGrid}>
                        {project.attachments && project.attachments.length > 0 ? (
                            project.attachments.map((file: any) => (
                                <div key={file.id} className={styles.fileCard}>
                                    <div className={styles.fileIcon}>
                                        <FileIcon size={24} />
                                    </div>
                                    <div className={styles.fileName}>{file.name}</div>
                                    <div className={styles.fileMeta}>{file.type || 'Dosya'} • {file.size ? (file.size / 1024).toFixed(1) + ' KB' : '-'}</div>
                                    <div style={{ position: 'absolute', top: '0.5rem', right: '0.5rem' }}>
                                        <button className="btn btn-ghost btn-icon" onClick={() => window.open(file.url, '_blank')}>
                                            <Download size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className={styles.fileCard} style={{ gridColumn: '1 / -1', borderStyle: 'dashed', background: 'transparent', opacity: 0.7, cursor: 'default' }}>
                                <div className={styles.fileIcon} style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>
                                    <FileIcon size={24} />
                                </div>
                                <div className={styles.fileName}>Dosya Bulunamadı</div>
                                <div className={styles.fileMeta}>Bu projeye henüz dosya yüklenmemiş.</div>
                            </div>
                        )}

                        <div className={styles.fileCard} style={{ borderStyle: 'dashed', background: 'transparent', opacity: 0.7 }}>
                            <div className={styles.fileIcon} style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>
                                <Plus size={24} />
                            </div>
                            <div className={styles.fileName}>Dosya Yükle</div>
                            <div className={styles.fileMeta}>Sürükle bırak veya tıkla</div>
                            <input
                                type="file"
                                style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}
                                onChange={async (e) => {
                                    if (e.target.files?.[0]) {
                                        const file = e.target.files[0];
                                        const formData = new FormData();
                                        formData.append('file', file);
                                        // Send current user ID if available
                                        if (currentUser?.id) {
                                            formData.append('userId', currentUser.id);
                                        }

                                        const promise = (async () => {
                                            const res = await fetch(`/api/projects/${id}/attachments`, {
                                                method: 'POST',
                                                body: formData
                                            });
                                            if (!res.ok) {
                                                const errData = await res.json();
                                                throw new Error(errData.details || errData.error || 'Yükleme başarısız');
                                            }
                                            return res.json();
                                        })();

                                        toast.promise(promise, {
                                            loading: 'Dosya yükleniyor...',
                                            success: (newFile) => {
                                                setProject((prev: any) => ({
                                                    ...prev,
                                                    attachments: [...(prev.attachments || []), newFile]
                                                }));
                                                return `${newFile.name} başarıyla yüklendi`;
                                            },
                                            error: (err) => `Hata: ${err.message}`
                                        });
                                    }
                                }}
                            />
                        </div>


                        {/* GitHub Repo Link Area */}
                        <div className={styles.fileCard} style={{ gridColumn: '1 / -1', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: 'rgba(0,0,0,0.2)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                                <div className={styles.fileIcon} style={{ background: '#24292e', color: 'white' }}>
                                    <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div className={styles.fileName} style={{ marginBottom: 2 }}>GitHub Repository</div>
                                    {project.githubUrl ? (
                                        <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontSize: '0.85rem', textDecoration: 'none' }}>
                                            {project.githubUrl}
                                        </a>
                                    ) : (
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Repo bağlanmamış</div>
                                    )}
                                </div>
                            </div>
                            <button className="btn btn-ghost" onClick={() => {
                                setRepoInput(project.githubUrl || '');
                                setIsGithubModalOpen(true);
                            }}>
                                {project.githubUrl ? 'Düzenle' : 'Bağla'}
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'settings' && (
                    <div className={styles.settingsContainer}>
                        <form className={styles.settingsSection} onSubmit={handleUpdateProject}>
                            <h3 className={styles.settingsTitle}>Genel Ayarlar</h3>
                            <div className="formGroup" style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Proje Adı</label>
                                <input name="name" type="text" defaultValue={project.name} className="input" style={{ width: '100%', padding: '0.75rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'white' }} />
                            </div>
                            <div className="formGroup">
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Açıklama</label>
                                <textarea name="description" defaultValue={project.description} className="input" rows={4} style={{ width: '100%', padding: '0.75rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'white' }} />
                            </div>
                            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                                <button type="submit" className="btn btn-primary">Değişiklikleri Kaydet</button>
                            </div>
                        </form>

                        <div className={clsx(styles.settingsSection, styles.dangerZone)}>
                            <h3 className={clsx(styles.settingsTitle, styles.dangerTitle)}>
                                <AlertTriangle size={20} style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'text-bottom' }} />
                                Tehlikeli Bölge
                            </h3>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                                Bu eylemler geri alınamaz. Lütfen dikkatli olun.
                            </p>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button className="btn" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                                    <Archive size={16} /> Projeyi Arşivle
                                </button>
                                <button className="btn" style={{ background: '#ef4444', color: 'white', border: 'none' }} onClick={handleDeleteProject}>
                                    <Trash2 size={16} /> Projeyi Sil
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>

            {/* Github Modal */}
            {isGithubModalOpen && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                }} onClick={() => setIsGithubModalOpen(false)}>
                    <div style={{
                        background: '#1e1e1e', padding: '2rem', borderRadius: '1rem', width: '90%', maxWidth: '500px',
                        border: '1px solid var(--border-color)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                    }} onClick={e => e.stopPropagation()}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>GitHub Bağlantısı</h3>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Repository URL</label>
                            <input
                                autoFocus
                                type="text"
                                value={repoInput}
                                onChange={e => setRepoInput(e.target.value)}
                                placeholder="https://github.com/organization/project"
                                className="input"
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: 'white' }}
                                onKeyDown={e => {
                                    if (e.key === 'Enter') {
                                        updateProjectData({ githubUrl: repoInput });
                                        setIsGithubModalOpen(false);
                                    }
                                }}
                            />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                            <button className="btn btn-ghost" onClick={() => setIsGithubModalOpen(false)}>İptal</button>
                            <button className="btn btn-primary" onClick={() => {
                                updateProjectData({ githubUrl: repoInput });
                                setIsGithubModalOpen(false);
                            }}>
                                Kaydet
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div >
    );
}
