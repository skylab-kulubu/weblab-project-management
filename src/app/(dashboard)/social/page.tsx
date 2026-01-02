'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Calendar, Image as ImageIcon, Loader2, MessageCircle, Heart, Share2, User } from 'lucide-react';

export default function FeedPage() {
    const [posts, setPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchPosts = () => {
        fetch('/api/social')
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setPosts(data);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchPosts();
    }, []);



    return (
        <div className="container" style={{ maxWidth: '800px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div>
                        <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Proje Akışı</h1>
                        <p style={{ color: 'var(--text-muted)' }}>Ekip neler yapıyor?</p>
                    </div>
                </div>
            </div>

            {/* Feed */}
            {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '4rem' }}><Loader2 className="animate-spin" /></div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {posts.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                            Henüz gönderi yok.
                        </div>
                    )}
                    {posts.map(post => {
                        return (
                            <div key={post.id} className="glass-panel" style={{ padding: '0', overflow: 'hidden' }}>
                                {/* Post Header */}
                                <div style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    {post.creator?.avatarUrl ? (
                                        <img src={post.creator.avatarUrl} alt={post.creator.name} style={{ width: '40px', height: '40px', borderRadius: '50%' }} />
                                    ) : (
                                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <User size={20} />
                                        </div>
                                    )}
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 600 }}>{post.creator?.name || 'Anonim'}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                            {post.scheduledFor ? new Date(post.scheduledFor).toLocaleDateString() : 'Az önce'}
                                        </div>
                                    </div>
                                </div>

                                {/* Content */}
                                <div style={{ padding: '1.5rem' }}>
                                    <p style={{ lineHeight: '1.6', fontSize: '1rem', whiteSpace: 'pre-wrap' }}>{post.content}</p>
                                    {post.imageUrl && (
                                        <div style={{ marginTop: '1rem', borderRadius: '0.5rem', overflow: 'hidden' }}>
                                            <img src={post.imageUrl} alt="Post content" style={{ width: '100%', objectFit: 'cover' }} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
