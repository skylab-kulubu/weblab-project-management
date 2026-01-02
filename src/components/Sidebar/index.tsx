'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Layout, List, CheckSquare, Users, PieChart, Settings, LogOut, MessageSquare, Mail, Share2 } from 'lucide-react';
import clsx from 'clsx';
import styles from './sidebar.module.css';

const MENU_ITEMS = [
  { icon: Layout, label: 'Panel', href: '/' },
  { icon: List, label: 'Projeler', href: '/projects' },
  { icon: CheckSquare, label: 'Görevler', href: '/tasks' },
  { icon: Users, label: 'Ekip', href: '/team' },
  { icon: MessageSquare, label: 'Mesajlar', href: '/messages' },
  // { icon: Mail, label: 'E-Posta', href: '/mail' }, // Mesajlara dahil edildi
  { icon: Share2, label: 'Proje Akışı', href: '/social' },
  { icon: PieChart, label: 'Raporlar', href: '/reports' },
  { icon: Settings, label: 'Ayarlar', href: '/settings' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>WL</div>
        <span>Weblab</span>
      </div>

      <nav className={styles.nav}>
        {MENU_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(styles.navItem, isActive && styles.active)}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
              {isActive && <div className={styles.activeIndicator} />}
            </Link>
          );
        })}
      </nav>

      <div className={styles.userSection}>
        <div className={styles.avatar}>EA</div>
        <div className={styles.userInfo}>
          <div className={styles.userName}>Ersel A.</div>
          <div className={styles.userRole}>Team Lead</div>
        </div>
        <LogOut size={16} className={styles.logoutIcon} />
      </div>
    </aside>
  );
}
