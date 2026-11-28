import React, { useState } from 'react';
import {
  Stage,
  Bar,
  Count,
  Roll,
  Swap,
  Check,
  Connector,
  Icon,
  type Act,
} from '../../stageshow/kit';
import '../../stageshow/look-bumimas.css';
import './MillingFlowStage.css';
import { useTheme } from '../../context/ThemeContext';
import { RotateCcw } from 'lucide-react';

interface FlowState {
  step: number;
  synced: boolean;
}

const START: FlowState = { step: 0, synced: false };
const POSTER: FlowState = { step: 5, synced: true };

const MILL_LINES = [
  { name: 'GKG Stapel Utara', qty: '36.500 kg', status: 'Diproses' },
  { name: 'Optical Sorter 95%', qty: '24.500 kg', status: 'Lolos QC' },
];

const script = async (a: Act<FlowState>) => {
  await a.wait(250);
  a.put({ step: 1 });
  await a.wait(650);
  a.put({ step: 2 });
  await a.wait(1100);
  a.put({ step: 3 });
  await a.wait(900);
  a.put({ step: 4 });
  await a.wait(1000);
  a.put({ step: 5, synced: true });
};

const formatKg = (n: number) => `${Math.round(n).toLocaleString('id-ID')} kg`;

export const MillingFlowStage: React.FC = () => {
  const { theme, designChoice } = useTheme();
  const stageTheme = designChoice === 'kilang-vulkanik' ? 'dark' : theme;
  const [replayKey, setReplayKey] = useState(0);

  return (
    <div className="mf-demo-wrap">
      <Stage<FlowState>
        key={replayKey}
        width={680}
        height={350}
        compact={{ below: 600, width: 358, height: 520 }}
        initial={START}
        poster={POSTER}
        play="once"
        theme={stageTheme}
        fidelity="realistic"
        script={script}
        className="look-bumimas mf-stage"
      >
        {(s, rect, layout) => {
          const compact = layout === 'compact';
          const lastRow = rect('mill-row-last');
          const syncCard = rect('d1-card');

          return (
            <>
              <section
                className="mf-left-card"
                data-in={s.step >= 1 || undefined}
                data-aside={(!compact && s.step >= 3) || undefined}
              >
                <span className="mf-muted">Output Cor Harian Kilang</span>
                <Count className="mf-total" value={s.step >= 1 ? 24500 : 0} duration={1100} format={formatKg} />
                <Bar w={132} h={5} tone={2} />

                <div className="mf-subhead">
                  <span className="mf-strong">Lini Produksi</span>
                  <span className="mf-muted">Rendemen 67%</span>
                </div>

                {MILL_LINES.map((line, idx) => (
                  <div
                    key={line.name}
                    className="mf-row"
                    data-in={s.step >= 2 || undefined}
                    style={{ transitionDelay: s.step >= 2 ? `${idx * 80}ms` : '0ms' }}
                  >
                    <span className="mf-row-name">{line.name}</span>
                    <span className="mf-row-qty">{line.qty}</span>
                    <span className="mf-row-status">{line.status}</span>
                  </div>
                ))}

                <div
                  className="mf-row"
                  data-target="mill-row-last"
                  data-in={s.step >= 2 || undefined}
                  style={{ transitionDelay: s.step >= 2 ? '160ms' : '0ms' }}
                >
                  <span className="mf-row-name">Putri Thailand @25kg</span>
                  <span className="mf-row-qty">980 Sak</span>
                  <span className="mf-row-status">
                    <Roll variant="fade">{s.synced ? 'Di Gudang' : 'Proses Cor'}</Roll>
                  </span>
                </div>
              </section>

              <section className="mf-sync-card" data-target="d1-card" data-in={s.step >= 3 || undefined}>
                <div className="mf-sync-head">
                  <span className="mf-sync-icon">
                    <Icon name="globe" size={14} />
                  </span>
                  <span className="mf-strong">Cloudflare D1 Edge</span>
                </div>

                <div className="mf-sync-big">+980 Sak</div>

                <div className="mf-sync-detail">
                  <div className="mf-sync-line">
                    <span>Gudang Buffer</span>
                    <strong>+24.500 kg</strong>
                  </div>
                  <div className="mf-sync-line">
                    <span>DO Muat Truk</span>
                    <strong>Siap Muat</strong>
                  </div>
                </div>

                <div className="mf-sync-pill">
                  <Check on={s.synced} pending={s.step >= 4 && !s.synced} size={14} />
                  <Swap id={s.synced ? 'ok' : 'sync'}>
                    {s.synced ? 'Tersinkron ke D1' : 'Menyimpan...'}
                  </Swap>
                </div>
              </section>

              {lastRow.width > 0 && syncCard.width > 0 && (
                <Connector
                  show={s.step >= 4}
                  from={
                    compact
                      ? { x: lastRow.x + 28, y: lastRow.y + lastRow.height }
                      : { x: lastRow.x + lastRow.width + 6, y: lastRow.y + lastRow.height / 2 }
                  }
                  to={
                    compact
                      ? { x: syncCard.x + 28, y: syncCard.y }
                      : { x: syncCard.x, y: lastRow.y + lastRow.height / 2 }
                  }
                  route={compact ? 'v' : 'straight'}
                  dots="end"
                />
              )}
            </>
          );
        }}
      </Stage>

      <div
        className="flex items-center justify-between text-xs px-1"
        style={{ color: designChoice === 'kilang-vulkanik' ? '#9CA39B' : 'var(--text-muted)' }}
      >
        <span>Korelasi lini giling, stok karung sak, dan sinkronisasi Cloudflare D1.</span>
        <button
          type="button"
          onClick={() => setReplayKey((k) => k + 1)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] border border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-strong)] hover:bg-[var(--bg-subtle)] text-xs font-medium transition"
          style={
            designChoice === 'kilang-vulkanik'
              ? { backgroundColor: '#1A1D1B', color: '#EDE8DC', borderColor: 'rgba(237,232,220,0.18)' }
              : undefined
          }
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Putar ulang</span>
        </button>
      </div>
    </div>
  );
};
