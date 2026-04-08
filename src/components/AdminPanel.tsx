'use client';

import { useState } from 'react';
import { createUtility, uploadVideo, createLineupForTarget } from '@/actions/utility.actions';
import { X, Upload, Link2 } from 'lucide-react';

interface Props {
  mapId: string;
  targetX: number;
  targetY: number;
  standX: number;
  standY: number;
  existingTargetId?: string | null;
  onClose: () => void;
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'rgba(255,255,255,0.04)',
  border: '1px solid rgba(255,255,255,0.09)',
  borderRadius: 10,
  padding: '10px 14px',
  fontSize: 13,
  color: '#f0f4ff',
  outline: 'none',
  fontFamily: 'inherit',
  transition: 'border-color 0.15s',
};

const labelStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 5,
  fontSize: 11, fontWeight: 600,
  color: '#8892a4',
  marginBottom: 7,
  letterSpacing: '0.02em',
  textTransform: 'uppercase',
};

export default function AdminPanel({
  mapId, targetX, targetY, standX, standY, existingTargetId, onClose,
}: Props) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const file = formData.get('videoFile') as File | null;
    let finalVideoUrl = formData.get('videoUrl') as string;

    try {
      if (file && file.size > 0) {
        const uploadData = new FormData();
        uploadData.append('file', file);
        finalVideoUrl = await uploadVideo(uploadData);
      } else if (!finalVideoUrl) {
        throw new Error('Lütfen bir video yükleyin veya link girin.');
      }

      if (existingTargetId) {
        await createLineupForTarget({
          targetId: existingTargetId,
          videoUrl: finalVideoUrl,
          technique: formData.get('technique') as string,
          standX, standY,
          description: formData.get('description') as string,
          mapId,
        });
      } else {
        await createUtility({
          title:       formData.get('title') as string,
          description: formData.get('description') as string,
          videoUrl:    finalVideoUrl,
          type:        formData.get('type') as string,
          technique:   formData.get('technique') as string,
          targetX, targetY, standX, standY, mapId,
        });
      }
      onClose();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      background: '#0d1220',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 20,
      boxShadow: '0 16px 48px -8px rgba(0,0,0,0.6)',
      maxHeight: '80vh',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '18px 20px',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        flexShrink: 0,
      }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, color: '#f0f4ff', margin: 0 }}>
          {existingTargetId ? 'Mevcut Hedefe Lineup Ekle' : 'Yeni Hedef & Lineup'}
        </h3>
        <button
          onClick={onClose}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: 28, height: 28,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 7,
            color: '#8892a4',
            cursor: 'pointer',
          }}
        >
          <X size={14} />
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '20px' }}>
        {/* Title */}
        {!existingTargetId && (
          <div>
            <label style={labelStyle}>Hedef Adı</label>
            <input className="admin-input" type="text" name="title" required placeholder="Örn: CT Smoke" style={inputStyle} />
          </div>
        )}

        {/* File upload */}
        <div>
          <label style={labelStyle}>
            <Upload size={10} />
            Bilgisayardan Yükle
            <span style={{ 
              marginLeft: 'auto', 
              fontSize: 9, 
              padding: '2px 6px', 
              background: 'rgba(6,214,160,0.1)', 
              color: '#06d6a0', 
              borderRadius: 4,
              border: '1px solid rgba(6,214,160,0.2)'
            }}>ÖNERİLEN (Yerel)</span>
          </label>
          <div style={{
            position: 'relative', // KRİTİK: İçindeki absolute input'u bu kutuya hapseder
            overflow: 'hidden',
            border: '2px dashed rgba(255,214,10,0.2)',
            borderRadius: 12,
            padding: '24px 16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
            background: 'rgba(255,214,10,0.03)',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: 'rgba(255,214,10,0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#ffd60a',
              pointerEvents: 'none', // Tıklamayı engelleme, alttaki input'a geçsin
            }}>
              <Upload size={20} />
            </div>
            <div style={{ textAlign: 'center', pointerEvents: 'none' }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: '#f0f4ff', margin: '0 0 4px' }}>Video Dosyasını Seç</p>
              <p style={{ fontSize: 11, color: '#8892a4', margin: 0 }}>MP4 veya WEBM (Maks 100MB)</p>
            </div>
            <input
              type="file"
              name="videoFile"
              accept="video/mp4,video/webm"
              style={{ 
                position: 'absolute', opacity: 0, width: '100%', height: '100%', cursor: 'pointer',
                left: 0, top: 0, zIndex: 10
              }}
            />
          </div>
        </div>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
          <span style={{ fontSize: 11, color: '#4a5568', fontWeight: 500 }}>veya</span>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
        </div>

        {/* URL */}
        <div>
          <label style={labelStyle}>
            <Link2 size={10} />
            Video Linki (YouTube/Streamable)
          </label>
          <input
            type="url"
            name="videoUrl"
            placeholder="İsteğe bağlı link..."
            style={inputStyle}
          />
        </div>

        {/* Type + Technique */}
        <div style={{ display: 'grid', gridTemplateColumns: existingTargetId ? '1fr' : '1fr 1fr', gap: 14 }}>
          {!existingTargetId && (
            <div>
              <label style={labelStyle}>Utility Tipi</label>
              <select name="type" style={{ ...inputStyle, cursor: 'pointer' }}>
                <option value="SMOKE">Smoke</option>
                <option value="FLASH">Flash</option>
                <option value="MOLOTOV">Molotov</option>
                <option value="HE">HE Grenade</option>
              </select>
            </div>
          )}
          <div>
            <label style={labelStyle}>Teknik</label>
            <select name="technique" style={{ ...inputStyle, cursor: 'pointer' }}>
              <option value="STANDING">Standing</option>
              <option value="JUMPTHROW">Jumpthrow</option>
              <option value="RUNNING">Running</option>
              <option value="CROUCHING">Crouching</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label style={labelStyle}>Açıklama (İsteğe Bağlı)</label>
          <textarea
            name="description"
            rows={2}
            placeholder="Bulutun 3. pikseliyle hizala..."
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '12px',
            background: loading ? '#4a5568' : '#06d6a0',
            border: 'none',
            borderRadius: 10,
            color: '#060d1a',
            fontSize: 14, fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit',
            transition: 'all 0.15s',
          }}
        >
          {loading ? 'Kaydediliyor...' : 'Kaydet'}
        </button>
      </form>
    </div>
  );
}
