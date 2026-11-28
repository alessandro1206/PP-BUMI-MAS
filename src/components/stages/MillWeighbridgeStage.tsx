import React, { useState } from 'react';
import {
  Stage,
  Window,
  Bar,
  Count,
  Roll,
  Swap,
  Badge,
  Button,
  Check,
  Connector,
  Icon,
  type Act,
} from '../../stageshow/kit';
import '../../stageshow/look-bumimas.css';
import './MillWeighbridgeStage.css';
import { useTheme } from '../../context/ThemeContext';
import { RotateCcw } from 'lucide-react';

interface WbState {
  netWeight: number;
  qcLocked: boolean;
  showTransfer: boolean;
  sending: boolean;
  paid: boolean;
}

const START: WbState = {
  netWeight: 12480,
  qcLocked: false,
  showTransfer: false,
  sending: false,
  paid: false,
};

const POSTER: WbState = {
  netWeight: 12360,
  qcLocked: true,
  showTransfer: true,
  sending: false,
  paid: true,
};

const script = async (a: Act<WbState>) => {
  await a.wait(650);
  await a.move({ at: 'qc-lock', x: 0.82, y: 0.58 });
  await a.click('qc-lock');
  a.put({ qcLocked: true, netWeight: 12360 });
  await a.wait(950);
  a.put({ showTransfer: true });
  await a.wait(850);
  await a.move({ at: 'pay-btn', x: 0.82, y: 0.58 });
  await a.click('pay-btn');
  a.put({ sending: true });
  await a.wait(900);
  a.put({ sending: false, paid: true });
  a.mark('payoff');
  await a.wait(2600);
  a.put({ showTransfer: false });
  await a.wait(450);
  a.snap(START);
  await a.wait(450);
};

const formatKg = (n: number) => `${Math.round(n).toLocaleString('id-ID')} kg`;

