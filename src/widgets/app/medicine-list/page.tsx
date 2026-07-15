'use client';

import { useTheme, useWidgetSDK } from '@nitrostack/widgets';
import { useState } from 'react';
import { Pill, PackageX, AlertTriangle, CheckCircle2, Search } from 'lucide-react';

export const dynamic = 'force-dynamic';

const brandColor = '#10B981';

interface Medicine {
  medicineId: string;
  name: string;
  activeIngredient: string;
  therapeuticClass: string;
  form: string;
  strength: string;
  stock: number;
  reorderThreshold: number;
  price: number;
  imageUrl: string;
  description: string;
  indications: string[];
  inStock: boolean;
  lowStock: boolean;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
}

interface MedicineListData {
  query?: string;
  count?: number;
  medicines?: Medicine[];
  substitutes?: Medicine[];
  source?: Medicine;
}

const STATUS_META: Record<Medicine['status'], { label: string; color: string; bg: string }> = {
  in_stock: { label: 'In stock', color: '#065f46', bg: 'rgba(16,185,129,0.15)' },
  low_stock: { label: 'Low stock', color: '#92400e', bg: 'rgba(245,158,11,0.18)' },
  out_of_stock: { label: 'Out of stock', color: '#991b1b', bg: 'rgba(239,68,68,0.16)' }
};

export default function MedicineList() {
  const theme = useTheme();
  const { isReady, getToolOutput, callTool } = useWidgetSDK();
  const [selected, setSelected] = useState<string | null>(null);

  const isDark = theme === 'dark';
  const bg = isDark ? '#0f172a' : '#f8fafc';
  const cardBg = isDark ? '#1e293b' : '#ffffff';
  const text = isDark ? '#f1f5f9' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#64748b';
  const border = isDark ? '#334155' : '#e2e8f0';

  if (!isReady) {
    return <div style={{ padding: 24, color: muted }}>Initializing…</div>;
  }

  const data = getToolOutput<MedicineListData>();
  if (!data) {
    return <div style={{ padding: 24, color: muted }}>Loading…</div>;
  }

  const medicines = data.medicines ?? data.substitutes ?? [];
  const query = data.query ?? (data.source ? `Substitutes for ${data.source.name}` : '');

  if (medicines.length === 0) {
    return (
      <div
        style={{
          padding: 32,
          background: bg,
          borderRadius: 16,
          color: text,
          textAlign: 'center',
          fontFamily: 'system-ui, -apple-system, sans-serif'
        }}
      >
        <Search size={32} color={muted} style={{ marginBottom: 12 }} />
        <div style={{ fontSize: 16, fontWeight: 600 }}>No medicines found</div>
        <div style={{ color: muted, marginTop: 6, fontSize: 14 }}>
          {query ? `Nothing in inventory matches “${query}”.` : 'No medicines available.'}
        </div>
      </div>
    );
  }

  const openDetail = (m: Medicine) => {
    setSelected(m.medicineId === selected ? null : m.medicineId);
    if (callTool) {
      callTool('get-medicine', { medicineId: m.medicineId });
      callTool('find-substitutes', { medicineId: m.medicineId });
    }
  };

  return (
    <div
      style={{
        padding: 20,
        background: bg,
        borderRadius: 16,
        fontFamily: 'system-ui, -apple-system, sans-serif',
        color: text
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: brandColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Pill size={18} color="#ffffff" />
        </div>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700 }}>
            {query ? `Results for “${query}”` : 'Inventory'}
          </div>
          <div style={{ fontSize: 13, color: muted }}>
            {medicines.length} medicine{medicines.length === 1 ? '' : 's'}
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
          gap: 14
        }}
      >
        {medicines.map((m) => {
          const isSel = selected === m.medicineId;
          const meta = STATUS_META[m.status] ?? STATUS_META.out_of_stock;
          return (
            <button
              key={m.medicineId}
              onClick={() => openDetail(m)}
              style={{
                textAlign: 'left',
                cursor: 'pointer',
                background: cardBg,
                border: `1px solid ${isSel ? brandColor : border}`,
                borderRadius: 14,
                overflow: 'hidden',
                padding: 0,
                boxShadow: isSel
                  ? `0 0 0 2px ${brandColor}`
                  : '0 1px 3px rgba(0,0,0,0.08)',
                transition: 'all 0.15s ease'
              }}
            >
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '4 / 3',
                  background: isDark ? '#334155' : '#f1f5f9'
                }}
              >
                {m.imageUrl ? (
                  <img
                    src={m.imageUrl}
                    alt={m.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block'
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Pill size={28} color={muted} />
                  </div>
                )}
                <div
                  style={{
                    position: 'absolute',
                    top: 8,
                    left: 8,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '3px 8px',
                    borderRadius: 999,
                    fontSize: 11,
                    fontWeight: 600,
                    color: meta.color,
                    background: meta.bg,
                    backdropFilter: 'blur(4px)'
                  }}
                >
                  {m.status === 'in_stock' && <CheckCircle2 size={12} />}
                  {m.status === 'low_stock' && <AlertTriangle size={12} />}
                  {m.status === 'out_of_stock' && <PackageX size={12} />}
                  {meta.label}
                </div>
              </div>

              <div style={{ padding: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.3 }}>
                  {m.name}
                </div>
                <div style={{ fontSize: 12, color: muted, marginTop: 2 }}>
                  {m.activeIngredient} · {m.therapeuticClass}
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: 10
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 600, color: brandColor }}>
                    {m.stock} in stock
                  </span>
                  <span style={{ fontSize: 12, color: muted }}>
                    ${(m.price ?? 0).toFixed(2)}
                  </span>
                </div>

                {isSel && (
                  <div
                    style={{
                      marginTop: 10,
                      paddingTop: 10,
                      borderTop: `1px solid ${border}`,
                      fontSize: 12,
                      color: muted,
                      lineHeight: 1.4
                    }}
                  >
                    <div>{m.description}</div>
                    <div style={{ marginTop: 6 }}>
                      Form: {m.form} · Strength: {m.strength}
                    </div>
                    <div style={{ marginTop: 4 }}>
                      Reorder at: {m.reorderThreshold}
                    </div>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
