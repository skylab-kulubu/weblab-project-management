'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Users, Loader2, X, Search, Calendar, FolderGit2 } from 'lucide-react';
import Link from 'next/link';
import styles from './page.module.css';
import clsx from 'clsx';

interface Project {
    id: string;
    key: string;
    name: string;
    description: string;
    status: string;
    tags: string[];
    taskCount?: number;
    creator?: {
        name: string;
        avatarUrl?: string;
    };
    updatedAt?: string;
}

export default function ProjectsPage() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newProjectData, setNewProjectData] = useState({ name: '', description: '', key: '' });
    const [createLoading, setCreateLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const [filterStatus, setFilterStatus] = useState('ALL');

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = (query = '') => {
        fetch(`/api/projects?q=${query}`)
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setProjects(data);
                setLoading(false);
            })
            .catch(err => console.error(err));
    };

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setSearchQuery(val);
        // Basit client-side filtreleme yerine, gerçek aramayı tetikle
        fetchProjects(val);
    };

    const filteredProjects = projects.filter(p => {
        if (filterStatus === 'ALL') return true;
        return p.status === filterStatus;
    });

    const formatDate = (dateString?: string) => {
        if (!dateString) return 'Tarih yok';
        return new Date(dateString).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
    };

    const handleCreateProject = async () => {
        if (!newProjectData.name || !newProjectData.key) return;
        setCreateLoading(true);

        try {
            const res = await fetch('/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newProjectData)
            });

            if (res.ok) {
                setShowCreateModal(false);
                setNewProjectData({ name: '', description: '', key: '' });
                fetchProjects();
            }
        } catch (error) {
            console.error(error);
        } finally {
            setCreateLoading(false);
        }
    };

    return (
        <div className="container animate-in">
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>Projeler</h1>
                    <p className={styles.subtitle}>Projelerini yönet, ilerlemeyi takip et.</p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <div className={styles.searchWrapper}>
                        <Search size={16} className={styles.searchIcon} />
                        <input
                            type="text"
                            placeholder="Ara..."
                            className={styles.searchInput}
                            value={searchQuery}
                            onChange={handleSearch}
                        />
                    </div>

                    <select
                        className={styles.filterSelect}
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                    >
                        <option value="ALL">Tümü</option>
                        <option value="ACTIVE">Aktif</option>
                        <option value="COMPLETED">Tamamlanan</option>
                        <option value="PLANNING">Planlanan</option>
                    </select>

                    <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
                        <Plus size={18} />
                        <span className="hidden-mobile">Yeni</span>
                    </button>
                </div>
            </header>

            {loading ? (
                <div className={styles.loadingState}>
                    <Loader2 className="animate-spin" size={32} color="var(--primary)" />
                </div>
            ) : filteredProjects.length === 0 ? (
                <div className={styles.emptyState}>
                    <div className={styles.emptyIcon}><FolderGit2 size={48} /></div>
                    <h3>Proje Bulunamadı</h3>
                    <p>Arama kriterlerinize uygun proje yok veya henüz hiç proje oluşturmadınız.</p>
                    {projects.length === 0 && (
                        <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
                            <Plus size={18} /> İlk Projeni Oluştur
                        </button>
                    )}
                </div>
            ) : (
                <div className={styles.grid}>
                    {filteredProjects.map((project) => (
                        <Link href={`/projects/${project.id}`} key={project.id} className={styles.cardLink}>
                            <div className={clsx("glass-panel", styles.card)}>
                                <div className={styles.cardHeader}>
                                    <div className={styles.projectIcon}>
                                        {project.key || project.name.substring(0, 2).toUpperCase()}
                                    </div>
                                    <span className={clsx("badge",
                                        project.status === 'ACTIVE' ? "badge-success" :
                                            project.status === 'COMPLETED' ? "badge-primary" : "badge-neutral"
                                    )}>
                                        {project.status === 'ACTIVE' ? 'Aktif' :
                                            project.status === 'COMPLETED' ? 'Tamamlandı' :
                                                project.status === 'PLANNING' ? 'Planlanıyor' : project.status}
                                    </span>
                                </div>

                                <h3 className={styles.cardTitle}>{project.name}</h3>
                                <p className={styles.cardDesc}>
                                    {project.description || "Açıklama girilmemiş."}
                                </p>

                                <div className={styles.cardInfoGrid}>
                                    <div className={styles.infoItem}>
                                        <span className={styles.infoLabel}>Görevler</span>
                                        <span className={styles.infoValue}>
                                            {(project as any)._count?.tasks || 0}
                                        </span>
                                    </div>
                                    <div className={styles.infoItem}>
                                        <span className={styles.infoLabel}>Ekip</span>
                                        <div className={styles.miniAvatars}>
                                            <div className={styles.miniAvatar}>{project.creator?.name?.[0] || 'U'}</div>
                                        </div>
                                    </div>
                                </div>

                                <div className={styles.cardFooter}>
                                    <div className={styles.date}>
                                        <Calendar size={14} />
                                        <span>{formatDate(project.updatedAt)}</span>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {/* Create Project Modal */}
            {showCreateModal && (
                <div className={styles.modalOverlay}>
                    <div className={clsx("glass-panel", styles.modalContent)}>
                        <div className={styles.modalHeader}>
                            <h3>Yeni Proje Oluştur</h3>
                            <button onClick={() => setShowCreateModal(false)} className="btn btn-ghost btn-icon">
                                <X size={20} />
                            </button>
                        </div>

                        <div className={styles.formGroup}>
                            <label>Proje Adı</label>
                            <input
                                type="text"
                                placeholder="Örn: Mobil Uygulama Yenileme"
                                value={newProjectData.name}
                                onChange={e => setNewProjectData({ ...newProjectData, name: e.target.value })}
                                className="input-field"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Proje Anahtarı (Kısa Kod)</label>
                            <input
                                type="text"
                                placeholder="Örn: APP (Maks 3 karakter)"
                                maxLength={3}
                                value={newProjectData.key}
                                onChange={e => setNewProjectData({ ...newProjectData, key: e.target.value.toUpperCase() })}
                                className="input-field"
                            />
                            <small className="text-muted">Görev ID'leri için kullanılır (Örn: APP-101)</small>
                        </div>

                        <div className={styles.formGroup}>
                            <label>Açıklama</label>
                            <textarea
                                placeholder="Proje hakkında kısa bilgi..."
                                value={newProjectData.description}
                                onChange={e => setNewProjectData({ ...newProjectData, description: e.target.value })}
                                className="input-field"
                                style={{ minHeight: '120px', resize: 'vertical' }}
                            />
                        </div>

                        <div className={styles.modalActions}>
                            <button className="btn btn-ghost" onClick={() => setShowCreateModal(false)}>İptal</button>
                            <button className="btn btn-primary" onClick={handleCreateProject} disabled={createLoading}>
                                {createLoading ? <Loader2 className="animate-spin" size={18} /> : 'Projeyi Başlat'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
