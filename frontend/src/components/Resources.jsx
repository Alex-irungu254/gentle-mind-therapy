import React, { useState, useEffect } from 'react';
import { BookOpen, Music, Video, Image, Eye } from 'lucide-react';
import { postsAPI } from '../api';

const typeConfig = {
  text: { icon: BookOpen, label: 'Articles', color: 'var(--teal-dark)' },
  image: { icon: Image, label: 'Gallery', color: 'var(--teal-mid)' },
  audio: { icon: Music, label: 'Audio', color: '#D4956A' },
  video: { icon: Video, label: 'Videos', color: '#1A1A1E' },
};

const Resources = () => {
  const [posts, setPosts] = useState([]);
  const [activeType, setActiveType] = useState('all');

  useEffect(() => {
    postsAPI.getAll().then(r => setPosts(r.data.results || r.data)).catch(() => {
      setPosts([
        { id:1, title:'Understanding Anxiety in Modern Life', content:'Anxiety is one of the most common mental health challenges. Learn how to recognize the signs.', post_type:'text', views:234, created_at: new Date().toISOString() },
        { id:2, title:'5 Mindfulness Techniques for Stress Relief', content:'Mindfulness creates space between you and your reactions. Here are five techniques to start today.', post_type:'text', views:189, created_at: new Date().toISOString() },
        { id:3, title:'The Science of Sleep and Mental Health', content:'Poor sleep and mental health are deeply intertwined. Research shows improving sleep quality dramatically reduces symptoms.', post_type:'text', views:311, created_at: new Date().toISOString() },
      ]);
    });
  }, []);

  const filtered = activeType === 'all' ? posts : posts.filter(p => p.post_type === activeType);

  return (
    <section style={{ padding: '100px 2rem', background: 'var(--page-bg)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.15em', color: 'var(--teal-dark)', textTransform: 'uppercase', marginBottom: 12 }}>Library</div>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(2rem, 4vw, 3rem)', color: '#1A1A1E', marginBottom: 16 }}>
            Resources for your <em>journey</em>
          </h2>
          <p style={{ color: '#4A4A6A', maxWidth: 520, margin: '0 auto', lineHeight: 1.8 }}>
            Articles, audio sessions, videos, and images curated to support your mental wellness between sessions.
          </p>
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 40, flexWrap: 'wrap' }}>
          {['all', ...Object.keys(typeConfig)].map(type => (
            <button key={type} onClick={() => setActiveType(type)} style={{
              padding: '10px 22px', borderRadius: 100, fontWeight: 500, fontSize: 14,
              background: activeType === type ? 'linear-gradient(135deg, var(--teal-dark), var(--teal-mid))' : 'var(--card-bg)',
              color: activeType === type ? 'white' : '#4A4A6A',
              border: activeType === type ? 'none' : '1px solid rgba(37,99,235,0.2)',
              boxShadow: activeType === type ? '0 4px 14px rgba(37,99,235,0.3)' : 'none',
              transition: 'all 0.2s ease',
            }}>
              {type === 'all' ? 'All' : typeConfig[type].label}
            </button>
          ))}
        </div>

        {/* Posts grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
          {filtered.map(post => {
            const config = typeConfig[post.post_type] || typeConfig.text;
            const Icon = config.icon;
            return (
              <div key={post.id} style={{
                background: 'var(--card-bg)', borderRadius: 20, overflow: 'hidden',
                boxShadow: '0 6px 20px rgba(26,26,30,0.12)',
                transition: 'all 0.3s ease', cursor: 'pointer',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(26,26,30,0.12)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 20px rgba(26,26,30,0.06)'; }}
              >
                <div style={{ height: 160, background: `linear-gradient(135deg, ${config.color}22, ${config.color}44)`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  {post.media_file_url ? (
                    post.post_type === 'image' ? <img src={post.media_file_url} alt={post.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> :
                    post.post_type === 'video' ? <video src={post.media_file_url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> :
                    post.post_type === 'audio' ? <audio controls src={post.media_file_url} style={{ width: '90%' }} /> : null
                  ) : (
                    <Icon size={48} color={config.color} opacity={0.6} />
                  )}
                  <div style={{ position: 'absolute', top: 12, left: 12, background: config.color, color: 'var(--card-bg)', padding: '4px 12px', borderRadius: 100, fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>
                    {config.label}
                  </div>
                </div>
                <div style={{ padding: '1.25rem' }}>
                  <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 17, color: '#1A1A1E', marginBottom: 8, lineHeight: 1.3 }}>{post.title}</h3>
                  <p style={{ color: '#4A4A6A', fontSize: 13, lineHeight: 1.6, marginBottom: 12 }}>{post.content?.slice(0, 100)}...</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#8A8AAA', fontSize: 12 }}>
                    <Eye size={14} /> {post.views} views · {new Date(post.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#8A8AAA' }}>
            <BookOpen size={48} style={{ marginBottom: 16, opacity: 0.4 }} />
            <p>No content of this type yet. Check back soon!</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default Resources;
