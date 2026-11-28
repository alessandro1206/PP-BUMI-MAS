import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  RoleType,
  UserAccount,
  AuditLog,
  Supplier,
  Customer,
  ProductItem,
  ExpenseCategory,
  ExpenseTransaction,
  WeighbridgeIn,
  MillingCorBatch,
  PackagingStockLog,
  ByproductOpname,
  TruckLoadTier,
  SalesDeliveryOrder,
  PettyCashTransaction,
  StapelPile,
  SakItem,
  SakTransaction,
  AccountCOA,
  JournalEntry,
  InitialSetupData,
  FinishedGoodsCorPlan,
  FinishedGoodsCorPlanItem,
  StockLedgerEntry,
  ByproductSale,
  DailyCashOpname
} from '../types';


interface AppContextType {
  role: RoleType;
  setRole: (role: RoleType) => void;
  activeScreen: string;
  setActiveScreen: (screenId: string) => void;

  // Accounting & Journal State
  journalEntries: JournalEntry[];
  coaList: AccountCOA[];
  addJournalEntry: (entry: Omit<JournalEntry, 'id'>) => void;

  // Auth & User Management State
  currentUser: UserAccount | null;
  userAccounts: UserAccount[];
  addUserAccount: (user: Omit<UserAccount, 'id'>) => UserAccount;
  updateUserAccount: (updated: UserAccount) => void;
  deleteUserAccount: (id: string) => void;
  login: (username: string, pass: string, targetRole: RoleType) => boolean;
  logout: () => void;
  showLoginModal: boolean;
  setShowLoginModal: (open: boolean) => void;

  // Audit Logs
  auditLogs: AuditLog[];
  addAuditLog: (action: string, details?: string) => void;

  // Data Collections & Sample Master Loader
  suppliers: Supplier[];
  customers: Customer[];
  products: ProductItem[];
  loadSampleMasterData: () => void;
  expenses: ExpenseTransaction[];
  weighbridgeInList: WeighbridgeIn[];
  corBatches: MillingCorBatch[];
  packagingLogs: PackagingStockLog[];
  byproductOpnames: ByproductOpname[];
  truckTiers: TruckLoadTier[];
  deliveryOrders: SalesDeliveryOrder[];
  pettyCash: PettyCashTransaction[];
  stapelPiles: StapelPile[];
  finishedGoodsPlans: FinishedGoodsCorPlan[];
  saveFinishedGoodsPlan: (plan: Omit<FinishedGoodsCorPlan, 'id' | 'created_at'>) => FinishedGoodsCorPlan;
  executeFinishedGoodsCorPlan: (planId: string) => void;
  adjustFinishedGoodsStock: (productId: string, newStockKg: number, reason: string) => void;

  // Sak Management
  sakItems: SakItem[];
  sakTransactions: SakTransaction[];
  addSakMasuk: (sakId: string, qty: number, notes?: string) => void;
  addSakTransaction: (sakId: string, type: 'MASUK' | 'KELUAR', qty: number, source: SakTransaction['source'], notes?: string) => void;

  pettyCashCategories: string[];
  addPettyCashCategory: (catName: string) => void;
  updateDOItemLoadedQty: (doId: string, itemId: string, actualLoadedKg: number) => void;

  // Cash Balance & Initial Setup
  cashBalance: number;
  bankBalance: number;
  setBankBalance: (amount: number) => void;
  setInitialFinancialBalances: (kasAmount: number, bankAmount: number) => void;
  saveAllInitialSetup: (setupData: InitialSetupData) => void;

  // Actions
  addSupplier: (supplier: Omit<Supplier, 'id'>) => Supplier;
  updateSupplier: (supplier: Supplier) => void;
  addCustomer: (customer: Omit<Customer, 'id'>) => Customer;
  updateCustomer: (customer: Customer) => void;
  deleteCustomer: (id: string) => void;
  addProduct: (product: Omit<ProductItem, 'id'>) => ProductItem;
  updateProduct: (product: ProductItem) => void;
  adjustStapelStock: (stapelId: string, newStockKg: number, reason: string) => void;
  addStapelPile: (name: string, grade: string) => StapelPile;
  addExpense: (expense: Omit<ExpenseTransaction, 'id' | 'expense_date'>) => ExpenseTransaction;
  
  addWeighbridgeIn: (data: Omit<WeighbridgeIn, 'id' | 'ticket_number' | 'transfer_status' | 'transfer_proof_file' | 'price_per_kg' | 'total_payment' | 'transfer_plan_date'>) => WeighbridgeIn;
  updateTareAndFinishWeighbridge: (
    id: string,
    tareWeight: number,
    sacks?: string | number,
    goods?: string,
    qcOptions?: {
      bagDeductionKg?: number;
      moisturePct?: number;
      impurityPct?: number;
      rafaksiKg?: number;
      linkedDoId?: string;
    }
  ) => void;
  deleteWeighbridgeIn: (id: string) => void;
  setOwnerPriceAndSchedule: (id: string, pricePerKg: number, planDate: string) => void;
  confirmOwnerTransfer: (id: string, proofFile: string) => void;
  createCorBatch: (batch: Omit<MillingCorBatch, 'id'>) => void;
  requestPackaging: (log: Omit<PackagingStockLog, 'id'>) => void;
  saveByproductOpname: (opname: Omit<ByproductOpname, 'id'>, stockMode?: 'ADD_OUTPUT' | 'SET_OPNAME' | 'LOG_ONLY') => void;
  saveTruckTier: (tier: Omit<TruckLoadTier, 'id'>) => void;
  createDeliveryOrder: (doData: Omit<SalesDeliveryOrder, 'id' | 'do_number' | 'invoice_number' | 'selling_price_per_kg' | 'total_invoice_amount' | 'payment_status' | 'created_at'>) => SalesDeliveryOrder;
  setInvoicePrice: (id: string, pricePerKg: number) => void;
  confirmDOShipped: (doId: string, actualShipDate: string) => void;
  addInvoicePayment: (doId: string, amount: number, paymentMethod: 'TUNAI' | 'TRANSFER_BCA', paymentDate: string, notes?: string) => void;
  addPettyCash: (tx: Omit<PettyCashTransaction, 'id' | 'transaction_time'>) => void;
  exportToCSV: (filename: string, rows: any[]) => void;

  // Perpetual Stock Ledger, Byproduct Sales, Daily Cash Opname, Backup & Multi-Device Sync
  stockLedger: StockLedgerEntry[];
  byproductSales: ByproductSale[];
  addByproductSale: (sale: Omit<ByproductSale, 'id' | 'sale_date' | 'total_amount' | 'logged_by'>) => ByproductSale;
  cashOpnames: DailyCashOpname[];
  closeDailyCashOpname: (physicalCash: number, autoAdjust: boolean, notes?: string) => DailyCashOpname;
  issueSakForTodayDOs: (doIds: string[], sak25Qty: number, sak50Qty: number, innerTotalQty: number) => void;
  syncServerUrl: string;
  setSyncServerUrl: (url: string) => void;
  syncStatus: 'IDLE' | 'SYNCING' | 'ONLINE' | 'ERROR';
  dbRevision: number;
  lastSyncedAt: string | null;
  pushSyncNow: (overrideUrl?: string) => Promise<boolean>;
  pullSyncNow: (overrideUrl?: string) => Promise<boolean>;
  exportFullBackupJSON: () => void;
  importFullBackupJSON: (jsonText: string) => boolean;
}


export const defaultCOAList: AccountCOA[] = [
  { code: '1101', name: 'Kas Brankas Kantor', category: 'ASSET', normal_balance: 'DEBIT' },
  { code: '1102', name: 'Bank BCA Utama', category: 'ASSET', normal_balance: 'DEBIT' },
  { code: '1103', name: 'Piutang Usaha Penjualan', category: 'ASSET', normal_balance: 'DEBIT' },
  { code: '1104', name: 'Persediaan Beras Asalan / Gabah', category: 'ASSET', normal_balance: 'DEBIT' },
  { code: '1105', name: 'Persediaan Beras Jadi & Menir (FG)', category: 'ASSET', normal_balance: 'DEBIT' },
  { code: '1106', name: 'Persediaan Karung Sak Kemasan', category: 'ASSET', normal_balance: 'DEBIT' },
  { code: '1201', name: 'Aset Mesin Poles, Grader & Color Sorter', category: 'ASSET', normal_balance: 'DEBIT' },
  { code: '2101', name: 'Utang Usaha Suplier Beras', category: 'LIABILITY', normal_balance: 'CREDIT' },
  { code: '2102', name: 'Utang Titipan / Akrual Operasional', category: 'LIABILITY', normal_balance: 'CREDIT' },
  { code: '3101', name: 'Modal Disetor Pemilik (Hartanto)', category: 'EQUITY', normal_balance: 'CREDIT' },
  { code: '3201', name: 'Laba Ditahan / Keuntungan Ditahan', category: 'EQUITY', normal_balance: 'CREDIT' },
  { code: '4101', name: 'Pendapatan Penjualan Beras Kemasan', category: 'REVENUE', normal_balance: 'CREDIT' },
  { code: '4102', name: 'Pendapatan Penjualan Menir & Reject', category: 'REVENUE', normal_balance: 'CREDIT' },
  { code: '5101', name: 'HPP - Pembelian Beras Asalan', category: 'EXPENSE', normal_balance: 'DEBIT' },
  { code: '5102', name: 'HPP - Biaya Karung & Benang Jahit', category: 'EXPENSE', normal_balance: 'DEBIT' },
  { code: '5103', name: 'HPP - Biaya Listrik PLN & Solar Mesin', category: 'EXPENSE', normal_balance: 'DEBIT' },
  { code: '6101', name: 'Beban Upah Buruh Borong & Cor', category: 'EXPENSE', normal_balance: 'DEBIT' },
  { code: '6102', name: 'Beban Solar Armada & Ekspedisi', category: 'EXPENSE', normal_balance: 'DEBIT' },
  { code: '6103', name: 'Beban Perawatan Mesin & Sparepart', category: 'EXPENSE', normal_balance: 'DEBIT' },
  { code: '6104', name: 'Beban Operasional Kantor & Kas Kecil', category: 'EXPENSE', normal_balance: 'DEBIT' },
];

