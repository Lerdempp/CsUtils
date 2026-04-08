import { getMaps } from '@/actions/map.actions';
import Link from 'next/link';
import Image from 'next/image';

export default async function Home() {
  const maps = await getMaps();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Hero */}
      <section style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '96px 24px 80px', textAlign: 'center' }}>
        
        {/* Badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '5px 14px', marginBottom: 32,
          fontSize: 12, fontWeight: 600, letterSpacing: '0.02em',
          borderRadius: 9999, border: '1px solid rgba(6,214,160,0.3)',
          background: 'rgba(6,214,160,0.1)', color: '#06d6a0',
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#06d6a0', display: 'inline-block' }} />
          CS2 Lineup Veritabanı
        </div>

        {/* Headline */}
        <h1 style={{
          fontSize: 'clamp(36px, 6vw, 60px)',
          fontWeight: 700,
          letterSpacing: '-0.03em',
          lineHeight: 1.1,
          marginBottom: 20,
          background: 'linear-gradient(135deg, #06d6a0 0%, #4facfe 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          Lineup&apos;larını<br />ustalaştır.
        </h1>

        {/* Subtitle */}
        <p style={{
          fontSize: 16, lineHeight: 1.7, color: '#8892a4',
          maxWidth: 420, marginBottom: 60,
        }}>
          Profesyonel CS2 smoke, flash ve molotov atışları — harita üzerinde işaretlenmiş, video ile kanıtlanmış.
        </p>

        {/* Map Grid */}
        {maps.length === 0 ? (
          <div style={{
            padding: '32px 40px',
            background: '#121929', borderRadius: 16,
            border: '1px solid rgba(255,255,255,0.07)',
          }}>
            <p style={{ color: '#4a5568' }}>Henüz harita eklenmemiş.</p>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 20,
            width: '100%',
            maxWidth: 960,
          }}>
            {maps.map((map) => (
              <Link href={`/maps/${map.name}`} key={map.id} style={{ textDecoration: 'none', outline: 'none' }}>
                <div style={{
                  background: '#0d1220',
                  border: '1px solid rgba(255,255,255,0.07)',
                  borderRadius: 20,
                  overflow: 'hidden',
                  transition: 'transform 0.2s ease, border-color 0.2s ease',
                }}>
                  {/* Radar thumbnail */}
                  <div style={{ position: 'relative', aspectRatio: '1/1', width: '100%', background: '#080c14', overflow: 'hidden' }}>
                    <Image
                      src={map.radarUrl}
                      alt={`${map.name} radar`}
                      fill
                      style={{ objectFit: 'contain', opacity: 0.65 }}
                      sizes="(max-width: 640px) 100vw, 320px"
                      priority
                    />
                    {/* Bottom fade */}
                    <div style={{
                      position: 'absolute', bottom: 0, left: 0, right: 0, height: '40%',
                      background: 'linear-gradient(to top, #0d1220, transparent)',
                      pointerEvents: 'none',
                    }} />
                  </div>

                  {/* Card footer */}
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '16px 20px',
                    borderTop: '1px solid rgba(255,255,255,0.06)',
                  }}>
                    <span style={{ fontSize: 15, fontWeight: 600, color: '#f0f4ff', textTransform: 'capitalize' }}>
                      {map.name}
                    </span>
                    <span style={{ fontSize: 13, color: '#4a5568', fontWeight: 500 }}>
                      İncele →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
