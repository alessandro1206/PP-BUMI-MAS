import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  Warehouse,
  Truck,
  CheckCircle2,
  AlertTriangle,
  Layers,
  ArrowLeft,
  Flame,
  Clock,
  History,
} from 'lucide-react';
import { FinishedGoodsCorPlanItem } from '../types';

export const FinishedGoodsBufferScreen: React.FC = () => {
  const {
    deliveryOrders,
    products,
    stapelPiles,
    finishedGoodsPlans,
    saveFinishedGoodsPlan,
    executeFinishedGoodsCorPlan,
    setActiveScreen,
    setRole,
  } = useApp();

  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [activeTab, setActiveTab] = useState<'KALKULATOR' | 'RIWAYAT'>('KALKULATOR');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const targetDOs = useMemo(() => {
    return deliveryOrders.filter((d) => d.delivery_date === selectedDate || !d.delivery_date);
  }, [deliveryOrders, selectedDate]);

  const aggregatedDOItems = useMemo(() => {
    const map: Record<string, { totalKg: number; doList: string[] }> = {};
    targetDOs.forEach((d) => {
      (d.items || []).forEach((item) => {
        const prod = products.find(
          (p) =>
            item.product_name.toLowerCase().includes(p.name.toLowerCase().substring(0, 6)) ||
            p.name.toLowerCase().includes(item.product_name.toLowerCase().substring(0, 6))
        );
        const prodId = prod?.id || item.id || item.product_name;
        if (!map[prodId]) {
          map[prodId] = { totalKg: 0, doList: [] };
        }
        map[prodId].totalKg += item.total_kg || 0;
        if (d.do_number && !map[prodId].doList.includes(d.do_number)) {
          map[prodId].doList.push(d.do_number);
        }
      });
    });
    return map;
  }, [targetDOs, products]);

  const [rowInputs, setRowInputs] = useState<
    Record<
      string,
      {
        targetDoKg?: number;
        stockFgKg?: number;
        estYieldPct?: number;
        actualAsalanKg?: number;
        selectedStapelId?: string;
      }
    >
  >({});

  const planRows = useMemo(() => {
    return products.map((prod) => {
      const doData = aggregatedDOItems[prod.id] || { totalKg: 0, doList: [] };
      const customInput = rowInputs[prod.id];
      const targetDoKg = customInput?.targetDoKg !== undefined ? customInput.targetDoKg : doData.totalKg;
      const stockFgKg =
        customInput?.stockFgKg !== undefined ? customInput.stockFgKg : prod.finished_goods_stock_kg || 0;
      const deficitKg = Math.max(0, targetDoKg - stockFgKg);

      const estYieldPct = customInput?.estYieldPct || 67;
      const minAsalanCorKg = deficitKg > 0 ? Math.ceil(deficitKg / (estYieldPct / 100)) : 0;

      const actualAsalanKg =
        customInput?.actualAsalanKg !== undefined ? customInput.actualAsalanKg : minAsalanCorKg;

      const selectedStapelId = customInput?.selectedStapelId || stapelPiles[0]?.id || '';
      const selectedStapel = stapelPiles.find((s) => s.id === selectedStapelId);

      const isDeficit = deficitKg > 0;
      const isActualBelowMin = actualAsalanKg < minAsalanCorKg;
      const surplusFgAfterCor = Math.max(
        0,
        stockFgKg + Math.round(actualAsalanKg * (estYieldPct / 100)) - targetDoKg
      );

      return {
        product: prod,
        targetDoKg,
        stockFgKg,
        deficitKg,
        estYieldPct,
        minAsalanCorKg,
        actualAsalanKg,
        selectedStapelId,
        selectedStapelName: selectedStapel?.name || 'Stapel 1',
        isDeficit,
        isActualBelowMin,
        surplusFgAfterCor,
        doCount: doData.doList.length,
      };
    });
  }, [products, aggregatedDOItems, rowInputs, stapelPiles]);

  const summary = useMemo(() => {
    let totalTargetDO = 0;
    let totalStockFG = 0;
    let totalDeficit = 0;
    let totalMinCor = 0;
    let totalActualCor = 0;
    let totalSurplusFG = 0;
    let hasValidationViolation = false;

    planRows.forEach((r) => {
      totalTargetDO += r.targetDoKg;
      totalStockFG += r.stockFgKg;
      totalDeficit += r.deficitKg;
      totalMinCor += r.minAsalanCorKg;
      totalActualCor += r.actualAsalanKg;
      totalSurplusFG += r.surplusFgAfterCor;
      if (r.isActualBelowMin) {
        hasValidationViolation = true;
      }
    });

    return {
      totalTargetDO,
      totalStockFG,
      totalDeficit,
      totalMinCor,
      totalActualCor,
      totalSurplusFG,
      hasValidationViolation,
    };
  }, [planRows]);

  const handleUpdateRow = (
    prodId: string,
    field: 'targetDoKg' | 'stockFgKg' | 'estYieldPct' | 'actualAsalanKg' | 'selectedStapelId',
    value: string | number
  ) => {
    setRowInputs((prev) => {
      const current = prev[prodId] || {
        estYieldPct: 67,
        actualAsalanKg: 0,
        selectedStapelId: stapelPiles[0]?.id || '',
      };
      return {
        ...prev,
        [prodId]: {
          ...current,
          [field]: value,
        },
      };
    });
  };

  const handleApplyDemoScenario = () => {
    const targetProd = products[0]?.id || 'prod-1';
    setRowInputs({
      [targetProd]: {
        targetDoKg: 30000,
        stockFgKg: 10000,
        estYieldPct: 67,
        actualAsalanKg: 75000,
        selectedStapelId: stapelPiles[0]?.id || 'stapel-1',
      },
    });
  };

  const handleResetInputs = () => {
    setRowInputs({});
  };

  const handleSaveAndDispatch = () => {
    if (summary.hasValidationViolation) {
      setNotice({
        type: 'err',
        text: 'Realisasi Cor tidak boleh lebih kecil dari Rencana Cor Minimal. Periksa baris yang ditandai merah.',
      });
      return;
    }

    const itemsToSave: FinishedGoodsCorPlanItem[] = planRows
      .filter((r) => r.targetDoKg > 0 || r.actualAsalanKg > 0)
      .map((r) => ({
        product_id: r.product.id,
        product_code: r.product.code,
        product_name: r.product.name,
        quality_grade: r.product.quality_grade,
        target_do_kg: r.targetDoKg,
        stock_fg_kg: r.stockFgKg,
        deficit_kg: r.deficitKg,
        est_yield_pct: r.estYieldPct,
        min_asalan_cor_kg: r.minAsalanCorKg,
        actual_asalan_cor_kg: r.actualAsalanKg,
        selected_stapel_id: r.selectedStapelId,
        selected_stapel_name: r.selectedStapelName,
      }));

    if (itemsToSave.length === 0) {
      setNotice({ type: 'err', text: 'Tidak ada permintaan kirim DO atau rencana cor yang perlu diterbitkan.' });
      return;
    }

    saveFinishedGoodsPlan({
      plan_date: selectedDate,
      status: 'APPROVED',
      items: itemsToSave,
      total_target_do_kg: summary.totalTargetDO,
      total_stock_fg_kg: summary.totalStockFG,
      total_deficit_kg: summary.totalDeficit,
      total_min_cor_kg: summary.totalMinCor,
      total_actual_cor_kg: summary.totalActualCor,
      total_surplus_fg_kg: summary.totalSurplusFG,
      notes: `Rencana Cor & Pemenuhan DO tgl ${selectedDate}. Diterbitkan dari Gudang Barang Jadi.`,
    });

    setNotice({
      type: 'ok',
      text: `Rencana Cor Minimal (${summary.totalActualCor.toLocaleString('id-ID')} KG Asalan) berhasil diterbitkan ke Admin 2.`,
    });
    setActiveTab('RIWAYAT');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#0f3e2e] text-white p-5 sm:p-6 rounded-[12px] border border-[#2d6a4f]/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => {
              setRole('PORTAL');
              setActiveScreen('SCREEN_WORKSTATIONS');
            }}
            className="min-w-[40px] min-h-[40px] p-2 bg-[#08251b] rounded-[8px] hover:bg-[#143d2d] transition text-emerald-200 flex items-center justify-center"
            title="Kembali ke Stasiun Kerja"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Warehouse className="w-4 h-4 text-amber-300" />
              <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-200 font-bold">
                GUDANG BARANG JADI &amp; BUFFER STOCK
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
              Kalkulator Pemenuhan DO &amp; Rencana Cor Minimal
            </h1>
            <p className="text-xs text-emerald-100/80 mt-0.5">
              Menghitung selisih stok siap kirim terhadap rencana DO dan menetapkan batas cor minimal mesin.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-[#08251b] p-3 rounded-[10px] border border-emerald-700/50 shrink-0">
          <Clock className="w-4 h-4 text-amber-300" />
          <div>
            <label htmlFor="fg-date" className="block text-[10px] text-emerald-200 font-mono font-bold uppercase">
              Tanggal Operasional
            </label>
            <input
              id="fg-date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="keep-native-bg bg-transparent text-xs font-mono font-bold text-white outline-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {notice && (
        <div
          className={`p-3.5 rounded-[10px] border text-xs font-semibold flex items-center justify-between gap-2 ${
            notice.type === 'ok'
              ? 'bg-[var(--status-ok-bg)] border-[var(--status-ok)]/30 text-[var(--status-ok)]'
              : 'bg-[var(--status-danger-bg)] border-[var(--status-danger)]/30 text-[var(--status-danger)]'
          }`}
        >
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} className="text-xs underline">
            Tutup
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 bg-[var(--bg-subtle)] p-1.5 rounded-[10px] border border-[var(--border-line)]">
        <button
          type="button"
          onClick={() => setActiveTab('KALKULATOR')}
          className={`flex-1 min-h-[40px] py-2 px-3 rounded-[8px] font-bold text-xs transition flex items-center justify-center gap-2 ${
            activeTab === 'KALKULATOR'
              ? 'bg-[var(--brand-primary)] text-[var(--on-brand)]'
              : 'text-[var(--text-body)] hover:text-[var(--text-strong)] hover:bg-[var(--bg-surface)]'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>1. Kalkulator Pemenuhan DO &amp; Rencana Cor</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('RIWAYAT')}
          className={`flex-1 min-h-[40px] py-2 px-3 rounded-[8px] font-bold text-xs transition flex items-center justify-center gap-2 ${
            activeTab === 'RIWAYAT'
              ? 'bg-[var(--brand-primary)] text-[var(--on-brand)]'
              : 'text-[var(--text-body)] hover:text-[var(--text-strong)] hover:bg-[var(--bg-surface)]'
          }`}
        >
          <History className="w-4 h-4" />
          <span>2. Riwayat Perintah Cor ({finishedGoodsPlans.length})</span>
        </button>
      </div>

      {activeTab === 'KALKULATOR' ? (
        <>
          {/* Guidance Card */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-[12px] p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-line)] pb-3">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-[6px] bg-[var(--brand-soft)] text-[var(--brand-text)] font-mono text-[11px] font-bold">
                  PANDUAN ALUR
                </span>
                <h2 className="font-bold text-[var(--text-strong)] text-sm">
                  Sumber Angka &amp; Alur Kerja Antar Bagian
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleApplyDemoScenario}
                  className="min-h-[38px] px-3.5 py-1.5 erp-btn-secondary text-xs"
                >
                  Simulasi DO 30 Ton vs Cor 75 Ton
                </button>
                {Object.keys(rowInputs).length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetInputs}
                    className="min-h-[38px] px-3 py-1.5 erp-btn-secondary text-xs"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="bg-[var(--bg-subtle)] p-3.5 rounded-[8px] border border-[var(--border-line)] space-y-1">
                <div className="font-bold text-[var(--text-strong)]">1. Admin Kantor (DO)</div>
                <p className="text-[11px] text-[var(--text-body)] leading-relaxed">
                  Target DO otomatis tertarik dari pesanan tanggal terpilih atau dapat disesuaikan langsung pada kolom tabel.
                </p>
              </div>
              <div className="bg-[var(--bg-subtle)] p-3.5 rounded-[8px] border border-[var(--border-line)] space-y-1">
                <div className="font-bold text-[var(--text-strong)]">2. Gudang Buffer (Stok Jadi)</div>
                <p className="text-[11px] text-[var(--text-body)] leading-relaxed">
                  Menghitung selisih stok lantai terhadap kebutuhan DO dan mengunci batas minimal asalan yang wajib dicor.
                </p>
              </div>
              <div className="bg-[var(--bg-subtle)] p-3.5 rounded-[8px] border border-[var(--border-line)] space-y-1">
                <div className="font-bold text-[var(--text-strong)]">3. Mandor Cor (Admin 2)</div>
                <p className="text-[11px] text-[var(--text-body)] leading-relaxed">
                  Dapat menaikkan tonase cor untuk cadangan gudang, namun tidak boleh di bawah batas minimal DO.
                </p>
              </div>
            </div>
          </div>

          {/* 4 Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-[12px] p-4 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)] font-bold">
                <span>1. TARGET KIRIM DO</span>
                <Truck className="w-4 h-4 text-[var(--brand-text)]" />
              </div>
              <div className="text-2xl font-mono font-bold text-[var(--text-strong)]">
                {(summary.totalTargetDO / 1000).toFixed(1)} Ton
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                {summary.totalTargetDO.toLocaleString('id-ID')} KG ({targetDOs.length} DO)
              </div>
            </div>

            <div className="bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-[12px] p-4 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)] font-bold">
                <span>2. STOK JADI GUDANG</span>
                <Warehouse className="w-4 h-4 text-[var(--brand-text)]" />
              </div>
              <div className="text-2xl font-mono font-bold text-[var(--text-strong)]">
                {(summary.totalStockFG / 1000).toFixed(1)} Ton
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">Buffer siap kirim saat ini</div>
            </div>

            <div className="bg-[var(--status-warn-bg)] border border-[var(--status-warn)]/30 rounded-[12px] p-4 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-[var(--status-warn)] font-bold">
                <span>3. RENCANA COR ASALAN</span>
                <Flame className="w-4 h-4" />
              </div>
              <div className="text-2xl font-mono font-bold text-[var(--status-warn)]">
                {(summary.totalActualCor / 1000).toFixed(1)} Ton
              </div>
              <div className="text-[11px] text-[var(--status-warn)]">
                Minimal wajib: <strong>{(summary.totalMinCor / 1000).toFixed(1)} Ton</strong>
              </div>
            </div>

            <div className="bg-[var(--brand-soft)] border border-[var(--brand-primary)]/30 rounded-[12px] p-4 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-[var(--brand-text)] font-bold">
                <span>4. SURPLUS CADANGAN</span>
                <Warehouse className="w-4 h-4" />
              </div>
              <div className="text-2xl font-mono font-bold text-[var(--brand-text)]">
                +{(summary.totalSurplusFG / 1000).toFixed(1)} Ton
              </div>
              <div className="text-[11px] text-[var(--brand-text)]">
                +{summary.totalSurplusFG.toLocaleString('id-ID')} KG masuk stok jadi
              </div>
            </div>
          </div>

          {summary.hasValidationViolation && (
            <div className="bg-[var(--status-danger-bg)] border border-[var(--status-danger)]/40 p-4 rounded-[10px] flex items-center gap-3 text-[var(--status-danger)]">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <div className="text-xs">
                <strong className="block text-sm">Pelanggaran Batas Minimal Cor</strong>
                Ada varian yang angka Realisasi Cor-nya lebih kecil dari batas minimal DO. Naikkan angka Realisasi Cor minimal sama dengan kebutuhan DO.
              </div>
            </div>
          )}

          {/* Main Table */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-[12px] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--border-line)] pb-3">
              <div>
                <h3 className="font-bold text-[var(--text-strong)] text-base">
                  Matriks Alokasi &amp; Cor Minimal per Varian Beras
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Kekurangan = Target DO dikurangi Stok Jadi. Batas Minimal Cor = Kekurangan dibagi Rendemen.
                </p>
              </div>
              <div className="text-xs font-mono bg-[var(--bg-subtle)] px-3 py-1.5 rounded-[8px] border border-[var(--border-line)] text-[var(--brand-text)] font-bold">
                Rendemen Standar: 67%
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[var(--bg-subtle)] text-[var(--text-muted)] font-mono text-[11px] border-b border-[var(--border-line)]">
                    <th className="p-3">PRODUK</th>
                    <th className="p-3 text-right">TARGET DO (KG)</th>
                    <th className="p-3 text-right">STOK JADI (KG)</th>
                    <th className="p-3 text-right">KEKURANGAN</th>
                    <th className="p-3 text-center">RENDEMEN</th>
                    <th className="p-3 text-center min-w-[200px]">RENCANA COR (KG)</th>
                    <th className="p-3">SUMBER STAPEL</th>
                    <th className="p-3 text-right">SURPLUS STOK</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-line)]">
                  {planRows.map((row) => (
                    <tr key={row.product.id} className="hover:bg-[var(--bg-subtle)]/60 transition">
                      <td className="p-3">
                        <div className="font-bold text-[var(--text-strong)] text-sm">{row.product.name}</div>
                        <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-2 mt-0.5">
                          <span className="font-mono bg-[var(--bg-subtle)] px-1.5 py-0.5 rounded-[4px]">{row.product.code}</span>
                          <span>{row.product.packaging_config || '@50kg'}</span>
                          {row.doCount > 0 && (
                            <span className="bg-[var(--brand-soft)] text-[var(--brand-text)] px-1.5 py-0.5 rounded-[4px] font-mono font-bold">
                              {row.doCount} DO
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-3 text-right">
                        <input
                          type="number"
                          min={0}
                          step={500}
                          value={row.targetDoKg}
                          onChange={(e) => handleUpdateRow(row.product.id, 'targetDoKg', Number(e.target.value) || 0)}
                          className="w-24 px-2 py-1.5 erp-input text-right font-mono font-bold text-xs"
                        />
                      </td>

                      <td className="p-3 text-right">
                        <input
                          type="number"
                          min={0}
                          step={500}
                          value={row.stockFgKg}
                          onChange={(e) => handleUpdateRow(row.product.id, 'stockFgKg', Number(e.target.value) || 0)}
                          className="w-24 px-2 py-1.5 erp-input text-right font-mono font-bold text-xs"
                        />
                      </td>

                      <td className="p-3 text-right font-mono font-bold">
                        {row.deficitKg > 0 ? (
                          <span className="text-[var(--status-danger)] bg-[var(--status-danger-bg)] px-2 py-0.5 rounded-[6px]">
                            -{row.deficitKg.toLocaleString('id-ID')} kg
                          </span>
                        ) : (
                          <span className="text-[var(--status-ok)] inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Cukup</span>
                          </span>
                        )}
                      </td>

                      <td className="p-3 text-center">
                        <input
                          type="number"
                          min={50}
                          max={90}
                          value={row.estYieldPct}
                          onChange={(e) => handleUpdateRow(row.product.id, 'estYieldPct', Number(e.target.value) || 67)}
                          className="w-16 px-2 py-1.5 erp-input text-center font-mono font-bold text-xs"
                        />
                      </td>

                      <td className="p-3 text-center">
                        <div className="space-y-1">
                          <input
                            type="number"
                            min={row.minAsalanCorKg}
                            step={500}
                            value={row.actualAsalanKg}
                            onChange={(e) => handleUpdateRow(row.product.id, 'actualAsalanKg', Number(e.target.value) || 0)}
                            className={`w-28 px-2.5 py-1.5 rounded-[8px] border text-center font-mono font-bold text-xs outline-none ${
                              row.isActualBelowMin
                                ? 'bg-[var(--status-danger-bg)] border-[var(--status-danger)] text-[var(--status-danger)]'
                                : 'erp-input'
                            }`}
                          />
                          <div className="text-[10px] font-mono">
                            {row.isActualBelowMin ? (
                              <span className="text-[var(--status-danger)] font-bold">
                                Kurang {(row.minAsalanCorKg - row.actualAsalanKg).toLocaleString('id-ID')} kg
                              </span>
                            ) : row.actualAsalanKg > row.minAsalanCorKg ? (
                              <span className="text-[var(--brand-text)] font-bold">
                                +{(row.actualAsalanKg - row.minAsalanCorKg).toLocaleString('id-ID')} kg cadangan
                              </span>
                            ) : (
                              <span className="text-[var(--text-muted)]">
                                Min: {row.minAsalanCorKg.toLocaleString('id-ID')} kg
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="p-3">
                        <select
                          value={row.selectedStapelId}
                          onChange={(e) => handleUpdateRow(row.product.id, 'selectedStapelId', e.target.value)}
                          className="w-full min-h-[36px] px-2.5 py-1.5 erp-input text-xs font-semibold outline-none"
                        >
                          {stapelPiles.map((stapel) => (
                            <option key={stapel.id} value={stapel.id}>
                              {stapel.name} ({stapel.stock_kg.toLocaleString('id-ID')} kg)
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="p-3 text-right font-mono font-bold text-[var(--brand-text)]">
                        <div>+{row.surplusFgAfterCor.toLocaleString('id-ID')} kg</div>
                        <div className="text-[10px] text-[var(--text-muted)] font-normal">
                          {row.actualAsalanKg > 0
                            ? `Jadi: ${Math.round(row.actualAsalanKg * (row.estYieldPct / 100)).toLocaleString('id-ID')} kg`
                            : 'Tidak cor'}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[var(--border-line)] bg-[var(--bg-subtle)] p-4 rounded-[10px]">
              <div>
                <div className="text-xs text-[var(--text-muted)]">Total Asalan Keluar untuk Cor Hari Ini:</div>
                <div className="text-xl font-mono font-bold text-[var(--text-strong)] flex flex-wrap items-baseline gap-2">
                  <span>{summary.totalActualCor.toLocaleString('id-ID')} KG</span>
                  <span className="text-xs text-[var(--brand-text)] font-normal">
                    (Estimasi hasil ~{Math.round(summary.totalActualCor * 0.67).toLocaleString('id-ID')} KG beras jadi)
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSaveAndDispatch}
                disabled={summary.hasValidationViolation || summary.totalActualCor <= 0}
                className="min-h-[44px] px-5 py-2.5 erp-btn-primary disabled:opacity-50 text-xs inline-flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Terbitkan Rencana Cor ke Mandor (Admin 2)</span>
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-[12px] p-5 space-y-4">
          <div className="flex justify-between items-center border-b border-[var(--border-line)] pb-3">
            <h3 className="font-bold text-[var(--text-strong)] text-base flex items-center gap-2">
              <History className="w-4 h-4 text-[var(--brand-text)]" />
              <span>Riwayat Perintah &amp; Rencana Cor</span>
            </h3>
            <span className="text-xs font-mono text-[var(--text-muted)]">Total {finishedGoodsPlans.length}</span>
          </div>

          <div className="space-y-3">
            {finishedGoodsPlans.length === 0 ? (
              <div className="p-8 text-center text-[var(--text-muted)] text-xs bg-[var(--bg-subtle)] rounded-[8px]">
                Belum ada rencana cor yang diterbitkan dari Gudang Barang Jadi.
              </div>
            ) : (
              finishedGoodsPlans.map((plan) => (
                <div
                  key={plan.id}
                  className="bg-[var(--bg-subtle)] p-4 sm:p-5 rounded-[10px] border border-[var(--border-line)] space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--border-line)] pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[var(--text-strong)] text-sm">Plan: {plan.plan_date}</span>
                        <span
                          className={`px-2 py-0.5 rounded-[6px] text-[10px] font-mono font-bold ${
                            plan.status === 'PROCESSED'
                              ? 'bg-[var(--status-ok-bg)] text-[var(--status-ok)]'
                              : 'bg-[var(--status-warn-bg)] text-[var(--status-warn)]'
                          }`}
                        >
                          {plan.status === 'PROCESSED' ? 'SELESAI COR & MASUK STOK' : 'MENUNGGU PROSES COR'}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">{plan.notes}</p>
                    </div>

                    {plan.status !== 'PROCESSED' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            window.confirm(
                              `Konfirmasi eksekusi cor selesai untuk tanggal ${plan.plan_date}? Stok bahan asalan akan dipotong dan stok beras jadi akan bertambah.`
                            )
                          ) {
                            executeFinishedGoodsCorPlan(plan.id);
                          }
                        }}
                        className="min-h-[40px] px-4 py-2 erp-btn-primary text-xs inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Konfirmasi Cor Selesai</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className="bg-[var(--bg-surface)] p-2.5 rounded-[8px] border border-[var(--border-line)]">
                      <span className="text-[10px] text-[var(--text-muted)] block font-mono">TARGET DO</span>
                      <span className="font-mono font-bold text-[var(--text-strong)] text-sm">
                        {(plan.total_target_do_kg || 0).toLocaleString('id-ID')} kg
                      </span>
                    </div>
                    <div className="bg-[var(--bg-surface)] p-2.5 rounded-[8px] border border-[var(--border-line)]">
                      <span className="text-[10px] text-[var(--text-muted)] block font-mono">KEKURANGAN</span>
                      <span className="font-mono font-bold text-[var(--status-danger)] text-sm">
                        {(plan.total_deficit_kg || 0).toLocaleString('id-ID')} kg
                      </span>
                    </div>
                    <div className="bg-[var(--bg-surface)] p-2.5 rounded-[8px] border border-[var(--border-line)]">
                      <span className="text-[10px] text-[var(--text-muted)] block font-mono">MINIMAL COR</span>
                      <span className="font-mono font-bold text-[var(--status-warn)] text-sm">
                        {(plan.total_min_cor_kg || 0).toLocaleString('id-ID')} kg
                      </span>
                    </div>
                    <div className="bg-[var(--bg-surface)] p-2.5 rounded-[8px] border border-[var(--border-line)]">
                      <span className="text-[10px] text-[var(--text-muted)] block font-mono">REALISASI COR</span>
                      <span className="font-mono font-bold text-[var(--brand-text)] text-sm">
                        {(plan.total_actual_cor_kg || 0).toLocaleString('id-ID')} kg
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    {plan.items.map((it, idx) => (
                      <div
                        key={idx}
                        className="bg-[var(--bg-surface)] p-2.5 rounded-[8px] border border-[var(--border-line)] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                      >
                        <div>
                          <strong className="text-[var(--text-strong)]">{it.product_name}</strong>
                          <span className="text-[var(--text-muted)] ml-2">Sumber: {it.selected_stapel_name}</span>
                        </div>
                        <div className="font-mono text-right text-[var(--text-body)]">
                          <span className="mr-3">DO: {it.target_do_kg.toLocaleString('id-ID')} kg</span>
                          <span className="mr-3">Min: {it.min_asalan_cor_kg.toLocaleString('id-ID')} kg</span>
                          <strong className="text-[var(--brand-text)]">Cor: {it.actual_asalan_cor_kg.toLocaleString('id-ID')} kg</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