export const initialUserAccounts: UserAccount[] = [
  { id: 'u-super', username: 'superadmin', name: 'Super Admin', role: 'SUPER_ADMIN', password: 'super123' },
  { id: 'u-owner', username: 'owner', name: 'Bpk. Hartanto', role: 'OWNER', password: 'owner123' },
  { id: 'u-admin1', username: 'admin1', name: 'Staf Pos Timbangan & Kasir', role: 'ADMIN1', password: 'admin123' },
  { id: 'u-admin2', username: 'admin2', name: 'Mandor Gudang & Produksi', role: 'ADMIN2', password: 'admin234' }
];

const initialSuppliers: Supplier[] = [
  { id: 'sup-1', name: 'Suplier H. Ahmad (Gabah Jombang)', bank_name: 'BCA', bank_account_number: '0129384751', phone: '081234567890', address: 'Jombang', status: 'AKTIF' },
  { id: 'sup-2', name: 'Mitra Tani Jaya (Beras Asalan)', bank_name: 'BCA', bank_account_number: '8830192847', phone: '081987654321', address: 'Nganjuk', status: 'AKTIF' }
];
const initialCustomers: Customer[] = [
  { id: 'cust-1', name: 'BUMI SUBUR SURABAYA', brand_aka: 'DM', contact_person: 'Ko Jimmy', phone: '0811324567', address: 'Surabaya', expedition_destination: 'Ekspedisi Niaga Trans', credit_limit: 500000000, payment_term: 'TEMPO_14_HARI', status: 'AKTIF' }
];
const initialProducts: ProductItem[] = [
  { id: 'prod-1', code: 'BRS-PUTRI', name: 'Beras Premium Cap Putri Thailand @(5x10) KG', unit: 'SAK', weight_per_unit: 50, empty_bag_stock: 500, finished_goods_stock_kg: 10000, base_price_per_kg: 14800, packaging_config: '@(5x10)', inner_qty: 5, inner_weight_kg: 10 },
  { id: 'prod-2', code: 'BRS-PANDAN', name: 'Beras Punel Pulau Pandan @25 KG', unit: 'SAK', weight_per_unit: 25, empty_bag_stock: 600, finished_goods_stock_kg: 8500, base_price_per_kg: 14900, packaging_config: '@(1x25)', inner_qty: 1, inner_weight_kg: 25 },
  { id: 'prod-3', code: 'BRS-SRIARUM', name: 'Beras Premium Sri Arum @25 KG', unit: 'SAK', weight_per_unit: 25, empty_bag_stock: 700, finished_goods_stock_kg: 6000, base_price_per_kg: 14500, packaging_config: '@(1x25)', inner_qty: 1, inner_weight_kg: 25 },
  { id: 'prod-4', code: 'BRS-BETET', name: 'Beras Super Kepala Cap Betet @25 KG', unit: 'SAK', weight_per_unit: 25, empty_bag_stock: 800, finished_goods_stock_kg: 9000, base_price_per_kg: 13900, packaging_config: '@(1x25)', inner_qty: 1, inner_weight_kg: 25 }
];
const initialSakItems: SakItem[] = [];
const initialExpenses: ExpenseTransaction[] = [];
const initialWeighbridge: WeighbridgeIn[] = [];
const initialAuditLogs: AuditLog[] = [];
const initialStapels: StapelPile[] = [
  { id: 'stapel-1', name: 'Stapel 1 - Gudang Utama (Asalan Banyuwangi)', quality_grade: 'Standar Pabrik', stock_kg: 85000, current_stock_kg: 85000, created_at: new Date().toISOString() },
  { id: 'stapel-2', name: 'Stapel 2 - Area Reprocessing (Asalan Jember)', quality_grade: 'Super Fine', stock_kg: 45000, current_stock_kg: 45000, created_at: new Date().toISOString() }
];
const initialDeliveryOrders: SalesDeliveryOrder[] = [];
const initialPettyCash: PettyCashTransaction[] = [];

const loadStorage = <T,>(key: string, fallback: T): T => {
  if (typeof window === 'undefined' || !window.localStorage) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw !== null && raw !== undefined) {
      try {
        return JSON.parse(raw);
      } catch {
        return raw as unknown as T;
      }
    }
  } catch (err) {
    console.warn(`Failed to load localStorage key "${key}":`, err);
  }
  return fallback;
};

