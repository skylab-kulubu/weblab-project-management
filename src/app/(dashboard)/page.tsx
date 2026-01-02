'use client';

import React, { useEffect, useState } from 'react';
import styles from './page.module.css';
import { Plus, TrendingUp, TrendingDown, Clock, CheckCircle2, AlertCircle, Loader2, Users, CalendarClock } from 'lucide-react';
import clsx from 'clsx';
import Link from 'next/link';

export default function Home() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard')
      .then(res => res.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(e => console.error(e));
  }, []);

  if (loading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Loader2 className="animate-spin" size={32} color="var(--primary)" /></div>;

  const { stats, recentProjects } = data || {};

  // API'den gelen veriler
  const activeProjectsCount = stats?.activeProjects || 0;
  const completedProjectsCount = stats?.completedProjects || 0;
  const teamEfficiency = stats?.teamEfficiency || 0;
  const totalUsersCount = stats?.totalUsers || 0;

  const statCards = [
    { label: 'Aktif Projeler', value: activeProjectsCount, icon: Clock },
    { label: 'Tamamlanan', value: completedProjectsCount, icon: CheckCircle2 },
    { label: 'Ekip Verimliliği', value: `%${teamEfficiency}`, icon: TrendingUp },
    { label: 'Toplam Üye', value: totalUsersCount, icon: Users },
  ];

  return (
    <div className="container animate-in">
      <header className={styles.header}>
        <div>
          <h1 className={styles.welcomeText}>Yönetim Merkezi</h1>
          <p className={styles.dateText}>Hoş geldin, işte projelerin güncel durumu.</p>
        </div>
        <Link href="/projects">
          <button className="btn btn-primary">
            <Plus size={20} />
            Yeni Proje
          </button>
        </Link>
      </header>

      {/* Stats Section */}
      <section className={styles.statsGrid}>
        {statCards.map((stat, index) => (
          <div key={index} className={styles.statCard}>
            <div className={styles.statHeader}>
              <span className={styles.statLabel}>{stat.label}</span>
              <div className={styles.iconBox}>
                <stat.icon size={18} />
              </div>
            </div>
            <div className={styles.statValue}>{stat.value}</div>
          </div>
        ))}
      </section>

      {/* Recent Projects Section */}
      <section>
        <div className={styles.sectionTitle}>
          <h2>Son Projeler</h2>
          <Link href="/projects"><button className="btn btn-ghost">Tümünü İncele</button></Link>
        </div>

        <div className={styles.projectGrid}>
          {recentProjects?.map((project: any) => {
            // Mock progress calculation based on basic math (ID hash) to stay consistent but look dynamic
            // In real app, this comes from backend: project.completedTasks / project.totalTasks
            const mockProgress = (project.name.length * 7) % 100;

            return (
              <Link href={`/projects/${project.id}`} key={project.id} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                <div className={styles.projectCard}>
                  <div className={styles.projectHeader}>
                    <div className={styles.projectIcon}>
                      {project.key || project.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 className={styles.projectTitle}>{project.name}</h3>
                      <p className={styles.projectMeta}>{project.description ? (project.description.length > 60 ? project.description.substring(0, 60) + '...' : project.description) : 'Açıklama yok'}</p>
                    </div>
                  </div>

                  <div className={styles.progressBarContainer}>
                    <div className={styles.progressLabel}>
                      <span>İlerleme</span>
                      <span>%{mockProgress}</span>
                    </div>
                    <div className={styles.progressBar}>
                      <div className={styles.progressFill} style={{ width: `${mockProgress}%` }}></div>
                    </div>
                  </div>

                  <div className={styles.projectFooter}>
                    <div className={styles.members}>
                      {/* Placeholder names based on project creator if available, else static initials */}
                      <div className={styles.memberAvatar}>
                        {project.creator?.name ? project.creator.name.substring(0, 1) : 'A'}
                      </div>
                      <div className={styles.memberAvatar} style={{ background: 'rgba(255,255,255,0.05)', color: 'white' }}>+</div>
                    </div>
                    <div className="badge badge-neutral">{project.status}</div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
