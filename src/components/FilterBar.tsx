'use client';

import { useStore } from '@/lib/store';

type FilterType = 'SMOKE' | 'FLASH' | 'MOLOTOV' | 'HE';

const filters: { type: FilterType; label: string; icon: string }[] = [
  { type: 'SMOKE',   label: 'Smoke',   icon: '/assets/smoke.webp' },
  { type: 'FLASH',   label: 'Flash',   icon: '/assets/flash.png'  },
  { type: 'MOLOTOV', label: 'Molotov', icon: '/assets/moly.webp'  },
  { type: 'HE',      label: 'HE',      icon: '/assets/he.webp'    },
];

export default function FilterBar() {
  const { activeFilter, setActiveFilter } = useStore();

  return (
    <div style={{
      display: 'flex', alignItems: 'center',
      background: '#080c14',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 9999,
      padding: 4,
      gap: 2,
    }}>
      {filters.map(({ type, label, icon }) => {
        const isActive = activeFilter === type;
        return (
          <button
            key={type}
            onClick={() => setActiveFilter(type)}
            style={{
              display: 'flex', alignItems: 'center', gap: 7,
              padding: '6px 14px',
              borderRadius: 9999,
              background: isActive ? 'rgba(255,255,255,0.12)' : 'transparent',
              color: isActive ? '#f0f4ff' : '#4a5568',
              border: 'none',
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: isActive ? 600 : 500,
              fontFamily: 'inherit',
              transition: 'all 0.15s',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={icon}
              alt={label}
              style={{
                width: 24,
                height: 24,
                objectFit: 'contain',
                display: 'block',
                opacity: isActive ? 1 : 0.4,
                transition: 'opacity 0.15s',
                flexShrink: 0,
              }}
            />
            {label}
          </button>
        );
      })}
    </div>
  );
}
