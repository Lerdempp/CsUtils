'use client';

import { X, Maximize, Trash2 } from 'lucide-react';
import { Target, Lineup } from '@prisma/client';
import { useRef } from 'react';
import { useStore } from '@/lib/store';
import { deleteLineup } from '@/actions/utility.actions';

interface Props {
  target: Target;
  lineup: Lineup;
  onClose: () => void;
}

const typeConfig: Record<string, { bg: string; color: string }> = {
  SMOKE:   { bg: 'rgba(100,116,139,0.15)', color: '#94a3b8' },
  FLASH:   { bg: 'rgba(234,179,8,0.12)',   color: '#fbbf24' },
  MOLOTOV: { bg: 'rgba(249,115,22,0.12)',  color: '#fb923c' },
  HE:      { bg: 'rgba(34,197,94,0.12)',   color: '#4ade80' },
};

const iconBtnStyle = (danger = false): React.CSSProperties => ({
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  width: 32, height: 32,
  padding: 0,
  background: danger ? 'rgba(239,68,68,0.08)' : 'rgba(255,255,255,0.05)',
  border: danger ? '1px solid rgba(239,68,68,0.2)' : '1px solid rgba(255,255,255,0.07)',
  borderRadius: 8,
  color: danger ? '#f87171' : '#8892a4',
  cursor: 'pointer',
  flexShrink: 0,
  transition: 'all 0.15s',
});

export default function UtilityModal({ target, lineup, onClose }: Props) {
  const videoContainerRef = useRef<HTMLDivElement>(null);
  const { isAdminMode } = useStore();

  const handleDelete = async () => {
    if (confirm("Bu lineup'ı silmek istiyor musun?")) {
      await deleteLineup(lineup.id, target.mapId);
      onClose();
    }
  };

  const getVideoConfig = (url: string) => {
    let embedUrl = url;
    let isMp4 = url.endsWith('.mp4') || url.endsWith('.webm') || url.includes('/uploads/');
    let ytVideoId = '';

    // YouTube regex pattern for watch, shorts, embed, youtu.be
    const ytRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
    const match = url.match(ytRegex);
    if (match && match[1]) ytVideoId = match[1];

    if (ytVideoId) {
      isMp4 = false;
      // Clean player parameters: 
      // iv_load_policy=3 hide annotations, modestbranding=1 (shows little YT logo only on pause), 
      // rel=0 (don't show related videos from other channels), loop=1 with playlist (required for looping YT embeds)
      embedUrl = `https://www.youtube.com/embed/${ytVideoId}?autoplay=1&mute=1&controls=1&rel=0&modestbranding=1&iv_load_policy=3&loop=1&playlist=${ytVideoId}`;
    } else if (url.includes('streamable.com/') && !url.includes('/e/')) {
      embedUrl = url.replace('streamable.com/', 'streamable.com/e/') + '?autoplay=1&muted=1';
    }

    return { embedUrl, isMp4 };
  };

  const { embedUrl, isMp4 } = getVideoConfig(lineup.videoUrl);

  const handleFullscreen = () => {
    if (!videoContainerRef.current) return;
    document.fullscreenElement ? document.exitFullscreen() : videoContainerRef.current.requestFullscreen();
  };

  const tc = typeConfig[target.type] ?? typeConfig.SMOKE;

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      height: 560,
      background: '#0d1220',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 20,
      boxShadow: '0 16px 48px -8px rgba(0,0,0,0.7)',
      overflow: 'hidden',
    }}>
      {/* ── Header ── */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        padding: '18px 20px 16px',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        flexShrink: 0,
        background: 'rgba(0,0,0,0.2)',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Title */}
          <h2 style={{ fontSize: 15, fontWeight: 600, color: '#f0f4ff', margin: 0, lineHeight: 1.3 }}>
            {target.title}
          </h2>

          {/* Badges */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center',
              padding: '3px 10px',
              fontSize: 11, fontWeight: 600, letterSpacing: '0.02em',
              borderRadius: 9999,
              background: tc.bg, color: tc.color,
              border: `1px solid ${tc.color}33`,
            }}>
              {target.type}
            </span>
            <span style={{
              display: 'inline-flex', alignItems: 'center',
              padding: '3px 10px',
              fontSize: 11, fontWeight: 600, letterSpacing: '0.02em',
              borderRadius: 9999,
              background: 'rgba(255,255,255,0.06)',
              color: '#8892a4',
              border: '1px solid rgba(255,255,255,0.08)',
            }}>
              {lineup.technique}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button onClick={handleFullscreen} title="Tam Ekran" style={iconBtnStyle()}>
            <Maximize size={14} />
          </button>
          <button onClick={onClose} style={iconBtnStyle()}>
            <X size={14} />
          </button>
        </div>
      </div>

      {/* ── Video ── */}
      <div ref={videoContainerRef} style={{ flex: 1, background: '#000', position: 'relative', overflow: 'hidden', minHeight: 0 }}>
        {isMp4 ? (
          <video
            src={embedUrl}
            autoPlay controls={false} loop playsInline
            style={{ width: '100%', height: '100%', objectFit: 'contain', pointerEvents: 'none' }}
          />
        ) : (
          <iframe
            src={embedUrl}
            style={{ width: '100%', height: '100%', border: 'none' }}
            allowFullScreen
            title="Lineup Video"
            sandbox="allow-scripts allow-same-origin allow-presentation"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        )}
      </div>

      {/* ── Footer ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 20px',
        borderTop: '1px solid rgba(255,255,255,0.07)',
        flexShrink: 0,
        background: 'rgba(0,0,0,0.15)',
        gap: 12,
      }}>
        <p style={{
          flex: 1, fontSize: 13, lineHeight: 1.6, color: '#8892a4', margin: 0,
          overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
        }}>
          {lineup.description || 'Açıklama bulunmuyor.'}
        </p>

        {isAdminMode && (
          <button onClick={handleDelete} title="Sil" style={iconBtnStyle(true)}>
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
