import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Scale, 
  Printer, 
  Plus, 
  RefreshCw, 
  Truck, 
  ArrowLeft, 
  Cpu, 
  FileText, 
  Layers, 
  Trash2, 
  Camera, 
  Search, 
  RotateCcw, 
  Clock, 
  History, 
  X,
  Check,
  Settings,
  Terminal,
  Activity,
  Radio,
  Wifi,
  WifiOff,
  AlertTriangle,
  Info,
  Users
} from 'lucide-react';
import { StapelAllocationItem } from '../types';


export const Admin1WeighbridgeScreen: React.FC = () => {
  const { 
    weighbridgeInList, 
    addWeighbridgeIn, 
    updateTareAndFinishWeighbridge, 
    deleteWeighbridgeIn,
    suppliers, 
    customers,
    deliveryOrders,
    addCustomer,
    deleteCustomer,
    stapelPiles, 
    addStapelPile, 
    setRole, 
    setActiveScreen
  } = useApp();

  // -------------------------------------------------------------
  // Live Clock State
  // -------------------------------------------------------------
  const [currentClock, setCurrentClock] = useState<string>('');
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentClock(now.toLocaleDateString('id-ID', { 
        weekday: 'long', 
        day: '2-digit', 
        month: 'short', 
        year: 'numeric' 
      }) + ' • ' + now.toLocaleTimeString('id-ID') + ' WIB');
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // -------------------------------------------------------------
  // COM Port RS232, Indicator Protocol & Diagnostics
  // -------------------------------------------------------------
  const [comPortConnected, setComPortConnected] = useState<boolean>(false);
  const [isSimulatedCom, setIsSimulatedCom] = useState<boolean>(false);
  const [liveComWeight, setLiveComWeight] = useState<number>(0);
  const [serialPortObj, setSerialPortObj] = useState<any | null>(null);
  const [baudRate, setBaudRate] = useState<number>(9600);
  const [isScaleStable, setIsScaleStable] = useState<boolean>(true);
  const [simWeightInput, setSimWeightInput] = useState<string>('15450.0');

  // Multi-Mode & Advanced Indicator Settings (RiceFlow Enterprise Native Engine supported)
  const [connectionMode, setConnectionMode] = useState<'native' | 'webserial' | 'localbridge' | 'simulated'>('native');
  const [availablePorts, setAvailablePorts] = useState<string[]>(['COM4', 'COM3', 'COM5', 'COM6', 'COM1', 'COM2']);
  const [selectedPort, setSelectedPort] = useState<string>('COM4');
  const [indicatorProtocol, setIndicatorProtocol] = useState<'universal' | 'yaohua' | 'toledo' | 'cas' | 'gedge'>('universal');
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [settingsActiveTab, setSettingsActiveTab] = useState<'config' | 'cctv' | 'terminal'>('config');
  const [cameraIp, setCameraIp] = useState<string>('192.168.1.108');
  const [cameraUser, setCameraUser] = useState<string>('admin');
  const [cameraPass, setCameraPass] = useState<string>('admin123');
  const [dahuaTestResult, setDahuaTestResult] = useState<any | null>(null);
  const [isTestingDahua, setIsTestingDahua] = useState<boolean>(false);
  const [cameraSnapshotPreview, setCameraSnapshotPreview] = useState<string | null>(null);
  const [rawStreamLogs, setRawStreamLogs] = useState<string[]>([
    `[${new Date().toLocaleTimeString('id-ID')}] Terminal diagnostik siap. Menunggu stream data RS232...`
  ]);
  const [localBridgeInterval, setLocalBridgeInterval] = useState<any | null>(null);

  // CCTV Scanning State
  const [isScanningCctv, setIsScanningCctv] = useState<boolean>(false);
  const [cctvError, setCctvError] = useState<string | null>(null);

  // Form State
  const [ticketMode, setTicketMode] = useState<'PURCHASE_IN' | 'OUTBOUND_DO'>('PURCHASE_IN');
  const [linkedDoId, setLinkedDoId] = useState<string>('');
  const [nopol, setNopol] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [goods, setGoods] = useState<string>('Gabah / Beras Asalan');
  const [sacks, setSacks] = useState<string>('');
  const [bagDeductionInput, setBagDeductionInput] = useState<string>('0');
  const [moisturePctInput, setMoisturePctInput] = useState<string>('14.0');
  const [impurityPctInput, setImpurityPctInput] = useState<string>('0');
  const [supplierId, setSupplierId] = useState<string>(suppliers[0]?.id || '');
  const [selectedTruckForTare, setSelectedTruckForTare] = useState<any | null>(null);

  // Optional warehouse stapel allocation
  const [showStapelAlloc, setShowStapelAlloc] = useState<boolean>(false);
  const [allocations, setAllocations] = useState<StapelAllocationItem[]>([
    { stapel_id: stapelPiles[0]?.id, stapel_name: stapelPiles[0]?.name || 'Stapel 1', is_direct_cor: false, allocated_kg: 0 }
  ]);

  // Customer Panel State (Search & Add)
  const [custFilter, setCustFilter] = useState<string>('');
  const [newCustInput, setNewCustInput] = useState<string>('');

  // Queue Panel State (Search)
  const [plateFilter, setPlateFilter] = useState<string>('');

  // Ticket History Modal & Print Slip State
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);
  const [historySearch, setHistorySearch] = useState<string>('');
  const [printTicket, setPrintTicket] = useState<any | null>(null);
  const [isReprint, setIsReprint] = useState<boolean>(false);

  // Activity Log Messages
  const [activityLogs, setActivityLogs] = useState<Array<{ time: string; msg: string; type: 'info' | 'success' | 'warn' }>>([
    { time: new Date().toLocaleTimeString('id-ID'), msg: 'Sistem Timbangan Digital PT. BUMI MAS siap.', type: 'info' }
  ]);

  const addLog = (msg: string, type: 'info' | 'success' | 'warn' = 'info') => {
    const time = new Date().toLocaleTimeString('id-ID');
    setActivityLogs(prev => [{ time, msg, type }, ...prev.slice(0, 30)]);
  };

  // Auto-scan COM ports and initialize Electron SerialPort listener on mount
  useEffect(() => {
    const electron = (window as any).electron || (window as any).electronAPI;
    const isElectronEnv = !!electron?.isElectron;

    if (isElectronEnv) {
      setConnectionMode('native');
      addLog('Lingkungan Electron terdeteksi: Mode Native SerialPort diaktifkan.', 'info');

      // 1. Ambil daftar COM port dari modul native Node serialport
      if (electron.getComPorts) {
        electron.getComPorts().then((res: any) => {
          if (res?.ports && res.ports.length > 0) {
            setAvailablePorts(res.ports);
            if (res.ports.includes('COM4')) setSelectedPort('COM4');
            else setSelectedPort(res.ports[0]);
            addLog(`Port serial terdeteksi: ${res.ports.join(', ')}`, 'info');
          }
        }).catch(() => {});
      }

      // 2. Pasang listener stream timbangan (scale-data)
      const cleanScale = electron.on?.('scale-data', (data: any) => {
        if (data && data.weight !== null && data.weight !== undefined && !isNaN(data.weight)) {
          setLiveComWeight(data.weight);
          setIsScaleStable(data.stable !== false);
          if (data.raw) {
            const nowStr = new Date().toLocaleTimeString('id-ID');
            setRawStreamLogs(prev => [`[${nowStr}] Rx: ${data.raw}`, ...prev.slice(0, 49)]);
          }
        }
      });

      // 3. Pasang listener status timbangan (scale-status)
      const cleanStatus = electron.on?.('scale-status', (status: any) => {
        if (status.connected) {
          setComPortConnected(true);
          setIsSimulatedCom(false);
          if (status.port) setSelectedPort(status.port);
          addLog(`Indikator Timbangan Terhubung (${status.port || 'COM4'})`, 'success');
        } else {
          setComPortConnected(false);
          if (status.error) {
            addLog(`Status Timbangan: ${status.error}`, 'warn');
          }
        }
      });

      // 4. Pasang listener kamera live frame jika aktif
      const cleanFrame = electron.on?.('live-frame', (frameData: string) => {
        setCameraSnapshotPreview(frameData);
      });

      // 5. Pasang listener diagnostic log
      const cleanDiag = electron.on?.('diagnostic-log', (msg: string) => {
        addLog(msg, 'info');
      });

      return () => {
        if (cleanScale) cleanScale();
        if (cleanStatus) cleanStatus();
        if (cleanFrame) cleanFrame();
        if (cleanDiag) cleanDiag();
        if (localBridgeInterval) clearInterval(localBridgeInterval);
      };
    } else {
      setConnectionMode('webserial');
      refreshAvailablePorts();
      return () => {
        if (localBridgeInterval) clearInterval(localBridgeInterval);
      };
    }
  }, []);

  const refreshAvailablePorts = async () => {
    const electron = (window as any).electron || (window as any).electronAPI;
    if (electron?.getComPorts) {
      try {
        const res = await electron.getComPorts();
        if (res?.ports && res.ports.length > 0) {
          setAvailablePorts(res.ports);
          if (!res.ports.includes(selectedPort)) setSelectedPort(res.ports[0]);
          addLog(`Port serial terdeteksi (Electron): ${res.ports.join(', ')}`, 'info');
          return;
        }
      } catch (e) {}
    }

    try {
      const res = await fetch('http://localhost:5000/ports', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (data.ports && data.ports.length > 0) {
          setAvailablePorts(data.ports);
          if (!data.ports.includes(selectedPort)) {
            setSelectedPort(data.ports[0]);
          }
          addLog(`Port COM terdeteksi dari PC: ${data.ports.join(', ')}`, 'info');
          return;
        }
      }
    } catch (e) {
      // Local bridge belum aktif, fallback port list
    }

    if ('serial' in navigator) {
      try {
        const ports = await (navigator as any).serial.getPorts();
        if (ports && ports.length > 0) {
          addLog(`Web Serial mendeteksi ${ports.length} port terpasang.`, 'info');
        }
      } catch (e) {}
    }
  };

  // Parser sesuai merk/protokol indikator
  const parseWeightLine = (line: string, protocol: string) => {
    let weight: number | null = null;
    let stable: boolean = true;

    if (line.includes('ST')) stable = true;
    else if (line.includes('US')) stable = false;

    if (protocol === 'yaohua') {
      // Yaohua XK3190 A12 / A9 continuous frame: e.g. =015420 or =+015420
      const yMatch = line.match(/[=](\+|-)?(\d+)/);
      if (yMatch) {
        weight = parseFloat(yMatch[2]);
      } else {
        const match = line.match(/[-+]?\s*\d*\.\d+|[-+]?\s*\d+/);
        if (match) weight = parseFloat(match[0].trim());
      }
    } else {
      // Universal, Toledo 8142, CAS CI-2001, Gedge
      const match = line.match(/[-+]?\s*\d*\.\d+|[-+]?\s*\d+/);
      if (match) weight = parseFloat(match[0].trim());
    }

    return { weight, stable };
  };

  // Toggle Connection Handler (Mirip Desktop App)
  const handleToggleConnection = async () => {
    if (comPortConnected) {
      handleDisconnect();
      return;
    }

    const electron = (window as any).electron || (window as any).electronAPI;

    // MODE 0: Native Electron SerialPort (RiceFlow Enterprise Engine)
    if (connectionMode === 'native' && electron?.connectScale) {
      try {
        addLog(`Menghubungkan ke ${selectedPort} (${baudRate} Bps) via Native Electron SerialPort...`, 'info');
        const res = await electron.connectScale({
          port: selectedPort,
          baudRate,
          protocol: indicatorProtocol
        });
        if (res?.success) {
          setComPortConnected(true);
          setIsSimulatedCom(false);
          addLog(`Native SerialPort diaktifkan pada ${selectedPort}`, 'success');
          return;
        } else if (res?.error) {
          addLog(`Gagal Native SerialPort: ${res.error}`, 'warn');
        }
      } catch (err: any) {
        addLog(`Error Native SerialPort: ${err.message || err}`, 'warn');
      }
    }

    // MODE 1: Web Serial API (Chrome / Edge)
    if (connectionMode === 'webserial' && 'serial' in navigator) {
      try {
        const port = await (navigator as any).serial.requestPort();
        await port.open({ baudRate });
        setSerialPortObj(port);
        setComPortConnected(true);
        setIsSimulatedCom(false);
        addLog(`Web Serial RS232 Terhubung (${baudRate} Bps)`, 'success');
        readSerialDataStream(port);
        return;
      } catch (err: any) {
        console.warn('Web Serial port connection error:', err);
        addLog(`Gagal membuka port via browser: ${err.message || err}`, 'warn');
      }
    }

    // MODE 2: Local Python Hardware Bridge
    if (connectionMode === 'localbridge') {
      try {
        const res = await fetch('http://localhost:5000/connect-scale', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ port: selectedPort, baudrate: baudRate })
        });
        const data = await res.json();
        if (data.success) {
          setComPortConnected(true);
          setIsSimulatedCom(false);
          addLog(`Scale Bridge Terhubung ke ${selectedPort} (${baudRate} Bps)`, 'success');
          
          // Mulai loop polling setiap 100ms
          const interval = setInterval(async () => {
            try {
              const r = await fetch('http://localhost:5000/scale-weight');
              if (r.ok) {
                const sData = await r.json();
                if (sData.connected) {
                  setLiveComWeight(sData.weight || 0);
                  setIsScaleStable(sData.stable !== false);
                  if (sData.raw) {
                    const nowStr = new Date().toLocaleTimeString('id-ID');
                    setRawStreamLogs(prev => [`[${nowStr}] Rx: ${sData.raw}`, ...prev.slice(0, 49)]);
                  }
                }
              }
            } catch (e) {}
          }, 100);
          setLocalBridgeInterval(interval);
          return;
        } else {
          alert(`Gagal koneksi ke ${selectedPort}: ${data.message}`);
          addLog(`Gagal koneksi: ${data.message}`, 'warn');
        }
      } catch (err) {
        alert('Server Python Lokal (server_cctv.py / app.py) belum dijalankan pada port 5000.');
        addLog('Server Python port 5000 tidak merespons.', 'warn');
      }
    }

    // MODE 3: Simulasi Fallback
    const enableSim = window.confirm(
      'Kabel fisik RS232 belum terhubung.\n\nAktifkan [Mode Simulasi] untuk pengujian bobot di timbangan?'
    );
    if (enableSim) {
      setComPortConnected(true);
      setIsSimulatedCom(true);
      const simVal = parseFloat(simWeightInput) || 15450.0;
      setLiveComWeight(simVal);
      addLog(`Mode Simulasi Aktif: ${simVal.toLocaleString('id-ID')} KG`, 'info');
    }
  };

  const handleDisconnect = async () => {
    const electron = (window as any).electron || (window as any).electronAPI;
    if (electron?.disconnectScale) {
      try {
        await electron.disconnectScale();
      } catch (e) {}
    }

    if (localBridgeInterval) {
      clearInterval(localBridgeInterval);
      setLocalBridgeInterval(null);
      try {
        await fetch('http://localhost:5000/disconnect-scale', { method: 'POST' });
      } catch (e) {}
    }

    if (serialPortObj) {
      try { await serialPortObj.close(); } catch (e) { console.warn(e); }
      setSerialPortObj(null);
    }

    setComPortConnected(false);
    setIsSimulatedCom(false);
    setLiveComWeight(0);
    addLog('Koneksi port serial timbangan diputuskan.', 'warn');
  };

  const readSerialDataStream = async (port: any) => {
    try {
      const textDecoder = new TextDecoderStream();
      port.readable.pipeTo(textDecoder.writable);
      const reader = textDecoder.readable.getReader();
      let lineBuffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          reader.releaseLock();
          break;
        }
        if (value) {
          lineBuffer += value;
          const lines = lineBuffer.split(/[\r\n]+/);
          lineBuffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;

            const nowStr = new Date().toLocaleTimeString('id-ID');
            setRawStreamLogs(prev => [`[${nowStr}] Rx: ${trimmed}`, ...prev.slice(0, 49)]);

            const { weight, stable } = parseWeightLine(trimmed, indicatorProtocol);
            if (weight !== null && !isNaN(weight) && weight >= 0 && weight < 150000) {
              setLiveComWeight(weight);
            }
            setIsScaleStable(stable);
          }
        }
      }
    } catch (err) {
      console.error('Serial stream reader error:', err);
      addLog(`Koneksi serial terputus atau error: ${err}`, 'warn');
      setComPortConnected(false);
    }
  };


  const handleSetSimWeight = () => {
    const val = parseFloat(simWeightInput);
    if (!isNaN(val)) {
      setLiveComWeight(val);
      setIsScaleStable(true);
      addLog(`Berat simulasi diset: ${val.toLocaleString('id-ID')} KG`, 'info');
    }
  };

  // Test Ping & Snapshot ke Dahua 2MP
  const handleTestDahua = async () => {
    setIsTestingDahua(true);
    setDahuaTestResult(null);
    try {
      // Sync kredensial ke server Python lokal
      await fetch('http://localhost:5000/set-camera', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ip: cameraIp, user: cameraUser, pass: cameraPass })
      }).catch(() => {});

      const res = await fetch(`http://localhost:5000/dahua-test?ip=${cameraIp}`);
      const data = await res.json();
      setDahuaTestResult(data);
      if (data.success) {
        if (data.preview_thumbnail) {
          setCameraSnapshotPreview(data.preview_thumbnail);
        }
        addLog(`Kamera Dahua 2MP ${cameraIp} Terhubung (${data.latency_ms} ms, ${data.resolution})`, 'success');
      } else {
        addLog(`Tes Dahua: ${data.message || data.error}`, 'warn');
      }
    } catch (e: any) {
      setDahuaTestResult({
        success: false,
        message: 'Server Python lokal offline (localhost:5000). Jalankan "jalankan_server_cctv.bat".'
      });
      addLog('Server CCTV lokal offline di localhost:5000', 'warn');
    } finally {
      setIsTestingDahua(false);
    }
  };

  // CCTV OCR Scanner (Dahua 2MP Snapshot via Python EasyOCR or Electron)
  const handleScanNopolCctv = async () => {
    setIsScanningCctv(true);
    setCctvError(null);
    const electron = (window as any).electron || (window as any).electronAPI;

    let capturedSnapshot = cameraSnapshotPreview;
    // 1. Ambil snapshot langsung dari IP Camera Dahua via Electron (jika di Electron)
    if (electron?.getSnapshot) {
      try {
        addLog(`Mengambil snapshot CCTV Dahua dari ${cameraIp}...`, 'info');
        const snap = await electron.getSnapshot(cameraIp);
        if (snap && snap.startsWith('data:image')) {
          capturedSnapshot = snap;
          setCameraSnapshotPreview(snap);
          addLog('Snapshot CCTV Dahua berhasil diambil via Electron.', 'success');
        }
      } catch (e: any) {
        addLog(`Kamera snapshot Electron: ${e.message}`, 'warn');
      }
    }

    // 2. Scan OCR Plat lewat microservice Python (EasyOCR & OpenCV Preprocessing)
    try {
      const response = await fetch('http://localhost:5000/scan-nopol', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          ip: cameraIp,
          image_base64: capturedSnapshot || undefined
        })
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();

      if (data.nopol) {
        const detected = data.nopol.toUpperCase().trim();
        setNopol(detected);
        handleLookupPlate(detected);
        addLog(`CCTV Dahua ANPR Berhasil Mendeteksi Plat: ${detected}`, 'success');
        return;
      } else {
        const err = data.message || 'Teks plat nomor tidak terdeteksi jelas dari CCTV.';
        setCctvError(err);
        addLog(`Gagal Scan CCTV: ${err}`, 'warn');
      }
    } catch (err: any) {
      const msg = 'Server CCTV lokal offline (localhost:5000). Jalankan "jalankan_server_cctv.bat" di komputer pos timbangan.';
      setCctvError(msg);
      addLog(msg, 'warn');
    } finally {
      setIsScanningCctv(false);
    }
  };

  // -------------------------------------------------------------
  // Data Filtering (Queue & Customers)
  // -------------------------------------------------------------
  // Trucks currently inside waiting for 2nd weigh-out
  const inboundTrucks = weighbridgeInList.filter(w => !w.status || w.status === 'MASUK');
  
  const filteredInboundTrucks = inboundTrucks.filter(t => {
    if (!plateFilter.trim()) return true;
    const q = plateFilter.toLowerCase();
    return t.nopol.toLowerCase().includes(q) || 
           (t.customer_name || '').toLowerCase().includes(q) ||
           (t.supplier_name || '').toLowerCase().includes(q);
  });

  const filteredCustomers = customers.filter(c => {
    if (!custFilter.trim()) return true;
    return c.name.toLowerCase().includes(custFilter.toLowerCase());
  });

  // Completed tickets for history
  const completedTickets = weighbridgeInList.filter(w => w.status === 'SELESAI');
  const filteredHistory = completedTickets.filter(t => {
    if (!historySearch.trim()) return true;
    const q = historySearch.toLowerCase();
    return t.nopol.toLowerCase().includes(q) || 
           t.ticket_number.toLowerCase().includes(q) ||
           (t.customer_name || '').toLowerCase().includes(q);
  });

  // -------------------------------------------------------------
  // Plate Selection & 1-Click Operations (Same as Desktop App)
  // -------------------------------------------------------------
  const handleSelectTruckForTare = (truck: any) => {
    setSelectedTruckForTare(truck);
    setTicketMode(truck.ticket_type || 'PURCHASE_IN');
    setLinkedDoId(truck.linked_do_id || '');
    setNopol(truck.nopol);
    setCustomerName(truck.customer_name || truck.supplier_name || '');
    setGoods(truck.goods || 'Gabah / Beras Asalan');
    setSacks(truck.sacks ? String(truck.sacks) : '');
    setBagDeductionInput(String(truck.bag_deduction || 0));
    setMoisturePctInput(String(truck.moisture_pct ?? 14.0));
    setImpurityPctInput(String(truck.impurity_pct ?? 0));
    addLog(`PILIH TRUK: ${truck.nopol} (${truck.customer_name || truck.supplier_name}) | Berat 1: ${truck.gross_weight.toLocaleString('id-ID')} KG`, 'success');
  };

  const handleLookupPlate = (plateInput: string) => {
    const cleanPlate = plateInput.toUpperCase().trim();
    if (!cleanPlate) return;

    // Check if truck is already inside
    const inside = inboundTrucks.find(t => t.nopol.toUpperCase() === cleanPlate);
    if (inside) {
      handleSelectTruckForTare(inside);
      return;
    }

    // Otherwise check history to suggest customer & goods
    const prev = completedTickets.find(t => t.nopol.toUpperCase() === cleanPlate);
    if (prev) {
      if (!customerName) setCustomerName(prev.customer_name || prev.supplier_name || '');
      if (prev.goods) setGoods(prev.goods);
      addLog(`Plat ${cleanPlate} pernah masuk sebelumnya (${prev.customer_name || prev.supplier_name}).`, 'info');
    } else {
      addLog(`Plat Baru: ${cleanPlate}`, 'info');
    }
    setSelectedTruckForTare(null);
  };

  const handleCustomerClick = (name: string, focusNext = false) => {
    setCustomerName(name);
    addLog(`Customer dipilih: ${name}`, 'info');
    if (focusNext) {
      const goodsInput = document.getElementById('weigh-goods-input');
      if (goodsInput) goodsInput.focus();
    }
  };

  const handleAddNewCustomer = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const name = newCustInput.trim();
    if (!name) return;
    
    // Check if exists
    if (customers.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      alert(`Customer '${name}' sudah ada di database.`);
      return;
    }

    addCustomer({
      name,
      contact_person: name,
      credit_limit: 100000000,
      payment_term: 'TEMPO_14_HARI',
      phone: '',
      address: 'Banyuwangi',
      status: 'AKTIF'
    });
    setNewCustInput('');
    setCustomerName(name);
    addLog(`Customer baru didaftarkan: ${name}`, 'success');
  };

  const handleDeleteCustomer = (id: string, name: string) => {
    if (window.confirm(`Yakin ingin menghapus customer '${name}' dari database?`)) {
      deleteCustomer(id);
      if (customerName === name) setCustomerName('');
      addLog(`Customer '${name}' dihapus dari database.`, 'warn');
    }
  };

  const handleCancelInboundTruck = (id: string, plate: string) => {
    if (window.confirm(`Yakin ingin membatalkan antrean truk '${plate}'?`)) {
      deleteWeighbridgeIn(id);
      if (selectedTruckForTare?.id === id) {
        handleResetForm();
      }
      addLog(`Truk ${plate} dikeluarkan dari antrean.`, 'warn');
    }
  };

  // -------------------------------------------------------------
  // Weighing Submissions
  // -------------------------------------------------------------
  // 1st Weigh (MASUK - Bruto)
  const handleSaveFirstWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPlate = nopol.toUpperCase().trim();
    if (!cleanPlate) {
      alert('Mohon masukkan Nomor Polisi (Plat) Truk!');
      return;
    }

    if (liveComWeight <= 0) {
      if (!window.confirm('Nilai timbangan saat ini 0 KG. Tetap simpan?')) return;
    }

    const custVal = customerName.trim() || 'UMUM';

    // Auto save customer if new
    if (custVal && !customers.some(c => c.name.toLowerCase() === custVal.toLowerCase())) {
      addCustomer({
        name: custVal,
        contact_person: custVal,
        credit_limit: 50000000,
        payment_term: 'TEMPO_14_HARI',
        phone: '',
        address: 'Banyuwangi',
        status: 'AKTIF'
      });
    }

    const sup = suppliers.find(s => s.id === supplierId) || suppliers[0];
    const linkedDO = ticketMode === 'OUTBOUND_DO' ? deliveryOrders.find(d => d.id === linkedDoId) : undefined;
    const partyLabel = ticketMode === 'OUTBOUND_DO'
      ? (linkedDO?.customer_name || custVal)
      : (sup?.name || custVal);

    addWeighbridgeIn({
      ticket_type: ticketMode,
      linked_do_id: linkedDO?.id,
      linked_do_number: linkedDO?.do_number,
      datetime_in: new Date().toISOString().replace('T', ' ').substring(0, 16),
      nopol: cleanPlate,
      supplier_id: sup?.id || 'sup-1',
      supplier_name: partyLabel,
      customer_name: partyLabel,
      goods: goods.trim() || (ticketMode === 'OUTBOUND_DO' ? 'Muatan DO Beras Jadi' : 'Gabah / Beras Asalan'),
      sacks: sacks || 0,
      gross_weight: liveComWeight,
      tare_weight: 0,
      bag_deduction: parseFloat(bagDeductionInput) || 0,
      moisture_pct: parseFloat(moisturePctInput) || 14.0,
      impurity_pct: parseFloat(impurityPctInput) || 0,
      rafaksi_kg: 0,
      net_weight: liveComWeight,
      allocations: ticketMode === 'OUTBOUND_DO' ? [] : allocations
    });

    addLog(`SUKSES 1st WEIGH (${ticketMode === 'OUTBOUND_DO' ? 'MUAT DO' : 'BELI BAHAN'}) ${cleanPlate}: ${liveComWeight.toLocaleString('id-ID')} KG`, 'success');
    handleResetForm();
  };

  // 2nd Weigh (KELUAR - Tara & Print)
  const handleSaveSecondWeight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTruckForTare) {
      alert('Pilih truk di panel antrean terlebih dahulu untuk timbang ke-2!');
      return;
    }

    const w1 = selectedTruckForTare.gross_weight;
    const w2 = liveComWeight;
    const netto = Math.abs(w1 - w2);
    const isOutbound = selectedTruckForTare.ticket_type === 'OUTBOUND_DO';
    const bagDedKg = isOutbound ? 0 : (parseFloat(bagDeductionInput) || 0);
    const moistPct = parseFloat(moisturePctInput) || 14.0;
    const impPct = parseFloat(impurityPctInput) || 0;
    // Potongan QC Rafaksi: kelebihan kadar air di atas 14% + persentase hampa/rafaksi
    const excessMoistPct = Math.max(0, moistPct - 14.0);
    const totalCutPct = isOutbound ? 0 : (excessMoistPct + Math.max(0, impPct));
    const rafaksiKg = Math.round(netto * (totalCutPct / 100));
    const payableNetto = Math.max(0, netto - bagDedKg - rafaksiKg);
    const activeDoId = linkedDoId || selectedTruckForTare.linked_do_id;
    const linkedDO = isOutbound ? deliveryOrders.find(d => d.id === activeDoId) : undefined;

    if (isOutbound && linkedDO) {
      const diffKg = netto - linkedDO.total_kg;
      if (Math.abs(diffKg) > 25) {
        const proceed = window.confirm(
          `PERINGATAN SELISIH MUATAN DO!\n\nTarget DO (${linkedDO.do_number}): ${linkedDO.total_kg.toLocaleString('id-ID')} KG\nNetto Timbangan: ${netto.toLocaleString('id-ID')} KG\nSelisih: ${diffKg > 0 ? '+' : ''}${diffKg.toLocaleString('id-ID')} KG\n\nTetap simpan hasil timbang keluar?`
        );
        if (!proceed) return;
      }
    }

    updateTareAndFinishWeighbridge(
      selectedTruckForTare.id,
      w2,
      sacks || selectedTruckForTare.sacks,
      goods,
      {
        bagDeductionKg: bagDedKg,
        moisturePct: moistPct,
        impurityPct: impPct,
        rafaksiKg,
        linkedDoId: activeDoId
      }
    );

    const ticketData = {
      ...selectedTruckForTare,
      customer_name: customerName || selectedTruckForTare.customer_name,
      goods: goods || selectedTruckForTare.goods || 'Beras Medium',
      sacks: sacks || selectedTruckForTare.sacks || 0,
      gross_weight: Math.max(w1, w2),
      tare_weight: Math.min(w1, w2),
      bag_deduction: bagDedKg,
      moisture_pct: moistPct,
      impurity_pct: impPct,
      rafaksi_kg: rafaksiKg,
      net_weight: netto,
      payable_net_weight: payableNetto,
      linked_do_number: linkedDO?.do_number || selectedTruckForTare.linked_do_number,
      do_target_kg: linkedDO?.total_kg,
      datetime_out: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'SELESAI'
    };

    addLog(`SUKSES 2nd WEIGH: ${selectedTruckForTare.nopol} | Netto Fisik: ${netto.toLocaleString('id-ID')} KG${!isOutbound ? ` | Netto Bayar: ${payableNetto.toLocaleString('id-ID')} KG` : ''}`, 'success');
    setIsReprint(false);
    setPrintTicket(ticketData);
    handleResetForm();
  };

  const handleResetForm = () => {
    setSelectedTruckForTare(null);
    setNopol('');
    setCustomerName('');
    setGoods(ticketMode === 'OUTBOUND_DO' ? 'Muatan DO Beras Jadi' : 'Gabah / Beras Asalan');
    setSacks('');
    setBagDeductionInput('0');
    setMoisturePctInput('14.0');
    setImpurityPctInput('0');
  };

  // -------------------------------------------------------------
  // Allocation rows helper
  // -------------------------------------------------------------
  const handleAddAllocationRow = () => {
    setAllocations(prev => [
      ...prev,
      { stapel_id: stapelPiles[0]?.id, stapel_name: stapelPiles[0]?.name || 'Stapel 1', is_direct_cor: false, allocated_kg: 0 }
    ]);
  };

  const handleRemoveAllocationRow = (index: number) => {
    if (allocations.length <= 1) return;
    setAllocations(prev => prev.filter((_, i) => i !== index));
  };

  const handleAllocationChange = (index: number, field: string, value: any) => {
    setAllocations(prev => prev.map((item, i) => {
      if (i === index) {
        if (field === 'stapel_id') {
          if (value === 'DIRECT_COR') {
            return { ...item, stapel_id: undefined, stapel_name: 'Langsung Di-COR (Reprocessing)', is_direct_cor: true };
          }
          const found = stapelPiles.find(s => s.id === value);
          return { ...item, stapel_id: found?.id, stapel_name: found?.name || 'Stapel', is_direct_cor: false };
        }
        if (field === 'allocated_kg') {
          return { ...item, allocated_kg: parseFloat(value) || 0 };
        }
      }
      return item;
    }));
  };

  return (
    <div className="max-w-[1400px] mx-auto px-3 py-4 space-y-4 font-sans text-slate-800">
      
      {/* =========================================================
          HEADER BAR: BRANDING, LIVE CLOCK & CONNECTION STATUS
      ========================================================= */}
      <div className="bg-[#0f172a] text-white px-5 py-3.5 rounded-2xl shadow-md border border-slate-700 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => { setRole('PORTAL'); setActiveScreen('SCREEN_5'); }}
            className="p-2 bg-[#1e293b] hover:bg-slate-700 rounded-xl transition text-slate-300"
            title="Kembali ke Portal Menu"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-base font-extrabold text-white tracking-wide">PT. BUMI MAS</span>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-sky-500/20 text-sky-300 px-2.5 py-0.5 rounded-full border border-sky-400/30">
                WEIGHBRIDGE v2.0 PRO
              </span>
            </div>
            <div className="text-xs text-slate-400 mt-0.5 flex items-center space-x-2">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>{currentClock || 'Memuat waktu...'}</span>
            </div>
          </div>
        </div>

        {/* Right Header Controls: Port, Baud, Connect, Status, Settings, Riwayat */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Port Selector (Same as Desktop App) */}
          <div className="flex items-center space-x-1.5 bg-[#1e293b] px-2.5 py-1.5 rounded-xl border border-slate-700 text-xs">
            <span className="text-slate-400 font-bold">Port:</span>
            <select
              value={selectedPort}
              onChange={(e) => setSelectedPort(e.target.value)}
              disabled={comPortConnected}
              className="bg-[#0f172a] text-slate-200 font-bold px-2 py-0.5 rounded outline-none border border-slate-600 cursor-pointer disabled:opacity-60"
            >
              {availablePorts.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={refreshAvailablePorts}
              disabled={comPortConnected}
              className="p-1 hover:bg-slate-700 text-sky-400 rounded transition disabled:opacity-40"
              title="Scan Ulang Port COM Hardware"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Baud Rate Selector */}
          <div className="flex items-center space-x-1.5 bg-[#1e293b] px-2.5 py-1.5 rounded-xl border border-slate-700 text-xs">
            <span className="text-slate-400 font-bold">Baud:</span>
            <select
              value={baudRate}
              onChange={(e) => setBaudRate(parseInt(e.target.value, 10))}
              disabled={comPortConnected}
              className="bg-[#0f172a] text-slate-200 font-bold px-2 py-0.5 rounded outline-none border border-slate-600 cursor-pointer disabled:opacity-60"
            >
              <option value={9600}>9600</option>
              <option value={4800}>4800</option>
              <option value={2400}>2400</option>
              <option value={1200}>1200</option>
              <option value={19200}>19200</option>
              <option value={38400}>38400</option>
              <option value={115200}>115200</option>
            </select>
          </div>

          {/* Connect / Disconnect Toggle Button */}
          <button
            onClick={handleToggleConnection}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition flex items-center space-x-1.5 shadow ${
              comPortConnected
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-sky-600 hover:bg-sky-700 text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>{comPortConnected ? 'Putuskan' : 'Hubungkan'}</span>
          </button>

          {/* Status Badge */}
          <span className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center space-x-1.5 ${
            comPortConnected
              ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}>
            <span className={`w-2 h-2 rounded-full ${comPortConnected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
            <span>
              {comPortConnected 
                ? (isSimulatedCom ? '● COM SIMULASI' : `● ${selectedPort} @ ${baudRate}`) 
                : '● TERPUTUS'}
            </span>
          </span>

          {/* Settings & Diagnostic Terminal Button */}
          <button
            onClick={() => setShowSettingsModal(true)}
            className="p-1.5 bg-[#1e293b] hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition"
            title="Pengaturan Indikator & Terminal Diagnostik"
          >
            <Settings className="w-4 h-4 text-slate-300" />
          </button>

          {/* Riwayat Tiket Button */}
          <button
            onClick={() => setShowHistoryModal(true)}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition flex items-center space-x-1.5 border border-slate-700 shadow-sm"
          >
            <History className="w-3.5 h-3.5 text-sky-400" />
            <span>Riwayat Tiket ({completedTickets.length})</span>
          </button>
        </div>
      </div>

      {/* =========================================================
          DIGITAL WEIGH HUD (PRECISION INDUSTRIAL SCADA PANEL)
      ========================================================= */}
      <div className="bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 rounded-2xl border border-slate-800 shadow-2xl p-5 text-white relative overflow-hidden">
        {/* Top ambient status accent */}
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500 to-transparent"></div>

        {/* Top bar inside HUD: Stability, Zero, Simulation & CCTV */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
          <div className="flex items-center space-x-3">
            <span className={`px-3 py-1 rounded-lg text-xs font-mono font-bold tracking-wider flex items-center space-x-1.5 ${
              isScaleStable 
                ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-700/60' 
                : 'bg-amber-950/80 text-amber-400 border border-amber-700/60 animate-pulse'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isScaleStable ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              <span>{isScaleStable ? 'STABIL (READY)' : 'BERGERAK (MOTION)'}</span>
            </span>

            <button
              onClick={() => { setLiveComWeight(0); setIsScaleStable(true); }}
              className="px-3 py-1 bg-slate-800/90 hover:bg-slate-700 text-sky-400 text-xs font-mono font-bold rounded-lg border border-slate-700 transition active:scale-95"
              title="Set tampilan timbangan ke 0.0 KG"
            >
              ZERO [ 0.0 ]
            </button>
          </div>

          <div className="flex items-center space-x-2">
            {/* CCTV Scan Button */}
            <button
              type="button"
              onClick={handleScanNopolCctv}
              disabled={isScanningCctv}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition flex items-center space-x-1.5 shadow ${
                isScanningCctv
                  ? 'bg-amber-950 text-amber-300 cursor-wait animate-pulse border border-amber-700'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/10'
              }`}
              title="Baca Nopol otomatis dari kamera CCTV via OCR"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{isScanningCctv ? 'Scanning CCTV...' : 'Scan Nopol CCTV'}</span>
            </button>

            {cameraSnapshotPreview && (
              <div className="flex items-center space-x-1.5 bg-slate-900/90 px-2 py-0.5 rounded-xl border border-amber-500/40">
                <img 
                  src={cameraSnapshotPreview} 
                  alt="CCTV Snapshot" 
                  className="h-6 w-9 object-cover rounded border border-amber-500/60"
                />
                <span className="text-[10px] text-amber-300 font-bold font-mono">Foto CCTV</span>
              </div>
            )}

            {/* Simulation controls */}
            <div className="flex items-center space-x-1.5 bg-slate-900/90 px-2.5 py-1 rounded-xl border border-slate-800 text-xs">
              <span className="text-slate-500 font-mono">Tes:</span>
              <input
                type="number"
                value={simWeightInput}
                onChange={(e) => setSimWeightInput(e.target.value)}
                className="w-20 bg-slate-950 text-sky-400 px-2 py-0.5 rounded text-right font-mono font-bold outline-none border border-slate-700 focus:border-sky-500"
              />
              <button
                onClick={handleSetSimWeight}
                className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-bold transition font-mono text-xs"
              >
                Set
              </button>
            </div>
          </div>
        </div>

        {/* Large Glowing Readout */}
        <div className="py-6 flex items-center justify-between px-6">
          <div className="flex-1 text-center">
            <span className="font-mono text-6xl md:text-7xl lg:text-8xl font-black text-emerald-400 tracking-tight drop-shadow-[0_0_24px_rgba(52,211,153,0.3)] select-all tabular-nums">
              {liveComWeight.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
            </span>
          </div>
          <div className="text-right">
            <span className="font-extrabold text-3xl md:text-4xl text-emerald-400 tracking-wider">
              KG
            </span>
            <div className="text-[11px] font-mono font-bold text-slate-400 mt-1 uppercase tracking-wider">
              {selectedTruckForTare ? 'TIMBANG KE-2 (TARA)' : 'TIMBANG KE-1 (BRUTO)'}
            </div>
          </div>
        </div>

        {cctvError && (
          <div className="text-xs text-amber-300 bg-amber-950/40 p-2.5 rounded-xl border border-amber-800/80 mt-2 flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{cctvError}</span>
          </div>
        )}
      </div>

      {/* =========================================================
          MAIN 3-COLUMN INTEGRATED WORKSPACE (SAME AS DESKTOP APP)
      ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* -------------------------------------------------------
            PANEL 1: FORM PENIMBANGAN (5 COLS)
        ------------------------------------------------------- */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-4">
          <div className="border-b border-slate-100 pb-2.5 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-sky-600" />
              <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                FORM PENIMBANGAN
              </h2>
            </div>
            {selectedTruckForTare && (
              <span className="text-[11px] bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold">
                Mode: Timbang Keluar
              </span>
            )}
          </div>

          <form onSubmit={selectedTruckForTare ? handleSaveSecondWeight : handleSaveFirstWeight} className="space-y-3.5 text-xs">
            {/* Mode Transaksi Timbangan: Beli Bahan vs Verifikasi Muat DO */}
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                disabled={!!selectedTruckForTare}
                onClick={() => {
                  setTicketMode('PURCHASE_IN');
                  setGoods('Gabah / Beras Asalan');
                  const sup = suppliers.find(s => s.id === supplierId) || suppliers[0];
                  if (sup) setCustomerName(sup.name);
                }}
                className={`py-2 px-2 rounded-lg font-extrabold text-[11px] transition ${
                  ticketMode === 'PURCHASE_IN'
                    ? 'bg-[#0f3e2e] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                1. BELI BAHAN (Masuk)
              </button>
              <button
                type="button"
                disabled={!!selectedTruckForTare}
                onClick={() => {
                  setTicketMode('OUTBOUND_DO');
                  setGoods('Muatan DO Beras Jadi');
                }}
                className={`py-2 px-2 rounded-lg font-extrabold text-[11px] transition ${
                  ticketMode === 'OUTBOUND_DO'
                    ? 'bg-sky-700 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                2. MUAT DO / JUAL (Keluar)
              </button>
            </div>

            {ticketMode === 'PURCHASE_IN' && suppliers.length > 0 && (
              <div>
                <label className="block text-slate-700 font-extrabold mb-1">Pilih Suplier Terdaftar (Rekening BCA):</label>
                <select
                  value={supplierId}
                  onChange={(e) => {
                    setSupplierId(e.target.value);
                    const found = suppliers.find(s => s.id === e.target.value);
                    if (found) setCustomerName(found.name);
                  }}
                  className="w-full px-3 py-2 font-bold bg-emerald-50/60 border border-emerald-300 rounded-xl text-[#0f3e2e] outline-none"
                >
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.bank_name} {s.bank_account_number})</option>
                  ))}
                </select>
              </div>
            )}

            {ticketMode === 'OUTBOUND_DO' && (
              <div className="bg-sky-50 p-3 rounded-xl border border-sky-200 space-y-1.5">
                <label className="block text-sky-900 font-extrabold">Hubungkan ke Surat Jalan (DO) Aktif:</label>
                <select
                  value={linkedDoId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setLinkedDoId(id);
                    const d = deliveryOrders.find(x => x.id === id);
                    if (d) {
                      if (d.nopol && !selectedTruckForTare) setNopol(d.nopol);
                      setCustomerName(d.customer_name);
                      setGoods(`DO ${d.do_number}: ${d.brand_aka || 'Beras Jadi'}`);
                    }
                  }}
                  className="w-full px-3 py-2 font-bold bg-white border border-sky-300 rounded-lg text-slate-900 outline-none"
                >
                  <option value="">-- Pilih Nomor DO untuk Cek Selisih Bobot --</option>
                  {deliveryOrders
                    .filter(d => (d.status as string) !== 'TERKIRIM')
                    .map(d => (
                      <option key={d.id} value={d.id}>
                        {d.do_number} - {d.customer_name} ({d.total_kg.toLocaleString('id-ID')} KG)
                      </option>
                    ))}
                </select>
              </div>
            )}

            {/* No Polisi Input */}
            <div>
              <label className="block text-slate-700 font-extrabold mb-1">
                No Polisi (Plat Truk):
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: B 1234 ABC"
                value={nopol}
                onChange={(e) => {
                  const val = e.target.value.toUpperCase();
                  setNopol(val);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleLookupPlate(nopol);
                  }
                }}
                className="w-full px-3 py-2 text-base font-extrabold bg-slate-50 border-2 border-slate-300 rounded-xl focus:border-sky-500 outline-none uppercase text-slate-900"
              />
            </div>

            {/* Customer Input & Quick Chips */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-slate-700 font-extrabold">Customer / Rekanan:</label>
                <span className="text-[10px] text-slate-400 italic">Bisa klik dari panel tengah</span>
              </div>
              <input
                type="text"
                required
                placeholder="Pilih dari daftar atau ketik nama..."
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 font-bold bg-slate-50 border border-slate-300 rounded-xl focus:border-sky-500 outline-none text-slate-900"
              />

              {/* Quick Customer Chips */}
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {customers.slice(0, 4).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleCustomerClick(c.name)}
                    className="px-2 py-0.5 bg-slate-100 hover:bg-sky-100 hover:text-sky-800 text-slate-700 rounded-lg text-[10px] font-bold transition border border-slate-200"
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Jenis Muatan */}
            <div>
              <label className="block text-slate-700 font-extrabold mb-1">Jenis Muatan:</label>
              <input
                id="weigh-goods-input"
                type="text"
                required
                placeholder="Contoh: Beras Medium / Gabah / Pasir"
                value={goods}
                onChange={(e) => setGoods(e.target.value)}
                className="w-full px-3 py-2 font-bold bg-slate-50 border border-slate-300 rounded-xl focus:border-sky-500 outline-none text-slate-900"
              />
              <div className="flex gap-1.5 mt-1">
                {['Beras Medium', 'Gabah Basah', 'Beras Super', 'Katul / Dedak', 'Pasir'].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setGoods(item)}
                    className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded text-[10px] font-medium"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Jumlah Sak & QC Potongan Rafaksi (Khusus Pembelian Bahan) */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-slate-700 font-extrabold mb-1">Jumlah Sak:</label>
                <input
                  type="number"
                  placeholder="0"
                  value={sacks}
                  onChange={(e) => setSacks(e.target.value)}
                  className="w-full px-3 py-2 font-bold bg-slate-50 border border-slate-300 rounded-xl focus:border-sky-500 outline-none text-slate-900"
                />
              </div>

              {ticketMode === 'PURCHASE_IN' && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-700 font-extrabold">Tara Sak (KG):</label>
                    <button
                      type="button"
                      onClick={() => setBagDeductionInput(String(Math.round((parseFloat(sacks) || 0) * 0.2 * 10) / 10))}
                      className="text-[10px] text-emerald-700 font-bold hover:underline"
                      title="Hitung otomatis Jumlah Sak x 0.2 KG"
                    >
                      Auto 0.2kg/sak
                    </button>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    value={bagDeductionInput}
                    onChange={(e) => setBagDeductionInput(e.target.value)}
                    className="w-full px-3 py-2 font-bold bg-slate-50 border border-slate-300 rounded-xl focus:border-sky-500 outline-none text-slate-900"
                  />
                </div>
              )}
            </div>

            {ticketMode === 'PURCHASE_IN' && (
              <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200 grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-amber-900 font-extrabold mb-1">QC Kadar Air (%):</label>
                  <input
                    type="number"
                    step="0.1"
                    value={moisturePctInput}
                    onChange={(e) => setMoisturePctInput(e.target.value)}
                    className="w-full px-2.5 py-1.5 font-mono font-bold bg-white border border-amber-300 rounded-lg text-slate-900 outline-none"
                  />
                  <span className="text-[9px] text-amber-700">Standar SNI &le; 14.0%</span>
                </div>
                <div>
                  <label className="block text-[11px] text-amber-900 font-extrabold mb-1">Hampa / Rafaksi (%):</label>
                  <input
                    type="number"
                    step="0.1"
                    value={impurityPctInput}
                    onChange={(e) => setImpurityPctInput(e.target.value)}
                    className="w-full px-2.5 py-1.5 font-mono font-bold bg-white border border-amber-300 rounded-lg text-slate-900 outline-none"
                  />
                  <span className="text-[9px] text-amber-700">Potongan kotoran/broken</span>
                </div>
              </div>
            )}

            {/* Optional Stapel Allocation (Kept for ERP Stapel inventory tracking) */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowStapelAlloc(!showStapelAlloc)}
                className="text-[11px] font-bold text-sky-600 hover:underline flex items-center space-x-1"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{showStapelAlloc ? '▼ Tutup Alokasi Gudang (Stapel)' : '► Opsi Alokasi Gudang / Direct Cor'}</span>
              </button>

              {showStapelAlloc && (
                <div className="mt-2 p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-700">Tumpukan Stapel:</span>
                    <button
                      type="button"
                      onClick={handleAddAllocationRow}
                      className="text-[10px] text-emerald-700 font-bold hover:underline"
                    >
                      + Tambah Pecah Tumpukan
                    </button>
                  </div>
                  {allocations.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <select
                        value={item.is_direct_cor ? 'DIRECT_COR' : item.stapel_id}
                        onChange={(e) => handleAllocationChange(idx, 'stapel_id', e.target.value)}
                        className="flex-1 p-1.5 text-xs font-bold bg-white border rounded-lg"
                      >
                        <option value="DIRECT_COR">Langsung Di-COR (Proses Mesin)</option>
                        {stapelPiles.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.name} ({st.stock_kg.toLocaleString('id-ID')} KG)
                          </option>
                        ))}
                      </select>
                      {allocations.length > 1 && (
                        <button type="button" onClick={() => handleRemoveAllocationRow(idx)} className="text-rose-500">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Truck Tare Info Banner (When in 2nd Weigh Mode) */}
            {selectedTruckForTare && (
              <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/30 space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Berat Masuk (1st Weigh):</span>
                  <span className="font-mono font-extrabold text-slate-100">
                    {selectedTruckForTare.gross_weight.toLocaleString('id-ID')} KG
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Berat Keluar (Saat Ini):</span>
                  <span className="font-mono font-extrabold text-slate-100">
                    {liveComWeight.toLocaleString('id-ID')} KG
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs font-extrabold text-emerald-400 pt-1 border-t border-emerald-500/20">
                  <span>ESTIMASI NETTO:</span>
                  <span className="font-mono text-sm font-bold">
                    {Math.max(0, selectedTruckForTare.gross_weight - liveComWeight).toLocaleString('id-ID')} KG
                  </span>
                </div>
              </div>
            )}

            {/* Dual Action Buttons (Same as Desktop App) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                disabled={!!selectedTruckForTare}
                onClick={handleSaveFirstWeight}
                className={`py-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-1.5 transition shadow-sm ${
                  selectedTruckForTare
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
                    : 'bg-sky-600 hover:bg-sky-500 text-white active:scale-98 shadow-sky-600/20'
                }`}
              >
                <Truck className="w-4 h-4" />
                <span>1st Weigh (Timbang Masuk)</span>
              </button>

              <button
                type="button"
                disabled={!selectedTruckForTare}
                onClick={handleSaveSecondWeight}
                className={`py-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-1.5 transition shadow-sm ${
                  !selectedTruckForTare
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white animate-pulse active:scale-98 shadow-emerald-600/20'
                }`}
              >
                <Printer className="w-4 h-4" />
                <span>2nd Weigh &amp; Cetak STT</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleResetForm}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-xs flex items-center justify-center space-x-1 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Form Input</span>
            </button>
          </form>

          {/* Activity Log Terminal */}
          <div className="pt-2 border-t border-slate-100">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">
              Terminal Log Aktivitas:
            </span>
            <div className="bg-[#0f172a] text-slate-300 p-2.5 rounded-xl font-mono text-[11px] max-h-28 overflow-y-auto space-y-1">
              {activityLogs.map((log, i) => (
                <div key={i} className="flex space-x-2">
                  <span className="text-slate-500">[{log.time}]</span>
                  <span className={log.type === 'success' ? 'text-emerald-400' : log.type === 'warn' ? 'text-amber-400' : 'text-slate-300'}>
                    {log.msg}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------
            PANEL 2: DATABASE CUSTOMER (3 COLS) - KLIK LANGSUNG
        ------------------------------------------------------- */}
        <div className="lg:col-span-3 bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-3 flex flex-col">
          <div className="border-b border-slate-100 pb-2.5 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4 text-sky-600" />
              <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                Database Customer
              </h2>
            </div>
            <span className="text-[11px] font-bold bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full font-mono">
              {customers.length} Cust
            </span>
          </div>

          <div className="text-[11px] text-sky-700 italic">
            *Klik nama untuk langsung memilih ke formulir:
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Cari customer..."
              value={custFilter}
              onChange={(e) => setCustFilter(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl focus:border-sky-500 outline-none"
            />
          </div>

          {/* Customer Listbox */}
          <div className="flex-1 overflow-y-auto max-h-[360px] border border-slate-200 rounded-xl divide-y divide-slate-100">
            {filteredCustomers.length === 0 ? (
              <div className="p-4 text-center text-slate-400 text-xs italic">
                {customers.length === 0 ? 'Belum ada customer di database.' : 'Tidak ada customer yang cocok.'}
              </div>
            ) : (
              filteredCustomers.map((c) => {
                const isSelected = customerName.toLowerCase() === c.name.toLowerCase();
                return (
                  <div
                    key={c.id}
                    onClick={() => handleCustomerClick(c.name)}
                    onDoubleClick={() => handleCustomerClick(c.name, true)}
                    className={`p-2.5 flex items-center justify-between cursor-pointer transition text-xs ${
                      isSelected
                        ? 'bg-sky-100 text-sky-900 font-extrabold'
                        : 'hover:bg-slate-50 text-slate-800 font-bold'
                    }`}
                  >
                    <div className="flex items-center space-x-2 truncate">
                      {isSelected && <Check className="w-3.5 h-3.5 text-sky-600 flex-shrink-0" />}
                      <span className="truncate">{c.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCustomer(c.id, c.name);
                      }}
                      className="text-slate-300 hover:text-rose-500 p-1"
                      title="Hapus customer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Add New Customer Bar */}
          <form onSubmit={handleAddNewCustomer} className="pt-2 border-t border-slate-100 flex gap-2">
            <input
              type="text"
              placeholder="Nama customer baru..."
              value={newCustInput}
              onChange={(e) => setNewCustInput(e.target.value)}
              className="flex-1 px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl focus:border-sky-500 outline-none"
            />
            <button
              type="submit"
              className="px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-extrabold rounded-xl transition"
            >
              + Tambah
            </button>
          </form>
        </div>

        {/* -------------------------------------------------------
            PANEL 3: TRUK DI DALAM / MENUNGGU TIMBANG 2 (4 COLS)
        ------------------------------------------------------- */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-3 flex flex-col">
          <div className="border-b border-slate-100 pb-2.5 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Truck className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                Truk Di Dalam (Timbang 2)
              </h2>
            </div>
            <span className="text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-mono">
              {inboundTrucks.length} Truk
            </span>
          </div>

          {/* Quick-Click Number Plate Badges (TNKB Style, Same as App) */}
          <div>
            <div className="text-[10px] font-extrabold text-emerald-700 uppercase tracking-wider mb-1.5">
              KLIK PLAT CEPAT (TIMBANG 2):
            </div>
            <div className="flex flex-wrap gap-1.5 min-h-[36px] items-center p-2 bg-slate-50 rounded-xl border border-slate-200">
              {inboundTrucks.length === 0 ? (
                <span className="text-[11px] text-slate-400 italic">Belum ada antrean truk di dalam</span>
              ) : (
                inboundTrucks.slice(0, 8).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectTruckForTare(t)}
                    className="px-2.5 py-1 bg-[#1e293b] hover:bg-slate-700 active:scale-95 text-white font-mono text-xs font-black rounded-lg border border-slate-600 shadow-sm transition"
                    title={`Pilih ${t.nopol} untuk Timbang 2`}
                  >
                    {t.nopol}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Search queue input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Cari plat atau customer..."
              value={plateFilter}
              onChange={(e) => setPlateFilter(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl focus:border-sky-500 outline-none"
            />
          </div>

          {/* Inbound Trucks Table */}
          <div className="flex-1 overflow-y-auto max-h-[330px] border border-slate-200 rounded-xl divide-y divide-slate-100">
            {filteredInboundTrucks.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs italic">
                {inboundTrucks.length === 0 ? 'Semua truk telah selesai timbang keluar.' : 'Tidak ada antrean yang cocok.'}
              </div>
            ) : (
              filteredInboundTrucks.map((t) => {
                const isSelected = selectedTruckForTare?.id === t.id;
                return (
                  <div
                    key={t.id}
                    onClick={() => handleSelectTruckForTare(t)}
                    className={`p-3 cursor-pointer transition text-xs space-y-1 ${
                      isSelected
                        ? 'bg-emerald-50 border-l-4 border-emerald-600'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-black text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                        {t.nopol}
                      </span>
                      <span className="font-mono text-xs font-extrabold text-[#0f3e2e]">
                        {t.gross_weight.toLocaleString('id-ID')} KG
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-slate-600 font-medium">
                      <span className="truncate">{t.customer_name || t.supplier_name}</span>
                      <span className="text-[10px] text-slate-400">{t.datetime_in.split(' ')[1] || t.datetime_in}</span>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] text-slate-400 italic">
                        Muatan: {t.goods || 'Beras'}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCancelInboundTruck(t.id, t.nopol);
                        }}
                        className="text-[10px] text-rose-500 hover:underline"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* =========================================================
          MODAL RIWAYAT TIKET & REPRINT
      ========================================================= */}
      {showHistoryModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center border-b pb-3">
              <div className="flex items-center space-x-2">
                <History className="w-5 h-5 text-sky-600" />
                <h3 className="text-base font-extrabold text-slate-900">
                  Riwayat Tiket Penimbangan Selesai ({completedTickets.length})
                </h3>
              </div>
              <button 
                onClick={() => setShowHistoryModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Cari berdasarkan No Polisi, No Tiket, atau Customer..."
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs font-bold bg-slate-50 border rounded-xl outline-none"
              />
            </div>

            {/* History Table */}
            <div className="max-h-[380px] overflow-y-auto border rounded-xl divide-y divide-slate-100 text-xs">
              {filteredHistory.length === 0 ? (
                <div className="p-8 text-center text-slate-400">Belum ada riwayat transaksi tiket selesai.</div>
              ) : (
                filteredHistory.map((ticket) => (
                  <div key={ticket.id} className="p-3.5 flex items-center justify-between hover:bg-slate-50 transition">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-xs font-bold bg-slate-100 px-2 py-0.5 rounded">
                          {ticket.ticket_number}
                        </span>
                        <span className="font-mono text-sm font-extrabold text-slate-900">
                          {ticket.nopol}
                        </span>
                        <span className="text-slate-600 font-bold">
                          • {ticket.customer_name || ticket.supplier_name}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">
                        Timbang 1: {ticket.gross_weight.toLocaleString('id-ID')} KG | Timbang 2: {ticket.tare_weight.toLocaleString('id-ID')} KG | Waktu: {ticket.datetime_out}
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block font-bold">NETTO:</span>
                        <span className="font-mono font-black text-sm text-emerald-700">
                          {ticket.net_weight.toLocaleString('id-ID')} KG
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          setIsReprint(true);
                          setPrintTicket(ticket);
                        }}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center space-x-1"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Cetak Ulang</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowHistoryModal(false)}
                className="px-4 py-2 bg-slate-200 text-slate-700 rounded-xl font-bold text-xs"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL PENGATURAN INDIKATOR & TERMINAL DIAGNOSTIK RS232
      ========================================================= */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            {/* Header */}
            <div className="flex justify-between items-center border-b pb-3">
              <div className="flex items-center space-x-2">
                <Settings className="w-5 h-5 text-sky-600" />
                <h3 className="text-base font-extrabold text-slate-900">
                  Pengaturan Koneksi Indikator Timbangan (RS-232 / COM)
                </h3>
              </div>
              <button 
                onClick={() => setShowSettingsModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tab Switcher */}
            <div className="flex border-b border-slate-200">
              <button
                type="button"
                onClick={() => setSettingsActiveTab('config')}
                className={`py-2 px-4 text-xs font-bold border-b-2 flex items-center space-x-2 ${
                  settingsActiveTab === 'config'
                    ? 'border-sky-600 text-sky-600'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                <Cpu className="w-4 h-4" />
                <span>Konfigurasi Port &amp; Protokol</span>
              </button>
              <button
                type="button"
                onClick={() => setSettingsActiveTab('cctv')}
                className={`py-2 px-4 text-xs font-bold border-b-2 flex items-center space-x-2 ${
                  settingsActiveTab === 'cctv'
                    ? 'border-amber-600 text-amber-600'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span>Kamera CCTV Dahua 2MP</span>
              </button>
              <button
                type="button"
                onClick={() => setSettingsActiveTab('terminal')}
                className={`py-2 px-4 text-xs font-bold border-b-2 flex items-center space-x-2 ${
                  settingsActiveTab === 'terminal'
                    ? 'border-emerald-600 text-emerald-600'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                <Terminal className="w-4 h-4" />
                <span>Terminal Diagnostik Stream ({rawStreamLogs.length})</span>
              </button>
            </div>

            {/* Tab 1: Konfigurasi Port & Protokol */}
            {settingsActiveTab === 'config' && (
              <div className="space-y-4 text-xs">
                {/* Mode Koneksi */}
                <div>
                  <label className="block text-slate-700 font-bold mb-1.5">Metode Koneksi:</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => setConnectionMode('native')}
                      className={`p-2.5 rounded-xl border text-left font-bold transition ${
                        connectionMode === 'native'
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-900 shadow-sm ring-2 ring-indigo-500/20'
                          : 'border-slate-200 hover:border-slate-300 text-slate-600'
                      }`}
                    >
                      <div className="flex items-center space-x-1.5 mb-1">
                        <Cpu className="w-4 h-4 text-indigo-600" />
                        <span className="text-[11px]">Native Electron</span>
                      </div>
                      <p className="text-[9px] text-slate-500 font-normal">Engine RiceFlow (Auto COM / CAS 200i)</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setConnectionMode('webserial')}
                      className={`p-2.5 rounded-xl border text-left font-bold transition ${
                        connectionMode === 'webserial'
                          ? 'border-sky-600 bg-sky-50 text-sky-900 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 text-slate-600'
                      }`}
                    >
                      <div className="flex items-center space-x-1.5 mb-1">
                        <Radio className="w-4 h-4 text-sky-600" />
                        <span className="text-[11px]">Web Serial</span>
                      </div>
                      <p className="text-[9px] text-slate-500 font-normal">Browser Chrome/Edge direct USB</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setConnectionMode('localbridge')}
                      className={`p-2.5 rounded-xl border text-left font-bold transition ${
                        connectionMode === 'localbridge'
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 text-slate-600'
                      }`}
                    >
                      <div className="flex items-center space-x-1.5 mb-1">
                        <Wifi className="w-4 h-4 text-emerald-600" />
                        <span className="text-[11px]">Python Bridge</span>
                      </div>
                      <p className="text-[9px] text-slate-500 font-normal">Service Lokal (Port 5000)</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setConnectionMode('simulated')}
                      className={`p-2.5 rounded-xl border text-left font-bold transition ${
                        connectionMode === 'simulated'
                          ? 'border-amber-600 bg-amber-50 text-amber-900 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 text-slate-600'
                      }`}
                    >
                      <div className="flex items-center space-x-1.5 mb-1">
                        <Activity className="w-4 h-4 text-amber-600" />
                        <span className="text-[11px]">Simulasi</span>
                      </div>
                      <p className="text-[9px] text-slate-500 font-normal">Input bobot manual untuk testing</p>
                    </button>
                  </div>
                </div>

                {/* Port & Baud */}
                <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-slate-700 font-bold">Port COM Windows:</label>
                      <button
                        type="button"
                        onClick={refreshAvailablePorts}
                        className="text-sky-600 hover:text-sky-700 flex items-center space-x-1 font-bold text-[11px]"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Scan Ulang</span>
                      </button>
                    </div>
                    <select
                      value={selectedPort}
                      onChange={(e) => setSelectedPort(e.target.value)}
                      disabled={comPortConnected}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-slate-800 outline-none"
                    >
                      {availablePorts.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Baud Rate:</label>
                    <select
                      value={baudRate}
                      onChange={(e) => setBaudRate(parseInt(e.target.value, 10))}
                      disabled={comPortConnected}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-slate-800 outline-none"
                    >
                      <option value={9600}>9600 (Umum/Default)</option>
                      <option value={4800}>4800 (Yaohua / Toledo)</option>
                      <option value={2400}>2400 (CAS / Mk-Cells)</option>
                      <option value={1200}>1200</option>
                      <option value={19200}>19200</option>
                      <option value={38400}>38400</option>
                      <option value={115200}>115200</option>
                    </select>
                  </div>
                </div>

                {/* Protokol Indikator */}
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Merk / Protokol Indikator Timbangan:</label>
                  <select
                    value={indicatorProtocol}
                    onChange={(e) => setIndicatorProtocol(e.target.value as any)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-800 outline-none"
                  >
                    <option value="universal">Universal / Auto Regex (Toledo, Yaohua, CAS, dll)</option>
                    <option value="yaohua">Yaohua XK3190 Series (A12, A12E, A9, DS3)</option>
                    <option value="toledo">Mettler Toledo 8142 / MT Continuous Output</option>
                    <option value="cas">CAS CI-2001A / CI-5010A / CI-1500A</option>
                    <option value="gedge">Gedge Systems / Cardinal Scale Output</option>
                  </select>
                </div>

                {/* Status Bar inside config */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100 border border-slate-200">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${comPortConnected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                    <span className="font-bold text-slate-700">
                      Status: {comPortConnected ? `Terhubung ke ${selectedPort} (${baudRate} Bps)` : 'Terputus'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleConnection}
                    className={`px-4 py-1.5 rounded-xl font-bold transition shadow ${
                      comPortConnected 
                        ? 'bg-rose-600 hover:bg-rose-700 text-white' 
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    {comPortConnected ? 'Putuskan Koneksi' : 'Hubungkan Sekarang'}
                  </button>
                </div>
              </div>
            )}

            {/* Tab CCTV: Konfigurasi Kamera Dahua 2MP */}
            {settingsActiveTab === 'cctv' && (
              <div className="space-y-4 text-xs">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-900 space-y-1">
                  <div className="font-bold flex items-center space-x-1.5">
                    <Camera className="w-4 h-4 text-amber-700" />
                    <span>Integrasi IP Camera Dahua 2MP (ANPR Pos Timbangan)</span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed font-normal">
                    Menggunakan koneksi HTTP Digest Snapshot resmi Dahua untuk mengambil foto 1080p jernih, lalu diproses oleh OpenCV dan EasyOCR untuk membaca plat nomor truk secara otomatis.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">IP Address Kamera Dahua:</label>
                    <input
                      type="text"
                      value={cameraIp}
                      onChange={(e) => setCameraIp(e.target.value)}
                      placeholder="192.168.1.108"
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-slate-800 outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Username Dahua:</label>
                    <input
                      type="text"
                      value={cameraUser}
                      onChange={(e) => setCameraUser(e.target.value)}
                      placeholder="admin"
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-slate-800 outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Password Dahua:</label>
                    <input
                      type="password"
                      value={cameraPass}
                      onChange={(e) => setCameraPass(e.target.value)}
                      placeholder="admin123"
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-slate-800 outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* Test Action & Feedback */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100 border border-slate-200">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${dahuaTestResult?.success ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                    <span className="font-bold text-slate-700">
                      {dahuaTestResult ? dahuaTestResult.message : 'Siap menguji koneksi kamera Dahua.'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleTestDahua}
                    disabled={isTestingDahua}
                    className="px-4 py-1.5 rounded-xl font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition shadow"
                  >
                    {isTestingDahua ? 'Menghubungkan...' : 'Tes Ping & Snapshot'}
                  </button>
                </div>

                {/* Snapshot Preview if available */}
                {cameraSnapshotPreview && (
                  <div className="space-y-1">
                    <span className="text-slate-500 font-bold">Hasil Tangkapan Snapshot Dahua 2MP:</span>
                    <div className="rounded-xl overflow-hidden border border-slate-300 bg-black max-h-48 flex items-center justify-center">
                      <img
                        src={cameraSnapshotPreview}
                        alt="Preview Snapshot Dahua"
                        className="max-h-48 w-full object-contain"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Terminal Diagnostik Live Stream */}
            {settingsActiveTab === 'terminal' && (
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">
                    Aliran paket data mentah (Raw ASCII) dari kabel RS232:
                  </span>
                  <button
                    type="button"
                    onClick={() => setRawStreamLogs([])}
                    className="px-2.5 py-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg font-bold transition"
                  >
                    Bersihkan Terminal
                  </button>
                </div>

                {/* Console Log Window */}
                <div className="bg-[#090d16] border-2 border-slate-800 rounded-2xl p-3.5 h-64 overflow-y-auto font-mono text-[11px] text-emerald-400 space-y-1 shadow-inner">
                  {rawStreamLogs.length === 0 ? (
                    <div className="text-slate-600 italic">Belum ada paket data masuk dari port serial.</div>
                  ) : (
                    rawStreamLogs.map((log, idx) => (
                      <div key={idx} className="leading-tight font-medium hover:bg-slate-900 px-1 rounded">
                        {log}
                      </div>
                    ))
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center space-x-1.5">
                    <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Tips: Jika berat timbangan tidak muncul, periksa Baud Rate dan kabel USB-to-RS232.</span>
                  </span>
                  <span className="font-mono text-emerald-700 font-bold">Live: {liveComWeight.toLocaleString('id-ID')} KG</span>
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="flex justify-end pt-2 border-t">
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition"
              >
                Selesai / Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          PRINT SLIP TIKET (EXACT PT. BUMI MAS APP FORMAT)
      ========================================================= */}
      {printTicket && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <div className="flex items-center space-x-2">
                <Printer className="w-5 h-5 text-emerald-600" />
                <h3 className="font-extrabold text-slate-900">
                  {isReprint ? 'CETAK ULANG TIKET TIMBANGAN' : 'SLIP TIKET PENIMBANGAN RESMI'}
                </h3>
              </div>
              <button onClick={() => setPrintTicket(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Ticket Printable Body matching Desktop App layout */}
            <div id="printable-stt-slip" className="border border-slate-300 p-6 rounded-2xl font-mono text-xs bg-slate-50 space-y-3 leading-relaxed">
              <div className="text-center font-bold text-base tracking-widest border-b pb-2">
                PT. BUMI MAS
                {isReprint && <span className="block text-xs text-rose-600 font-bold">(CETAK ULANG)</span>}
              </div>

              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between">
                  <span>No Polisi</span>
                  <span>: <strong>{printTicket.nopol}</strong></span>
                </div>
                <div className="flex justify-between">
                  <span>Customers</span>
                  <span>: <strong>{printTicket.customer_name || printTicket.supplier_name || 'PT. BUMI MAS'}</strong></span>
                </div>
                <div className="flex justify-between">
                  <span>Jenis Muatan</span>
                  <span>: {printTicket.goods || 'Beras Medium'}</span>
                </div>
                <div className="flex justify-between">
                  <span>1st Weighing</span>
                  <span>: {printTicket.datetime_in}   {printTicket.gross_weight?.toLocaleString('id-ID', { minimumFractionDigits: 2 })} kg</span>
                </div>
                <div className="flex justify-between">
                  <span>2nd Weighing</span>
                  <span>: {printTicket.datetime_out || '-'}   {printTicket.tare_weight?.toLocaleString('id-ID', { minimumFractionDigits: 2 })} kg</span>
                </div>
                
                <div className="border-t border-b border-dashed my-2 py-2 space-y-1">
                  <div className="flex justify-between font-bold text-xs text-slate-700">
                    <span>Netto Fisik</span>
                    <span>: {printTicket.net_weight?.toLocaleString('id-ID', { minimumFractionDigits: 2 })} kg</span>
                  </div>
                  {(printTicket.bag_deduction > 0 || printTicket.rafaksi_kg > 0) && (
                    <div className="flex justify-between text-[11px] text-slate-600">
                      <span>Potongan Sak &amp; QC (KA {printTicket.moisture_pct ?? 14}%)</span>
                      <span>: -{((printTicket.bag_deduction || 0) + (printTicket.rafaksi_kg || 0)).toLocaleString('id-ID')} kg</span>
                    </div>
                  )}
                  {printTicket.ticket_type !== 'OUTBOUND_DO' ? (
                    <div className="flex justify-between font-extrabold text-sm text-[#0f172a]">
                      <span>Netto Bersih Bayar</span>
                      <span>: {(printTicket.payable_net_weight ?? printTicket.net_weight)?.toLocaleString('id-ID', { minimumFractionDigits: 2 })} kg</span>
                    </div>
                  ) : printTicket.do_target_kg ? (
                    <div className="flex justify-between font-extrabold text-xs text-sky-900">
                      <span>Target DO ({printTicket.linked_do_number})</span>
                      <span>: {printTicket.do_target_kg.toLocaleString('id-ID')} kg (Selisih {(printTicket.net_weight - printTicket.do_target_kg).toLocaleString('id-ID')} kg)</span>
                    </div>
                  ) : null}
                </div>

                <div className="flex justify-between">
                  <span>Jumlah Sak</span>
                  <span>: {printTicket.sacks || 0}</span>
                </div>
              </div>

              <div className="border-t border-slate-300 pt-4 flex justify-between text-center text-[10px] text-slate-500">
                <div>
                  Sopir Truk<br /><br /><br />
                  (.....................)
                </div>
                <div>
                  Petugas Timbangan<br /><br /><br />
                  ( Admin 1 )
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setPrintTicket(null)}
                className="px-4 py-2 bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
              >
                Tutup
              </button>
              <button
                onClick={() => window.print()}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-xs flex items-center space-x-1.5 shadow"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Tiket (Print)</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
