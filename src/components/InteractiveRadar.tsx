'use client';

import { useRef, MouseEvent } from 'react';
import { ArrowLeft, Plus, Eye, Info } from 'lucide-react';
import Image from 'next/image';
import { useStore } from '@/lib/store';
import styles from './InteractiveRadar.module.css';
import AdminPanel from './AdminPanel';
import UtilityModal from './UtilityModal';
import { Map, Target, Lineup } from '@prisma/client';

type TargetWithLineups = Target & { lineups: Lineup[] };
type MapWithTargets    = Map    & { targets: TargetWithLineups[] };

const typeIcon: Record<string, string> = {
  SMOKE:   '/assets/smoke.webp',
  FLASH:   '/assets/flash.png',
  MOLOTOV: '/assets/moly.webp',
  HE:      '/assets/he.webp',
};

/* ─── Shared inline style tokens ─── */
const S = {
  card: {
    background: '#0d1220',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 20,
    boxShadow: '0 8px 32px -8px rgba(0,0,0,0.6)',
    padding: '24px',
  } as React.CSSProperties,
  
  textPrimary:   { color: '#f0f4ff' },
  textSecondary: { color: '#8892a4' },
  textMuted:     { color: '#4a5568' },
  
  badge: (bg: string, color: string) => ({
    display: 'inline-flex', alignItems: 'center',
    padding: '3px 10px',
    fontSize: 11, fontWeight: 600, letterSpacing: '0.02em',
    borderRadius: 9999,
    background: bg, color,
    border: `1px solid ${color}33`,
  }) as React.CSSProperties,

  divider: { height: 1, background: 'rgba(255,255,255,0.06)', margin: '16px 0' } as React.CSSProperties,
} as const;

const typeConfig: Record<string, { bg: string; color: string }> = {
  SMOKE:   { bg: 'rgba(100,116,139,0.15)', color: '#94a3b8' },
  FLASH:   { bg: 'rgba(234,179,8,0.12)',   color: '#fbbf24' },
  MOLOTOV: { bg: 'rgba(249,115,22,0.12)',  color: '#fb923c' },
  HE:      { bg: 'rgba(34,197,94,0.12)',   color: '#4ade80' },
};