export const MillWeighbridgeStage: React.FC = () => {
  const { theme, designChoice } = useTheme();
  const stageTheme = designChoice === 'kilang-vulkanik' ? 'dark' : theme;
  const [replayKey, setReplayKey] = useState(0);

  return (
    <div className="wb-demo-wrap">
      <Stage<WbState>
        key={replayKey}
        width={760}
        height={380}
        compact={{ below: 640, width: 358, height: 430 }}
        initial={START}
        poster={POSTER}
        play="loop"
        theme={stageTheme}
        fidelity="standard"
        cursor={{ at: { wide: { x: 494, y: 95 }, compact: { x: 256, y: 76 } }, kind: 'pointer', style: 'arrow', ripple: true }}
        script={script}
        className="look-bumimas wb-stage"
      >
        {(s, rect, layout) => {
          const compact = layout === 'compact';
          const ticketRect = rect('ticket-1');
          const satRect = rect('transfer-card');
          const windowPos = compact
            ? { position: 'absolute' as const, left: 16, top: 16, width: 326, height: 222 }
            : { position: 'absolute' as const, left: 24, top: 24, width: 586, height: 396 };
          const satPos = compact
            ? { left: 16, bottom: 16, width: 326 }
            : { right: 24, bottom: 26, width: 224 };

          return (
            <>
              <Window
                title={compact ? 'Timbangan RS-232' : 'Pos Timbangan RS-232 · PP Bumi Mas'}
                lights="grey"
                sidebar={!compact ? (
                  <div className="wb-sidebar">
                    <div className="wb-sidebar-label">Tiket Masuk</div>
                    <div className="wb-sidebar-bars">
                      <Bar w={84} h={6} tone={2} />
                      <Bar w={98} h={6} tone={2} />
                      <Bar w={72} h={6} tone={1} />
                      <Bar w={90} h={6} tone={1} />
                    </div>
                  </div>
                ) : undefined}
                sidebarWidth={154}
                className="wb-window"
                style={windowPos}
              >
                <div className="wb-pane">
                  <div className="wb-pane-head">
                    <span className="wb-pane-title">Timbang Gabah Masuk</span>
                    <span className="wb-pane-meta">COM4 · 9600 bps</span>
                  </div>

                  <div className="wb-list">
                    <div className="wb-ticket-hero" data-target="ticket-1">
                      <div className="wb-ticket-left">
                        <div className="wb-ticket-plate">
                          <span>P 8412 UQ</span>
                          <Badge tone={s.paid ? 'success' : s.qcLocked ? 'warning' : 'neutral'} dot>
                            <Roll variant="fade">{s.paid ? 'Lunas' : s.qcLocked ? 'Antre BCA' : 'Timbang'}</Roll>
                          </Badge>
                        </div>
                        <span className="wb-ticket-supplier">UD Sumber Tani · GKG Ijen</span>
                      </div>

                      <div className="wb-ticket-right">
                        <Count className="wb-netto" value={s.netWeight} duration={650} format={formatKg} />
                        {!compact && (
                          <Button
                            data-target="qc-lock"
                            size="small"
                            variant={s.qcLocked ? 'tertiary' : 'primary'}
                            icon={s.qcLocked ? <Icon name="check" size={12} filled /> : undefined}
                          >
                            {s.qcLocked ? 'Rafaksi OK' : 'Kunci Rafaksi'}
                          </Button>
                        )}
                      </div>
                    </div>

                    {compact && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 11, color: 'var(--ss-text-faint)' }}>Kadar air 15.0% (-120 kg)</span>
                        <Button
                          data-target="qc-lock"
                          size="small"
                          variant={s.qcLocked ? 'tertiary' : 'primary'}
                          icon={s.qcLocked ? <Icon name="check" size={12} filled /> : undefined}
                        >
                          {s.qcLocked ? 'Rafaksi OK' : 'Kunci Rafaksi'}
                        </Button>
                      </div>
                    )}

                    {!compact && (
                      <>
                        <div className="wb-ticket-filler">
                          <div className="wb-filler-left">
                            <Bar w={92} h={7} tone={3} />
                            <Bar w={138} h={5} tone={1} />
                          </div>
                          <Bar w={58} h={7} tone={2} />
                        </div>

                        <div className="wb-ticket-filler">
                          <div className="wb-filler-left">
                            <Bar w={106} h={7} tone={2} />
                            <Bar w={122} h={5} tone={1} />
                          </div>
                          <Bar w={52} h={7} tone={2} />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </Window>

              <div
                className="wb-satellite"
                data-target="transfer-card"
                data-in={s.showTransfer || undefined}
                style={satPos}
              >
                <div className="wb-sat-head">
                  <span className="wb-sat-kicker">Transfer H-Day BCA</span>
                  <Check on={s.paid} pending={s.sending} size={15} />
                </div>

                <div className="wb-sat-amount">Rp 158.208.000</div>

                <div className="wb-sat-meta">
                  <div className="wb-sat-row">
                    <span>Netto Bersih</span>
                    <strong>12.360 kg</strong>
                  </div>
                  <div className="wb-sat-row">
                    <span>Rekening</span>
                    <strong>BCA ···· 4418</strong>
                  </div>
                </div>

                <Button
                  data-target="pay-btn"
                  size="small"
                  variant={s.paid ? 'secondary' : 'primary'}
                  icon={s.paid ? <Icon name="check" size={12} filled /> : undefined}
                >
                  <Swap id={s.paid ? 'done' : s.sending ? 'busy' : 'go'}>
                    {s.paid ? 'Terkirim' : s.sending ? 'Memproses' : 'Kirim BCA'}
                  </Swap>
                </Button>
              </div>

              {ticketRect.width > 0 && satRect.width > 0 && (
                <Connector
                  show={s.showTransfer}
                  from={
                    compact
                      ? { x: ticketRect.x + ticketRect.width * 0.25, y: ticketRect.y + ticketRect.height }
                      : { x: ticketRect.x + ticketRect.width - 8, y: ticketRect.y + ticketRect.height * 0.65 }
                  }
                  to={
                    compact
                      ? { x: satRect.x + satRect.width * 0.25, y: satRect.y }
                      : { x: satRect.x, y: satRect.y + 42 }
                  }
                  route={compact ? 'v' : 'step'}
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
        <span>Simulasi alur penimbangan digital hingga transfer BCA tersinkron D1.</span>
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
