'use client';

import React, { useState, useEffect } from 'react';
import { Plus, MoreHorizontal, MessageSquare, Calendar, CheckCircle2, Circle, Clock, Loader2 } from 'lucide-react';

const COLUMNS = [
    { id: 'TODO', title: 'Yapılacaklar', color: '#6366f1', icon: Circle },
    { id: 'IN_PROGRESS', title: 'Sürüyor', color: '#eab308', icon: Clock },
    { id: 'DONE', title: 'Tamamlandı', color: '#22c55e', icon: CheckCircle2 },
];

export default function TasksPage() {
    const [tasks, setTasks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchTasks = () => {
        fetch('/api/tasks')
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setTasks(data);
                setLoading(false);
            })
            .catch(err => console.error(err));
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const toggleTaskStatus = async (taskId: string, currentStatus: string) => {
        const newStatus = currentStatus === 'DONE' ? 'TODO' : 'DONE';

        // Optimistic Update
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));

        try {
            await fetch(`/api/tasks/${taskId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
        } catch (error) {
            console.error('Task update failed', error);
            fetchTasks(); // Revert on error
        }
    };

    if (loading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Loader2 className="animate-spin" /></div>;

    const myTasks = tasks; // Real app would filter by user ID

    return (
        <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Görevlerim</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Sana atanan tüm işler burada.</p>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {myTasks.length === 0 && <div style={{ color: 'var(--text-muted)' }}>Henüz üzerine atanmış bir görev yok.</div>}

                {myTasks.map(task => (
                    <div key={task.id} className="glass-panel" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', opacity: task.status === 'DONE' ? 0.6 : 1 }}>
                        <div
                            onClick={() => toggleTaskStatus(task.id, task.status)}
                            style={{
                                width: '24px', height: '24px', borderRadius: '50%',
                                border: '2px solid ' + (task.status === 'DONE' ? '#22c55e' : 'var(--text-muted)'),
                                background: task.status === 'DONE' ? '#22c55e' : 'transparent',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                cursor: 'pointer', flexShrink: 0
                            }}
                        >
                            {task.status === 'DONE' && <CheckCircle2 size={16} color="white" />}
                        </div>

                        <div style={{ flex: 1 }}>
                            <div style={{ textDecoration: task.status === 'DONE' ? 'line-through' : 'none', fontWeight: 600, fontSize: '1.1rem' }}>
                                {task.title}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', gap: '1rem', marginTop: '0.25rem' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Calendar size={14} /> {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'Tarih yok'}</span>
                                {task.priority === 'URGENT' && <span style={{ color: '#f43f5e', fontWeight: 'bold' }}>ACİL</span>}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