export default function InteractiveRadar({ mapData }: { mapData: MapWithTargets }) {
  const {
    isAdminMode,
    activeTargetId, setActiveTargetId,
    activeLineupId, setActiveLineupId,
    adminStep, startAddingUtility, startAddingToExistingTarget,
    setTargetPos, setStandPos, cancelAdding,
    targetPos, standPos, existingTargetId,
    adminTool, setAdminTool,
    activeFilter,
  } = useStore();

  const radarRef = useRef<HTMLDivElement>(null);

  const handleRadarClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!radarRef.current) return;
    if (!isAdminMode) { setActiveTargetId(null); return; }
    if (adminTool === 'VIEW' && adminStep === 'NONE') { setActiveTargetId(null); return; }

    const rect = radarRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    if (adminStep === 'NONE' || adminStep === 'SELECT_TARGET') {
      setActiveTargetId(null);
      setAdminTool('ADD');
      setTargetPos({ x, y });
    } else if (adminStep === 'SELECT_STAND') {
      setStandPos({ x, y });
    }
  };

  const visibleTargets = activeFilter
    ? mapData.targets.filter((t: TargetWithLineups) => t.type === activeFilter)
    : mapData.targets;

  const activeTarget        = mapData.targets.find((t: Target) => t.id === activeTargetId);
  const activeLineupContent = activeTarget?.lineups.find((l: Lineup) => l.id === activeLineupId);

  /* ── Back button ── */
  const BackBtn = ({ onClick }: { onClick: () => void }) => (
    <button
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '6px 10px',
        marginBottom: 20,
        background: 'transparent',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 8,
        color: '#8892a4',
        cursor: 'pointer',
        fontSize: 12, fontWeight: 500,
        fontFamily: 'inherit',
        transition: 'all 0.15s',
      }}
    >
      <ArrowLeft size={13} />
      Geri
    </button>
  );

  /* ── Empty / hint box ── */
  const HintBox = ({ children }: { children: React.ReactNode }) => (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 12,
      padding: '14px 16px',
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 12,
    }}>
      <Info size={14} style={{ color: '#4a5568', flexShrink: 0, marginTop: 1 }} />
      <p style={{ fontSize: 13, lineHeight: 1.6, color: '#8892a4', margin: 0 }}>{children}</p>
    </div>
  );

  /* ── Side panel renderer ── */
  const renderSidePanel = () => {
    
    /* Admin: actively flowing through add steps */
    if (isAdminMode && adminStep !== 'NONE') {
      if ((targetPos || existingTargetId) && standPos) {
        return (
          <AdminPanel
            mapId={mapData.id}
            targetX={targetPos?.x || 0}
            targetY={targetPos?.y || 0}
            standX={standPos.x}
            standY={standPos.y}
            existingTargetId={existingTargetId}
            onClose={() => { cancelAdding(); setActiveTargetId(existingTargetId || null); }}
          />
        );
      }
      return (
        <div style={S.card}>
          <BackBtn onClick={() => { cancelAdding(); setActiveTargetId(null); }} />
          <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#4a5568', marginBottom: 12 }}>
            {adminStep === 'SELECT_TARGET' && !existingTargetId ? 'Adım 1 / 2' : 'Adım 2 / 2'}
          </p>
          <p style={{ fontSize: 14, lineHeight: 1.7, color: '#8892a4', margin: 0 }}>
            {adminStep === 'SELECT_TARGET' && !existingTargetId
              ? '📍 Haritada utilitenin düşeceği noktaya tıkla.'
              : '🧍 Haritada karakterin atış için duracağı noktaya tıkla.'}
          </p>
        </div>
      );
    }

    /* Lineup opened */
    if (activeLineupContent) {
      return (
        <UtilityModal
          target={activeTarget!}
          lineup={activeLineupContent}
          onClose={() => setActiveLineupId(null)}
        />
      );
    }

    /* Target selected → lineups list */
    if (activeTarget) {
      const tc = typeConfig[activeTarget.type] ?? typeConfig.SMOKE;
      return (
        <div style={S.card}>
          <BackBtn onClick={() => setActiveTargetId(null)} />

          {/* Target title + type */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: '#f0f4ff', margin: 0 }}>{activeTarget.title}</h3>
              <span style={S.badge(tc.bg, tc.color)}>{activeTarget.type}</span>
            </div>
            <p style={{ fontSize: 12, color: '#4a5568', margin: 0 }}>
              {activeTarget.lineups.length} lineup kayıtlı
            </p>
          </div>

          <div style={S.divider} />

          {/* Lineup list */}
          {activeTarget.lineups.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {activeTarget.lineups.map((lineup) => {
                const isActive = activeLineupId === lineup.id;
                return (
                  <button
                    key={lineup.id}
                    onClick={() => setActiveLineupId(lineup.id)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '12px 16px',
                      background: isActive ? 'rgba(6,214,160,0.1)' : 'rgba(255,255,255,0.03)',
                      border: isActive ? '1px solid rgba(6,214,160,0.3)' : '1px solid rgba(255,255,255,0.07)',
                      borderRadius: 12,
                      cursor: 'pointer',
                      width: '100%',
                      textAlign: 'left',
                      fontFamily: 'inherit',
                      transition: 'all 0.15s',
                    }}
                  >
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 500, color: '#f0f4ff', margin: '0 0 2px' }}>{lineup.technique}</p>
                      {lineup.description && (
                        <p style={{ fontSize: 12, color: '#4a5568', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 200 }}>
                          {lineup.description}
                        </p>
                      )}
                    </div>
                    <span style={{ fontSize: 18, color: '#4a5568', flexShrink: 0, marginLeft: 8 }}>→</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <HintBox>Bu hedef için henüz kayıtlı lineup yok.</HintBox>
          )}

          {isAdminMode && (
            <>
              <div style={S.divider} />
              <button
                onClick={() => startAddingToExistingTarget(activeTarget.id, { x: activeTarget.positionX, y: activeTarget.positionY })}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  width: '100%',
                  padding: '10px 0',
                  background: '#06d6a0',
                  border: 'none',
                  borderRadius: 10,
                  color: '#060d1a',
                  fontSize: 13, fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  transition: 'opacity 0.15s',
                }}
              >
                <Plus size={15} />
                Bu Hedefe Lineup Ekle
              </button>
            </>
          )}
        </div>
      );
    }

    /* Default: idle */
    if (isAdminMode) {
      return (
        <div style={S.card}>
          <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#4a5568', margin: '0 0 16px' }}>
            Admin Kontrol Paneli
          </p>

          {/* Tool toggle */}
          <div style={{
            display: 'flex', padding: 4,
            background: '#080c14',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 12,
            marginBottom: 16,
          }}>
            {[
              { tool: 'ADD' as const, label: 'Yeni Ekle',    icon: <Plus size={13} />, action: () => { setAdminTool('ADD'); startAddingUtility(); } },
              { tool: 'VIEW' as const, label: 'İncele & Sil', icon: <Eye  size={13} />, action: () => setAdminTool('VIEW') },
            ].map(({ tool, label, icon, action }) => {
              const active = adminTool === tool;
              return (
                <button
                  key={tool}
                  onClick={action}
                  style={{
                    flex: 1,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                    padding: '9px 0',
                    borderRadius: 9,
                    background: active ? (tool === 'ADD' ? '#06d6a0' : 'rgba(255,255,255,0.1)') : 'transparent',
                    color: active ? (tool === 'ADD' ? '#060d1a' : '#f0f4ff') : '#4a5568',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 13, fontWeight: 500,
                    fontFamily: 'inherit',
                    transition: 'all 0.15s',
                  }}
                >
                  {icon}
                  {label}
                </button>
              );
            })}
          </div>

          <HintBox>
            {adminTool === 'ADD'
              ? 'Haritada boş bir yere tıklayarak yeni hedef oluştur.'
              : 'Haritadaki işaretçilere tıklayarak lineup\'ları incele veya sil.'}
          </HintBox>
        </div>
      );
    }

    return (
      <div style={S.card}>
        <HintBox>Radar üzerindeki bir noktaya tıklayarak lineup&apos;ları keşfet.</HintBox>
      </div>
    );
  };

  return (
    <div className={styles.container}>
      {/* Radar */}
      <div
        className={styles.radarWrapper}
        ref={radarRef}
        onClick={handleRadarClick}
        style={{ cursor: isAdminMode && adminTool === 'ADD' ? 'crosshair' : 'default' }}
      >
        <Image
          src={mapData.radarUrl}
          alt={mapData.name}
          fill
          className={styles.radarImage}
          priority
          sizes="(max-width: 768px) 100vw, 700px"
        />

        {visibleTargets.map((target: TargetWithLineups) => (
          <div key={target.id}>
            {/* Target marker with utility icon */}
            <button
              style={{
                position: 'absolute',
                left: `${target.positionX}%`,
                top: `${target.positionY}%`,
                transform: 'translate(-50%, -50%)',
                width: activeTargetId === target.id ? 64 : 52,
                height: activeTargetId === target.id ? 64 : 52,
                borderRadius: '50%',
                border: activeTargetId === target.id
                  ? '2.5px solid rgba(255,255,255,0.9)'
                  : '2px solid rgba(255,255,255,0.55)',
                background: 'rgba(8,12,20,0.88)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer',
                zIndex: activeTargetId === target.id ? 30 : 10,
                boxShadow: activeTargetId === target.id
                  ? '0 0 0 4px rgba(255,255,255,0.12), 0 6px 20px rgba(0,0,0,0.6)'
                  : '0 3px 10px rgba(0,0,0,0.6)',
                transition: 'all 0.2s cubic-bezier(0.34,1.56,0.64,1)',
                padding: 0,
                overflow: 'hidden',
              }}
              onClick={(e) => {
                e.stopPropagation();
                cancelAdding();
                setActiveTargetId(target.id);
              }}
              title={target.title}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={typeIcon[target.type] ?? typeIcon.SMOKE}
                alt={target.type}
                style={{
                  width: '74%',
                  height: '74%',
                  objectFit: 'contain',
                  pointerEvents: 'none',
                  display: 'block',
                }}
              />
              {/* Pulse ring */}
              <div className={styles.pulse} />
            </button>

            {/* Stand lines + markers when target selected */}
            {activeTargetId === target.id && target.lineups.map((lineup) => (
              <div key={lineup.id}>
                <svg className={styles.connectionLine}>
                  <line
                    x1={`${target.positionX}%`} y1={`${target.positionY}%`}
                    x2={`${lineup.standX}%`}    y2={`${lineup.standY}%`}
                  />
                </svg>
                {/* Stand marker: tiny utility icon */}
                <button
                  style={{
                    position: 'absolute',
                    left: `${lineup.standX}%`,
                    top: `${lineup.standY}%`,
                    transform: 'translate(-50%, -50%)',
                    width: activeLineupId === lineup.id ? 40 : 32,
                    height: activeLineupId === lineup.id ? 40 : 32,
                    borderRadius: 7,
                    border: activeLineupId === lineup.id
                      ? '2px solid #06d6a0'
                      : '1.5px solid rgba(255,255,255,0.45)',
                    background: activeLineupId === lineup.id
                      ? 'rgba(6,214,160,0.18)'
                      : 'rgba(8,12,20,0.85)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer',
                    zIndex: activeLineupId === lineup.id ? 35 : 15,
                    boxShadow: activeLineupId === lineup.id
                      ? '0 0 14px rgba(6,214,160,0.45)'
                      : '0 2px 8px rgba(0,0,0,0.55)',
                    transition: 'all 0.2s cubic-bezier(0.34,1.56,0.64,1)',
                    padding: 0,
                    overflow: 'hidden',
                  }}
                  onClick={(e) => { e.stopPropagation(); if (adminStep === 'NONE') setActiveLineupId(lineup.id); }}
                  title={lineup.technique}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={typeIcon[target.type] ?? typeIcon.SMOKE}
                    alt={target.type}
                    style={{
                      width: '70%',
                      height: '70%',
                      objectFit: 'contain',
                      pointerEvents: 'none',
                      display: 'block',
                      opacity: 0.9,
                    }}
                  />
                </button>
              </div>
            ))}
          </div>
        ))}

        {isAdminMode && targetPos && !existingTargetId && (
          <div className={`${styles.marker} ${styles.tempTargetMarker}`} style={{ left: `${targetPos.x}%`, top: `${targetPos.y}%` }} />
        )}
        {isAdminMode && (targetPos || existingTargetId) && standPos && (
          <>
            <svg className={styles.connectionLine}>
              <line
                x1={existingTargetId ? `${mapData.targets.find(t => t.id === existingTargetId)?.positionX}%` : `${targetPos?.x}%`}
                y1={existingTargetId ? `${mapData.targets.find(t => t.id === existingTargetId)?.positionY}%` : `${targetPos?.y}%`}
                x2={`${standPos.x}%`}
                y2={`${standPos.y}%`}
              />
            </svg>
            <div className={`${styles.marker} ${styles.tempStandMarker}`} style={{ left: `${standPos.x}%`, top: `${standPos.y}%` }} />
          </>
        )}
      </div>

      {/* Side Panel */}
      <div className={styles.sidePanel}>
        {renderSidePanel()}
      </div>
    </div>
  );
}
