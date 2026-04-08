import { getMapByName } from '@/actions/map.actions';
import InteractiveRadar from '@/components/InteractiveRadar';
import FilterBar from '@/components/FilterBar';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default async function MapPage({ params }: { params: Promise<{ mapName: string }> }) {
  const resolvedParams = await params;
  const mapData = await getMapByName(resolvedParams.mapName);

  if (!mapData) { notFound(); }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      
      {/* Sub-header */}
      <header style={{
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        background: '#0d1220',
        flexShrink: 0,
      }}>
        <div style={{
          maxWidth: 1440, margin: '0 auto',
          padding: '0 24px',
          height: 52,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16,
        }}>
          {/* Left: Back + title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link href="/" style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '6px 10px',
              borderRadius: 8,
              border: 'none',
              background: 'rgba(255,255,255,0.05)',
              color: '#8892a4',
              textDecoration: 'none',
              fontSize: 13,
              fontWeight: 500,
              transition: 'all 0.15s',
            }}>
              <ArrowLeft size={14} />
              Haritalar
            </Link>

            <span style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.1)', display: 'block' }} />

            <h1 style={{ fontSize: 14, fontWeight: 600, color: '#f0f4ff', margin: 0 }}>
              <span style={{ textTransform: 'capitalize' }}>{mapData.name}</span>
              <span style={{ color: '#4a5568', fontWeight: 400, marginLeft: 6 }}>Lineups</span>
            </h1>
          </div>

          {/* Right: Interactive Filter Bar */}
          <FilterBar />
        </div>
      </header>

      {/* Radar area */}
      <main style={{
        flex: 1,
        maxWidth: 1440,
        width: '100%',
        margin: '0 auto',
        padding: '24px 24px',
      }}>
        <InteractiveRadar mapData={mapData} />
      </main>
    </div>
  );
}
