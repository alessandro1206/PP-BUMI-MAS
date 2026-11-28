import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Layers, ArrowLeft, TrendingUp, TrendingDown, Package } from 'lucide-react';

export const Admin2BerasStockScreen: React.FC = () => {
  const { stapelPiles, products, byproductOpnames, byproductSales, addByproductSale, stockLedger, setActiveScreen } = useApp();
  const [activeTab, setActiveTab] = useState<'BAHAN' | 'JADI' | 'LIMBAH' | 'KARTU_STOK'>('BAHAN');
  const [bypBuyer, setBypBuyer] = useState<string>('');
  const [bypItemType, setBypItemType] = useState<'KATUL' | 'MENIR' | 'BROKEN_A' | 'RIJEK'>('KATUL');
  const [bypQtyKg, setBypQtyKg] = useState<string>('');
  const [bypPriceKg, setBypPriceKg] = useState<string>('4200');
  const [bypPayMethod, setBypPayMethod] = useState<'TUNAI' | 'TRANSFER_BCA'>('TUNAI');

  // Bahan Beras = stok di tumpukan (stapelPiles)
  const totalBahan = stapelPiles.reduce((acc, s) => acc + s.stock_kg, 0);

  // Beras Jadi = per produk dari master
  const totalJadi = products.reduce((acc, p) => acc + (p.finished_goods_stock_kg || 0), 0);

  // Beras Limbah = latest opname per type
  const latestOpname = byproductOpnames.length > 0 ? byproductOpnames[0] : null;
  const limbahTypes = [
    { name: 'Beras Broken A', kg: latestOpname?.broken_a_kg || 0, color: 'bg-amber-100 border-amber-300 text-amber-900' },
    { name: 'Menir Beras', kg: latestOpname?.menir_kg || 0, color: 'bg-orange-100 border-orange-300 text-orange-900' },
    { name: 'Katul / Dedak', kg: latestOpname?.katul_kg || 0, color: 'bg-yellow-100 border-yellow-300 text-yellow-900' },
    { name: 'Beras Rijek', kg: latestOpname?.rijek_kg || 0, color: 'bg-red-100 border-red-300 text-red-900' },
  ];
  const totalLimbah = limbahTypes.reduce((acc, l) => acc + l.kg, 0);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="bg-[#0f3e2e] text-white p-5 rounded-2xl shadow-lg border border-emerald-800 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button onClick={() => setActiveScreen('SCREEN_16')} className="p-2 bg-[#08251b] rounded-xl text-emerald-300">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center space-x-1.5">
              <Layers className="w-4 h-4 text-amber-400" />
              <span className="text-[10px] uppercase font-bold text-emerald-300">Admin 1 - Kasir Kantor</span>
            </div>
            <h1 className="text-lg font-extrabold text-white">Buku Stok Beras</h1>
          </div>
        </div>
        {/* Summary 3 kategori */}
        <div className="hidden md:flex space-x-3">
          <div className="text-center bg-[#08251b] px-3 py-1.5 rounded-xl">
            <div className="text-[10px] text-emerald-300 font-bold">BAHAN</div>
            <div className="text-sm font-extrabold text-white">{(totalBahan/1000).toFixed(1)} Ton</div>
          </div>
          <div className="text-center bg-[#08251b] px-3 py-1.5 rounded-xl">
            <div className="text-[10px] text-amber-400 font-bold">JADI</div>
            <div className="text-sm font-extrabold text-white">{(totalJadi/1000).toFixed(1)} Ton</div>
          </div>
          <div className="text-center bg-[#08251b] px-3 py-1.5 rounded-xl">
            <div className="text-[10px] text-red-400 font-bold">LIMBAH</div>
            <div className="text-sm font-extrabold text-white">{(totalLimbah/1000).toFixed(1)} Ton</div>
          </div>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 bg-slate-200/80 rounded-xl font-bold text-xs text-center">
        {(['BAHAN', 'JADI', 'LIMBAH', 'KARTU_STOK'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`py-2.5 rounded-lg transition font-bold ${activeTab === tab ? 'bg-slate-900 text-emerald-400 shadow' : 'bg-white text-slate-700 hover:text-slate-900'}`}>
            {tab === 'BAHAN' ? 'Bahan Beras' : tab === 'JADI' ? 'Beras Jadi' : tab === 'LIMBAH' ? 'Limbah & Jual' : `Kartu Stok (${stockLedger.length})`}
          </button>
        ))}
      </div>

      {/* BAHAN TAB - Tumpukan Beras */}
      {activeTab === 'BAHAN' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-extrabold text-slate-700">Stok Bahan Beras (Per Tumpukan)</h2>
            <span className="text-xs font-bold text-slate-500">Total: {totalBahan.toLocaleString('id-ID')} KG</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stapelPiles.map(pile => {
              const isLow = pile.stock_kg < 5000;
              const pct = Math.min(100, (pile.stock_kg / 100000) * 100);
              return (
                <div key={pile.id} className={`p-4 rounded-2xl border-2 space-y-3 ${isLow ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200'}`}>
                  <div className="text-xs font-extrabold text-slate-900 leading-tight">{pile.name}</div>
                  {pile.quality_grade && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${pile.quality_grade === 'A' ? 'bg-emerald-100 text-emerald-800' : pile.quality_grade === 'B' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'}`}>
                      Grade {pile.quality_grade}
                    </span>
                  )}
                  <div>
                    <div className={`text-2xl font-extrabold ${isLow ? 'text-red-600' : 'text-[#0f3e2e]'}`}>
                      {pile.stock_kg.toLocaleString('id-ID')}
                    </div>
                    <div className="text-[10px] text-slate-500 font-bold">KG</div>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className={`h-2 rounded-full ${isLow ? 'bg-red-400' : 'bg-emerald-500'}`} style={{ width: pct + '%' }}></div>
                  </div>
                  {isLow && <div className="text-[10px] text-red-500 font-bold">Stok Menipis!</div>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* JADI TAB - Beras Jadi per Produk */}
      {activeTab === 'JADI' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-extrabold text-slate-700">Stok Beras Jadi (Per Produk)</h2>
            <span className="text-xs font-bold text-slate-500">Total: {totalJadi.toLocaleString('id-ID')} KG</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map(p => {
              const gradeColor = p.quality_grade === 'A' ? 'bg-emerald-500 text-white' : p.quality_grade === 'B' ? 'bg-amber-400 text-[#0f3e2e]' : 'bg-slate-400 text-white';
              const stock = p.finished_goods_stock_kg || 0;
              return (
                <div key={p.id} className="p-4 rounded-2xl border-2 bg-white border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono bg-[#0f3e2e] text-white px-2 py-0.5 rounded">{p.code}</span>
                    {p.quality_grade && <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${gradeColor}`}>Grade {p.quality_grade}</span>}
                  </div>
                  <div className="text-sm font-extrabold text-slate-900 leading-tight">{p.name}</div>
                  <div className="flex items-center space-x-2">
                    {p.packaging_config && <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold">{p.packaging_config}</span>}
                    <span className="text-[10px] text-slate-400">{p.weight_per_unit} KG/ZAK</span>
                  </div>
                  <div className="pt-1 flex justify-between items-end">
                    <div>
                      <div className="text-2xl font-extrabold text-[#0f3e2e]">{stock.toLocaleString('id-ID')}</div>
                      <div className="text-[10px] text-slate-500 font-bold">KG</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-extrabold text-slate-700">{p.weight_per_unit > 0 ? Math.floor(stock / p.weight_per_unit).toLocaleString('id-ID') : '-'} ZAK</div>
                      <div className="text-[10px] text-slate-400">estimasi karung</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LIMBAH TAB - Katul, Menir, Rijek */}
      {activeTab === 'LIMBAH' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-extrabold text-slate-700">Stok Beras Limbah Giling</h2>
            <span className="text-xs font-bold text-slate-500">
              Opname terakhir: {latestOpname?.opname_date || 'Belum ada'}
            </span>
          </div>

          {latestOpname ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {limbahTypes.map(lt => (
                <div key={lt.name} className={`p-5 rounded-2xl border-2 ${lt.color} space-y-2`}>
                  <div className="text-xs font-extrabold">{lt.name}</div>
                  <div className="text-3xl font-extrabold">{lt.kg.toLocaleString('id-ID')}</div>
                  <div className="text-[10px] font-bold">KG</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400 text-sm bg-white rounded-2xl border border-slate-200">
              Belum ada data opname limbah. Admin 2 belum input opname sore.
            </div>
          )}

          {/* Form Penjualan Cepat Limbah Giling (Katul / Menir / Broken A / Rijek) */}
          <div className="bg-white rounded-2xl p-5 border-2 border-emerald-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-slate-100 pb-2">
              <h3 className="text-sm font-extrabold text-[#0f3e2e]">Penjualan Cepat Hasil Sampingan (Katul / Menir / Rijek)</h3>
              <span className="text-[11px] text-slate-500">Otomatis masuk Kas Brankas / Bank BCA &amp; Jurnal Akuntansi</span>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const qty = parseFloat(bypQtyKg);
                const price = parseFloat(bypPriceKg);
                if (!bypBuyer.trim() || !qty || qty <= 0 || !price || price <= 0) {
                  alert('Lengkapi nama pembeli, berat (KG), dan harga per KG!');
                  return;
                }
                const saved = addByproductSale({
                  buyer_name: bypBuyer.trim(),
                  item_type: bypItemType,
                  qty_kg: qty,
                  price_per_kg: price,
                  payment_method: bypPayMethod
                });
                setBypBuyer('');
                setBypQtyKg('');
                alert(`Penjualan ${saved.item_type} sebesar Rp ${saved.total_amount.toLocaleString('id-ID')} berhasil dicatat ke ${bypPayMethod === 'TUNAI' ? 'Kas Brankas' : 'Bank BCA'}.`);
              }}
              className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs items-end"
            >
              <div>
                <label className="block font-bold text-slate-700 mb-1">Jenis Limbah:</label>
                <select
                  value={bypItemType}
                  onChange={(e) => setBypItemType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900"
                >
                  <option value="KATUL">Katul / Dedak</option>
                  <option value="MENIR">Menir Beras</option>
                  <option value="BROKEN_A">Broken A</option>
                  <option value="RIJEK">Beras Rijek</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Pembeli / Peternak:</label>
                <input
                  type="text"
                  placeholder="Nama pembeli..."
                  value={bypBuyer}
                  onChange={(e) => setBypBuyer(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Berat (KG):</label>
                <input
                  type="number"
                  placeholder="Contoh: 500"
                  value={bypQtyKg}
                  onChange={(e) => setBypQtyKg(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Harga/KG &amp; Bayar:</label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    value={bypPriceKg}
                    onChange={(e) => setBypPriceKg(e.target.value)}
                    className="w-24 px-2 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900"
                  />
                  <select
                    value={bypPayMethod}
                    onChange={(e) => setBypPayMethod(e.target.value as any)}
                    className="flex-1 px-2 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900"
                  >
                    <option value="TUNAI">Tunai</option>
                    <option value="TRANSFER_BCA">BCA</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="py-2.5 px-4 bg-[#0f3e2e] hover:bg-emerald-900 text-white font-extrabold rounded-xl shadow transition"
              >
                Catat Jual
              </button>
            </form>

            {byproductSales.length > 0 && (
              <div className="pt-2 border-t border-slate-100 space-y-1">
                <div className="text-[11px] font-bold text-slate-500">Penjualan Limbah Terakhir:</div>
                {byproductSales.slice(0, 5).map(bs => (
                  <div key={bs.id} className="flex justify-between text-xs py-1 border-b border-slate-50 text-slate-700">
                    <span><strong>{bs.item_type}</strong> ({bs.qty_kg.toLocaleString('id-ID')} KG) - {bs.buyer_name}</span>
                    <span className="font-mono font-bold text-emerald-700">Rp {bs.total_amount.toLocaleString('id-ID')} ({bs.payment_method})</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {byproductOpnames.length > 0 && (
            <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
              <h3 className="text-xs font-extrabold text-slate-700">Riwayat Opname (7 Terakhir)</h3>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {byproductOpnames.slice(0, 7).map((op, i) => (
                  <div key={i} className="flex justify-between text-[11px] py-1.5 border-b border-slate-100">
                    <span className="font-bold text-slate-600">{op.opname_date}</span>
                    <span className="text-slate-700">Broken A: {op.broken_a_kg || op.katul_kg || 0} · Menir: {op.menir_kg} · Rijek: {op.rijek_kg} KG</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* KARTU STOK TAB - Perpetual Inventory Ledger */}
      {activeTab === 'KARTU_STOK' && (
        <div className="bg-white rounded-2xl p-5 border-2 border-slate-200 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">Kartu Stok Mutasi Gudang Otomatis</h2>
              <p className="text-[11px] text-slate-500">Merekam seluruh keluar-masuk Stapel Bahan, Beras Jadi, Sak Kemasan, dan Limbah.</p>
            </div>
            <span className="text-xs font-mono font-bold text-slate-600">{stockLedger.length} mutasi</span>
          </div>

          {stockLedger.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-400">
              Belum ada mutasi stok tercatat. Transaksi Timbangan ke-2, Opname Sore, Pengeluaran Sak, dan Konfirmasi DO Terkirim akan otomatis muncul di sini.
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-extrabold">
                    <th className="p-2.5">Waktu</th>
                    <th className="p-2.5">Kategori</th>
                    <th className="p-2.5">Nama Item</th>
                    <th className="p-2.5 text-center">Arah</th>
                    <th className="p-2.5 text-right">Mutasi</th>
                    <th className="p-2.5 text-right">Saldo Akhir</th>
                    <th className="p-2.5">Ref / Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {stockLedger.slice(0, 100).map(entry => (
                    <tr key={entry.id} className="hover:bg-slate-50">
                      <td className="p-2.5 font-mono text-[11px] text-slate-500">{entry.timestamp}</td>
                      <td className="p-2.5 font-bold text-[10px]">{entry.category}</td>
                      <td className="p-2.5 font-bold">{entry.item_name}</td>
                      <td className="p-2.5 text-center">
                        <span className={`px-2 py-0.5 rounded font-extrabold text-[10px] ${
                          entry.direction === 'IN' ? 'bg-emerald-100 text-emerald-800' :
                          entry.direction === 'OUT' ? 'bg-rose-100 text-rose-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {entry.direction}
                        </span>
                      </td>
                      <td className="p-2.5 text-right font-mono font-bold">
                        {entry.direction === 'IN' ? '+' : entry.direction === 'OUT' ? '-' : ''}{entry.qty.toLocaleString('id-ID')} {entry.unit}
                      </td>
                      <td className="p-2.5 text-right font-mono font-extrabold text-[#0f3e2e]">
                        {entry.balance_after.toLocaleString('id-ID')} {entry.unit}
                      </td>
                      <td className="p-2.5 text-[11px] text-slate-600">
                        <strong className="font-mono">{entry.ref_no}</strong> {entry.notes ? `- ${entry.notes}` : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