const saveStorage = (key: string, value: any): void => {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Failed to save localStorage key "${key}":`, err);
  }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // User Authentication & Screen Persistence
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const raw = loadStorage<UserAccount | null>('bumimas_erp_current_user', null);
    if (!raw) return null;
    let name = raw.name;
    if (name.includes('Rina')) name = 'Staf Pos Timbangan & Kasir';
    if (name.includes('Cak Mat')) name = 'Mandor Gudang & Produksi';
    return { ...raw, name };
  });

  const [role, setRole] = useState<RoleType>(() => {
    const savedRole = loadStorage<RoleType | null>('bumimas_erp_role', null);
    if (savedRole && savedRole !== 'PORTAL') {
      return savedRole;
    }
    const savedUser = loadStorage<UserAccount | null>('bumimas_erp_current_user', null);
    if (savedUser && savedUser.role) {
      return savedUser.role;
    }
    return 'PORTAL';
  });

  const [activeScreen, setActiveScreen] = useState<string>(() => {
    const savedUser = loadStorage<UserAccount | null>('bumimas_erp_current_user', null);
    const savedScreen = loadStorage<string | null>('bumimas_erp_active_screen', null);
    if (savedUser) {
      return savedScreen || 'SCREEN_WORKSTATIONS';
    }
    return 'SCREEN_5';
  });

  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);

  const [userAccounts, setUserAccounts] = useState<UserAccount[]>(() => {
    const saved = loadStorage<UserAccount[] | null>('bumimas_erp_user_accounts', null);
    if (saved && Array.isArray(saved) && saved.length > 0) {
      return saved.map(u => ({
        ...u,
        name: u.name.includes('Rina') ? 'Staf Pos Timbangan & Kasir' : u.name.includes('Cak Mat') ? 'Mandor Gudang & Produksi' : u.name
      }));
    }
    return initialUserAccounts;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => loadStorage('bumimas_erp_audit_logs', initialAuditLogs));
  const [coaList, setCoaList] = useState<AccountCOA[]>(() => loadStorage('bumimas_erp_coa_list', defaultCOAList));
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() => loadStorage('bumimas_erp_journal_entries', []));

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => loadStorage('bumimas_erp_suppliers', initialSuppliers));
  const [customers, setCustomers] = useState<Customer[]>(() => loadStorage('bumimas_erp_customers', initialCustomers));
  const [products, setProducts] = useState<ProductItem[]>(() => {
    const loaded = loadStorage('bumimas_erp_products', initialProducts);
    return (loaded && loaded.length > 0) ? loaded : initialProducts;
  });
  const [expenses, setExpenses] = useState<ExpenseTransaction[]>(() => loadStorage('bumimas_erp_expenses', initialExpenses));

  const [weighbridgeInList, setWeighbridgeInList] = useState<WeighbridgeIn[]>(() => loadStorage('bumimas_erp_weighbridge', initialWeighbridge));
  const [corBatches, setCorBatches] = useState<MillingCorBatch[]>(() => loadStorage('bumimas_erp_cor_batches', []));
  const [packagingLogs, setPackagingLogs] = useState<PackagingStockLog[]>(() => loadStorage('bumimas_erp_packaging_logs', []));
  const [byproductOpnames, setByproductOpnames] = useState<ByproductOpname[]>(() => loadStorage('bumimas_erp_byproduct_opnames', []));
  const [truckTiers, setTruckTiers] = useState<TruckLoadTier[]>(() => loadStorage('bumimas_erp_truck_tiers', []));
  const [deliveryOrders, setDeliveryOrders] = useState<SalesDeliveryOrder[]>(() => loadStorage('bumimas_erp_delivery_orders', initialDeliveryOrders));
  const [pettyCash, setPettyCash] = useState<PettyCashTransaction[]>(() => loadStorage('bumimas_erp_petty_cash', initialPettyCash));
  const [pettyCashCategories, setPettyCashCategories] = useState<string[]>([
    'UPAH_BURUH',
    'SOLAR',
    'MAKAN_LEMBUR',
    'TARIK_BCA',
    'PENJUALAN_LIMBAH',
    'OPERASIONAL_KANTOR',
    'LAINNYA'
  ]);
  const [stapelPiles, setStapelPiles] = useState<StapelPile[]>(() => {
    const loaded = loadStorage('bumimas_erp_stapel_piles', initialStapels);
    return (loaded && loaded.length > 0) ? loaded : initialStapels;
  });
  const [sakItems, setSakItems] = useState<SakItem[]>(() => loadStorage('bumimas_erp_sak_items', initialSakItems));
  const [sakTransactions, setSakTransactions] = useState<SakTransaction[]>(() => loadStorage('bumimas_erp_sak_transactions', []));
  const [finishedGoodsPlans, setFinishedGoodsPlans] = useState<FinishedGoodsCorPlan[]>(() => loadStorage('bumimas_erp_finished_goods_plans', []));
  const [stockLedger, setStockLedger] = useState<StockLedgerEntry[]>(() => loadStorage('bumimas_erp_stock_ledger', []));
  const [byproductSales, setByproductSales] = useState<ByproductSale[]>(() => loadStorage('bumimas_erp_byproduct_sales', []));
  const [cashOpnames, setCashOpnames] = useState<DailyCashOpname[]>(() => loadStorage('bumimas_erp_cash_opnames', []));
  const [syncServerUrl, setSyncServerUrl] = useState<string>(() => loadStorage('bumimas_erp_sync_url', ''));
  const [syncStatus, setSyncStatus] = useState<'IDLE' | 'SYNCING' | 'ONLINE' | 'ERROR'>('IDLE');
  const [dbRevision, setDbRevision] = useState<number>(0);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(() => loadStorage('bumimas_erp_last_synced', null));

  const clientIdRef = useRef<string>(`cf-${Math.random().toString(36).slice(2, 10)}`);
  const isHydratedRef = useRef<boolean>(false);
  const skipNextAutoPushRef = useRef<boolean>(false);
  const lastRevisionRef = useRef<number>(0);
  const pendingOfflinePushRef = useRef<boolean>(false);

  const [bankBalance, setBankBalance] = useState<number>(() => loadStorage('bumimas_erp_bank_balance', 1450000000));

  // Sync state changes to localStorage
  useEffect(() => {
    if (currentUser) {
      saveStorage('bumimas_erp_current_user', currentUser);
    } else {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem('bumimas_erp_current_user');
      }
    }
  }, [currentUser]);

  useEffect(() => {
    saveStorage('bumimas_erp_role', role);
  }, [role]);

  useEffect(() => {
    saveStorage('bumimas_erp_active_screen', activeScreen);
  }, [activeScreen]);

  useEffect(() => {
    saveStorage('bumimas_erp_user_accounts', userAccounts);
  }, [userAccounts]);

  useEffect(() => {
    saveStorage('bumimas_erp_audit_logs', auditLogs);
  }, [auditLogs]);

  useEffect(() => {
    saveStorage('bumimas_erp_coa_list', coaList);
  }, [coaList]);

  useEffect(() => {
    saveStorage('bumimas_erp_journal_entries', journalEntries);
  }, [journalEntries]);

  useEffect(() => {
    saveStorage('bumimas_erp_suppliers', suppliers);
  }, [suppliers]);

  useEffect(() => {
    saveStorage('bumimas_erp_customers', customers);
  }, [customers]);

  useEffect(() => {
    saveStorage('bumimas_erp_products', products);
  }, [products]);

  useEffect(() => {
    saveStorage('bumimas_erp_expenses', expenses);
  }, [expenses]);

  useEffect(() => {
    saveStorage('bumimas_erp_weighbridge', weighbridgeInList);
  }, [weighbridgeInList]);

  useEffect(() => {
    saveStorage('bumimas_erp_cor_batches', corBatches);
  }, [corBatches]);

  useEffect(() => {
    saveStorage('bumimas_erp_packaging_logs', packagingLogs);
  }, [packagingLogs]);

  useEffect(() => {
    saveStorage('bumimas_erp_byproduct_opnames', byproductOpnames);
  }, [byproductOpnames]);

  useEffect(() => {
    saveStorage('bumimas_erp_truck_tiers', truckTiers);
  }, [truckTiers]);

  useEffect(() => {
    saveStorage('bumimas_erp_delivery_orders', deliveryOrders);
  }, [deliveryOrders]);

  useEffect(() => {
    saveStorage('bumimas_erp_petty_cash', pettyCash);
  }, [pettyCash]);

  useEffect(() => {
    saveStorage('bumimas_erp_stapel_piles', stapelPiles);
  }, [stapelPiles]);

  useEffect(() => {
    saveStorage('bumimas_erp_sak_items', sakItems);
  }, [sakItems]);

  useEffect(() => {
    saveStorage('bumimas_erp_sak_transactions', sakTransactions);
  }, [sakTransactions]);

  useEffect(() => {
    saveStorage('bumimas_erp_bank_balance', bankBalance);
  }, [bankBalance]);

  useEffect(() => {
    saveStorage('bumimas_erp_finished_goods_plans', finishedGoodsPlans);
  }, [finishedGoodsPlans]);

  useEffect(() => {
    saveStorage('bumimas_erp_stock_ledger', stockLedger);
  }, [stockLedger]);

  useEffect(() => {
    saveStorage('bumimas_erp_byproduct_sales', byproductSales);
  }, [byproductSales]);

  useEffect(() => {
    saveStorage('bumimas_erp_cash_opnames', cashOpnames);
  }, [cashOpnames]);

  useEffect(() => {
    saveStorage('bumimas_erp_sync_url', syncServerUrl);
  }, [syncServerUrl]);

  const appendStockLedger = (entry: Omit<StockLedgerEntry, 'id' | 'timestamp' | 'logged_by'>) => {
    const record: StockLedgerEntry = {
      ...entry,
      id: `stk-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      logged_by: currentUser?.username || 'system'
    };
    setStockLedger(prev => [record, ...prev.slice(0, 499)]);
  };


  const cashBalance = pettyCash.reduce((acc, tx) => {
    return tx.type === 'KAS_MASUK' ? acc + tx.amount : acc - tx.amount;
  }, 0);

  const addAuditLog = (action: string, details?: string) => {
    const username = currentUser?.username || 'system';
    const currentRole = currentUser?.role || role;

    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      username,
      role: currentRole,
      action_description: action,
      details
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const addUserAccount = (user: Omit<UserAccount, 'id'>): UserAccount => {
    const newUser: UserAccount = {
      ...user,
      id: `u-${Date.now()}`
    };
    setUserAccounts(prev => [...prev, newUser]);
    addAuditLog('Tambah User Baru', `Username: ${user.username}, Nama: ${user.name}, Role: ${user.role}`);
    return newUser;
  };

  const updateUserAccount = (updated: UserAccount) => {
    setUserAccounts(prev => prev.map(u => u.id === updated.id ? updated : u));
    addAuditLog('Update User Account', `Username: ${updated.username}, Nama: ${updated.name}, Role: ${updated.role}`);
  };

  const deleteUserAccount = (id: string) => {
    const target = userAccounts.find(u => u.id === id);
    if (target) {
      setUserAccounts(prev => prev.filter(u => u.id !== id));
      addAuditLog('Hapus User Account', `Username: ${target.username} (${target.name})`);
    }
  };

  const addJournalEntry = (entry: Omit<JournalEntry, 'id'>) => {
    const newEntry: JournalEntry = {
      ...entry,
      id: `jrn-${Date.now()}-${Math.floor(Math.random() * 1000)}`
    };
    setJournalEntries(prev => [newEntry, ...prev]);
  };

  const login = (username: string, pass: string, targetRole: RoleType): boolean => {
    const cleanUsername = username.trim().toLowerCase();
    const found = userAccounts.find(
      u => u.username.toLowerCase() === cleanUsername && u.password === pass && u.role === targetRole
    );
    if (found) {
      setCurrentUser(found);
      setRole(found.role);
      saveStorage('bumimas_erp_current_user', found);
      saveStorage('bumimas_erp_role', found.role);
      addAuditLog(`User Login Berhasil`, `Login sebagai ${found.name} (${found.role})`);
      return true;
    }
    return false;
  };

  const logout = () => {
    if (currentUser) {
      addAuditLog(`User Logout`, `User ${currentUser.username} keluar dari sistem`);
    }
    setCurrentUser(null);
    setRole('PORTAL');
    setActiveScreen('SCREEN_5');
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem('bumimas_erp_current_user');
      window.localStorage.setItem('bumimas_erp_role', JSON.stringify('PORTAL'));
      window.localStorage.setItem('bumimas_erp_active_screen', JSON.stringify('SCREEN_5'));
    }
  };

  const loadSampleMasterData = () => {
    setSuppliers([
      { id: 'sup-1', name: 'Suplier H. Ahmad (Gabah Jombang)', bank_name: 'BCA', bank_account_number: '0129384751', phone: '081234567890', address: 'Jombang', status: 'AKTIF' },
      { id: 'sup-2', name: 'Mitra Tani Jaya (Beras Asalan)', bank_name: 'BCA', bank_account_number: '8830192847', phone: '081987654321', address: 'Nganjuk', status: 'AKTIF' }
    ]);
    setCustomers([
      { id: 'cust-1', name: 'BUMI SUBUR SURABAYA', brand_aka: 'DM', contact_person: 'Ko Jimmy', phone: '0811324567', address: 'Surabaya', expedition_destination: 'Ekspedisi Niaga Trans', credit_limit: 500000000, payment_term: 'TEMPO_14_HARI', status: 'AKTIF' },
      { id: 'cust-2', name: 'BUMI SUBUR SURABAYA', brand_aka: 'BCAMP', contact_person: 'Ko Jimmy', phone: '0811324567', address: 'Surabaya', expedition_destination: 'Ekspedisi Caravan', credit_limit: 500000000, payment_term: 'TEMPO_14_HARI', status: 'AKTIF' }
    ]);
    setProducts([
      { id: 'prod-1', code: 'BRS-PUTRI', name: 'Beras Premium Cap Putri Thailand @(5x10) KG', unit: 'SAK', weight_per_unit: 50, empty_bag_stock: 500, finished_goods_stock_kg: 10000, base_price_per_kg: 14800, packaging_config: '@(5x10)', inner_qty: 5, inner_weight_kg: 10 },
      { id: 'prod-2', code: 'BRS-PANDAN', name: 'Beras Punel Pulau Pandan @25 KG', unit: 'SAK', weight_per_unit: 25, empty_bag_stock: 600, finished_goods_stock_kg: 8500, base_price_per_kg: 14900, packaging_config: '@(1x25)', inner_qty: 1, inner_weight_kg: 25 },
      { id: 'prod-3', code: 'BRS-SRIARUM', name: 'Beras Premium Sri Arum @25 KG', unit: 'SAK', weight_per_unit: 25, empty_bag_stock: 700, finished_goods_stock_kg: 6000, base_price_per_kg: 14500, packaging_config: '@(1x25)', inner_qty: 1, inner_weight_kg: 25 },
      { id: 'prod-4', code: 'BRS-BETET', name: 'Beras Super Kepala Cap Betet @25 KG', unit: 'SAK', weight_per_unit: 25, empty_bag_stock: 800, finished_goods_stock_kg: 9000, base_price_per_kg: 13900, packaging_config: '@(1x25)', inner_qty: 1, inner_weight_kg: 25 }
    ]);
    setStapelPiles([
      { id: 'stapel-1', name: 'Stapel 1 - Gudang Utama', quality_grade: 'Standar Pabrik', stock_kg: 25000, current_stock_kg: 25000, created_at: new Date().toISOString() },
      { id: 'stapel-2', name: 'Stapel 2 - Area Reprocessing', quality_grade: 'Super Fine', stock_kg: 18000, current_stock_kg: 18000, created_at: new Date().toISOString() }
    ]);
    setSakItems([
      { id: 'sak-1', name: 'Karung Sak 50kg Outer Polos', sak_type: 'OUTER', unit: 'PCS', stock_current: 1200 },
      { id: 'sak-2', name: 'Kantong 10kg Cap Putri Inner', sak_type: 'INNER', unit: 'PCS', stock_current: 4500 }
    ]);
    addAuditLog('Load Data Awal Master', 'Mengisi sampel awal master data suplier, customer, produk & stapel.');
  };

  const setInitialFinancialBalances = (kasAmount: number, bankAmount: number) => {
    setBankBalance(bankAmount);
    setPettyCash([
      {
        id: `pc-init-${Date.now()}`,
        transaction_time: new Date().toISOString().replace('T', ' ').substring(0, 16),
        type: 'KAS_MASUK',
        amount: kasAmount,
        source_destination: 'Bank BCA Utama',
        recipient_payer: 'Owner',
        recipient_or_source: 'Setoran Saldo Awal Brankas',
        description: 'Setoran Saldo Awal Kas Brankas Kantor',
        quick_tag: 'TARIK_BCA',
        category: 'TARIK_BCA',
        logged_by: currentUser?.username || 'owner'
      }
    ]);
    addAuditLog('Set Saldo Awal Keuangan', `Kas Brankas: Rp ${kasAmount.toLocaleString('id-ID')}, Bank BCA: Rp ${bankAmount.toLocaleString('id-ID')}`);
  };

  const saveAllInitialSetup = (setupData: InitialSetupData) => {
    // 1. Set Financial Balances
    setBankBalance(setupData.bank_balance);
    if (setupData.kas_balance > 0) {
      setPettyCash([
        {
          id: `pc-init-${Date.now()}`,
          transaction_time: new Date().toISOString().replace('T', ' ').substring(0, 16),
          type: 'KAS_MASUK',
          amount: setupData.kas_balance,
          source_destination: 'Bank BCA Utama',
          recipient_payer: 'Owner',
          recipient_or_source: 'Setoran Saldo Awal Brankas',
          description: 'Setoran Saldo Awal Kas Brankas Kantor',
          quick_tag: 'TARIK_BCA',
          category: 'TARIK_BCA',
          logged_by: currentUser?.username || 'owner'
        }
      ]);
    }

    // 2. Process Initial Payables (Utang Bawaan Transaksi Lama)
    const newSuppliers: Supplier[] = [...suppliers];
    const newWeighbridges: WeighbridgeIn[] = [];

    setupData.payables.forEach((p, idx) => {
      let existingSup = newSuppliers.find(s => s.name.toLowerCase() === p.supplier_name.trim().toLowerCase());
      if (!existingSup) {
        existingSup = {
          id: `sup-init-${Date.now()}-${idx}`,
          name: p.supplier_name.trim(),
          bank_name: p.bank_name || 'BCA',
          bank_account_number: p.bank_account_number || '-',
          phone: '-',
          status: 'AKTIF'
        };
        newSuppliers.push(existingSup);
      }

      newWeighbridges.push({
        id: `wb-init-${Date.now()}-${idx}`,
        ticket_number: p.invoice_no || `UTANG-BAWAAN-${idx + 1}`,
        datetime_in: new Date().toISOString().replace('T', ' ').substring(0, 16),
        nopol: 'SALDO-AWAL',
        supplier_id: existingSup.id,
        supplier_name: existingSup.name,
        gross_weight: 0,
        tare_weight: 0,
        bag_deduction: 0,
        net_weight: 0,
        allocations: [],
        transfer_status: 'PENDING_TRANSFER',
        total_payment: p.amount,
        price_per_kg: 0,
        status: 'SELESAI'
      });
    });

    setSuppliers(newSuppliers);
    if (newWeighbridges.length > 0) {
      setWeighbridgeInList(prev => [...newWeighbridges, ...prev]);
    }

    // 3. Process Initial Receivables (Piutang Bawaan Transaksi Lama)
    const newCustomers: Customer[] = [...customers];
    const newDOs: SalesDeliveryOrder[] = [];

    setupData.receivables.forEach((r, idx) => {
      let existingCust = newCustomers.find(c => c.name.toLowerCase() === r.customer_name.trim().toLowerCase());
      if (!existingCust) {
        existingCust = {
          id: `cust-init-${Date.now()}-${idx}`,
          name: r.customer_name.trim(),
          brand_aka: r.brand_aka || 'BUMI SUBUR',
          contact_person: 'Penanggung Jawab',
          phone: '-',
          address: 'Alamat Konsumen',
          credit_limit: 500000000,
          payment_term: 'TEMPO_14_HARI',
          status: 'AKTIF'
        };
        newCustomers.push(existingCust);
      }

      newDOs.push({
        id: `do-init-${Date.now()}-${idx}`,
        do_number: r.invoice_no || `PIUTANG-BAWAAN-${idx + 1}`,
        invoice_number: r.invoice_no || `INV-BAWAAN-${idx + 1}`,
        order_date: new Date().toISOString().replace('T', ' ').substring(0, 16),
        customer_id: existingCust.id,
        customer_name: existingCust.name,
        brand_aka: r.brand_aka || existingCust.brand_aka || 'BUMI SUBUR',
        items: [],
        product_name: 'Beras Premium (Saldo Awal)',
        total_kg: 0,
        selling_price_per_kg: 0,
        total_invoice_amount: r.amount,
        payment_status: 'BELUM_BAYAR',
        status: 'SHIPPED',
        created_at: new Date().toISOString()
      });
    });

    setCustomers(newCustomers);
    if (newDOs.length > 0) {
      setDeliveryOrders(prev => [...newDOs, ...prev]);
    }

    // 4. Initial Stock Beras & Sak
    if (setupData.stapel_stock_kg > 0) {
      setStapelPiles([
        { id: 'stapel-init-1', name: 'Stapel 1 (Gudang Utama - Saldo Awal)', quality_grade: 'Standar Pabrik', stock_kg: setupData.stapel_stock_kg, current_stock_kg: setupData.stapel_stock_kg, created_at: new Date().toISOString() }
      ]);
    }
    if (setupData.sak_stock_pcs > 0) {
      setSakItems([
        { id: 'sak-init-1', name: 'Karung Sak 50kg Outer (Saldo Awal)', sak_type: 'OUTER', unit: 'PCS', stock_current: setupData.sak_stock_pcs }
      ]);
    }

    addAuditLog('Set Saldo Awal Lengkap', `Kas: Rp ${setupData.kas_balance}, Bank: Rp ${setupData.bank_balance}, Utang: ${setupData.payables.length} Suplier, Piutang: ${setupData.receivables.length} Pelanggan.`);
  };

  const addSupplier = (supplier: Omit<Supplier, 'id'>): Supplier => {
    const newSupplier: Supplier = {
      ...supplier,
      id: `sup-${Date.now()}`
    };
    setSuppliers(prev => [newSupplier, ...prev]);
    addAuditLog(`Tambah Suplier Baru`, `Nama: ${supplier.name} (${supplier.bank_name})`);
    return newSupplier;
  };

  const updateSupplier = (supplier: Supplier) => {
    setSuppliers(prev => prev.map(s => s.id === supplier.id ? supplier : s));
    addAuditLog(`Update Suplier`, `Ubah data suplier: ${supplier.name}`);
  };

  const addCustomer = (customer: Omit<Customer, 'id'>): Customer => {
    const newCust: Customer = {
      ...customer,
      id: `cust-${Date.now()}`
    };
    setCustomers(prev => [newCust, ...prev]);
    addAuditLog(`Tambah Customer Baru`, `Nama: ${customer.name}, Limit: Rp ${customer.credit_limit.toLocaleString('id-ID')}`);
    return newCust;
  };

  const updateCustomer = (customer: Customer) => {
    setCustomers(prev => prev.map(c => c.id === customer.id ? customer : c));
    addAuditLog(`Update Customer`, `Ubah data customer: ${customer.name}`);
  };

  const deleteCustomer = (id: string) => {
    setCustomers(prev => prev.filter(c => c.id !== id));
    addAuditLog(`Hapus Customer`, `Customer ID: ${id}`);
  };

  const addProduct = (product: Omit<ProductItem, 'id'>): ProductItem => {
    const newProd: ProductItem = {
      ...product,
      id: `prod-${Date.now()}`
    };
    setProducts(prev => [newProd, ...prev]);
    addAuditLog(`Tambah Master Barang`, `Nama: ${product.name}, Kode: ${product.code}`);
    return newProd;
  };

  const updateProduct = (product: ProductItem) => {
    setProducts(prev => prev.map(p => p.id === product.id ? product : p));
    addAuditLog(`Update Master Barang`, `Ubah produk: ${product.name}`);
  };

  const adjustFinishedGoodsStock = (productId: string, newStockKg: number, reason: string) => {
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        const diff = Math.abs(newStockKg - (p.finished_goods_stock_kg || 0));
        addAuditLog(`Stock Opname Beras Jadi`, `${p.name}: Stok beras jadi disesuaikan dari ${p.finished_goods_stock_kg || 0} KG ke ${newStockKg} KG (Alasan: ${reason})`);
        appendStockLedger({
          category: 'BERAS_JADI',
          item_id: p.id,
          item_name: p.name,
          direction: 'ADJUST',
          qty: diff,
          unit: 'KG',
          balance_after: newStockKg,
          ref_no: 'OPNAME-FG',
          notes: reason
        });
        return { ...p, finished_goods_stock_kg: newStockKg };
      }
      return p;
    }));
  };

  const saveFinishedGoodsPlan = (planData: Omit<FinishedGoodsCorPlan, 'id' | 'created_at'>): FinishedGoodsCorPlan => {
    const newPlan: FinishedGoodsCorPlan = {
      ...planData,
      id: `fgplan-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    setFinishedGoodsPlans(prev => [newPlan, ...prev]);
    addAuditLog(`Rencana Gudang Barang Jadi Dibuat`, `Tgl: ${newPlan.plan_date}, Target DO: ${newPlan.total_target_do_kg.toLocaleString('id-ID')} KG, Min Cor: ${newPlan.total_min_cor_kg.toLocaleString('id-ID')} KG, Realisasi Cor: ${newPlan.total_actual_cor_kg.toLocaleString('id-ID')} KG`);
    return newPlan;
  };

  const executeFinishedGoodsCorPlan = (planId: string) => {
    const targetPlan = finishedGoodsPlans.find(p => p.id === planId);
    if (!targetPlan || targetPlan.status === 'PROCESSED') return;

    // 1. Eksekusi pemotongan bahan asalan pada stapel terkait
    targetPlan.items.forEach(item => {
      if (item.actual_asalan_cor_kg > 0) {
        if (item.selected_stapel_id) {
          setStapelPiles(piles => piles.map(s => {
            if (s.id === item.selected_stapel_id) {
              const newStock = Math.max(0, s.stock_kg - item.actual_asalan_cor_kg);
              return { ...s, stock_kg: newStock };
            }
            return s;
          }));
        }

        // 2. Tambah stok Beras Jadi yang dihasilkan dari proses cor ke produk terkait
        // Hasil beras jadi = actual_asalan_cor_kg * (est_yield_pct / 100)
        const yieldBerasJadiKg = Math.round(item.actual_asalan_cor_kg * ((item.est_yield_pct || 67) / 100));
        setProducts(prods => prods.map(p => {
          if (p.id === item.product_id) {
            const currentStock = p.finished_goods_stock_kg || 0;
            return { ...p, finished_goods_stock_kg: currentStock + yieldBerasJadiKg };
          }
          return p;
        }));
      }
    });

    // 3. Update status plan ke PROCESSED
    setFinishedGoodsPlans(prev => prev.map(p => p.id === planId ? { ...p, status: 'PROCESSED' } : p));
    addAuditLog(`Eksekusi Cor Selesai & Tambah Stok Beras Jadi`, `Plan ID: ${planId}, Total Asalan Dicor: ${targetPlan.total_actual_cor_kg.toLocaleString('id-ID')} KG.`);
  };

  const adjustStapelStock = (stapelId: string, newStockKg: number, reason: string) => {
    setStapelPiles(prev => prev.map(s => {
      if (s.id === stapelId) {
        addAuditLog(`Stock Opname Stapel Adjustment`, `${s.name}: Sisa stok diubah dari ${s.stock_kg} KG ke ${newStockKg} KG (Alasan: ${reason})`);
        return { ...s, stock_kg: newStockKg };
      }
      return s;
    }));
  };

  const addStapelPile = (name: string, grade: string): StapelPile => {
    const newStapel: StapelPile = {
      id: `st-${Date.now()}`,
      name,
      stock_kg: 0,
      quality_grade: grade || 'Standar Pabrik'
    };
    setStapelPiles(prev => [...prev, newStapel]);
    addAuditLog(`Tambah Stapel/Tumpukan Baru`, `Nama: ${name}, Grade: ${grade}`);
    return newStapel;
  };

  // ---- Sak Management ----
  const addSakTransaction = (
    sakId: string,
    type: 'MASUK' | 'KELUAR',
    qty: number,
    source: SakTransaction['source'],
    notes?: string
  ) => {
    const sak = sakItems.find(s => s.id === sakId);
    if (!sak) return;
    const newTx: SakTransaction = {
      id: `saktx-${Date.now()}`,
      transaction_date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      sak_id: sakId,
      sak_name: sak.name,
      type,
      qty,
      source,
      notes,
      logged_by: currentUser?.username || 'system'
    };
    setSakTransactions(prev => [newTx, ...prev]);
    setSakItems(prev => prev.map(s => {
      if (s.id === sakId) {
        const newStock = type === 'MASUK' ? s.stock_current + qty : Math.max(0, s.stock_current - qty);
        return { ...s, stock_current: newStock };
      }
      return s;
    }));
    addAuditLog(`Sak ${type}`, `${sak.name}: ${type === 'MASUK' ? '+' : '-'}${qty} pcs (${source})`);
  };

  const addSakMasuk = (sakId: string, qty: number, notes?: string) => {
    addSakTransaction(sakId, 'MASUK', qty, 'PEMBELIAN', notes || 'Pembelian sak baru');
  };

  const addExpense = (expense: Omit<ExpenseTransaction, 'id' | 'expense_date'>): ExpenseTransaction => {
    const newExp: ExpenseTransaction = {

      ...expense,
      id: `exp-${Date.now()}`,
      expense_date: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    setExpenses(prev => [newExp, ...prev]);

    if (expense.payment_source === 'KAS_BRANKAS') {
      addPettyCash({
        type: 'KAS_KELUAR',
        amount: expense.amount,
        source_destination: 'Brankas Kantor',
        recipient_payer: expense.recipient_name,
        description: `[${expense.category}] ${expense.description}`,
        quick_tag: expense.category === 'UPAH_BURUH' ? 'UPAH_BURUH' : expense.category === 'BBM_SOLAR' ? 'SOLAR' : 'LAINNYA',
        linked_source: 'EXPENSE'
      });
    } else {
      setBankBalance(b => b - expense.amount);
      addAuditLog(`Biaya Operasional Bank BCA`, `Rp ${expense.amount.toLocaleString('id-ID')} untuk ${expense.recipient_name} (${expense.category})`);
    }

    return newExp;
  };

  const addWeighbridgeIn = (data: Omit<WeighbridgeIn, 'id' | 'ticket_number' | 'transfer_status' | 'transfer_proof_file' | 'price_per_kg' | 'total_payment' | 'transfer_plan_date'>): WeighbridgeIn => {
    const ticketSeq = String(weighbridgeInList.length + 1).padStart(4, '0');
    const isOutbound = data.ticket_type === 'OUTBOUND_DO';
    const newEntry: WeighbridgeIn = {
      ...data,
      ticket_type: data.ticket_type || 'PURCHASE_IN',
      id: `wb-${Date.now()}`,
      ticket_number: `${isOutbound ? 'OUT' : 'STT'}-2026-${ticketSeq}`,
      price_per_kg: null,
      total_payment: null,
      transfer_plan_date: null,
      transfer_status: isOutbound ? 'CONFIRMED' : 'PENDING_PRICE',
      transfer_proof_file: null,
      status: 'MASUK'
    };

    // Stok stapel TIDAK ditambahkan saat Timbang 1 (Bruto), melainkan sekali saja saat Timbang 2 (Netto) selesai.
    setWeighbridgeInList(prev => [newEntry, ...prev]);
    addAuditLog(
      `Timbang Masuk Ke-1 (${isOutbound ? 'Muat DO' : 'Beli Bahan'})`,
      `No Tiket: ${newEntry.ticket_number}, Nopol: ${data.nopol}, Timbang 1: ${data.gross_weight.toLocaleString('id-ID')} KG`
    );
    return newEntry;
  };

  const updateTareAndFinishWeighbridge = (
    id: string,
    tareWeight: number,
    sacks?: string | number,
    goods?: string,
    qcOptions?: {
      bagDeductionKg?: number;
      moisturePct?: number;
      impurityPct?: number;
      rafaksiKg?: number;
      linkedDoId?: string;
    }
  ) => {
    const existing = weighbridgeInList.find(w => w.id === id);
    if (!existing || existing.status === 'SELESAI') return;

    const w1 = existing.gross_weight;
    const w2 = tareWeight;
    const trueGross = Math.max(w1, w2);
    const trueTare = Math.min(w1, w2);
    const netWeight = Math.abs(w1 - w2);
    const bagDeduction = qcOptions?.bagDeductionKg ?? existing.bag_deduction ?? 0;
    const rafaksiKg = qcOptions?.rafaksiKg ?? existing.rafaksi_kg ?? 0;
    const payableNetWeight = Math.max(0, netWeight - bagDeduction - rafaksiKg);
    const datetimeOut = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const isOutbound = existing.ticket_type === 'OUTBOUND_DO';
    const targetDoId = qcOptions?.linkedDoId || existing.linked_do_id;

    if (isOutbound) {
      if (targetDoId) {
        setDeliveryOrders(prev => prev.map(d => d.id === targetDoId ? { ...d, verified_scale_netto_kg: netWeight } : d));
      }
    } else if (existing.allocations && existing.allocations.length > 0 && netWeight > 0) {
      const validAllocs = existing.allocations.filter(a => !a.is_direct_cor && a.stapel_id);
      if (validAllocs.length > 0) {
        const explicitSum = validAllocs.reduce((acc, a) => acc + (a.allocated_kg || 0), 0);
        setStapelPiles(piles => piles.map(p => {
          const matching = validAllocs.filter(a => a.stapel_id === p.id);
          if (matching.length === 0) return p;
          const addedKg = explicitSum > 0
            ? Math.round(matching.reduce((s, a) => s + ((a.allocated_kg || 0) / explicitSum) * netWeight, 0))
            : Math.round((netWeight * matching.length) / validAllocs.length);
          const nextStock = p.stock_kg + addedKg;
          appendStockLedger({
            category: 'STAPEL_BAHAN',
            item_id: p.id,
            item_name: p.name,
            direction: 'IN',
            qty: addedKg,
            unit: 'KG',
            balance_after: nextStock,
            ref_no: existing.ticket_number,
            notes: `Truk ${existing.nopol} (${existing.supplier_name})`
          });
          return { ...p, stock_kg: nextStock, current_stock_kg: nextStock };
        }));
      }
    }

    setWeighbridgeInList(prev => prev.map(item => {
      if (item.id !== id) return item;
      return {
        ...item,
        linked_do_id: targetDoId || item.linked_do_id,
        datetime_out: datetimeOut,
        gross_weight: trueGross,
        tare_weight: trueTare,
        bag_deduction: bagDeduction,
        moisture_pct: qcOptions?.moisturePct ?? item.moisture_pct,
        impurity_pct: qcOptions?.impurityPct ?? item.impurity_pct,
        rafaksi_kg: rafaksiKg,
        net_weight: netWeight,
        payable_net_weight: payableNetWeight,
        sacks: sacks !== undefined ? sacks : item.sacks,
        goods: goods !== undefined ? goods : item.goods,
        status: 'SELESAI'
      };
    }));

    addAuditLog(
      `Timbang Keluar Selesai (${isOutbound ? 'Verifikasi DO' : 'Beli Bahan'})`,
      `No: ${existing.ticket_number}, Nopol: ${existing.nopol}, Bruto: ${trueGross.toLocaleString('id-ID')} KG, Tara: ${trueTare.toLocaleString('id-ID')} KG, Netto Fisik: ${netWeight.toLocaleString('id-ID')} KG${!isOutbound ? `, Netto Bayar: ${payableNetWeight.toLocaleString('id-ID')} KG` : ''}`
    );
  };

  const deleteWeighbridgeIn = (id: string) => {
    setWeighbridgeInList(prev => prev.filter(item => item.id !== id));
    addAuditLog(`Hapus Antrean Timbangan`, `Truk ID: ${id}`);
  };

  const setOwnerPriceAndSchedule = (id: string, pricePerKg: number, planDate: string) => {
    setWeighbridgeInList(prev =>
      prev.map(item => {
        if (item.id === id) {
          const billableKg = item.payable_net_weight ?? item.net_weight;
          const totalPayment = Math.round(billableKg * pricePerKg);
          addAuditLog(`Owner Penetapan Harga Gabah`, `No STT: ${item.ticket_number}, Netto Bayar: ${billableKg.toLocaleString('id-ID')} KG, Harga: Rp ${pricePerKg.toLocaleString('id-ID')}/KG, Total: Rp ${totalPayment.toLocaleString('id-ID')}, Transfer: ${planDate}`);
          return {
            ...item,
            price_per_kg: pricePerKg,
            total_payment: totalPayment,
            transfer_plan_date: planDate,
            transfer_status: 'SCHEDULED_H1'
          };
        }
        return item;
      })
    );
  };

  const confirmOwnerTransfer = (id: string, proofFile: string) => {
    setWeighbridgeInList(prev =>
      prev.map(item => {
        if (item.id === id) {
          if (item.total_payment) {
            setBankBalance(b => b - item.total_payment!);
          }
          addAuditLog(`Owner Verifikasi Transfer Hari H`, `No STT: ${item.ticket_number}, Lunas Rp ${item.total_payment?.toLocaleString('id-ID')}`);
          return {
            ...item,
            transfer_proof_file: proofFile || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400',
            transfer_status: 'PAID_H_DAY'
          };
        }
        return item;
      })
    );
  };

  const createCorBatch = (batch: Omit<MillingCorBatch, 'id'>) => {
    const newBatch: MillingCorBatch = {
      ...batch,
      id: `batch-${Date.now()}`
    };
    setCorBatches(prev => [newBatch, ...prev]);
    batch.items.forEach(item => {
      setStapelPiles(piles =>
        piles.map(p => p.name === item.stapel_pile_name ? { ...p, stock_kg: Math.max(0, p.stock_kg - item.required_kg) } : p)
      );
    });
    addAuditLog(`Admin 2 Recipe Cor Batch`, `Produk: ${batch.target_product_name}, Total: ${batch.total_target_kg.toLocaleString('id-ID')} KG`);
  };

  const requestPackaging = (log: Omit<PackagingStockLog, 'id'>) => {
    const newLog: PackagingStockLog = {
      ...log,
      id: `pkg-${Date.now()}`
    };
    setPackagingLogs(prev => [newLog, ...prev]);
    addAuditLog(`Admin 2 Minta Sak Karung`, `Merek: ${log.bag_type}, Qty: ${log.qty_requested} Sak, Mandor: ${log.taken_by_mandor}`);
  };

  const saveByproductOpname = (opname: Omit<ByproductOpname, 'id'>, stockMode: 'ADD_OUTPUT' | 'SET_OPNAME' | 'LOG_ONLY' = 'ADD_OUTPUT') => {
    const newOpname: ByproductOpname = {
      ...opname,
      applied_to_stock: stockMode !== 'LOG_ONLY',
      id: `byp-${Date.now()}`
    };
    setByproductOpnames(prev => [newOpname, ...prev]);

    if (stockMode !== 'LOG_ONLY' && opname.finished_goods_items && opname.finished_goods_items.length > 0) {
      setProducts(prev => prev.map(prod => {
        const matched = opname.finished_goods_items!.find(fg =>
          fg.product_id === prod.id ||
          fg.product_name.toLowerCase() === prod.name.toLowerCase() ||
          prod.name.toLowerCase().includes(fg.product_name.toLowerCase().substring(0, 10)) ||
          fg.product_name.toLowerCase().includes(prod.name.toLowerCase().substring(0, 10))
        );
        if (!matched || !matched.total_kg) return prod;
        const current = prod.finished_goods_stock_kg || 0;
        const nextStock = stockMode === 'ADD_OUTPUT' ? current + matched.total_kg : matched.total_kg;
        appendStockLedger({
          category: 'BERAS_JADI',
          item_id: prod.id,
          item_name: prod.name,
          direction: stockMode === 'ADD_OUTPUT' ? 'IN' : 'ADJUST',
          qty: matched.total_kg,
          unit: 'KG',
          balance_after: nextStock,
          ref_no: newOpname.id,
          notes: stockMode === 'ADD_OUTPUT' ? `Hasil Giling Sore (${opname.opname_date})` : `Opname Fisik Sore (${opname.opname_date})`
        });
        return { ...prod, finished_goods_stock_kg: nextStock };
      }));
    }

    addAuditLog(`Admin 2 Opname Hasil Sore (${stockMode})`, `Beras Jadi: ${opname.beras_jadi_kg} KG, Broken A: ${opname.broken_a_kg || 0} KG, Menir: ${opname.menir_kg} KG, Katul: ${opname.katul_kg || 0} KG, Reject: ${opname.rijek_kg} KG`);
  };

  const saveTruckTier = (tier: Omit<TruckLoadTier, 'id'>) => {
    const newTier: TruckLoadTier = {
      ...tier,
      id: `tr-${Date.now()}`
    };
    setTruckTiers(prev => [newTier, ...prev]);
    addAuditLog(`Admin 2 Tally Tier Truk`, `Nopol: ${tier.nopol}, Total: ${tier.total_sak} Sak (${tier.total_kg.toLocaleString('id-ID')} KG) ke ${tier.destination}`);
  };

  const createDeliveryOrder = (doData: Omit<SalesDeliveryOrder, 'id' | 'do_number' | 'invoice_number' | 'selling_price_per_kg' | 'total_invoice_amount' | 'payment_status' | 'created_at'>): SalesDeliveryOrder => {
    const doSeq = String(deliveryOrders.length + 90).padStart(3, '0');
    const newDO: SalesDeliveryOrder = {
      ...doData,
      id: `do-${Date.now()}`,
      do_number: `DO-2026-${doSeq}`,
      invoice_number: null,
      selling_price_per_kg: null,
      total_invoice_amount: null,
      payment_status: 'UNPAID',
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    setDeliveryOrders(prev => [newDO, ...prev]);
    addAuditLog(`Admin 1 Terbit Surat Jalan (DO)`, `No DO: ${newDO.do_number}, Customer: ${doData.customer_name}, Total: ${doData.total_kg.toLocaleString('id-ID')} KG`);
    return newDO;
  };

  const setInvoicePrice = (id: string, pricePerKg: number) => {
    setDeliveryOrders(prev =>
      prev.map(item => {
        if (item.id === id) {
          const invSeq = item.do_number.replace('DO', 'INV');
          const totalAmount = item.total_kg * pricePerKg;
          addAuditLog(`Owner Set Harga Jual Invoice`, `No DO: ${item.do_number}, Harga Jual: Rp ${pricePerKg.toLocaleString('id-ID')}/KG, Total Invoice: Rp ${totalAmount.toLocaleString('id-ID')}`);
          return {
            ...item,
            invoice_number: invSeq,
            selling_price_per_kg: pricePerKg,
            total_invoice_amount: totalAmount,
            paid_amount: 0,
            remaining_balance: totalAmount,
            payment_status: 'TEMPO'
          };
        }
        return item;
      })
    );
  };

  const confirmDOShipped = (doId: string, actualShipDate: string) => {
    const targetDO = deliveryOrders.find(d => d.id === doId);
    if (!targetDO) return;

    if (!targetDO.stock_deducted && targetDO.items && targetDO.items.length > 0) {
      setProducts(prev => prev.map(prod => {
        const matchingItems = targetDO.items.filter(it => {
          const itLow = it.product_name.toLowerCase();
          const pLow = prod.name.toLowerCase();
          return (
            itLow.includes(prod.code.toLowerCase()) ||
            (itLow.includes('putri') && pLow.includes('putri')) ||
            (itLow.includes('pandan') && pLow.includes('pandan')) ||
            (itLow.includes('arum') && pLow.includes('arum')) ||
            (itLow.includes('betet') && pLow.includes('betet')) ||
            itLow.substring(0, 12) === pLow.substring(0, 12)
          );
        });
        if (matchingItems.length === 0) return prod;
        const shippedKg = matchingItems.reduce((acc, it) => acc + (it.actual_loaded_kg ?? it.total_kg ?? 0), 0);
        if (shippedKg <= 0) return prod;
        const nextStock = Math.max(0, (prod.finished_goods_stock_kg || 0) - shippedKg);
        appendStockLedger({
          category: 'BERAS_JADI',
          item_id: prod.id,
          item_name: prod.name,
          direction: 'OUT',
          qty: shippedKg,
          unit: 'KG',
          balance_after: nextStock,
          ref_no: targetDO.do_number,
          notes: `Kirim DO ke ${targetDO.customer_name} (${actualShipDate})`
        });
        return { ...prod, finished_goods_stock_kg: nextStock };
      }));
    }

    setDeliveryOrders(prev =>
      prev.map(item => {
        if (item.id === doId) {
          return {
            ...item,
            status: 'TERKIRIM' as any,
            actual_ship_date: actualShipDate,
            stock_deducted: true
          };
        }
        return item;
      })
    );
    addAuditLog(`Konfirmasi DO Terkirim & Potong Stok`, `DO: ${targetDO.do_number} (${targetDO.total_kg.toLocaleString('id-ID')} KG) terkirim tgl ${actualShipDate}`);
  };

  const addInvoicePayment = (doId: string, amount: number, paymentMethod: 'TUNAI' | 'TRANSFER_BCA', paymentDate: string, notes?: string) => {
    setDeliveryOrders(prev =>
      prev.map(item => {
        if (item.id === doId && item.total_invoice_amount) {
          const prevPaid = item.paid_amount || 0;
          const newPaid = prevPaid + amount;
          const newRemaining = Math.max(0, item.total_invoice_amount - newPaid);
          const newStatus = newRemaining <= 0 ? 'PAID' : 'CICILAN';

          const newLog = {
            id: `pay-${Date.now()}`,
            payment_date: paymentDate || new Date().toISOString().split('T')[0],
            amount,
            payment_method: paymentMethod,
            notes
          };

          if (paymentMethod === 'TUNAI') {
            addPettyCash({
              type: 'KAS_MASUK',
              amount: amount,
              source_destination: 'Pelunasan Piutang Customer',
              recipient_payer: item.customer_name,
              description: `[PELUNASAN/CICILAN ${item.invoice_number}] ${notes || ''}`,
              quick_tag: 'PELUNASAN_PIUTANG',
              linked_source: 'PIUTANG'
            });
          } else {
            setBankBalance(b => b + amount);
          }

          addAuditLog(
            `Admin 1 Input Pelunasan/Cicilan Piutang`,
            `No Invoice: ${item.invoice_number}, Customer: ${item.customer_name}, Bayar: Rp ${amount.toLocaleString('id-ID')} (${paymentMethod}), Sisa Piutang: Rp ${newRemaining.toLocaleString('id-ID')}`
          );

          return {
            ...item,
            paid_amount: newPaid,
            remaining_balance: newRemaining,
            payment_status: newStatus,
            payment_logs: [...(item.payment_logs || []), newLog]
          };
        }
        return item;
      })
    );
  };

  const addPettyCash = (tx: Omit<PettyCashTransaction, 'id' | 'transaction_time'>) => {
    const newTx: PettyCashTransaction = {
      ...tx,
      id: `pc-${Date.now()}`,
      transaction_time: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    setPettyCash(prev => [newTx, ...prev]);

    if (tx.type === 'KAS_MASUK' && tx.quick_tag === 'TARIK_BCA') {
      setBankBalance(b => b - tx.amount);
    }
    addAuditLog(`Admin 1 Catat Kas (${tx.type})`, `Nominal: Rp ${tx.amount.toLocaleString('id-ID')}, Untuk: ${tx.recipient_payer} (${tx.quick_tag})`);
  };

  const addPettyCashCategory = (catName: string) => {
    const formatted = catName.trim().toUpperCase().replace(/\s+/g, '_');
    if (!formatted) return;
    if (!pettyCashCategories.includes(formatted)) {
      setPettyCashCategories(prev => [...prev, formatted]);
      addAuditLog(`Tambah Kategori Kas Kecil`, `Kategori Baru: ${formatted}`);
    }
  };

  const updateDOItemLoadedQty = (doId: string, itemId: string, actualLoadedKg: number) => {
    setDeliveryOrders(prev => prev.map(d => {
      if (d.id === doId) {
        const updatedItems = d.items.map(it => {
          if (it.id === itemId) {
            return { ...it, actual_loaded_kg: actualLoadedKg };
          }
          return it;
        });
        addAuditLog(`Admin 2 Field Adjust Muatan DO`, `DO: ${d.do_number}, Item ${itemId}: actual_loaded_kg set to ${actualLoadedKg} KG`);
        return {
          ...d,
          items: updatedItems,
          status: 'DI_MUAT_TRUK'
        };
      }
      return d;
    }));
  };

  const exportToCSV = (filename: string, rows: any[]) => {
    if (!rows || !rows.length) {
      alert('Tidak ada data untuk diekspor!');
      return;
    }
    const keys = Object.keys(rows[0]);
    const csvContent = [
      keys.join(','),
      ...rows.map(row => keys.map(k => `"${String(row[k] || '').replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addAuditLog(`Export Data Excel/CSV`, `Download file ${filename}.csv (${rows.length} baris)`);
  };

  // ---- Penjualan Limbah (Katul / Menir / Broken A / Rijek) ----
  const addByproductSale = (saleData: Omit<ByproductSale, 'id' | 'sale_date' | 'total_amount' | 'logged_by'>): ByproductSale => {
    const totalAmount = Math.round(saleData.qty_kg * saleData.price_per_kg);
    const newSale: ByproductSale = {
      ...saleData,
      id: `bypsale-${Date.now()}`,
      sale_date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      total_amount: totalAmount,
      logged_by: currentUser?.username || 'admin1'
    };
    setByproductSales(prev => [newSale, ...prev]);

    // Potong saldo limbah pada opname terakhir bila ada
    if (byproductOpnames.length > 0) {
      setByproductOpnames(prev => prev.map((op, idx) => {
        if (idx !== 0) return op;
        if (saleData.item_type === 'BROKEN_A') return { ...op, broken_a_kg: Math.max(0, (op.broken_a_kg || 0) - saleData.qty_kg) };
        if (saleData.item_type === 'MENIR') return { ...op, menir_kg: Math.max(0, (op.menir_kg || 0) - saleData.qty_kg) };
        if (saleData.item_type === 'RIJEK') return { ...op, rijek_kg: Math.max(0, (op.rijek_kg || 0) - saleData.qty_kg) };
        if (saleData.item_type === 'KATUL') return { ...op, katul_kg: Math.max(0, (op.katul_kg || 0) - saleData.qty_kg) };
        return op;
      }));
    }

    if (saleData.payment_method === 'TUNAI') {
      addPettyCash({
        type: 'KAS_MASUK',
        amount: totalAmount,
        source_destination: 'Penjualan Limbah Pabrik',
        recipient_payer: saleData.buyer_name,
        description: `Jual ${saleData.item_type} ${saleData.qty_kg.toLocaleString('id-ID')} KG @ Rp ${saleData.price_per_kg.toLocaleString('id-ID')}`,
        quick_tag: 'PENJUALAN_LIMBAH',
        linked_source: 'BYPRODUCT_SALE'
      });
    } else {
      setBankBalance(b => b + totalAmount);
    }

    appendStockLedger({
      category: 'LIMBAH',
      item_id: saleData.item_type,
      item_name: `Limbah ${saleData.item_type}`,
      direction: 'OUT',
      qty: saleData.qty_kg,
      unit: 'KG',
      balance_after: 0,
      ref_no: newSale.id,
      notes: `Jual ke ${saleData.buyer_name} (Rp ${totalAmount.toLocaleString('id-ID')})`
    });

    addAuditLog(`Penjualan Limbah ${saleData.item_type}`, `${saleData.qty_kg.toLocaleString('id-ID')} KG ke ${saleData.buyer_name} = Rp ${totalAmount.toLocaleString('id-ID')} (${saleData.payment_method})`);
    return newSale;
  };

  // ---- Tutup Kasir Sore (Daily Cash Opname) ----
  const closeDailyCashOpname = (physicalCash: number, autoAdjust: boolean, notes?: string): DailyCashOpname => {
    const variance = physicalCash - cashBalance;
    const record: DailyCashOpname = {
      id: `cop-${Date.now()}`,
      opname_date: new Date().toISOString().split('T')[0],
      closed_at: new Date().toISOString().replace('T', ' ').substring(0, 16),
      system_balance: cashBalance,
      physical_cash_counted: physicalCash,
      variance,
      notes,
      closed_by: currentUser?.username || 'admin1'
    };
    setCashOpnames(prev => [record, ...prev]);

    if (autoAdjust && variance !== 0) {
      addPettyCash({
        type: variance > 0 ? 'KAS_MASUK' : 'KAS_KELUAR',
        amount: Math.abs(variance),
        source_destination: 'Penyesuaian Tutup Kasir Sore',
        recipient_payer: currentUser?.name || 'Kasir Kantor',
        description: `Selisih Opname Fisik Brankas (${notes || 'Penyesuaian Saldo Fisik'})`,
        quick_tag: 'OPERASIONAL_KANTOR',
        linked_source: 'CASH_OPNAME'
      });
    }

    addAuditLog(
      `Tutup Kasir Harian`,
      `Sistem: Rp ${cashBalance.toLocaleString('id-ID')}, Fisik: Rp ${physicalCash.toLocaleString('id-ID')}, Selisih: Rp ${variance.toLocaleString('id-ID')}`
    );
    return record;
  };

  // ---- Pengeluaran Sak Otomatis dari DO Hari Ini ----
  const issueSakForTodayDOs = (doIds: string[], sak25Qty: number, sak50Qty: number, innerTotalQty: number) => {
    const pendingDOs = deliveryOrders.filter(d => doIds.includes(d.id) && !d.sak_deducted);
    if (pendingDOs.length === 0) return;

    const doNumbers = pendingDOs.map(d => d.do_number).join(', ');
    setSakItems(prev => {
      let itemsCopy = [...prev];
      const deductOrInit = (matchFn: (s: SakItem) => boolean, fallbackName: string, sakType: 'OUTER' | 'INNER', qty: number) => {
        if (qty <= 0) return;
        const idx = itemsCopy.findIndex(matchFn);
        if (idx >= 0) {
          const target = itemsCopy[idx];
          const next = Math.max(0, target.stock_current - qty);
          itemsCopy[idx] = { ...target, stock_current: next };
          appendStockLedger({
            category: 'SAK_KEMASAN',
            item_id: target.id,
            item_name: target.name,
            direction: 'OUT',
            qty,
            unit: 'PCS',
            balance_after: next,
            ref_no: doNumbers,
            notes: `Pengeluaran Sak Produksi DO`
          });
        } else {
          const newId = `sak-auto-${Date.now()}-${sakType}`;
          itemsCopy.push({ id: newId, name: fallbackName, sak_type: sakType, unit: 'PCS', stock_current: 0 });
        }
      };

      deductOrInit(s => s.sak_type === 'OUTER' && s.name.includes('25'), 'Karung Blongsong 25kg Outer', 'OUTER', sak25Qty);
      deductOrInit(s => s.sak_type === 'OUTER' && (s.name.includes('50') || !s.name.includes('25')), 'Karung Blongsong 50kg Outer', 'OUTER', sak50Qty);
      deductOrInit(s => s.sak_type === 'INNER', 'Kantong Kemasan Inner', 'INNER', innerTotalQty);
      return itemsCopy;
    });

    setDeliveryOrders(prev => prev.map(d => doIds.includes(d.id) ? { ...d, sak_deducted: true } : d));
    addAuditLog(`Pengeluaran Sak DO`, `DO [${doNumbers}]: Blongsong 25kg=${sak25Qty}, Blongsong 50kg=${sak50Qty}, Inner=${innerTotalQty} lembar`);
  };

  // ---- Backup JSON & Multi-Device LAN / Cloud Sync ----
  const buildSnapshotPayload = () => ({
    version: 2,
    exported_at: new Date().toISOString(),
    suppliers,
    customers,
    products,
    expenses,
    weighbridgeInList,
    corBatches,
    packagingLogs,
    byproductOpnames,
    byproductSales,
    truckTiers,
    deliveryOrders,
    pettyCash,
    cashOpnames,
    stapelPiles,
    finishedGoodsPlans,
    sakItems,
    sakTransactions,
    stockLedger,
    bankBalance,
    coaList,
    journalEntries,
    auditLogs,
    userAccounts
  });

  const applySnapshotPayload = (data: any): boolean => {
    if (!data || typeof data !== 'object') return false;
    if (Array.isArray(data.suppliers)) setSuppliers(data.suppliers);
    if (Array.isArray(data.customers)) setCustomers(data.customers);
    if (Array.isArray(data.products)) setProducts(data.products);
    if (Array.isArray(data.expenses)) setExpenses(data.expenses);
    if (Array.isArray(data.weighbridgeInList)) setWeighbridgeInList(data.weighbridgeInList);
    if (Array.isArray(data.corBatches)) setCorBatches(data.corBatches);
    if (Array.isArray(data.packagingLogs)) setPackagingLogs(data.packagingLogs);
    if (Array.isArray(data.byproductOpnames)) setByproductOpnames(data.byproductOpnames);
    if (Array.isArray(data.byproductSales)) setByproductSales(data.byproductSales);
    if (Array.isArray(data.truckTiers)) setTruckTiers(data.truckTiers);
    if (Array.isArray(data.deliveryOrders)) setDeliveryOrders(data.deliveryOrders);
    if (Array.isArray(data.pettyCash)) setPettyCash(data.pettyCash);
    if (Array.isArray(data.cashOpnames)) setCashOpnames(data.cashOpnames);
    if (Array.isArray(data.stapelPiles)) setStapelPiles(data.stapelPiles);
    if (Array.isArray(data.finishedGoodsPlans)) setFinishedGoodsPlans(data.finishedGoodsPlans);
    if (Array.isArray(data.sakItems)) setSakItems(data.sakItems);
    if (Array.isArray(data.sakTransactions)) setSakTransactions(data.sakTransactions);
    if (Array.isArray(data.stockLedger)) setStockLedger(data.stockLedger);
    if (typeof data.bankBalance === 'number') setBankBalance(data.bankBalance);
    if (Array.isArray(data.coaList)) setCoaList(data.coaList);
    if (Array.isArray(data.journalEntries)) setJournalEntries(data.journalEntries);
    if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs);
    if (Array.isArray(data.userAccounts) && data.userAccounts.length > 0) setUserAccounts(data.userAccounts);
    return true;
  };

  const exportFullBackupJSON = () => {
    const payload = buildSnapshotPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `PP_Bumi_Mas_Backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addAuditLog('Backup Database Penuh (.JSON)', 'Seluruh data operasional berhasil diunduh ke file cadangan.');
  };

  const importFullBackupJSON = (jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText);
      const ok = applySnapshotPayload(parsed);
      if (ok) {
        addAuditLog('Restore Database Penuh (.JSON)', `Data dipulihkan dari backup (${parsed.exported_at || 'manual'}).`);
      }
      return ok;
    } catch (e) {
      console.error('Failed to restore JSON backup:', e);
      return false;
    }
  };

  const DEFAULT_CLOUDFLARE_API_URL = 'https://pp-bumi-mas-erp.pp-bumi-mas.workers.dev';

  const resolveApiBase = (overrideUrl?: string): string => {
    const custom = (overrideUrl ?? syncServerUrl).trim().replace(/\/+$/, '');
    if (custom) return custom;
    const envUrl = ((import.meta as any).env?.VITE_CLOUDFLARE_API_URL || '').trim().replace(/\/+$/, '');
    if (envUrl) return envUrl;
    if (typeof window !== 'undefined' && window.location.hostname.endsWith('.workers.dev')) {
      return window.location.origin;
    }
    return DEFAULT_CLOUDFLARE_API_URL;
  };

  const pushSyncNow = async (overrideUrl?: string): Promise<boolean> => {
    const baseUrl = resolveApiBase(overrideUrl);
    if (!baseUrl) return false;
    setSyncStatus('SYNCING');
    try {
      const payload = {
        ...buildSnapshotPayload(),
        client_id: clientIdRef.current,
        updated_by: currentUser?.username || 'erp'
      };
      const res = await fetch(`${baseUrl}/api/state`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Client-Id': clientIdRef.current
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json().catch(() => ({}));
      if (typeof json?.revision === 'number') {
        lastRevisionRef.current = json.revision;
        setDbRevision(json.revision);
      }
      pendingOfflinePushRef.current = false;
      const nowStr = new Date().toLocaleTimeString('id-ID');
      setLastSyncedAt(nowStr);
      saveStorage('bumimas_erp_last_synced', nowStr);
      setSyncStatus('ONLINE');
      return true;
    } catch (e) {
      pendingOfflinePushRef.current = true;
      setSyncStatus('ERROR');
      return false;
    }
  };

  const pullSyncNow = async (overrideUrl?: string): Promise<boolean> => {
    const baseUrl = resolveApiBase(overrideUrl);
    if (!baseUrl) return false;
    setSyncStatus('SYNCING');
    try {
      const res = await fetch(`${baseUrl}/api/state`, { method: 'GET' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json && json.state) {
        skipNextAutoPushRef.current = true;
        applySnapshotPayload(json.state);
      } else if (json && json.version) {
        skipNextAutoPushRef.current = true;
        applySnapshotPayload(json);
      }
      if (typeof json?.revision === 'number') {
        lastRevisionRef.current = json.revision;
        setDbRevision(json.revision);
      }
      const nowStr = new Date().toLocaleTimeString('id-ID');
      setLastSyncedAt(nowStr);
      saveStorage('bumimas_erp_last_synced', nowStr);
      setSyncStatus('ONLINE');
      return true;
    } catch (e) {
      setSyncStatus('ERROR');
      return false;
    }
  };

  // Automatic Primary Database Boot Hydration + 5-Second Live Multi-Device Revision Polling (Cloudflare D1)
  useEffect(() => {
    let cancelled = false;
    const bootPrimaryDatabase = async () => {
      const baseUrl = resolveApiBase();
      try {
        const res = await fetch(`${baseUrl}/api/state`, { method: 'GET' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (cancelled) return;
        if (json && json.state) {
          skipNextAutoPushRef.current = true;
          applySnapshotPayload(json.state);
          const rev = typeof json.revision === 'number' ? json.revision : 1;
          lastRevisionRef.current = rev;
          setDbRevision(rev);
          const nowStr = new Date().toLocaleTimeString('id-ID');
          setLastSyncedAt(nowStr);
          saveStorage('bumimas_erp_last_synced', nowStr);
          setSyncStatus('ONLINE');
          isHydratedRef.current = true;
        } else {
          // Brand-new empty Cloudflare D1 database: seed immediately with current state
          isHydratedRef.current = true;
          await pushSyncNow();
        }
      } catch (e) {
        if (!cancelled) {
          isHydratedRef.current = true;
          setSyncStatus('ERROR');
        }
      }
    };

    bootPrimaryDatabase();

    const pollTimer = setInterval(async () => {
      if (!isHydratedRef.current) return;
      const baseUrl = resolveApiBase();
      try {
        const res = await fetch(`${baseUrl}/api/version`, { method: 'GET' });
        if (!res.ok) return;
        const meta = await res.json();
        if (typeof meta?.revision === 'number' && meta.revision > lastRevisionRef.current && meta.client_id !== clientIdRef.current) {
          await pullSyncNow();
        } else if (pendingOfflinePushRef.current) {
          await pushSyncNow();
        } else {
          setSyncStatus('ONLINE');
        }
      } catch (e) {
        setSyncStatus('ERROR');
      }
    }, 5000);

    return () => {
      cancelled = true;
      clearInterval(pollTimer);
    };
  }, [syncServerUrl]);

  // Automatic Debounced Write-Through to Cloudflare D1 on any ERP Data Change
  useEffect(() => {
    if (!isHydratedRef.current) return;
    if (skipNextAutoPushRef.current) {
      skipNextAutoPushRef.current = false;
      return;
    }
    const timer = setTimeout(() => {
      pushSyncNow();
    }, 800);
    return () => clearTimeout(timer);
  }, [
    suppliers,
    customers,
    products,
    expenses,
    weighbridgeInList,
    corBatches,
    packagingLogs,
    byproductOpnames,
    byproductSales,
    truckTiers,
    deliveryOrders,
    pettyCash,
    cashOpnames,
    stapelPiles,
    finishedGoodsPlans,
    sakItems,
    sakTransactions,
    stockLedger,
    bankBalance,
    coaList,
    journalEntries,
    userAccounts
  ]);

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        activeScreen,
        setActiveScreen,
        journalEntries,
        coaList,
        addJournalEntry,
        currentUser,
        userAccounts,
        addUserAccount,
        updateUserAccount,
        deleteUserAccount,
        login,
        logout,
        showLoginModal,
        setShowLoginModal,
        auditLogs,
        addAuditLog,
        suppliers,
        customers,
        products,
        loadSampleMasterData,
        expenses,
        weighbridgeInList,
        corBatches,
        packagingLogs,
        byproductOpnames,
        truckTiers,
        deliveryOrders,
        pettyCash,
        stapelPiles,
        finishedGoodsPlans,
        saveFinishedGoodsPlan,
        executeFinishedGoodsCorPlan,
        adjustFinishedGoodsStock,
        sakItems,
        sakTransactions,
        addSakMasuk,
        addSakTransaction,
        pettyCashCategories,
        addPettyCashCategory,
        updateDOItemLoadedQty,
        cashBalance,
        bankBalance,
        setBankBalance,
        setInitialFinancialBalances,
        saveAllInitialSetup,
        addSupplier,
        updateSupplier,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addProduct,
        updateProduct,
        adjustStapelStock,
        addStapelPile,
        addExpense,
        addWeighbridgeIn,
        updateTareAndFinishWeighbridge,
        deleteWeighbridgeIn,
        setOwnerPriceAndSchedule,
        confirmOwnerTransfer,
        createCorBatch,
        requestPackaging,
        saveByproductOpname,
        saveTruckTier,
        createDeliveryOrder,
        setInvoicePrice,
        confirmDOShipped,
        addInvoicePayment,
        addPettyCash,
        exportToCSV,
        stockLedger,
        byproductSales,
        addByproductSale,
        cashOpnames,
        closeDailyCashOpname,
        issueSakForTodayDOs,
        syncServerUrl,
        setSyncServerUrl,
        syncStatus,
        dbRevision,
        lastSyncedAt,
        pushSyncNow,
        pullSyncNow,
        exportFullBackupJSON,
        importFullBackupJSON
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
