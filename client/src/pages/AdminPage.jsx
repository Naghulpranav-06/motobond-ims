import {
  AlertTriangle,
  Boxes,
  Building2,
  History,
  Layers,
  LayoutDashboard,
  Loader2,
  Package,
  PlusCircle,
  Scissors,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PortalBanner from '../components/PortalBanner.jsx';
import { useToast } from '../components/ToastProvider.jsx';
import BulkRestockModal from '../components/admin/BulkRestockModal.jsx';
import ExecutiveDashboardTab from '../components/admin/ExecutiveDashboardTab.jsx';
import LowStockAlertsTab from '../components/admin/LowStockAlertsTab.jsx';
import ProductManagementTab from '../components/admin/ProductManagementTab.jsx';
import RestockModal from '../components/admin/RestockModal.jsx';
import RollStatusViewTab from '../components/admin/RollStatusViewTab.jsx';
import VendorManagementTab from '../components/admin/VendorManagementTab.jsx';
import AddStockTab from '../components/employee/AddStockTab.jsx';
import InventoryViewTab from '../components/employee/InventoryViewTab.jsx';
import StockHistoryTab from '../components/employee/StockHistoryTab.jsx';
import TapeCuttingTab from '../components/employee/TapeCuttingTab.jsx';
import { COMPANY_NAME } from '../constants/catalog.js';
import { useActiveOperator } from '../hooks/useActiveOperator.js';
import { useEmployeeWorkspace } from '../hooks/useEmployeeWorkspace.js';

const EXECUTIVE_TABS = [
  { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Product Management', icon: Package },
  { id: 'vendors', label: 'Vendor Management', icon: Building2 },
  { id: 'low-stock', label: 'Low-Stock Alerts', icon: AlertTriangle },
];

const FLOOR_TABS = [
  { id: 'inventory', label: 'Inventory View', icon: Boxes },
  { id: 'rolls', label: 'Roll Fleet', icon: Layers },
  { id: 'add-stock', label: 'Add New Stock', icon: PlusCircle },
  { id: 'cutting', label: 'Tape Cutting', icon: Scissors },
  { id: 'history', label: 'Stock History', icon: History },
];

const VALID_TABS = new Set([
  ...EXECUTIVE_TABS.map((t) => t.id),
  ...FLOOR_TABS.map((t) => t.id),
]);

export default function AdminPage() {
  const [operatorName, setOperatorName] = useActiveOperator(
    'motobond_operator_admin',
    'Plant Admin'
  );
  const {
    products,
    vendors,
    rolls,
    transactions,
    summary,
    loading,
    error,
    lastSyncedAt,
    refreshAll,
    handleCreateRollsBatch,
    handleCutRoll,
    handleToggleRollStatus,
    handleCreateProduct,
    handleUpdateProduct,
    handleCreateVendor,
    handleUpdateVendor,
  } = useEmployeeWorkspace(operatorName);

  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawTab = searchParams.get('tab') || 'dashboard';
  const activeTab = VALID_TABS.has(rawTab) ? rawTab : 'dashboard';
  const inventoryCategory = searchParams.get('category') || 'All';
  const rollStatusFilter = searchParams.get('rollStatus') || 'All';
  const rawRange = searchParams.get('range') || '30D';
  const dateRange = ['7D', '30D', 'ALL'].includes(rawRange) ? rawRange : '30D';

  const [cutProductId, setCutProductId] = useState('');
  const [restockProduct, setRestockProduct] = useState(null);
  const [bulkRestockProducts, setBulkRestockProducts] = useState([]);
  const [productFilterState, setProductFilterState] = useState({
    category: 'All',
    statusFilter: 'ALL',
    search: '',
  });

  const updateQuery = (updates) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === undefined || value === '') {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      return next;
    });
  };

  const setActiveTab = (tabId) => {
    updateQuery({ tab: tabId });
  };

  const handleNavigateProducts = ({
    category = 'All',
    statusFilter = 'ALL',
    search = '',
  }) => {
    setProductFilterState({ category, statusFilter, search });
    setActiveTab('products');
  };

  const handleNavigateInventory = (category = 'All') => {
    updateQuery({ tab: 'inventory', category });
  };

  const handleNavigateRolls = (rollStatus = 'All') => {
    updateQuery({ tab: 'rolls', rollStatus });
  };

  const onCreateProductToast = async (payload) => {
    const res = await handleCreateProduct(payload);
    showToast({
      variant: 'success',
      title: `Created Product ${res.sku}`,
      description: res.name,
    });
    return res;
  };

  const onUpdateProductToast = async (id, payload) => {
    const res = await handleUpdateProduct(id, payload);
    showToast({
      variant: 'success',
      title: `Updated Product ${res.sku}`,
      description: res.isActive === false ? 'Status: Deactivated' : res.name,
    });
    return res;
  };

  const onCreateVendorToast = async (payload) => {
    const res = await handleCreateVendor(payload);
    showToast({
      variant: 'success',
      title: 'Vendor Added',
      description: res.name,
    });
    return res;
  };

  const onUpdateVendorToast = async (id, payload) => {
    const res = await handleUpdateVendor(id, payload);
    showToast({
      variant: 'success',
      title: 'Vendor Updated',
      description: res.name,
    });
    return res;
  };

  const lowStockCount = useMemo(
    () =>
      products.filter(
        (p) =>
          p.isActive !== false &&
          Number(p.availableLengthM || 0) < Number(p.minStockMetres || 0)
      ).length,
    [products]
  );

  const handleNavigateToCut = (productId) => {
    setCutProductId(productId);
    setActiveTab('cutting');
  };

  const renderTabButton = ({ id, label, icon: Icon }) => {
    const isActive = activeTab === id;
    return (
      <button
        key={id}
        type="button"
        role="tab"
        aria-selected={isActive}
        onClick={() => setActiveTab(id)}
        className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all active:scale-[0.98] sm:text-sm ${
          isActive
            ? 'bg-[#0B0F17] text-white shadow-xs'
            : 'bg-white text-slate-600 ring-1 ring-[#E2E8F0] hover:bg-[#F5F4F0] hover:text-[#0B0F17]'
        }`}
      >
        <Icon className="h-4 w-4 text-[#FF4D1C]" />
        {label}
        {id === 'low-stock' && lowStockCount > 0 && (
          <span className="rounded-full bg-[#FF4D1C] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
            {lowStockCount}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="space-y-6">
      <PortalBanner
        eyebrow="Direct Admin Access • Zero Login Required"
        title={`${COMPANY_NAME} — Executive & Inventory Console`}
        description="Full executive control over products, vendors, valuation, and low-stock thresholds alongside live shop-floor roll operations."
        loading={loading}
        syncLabel="Sync All Data"
        onSync={refreshAll}
        lastSyncedAt={lastSyncedAt}
        operatorName={operatorName}
        onChangeOperator={setOperatorName}
      />

      <div className="print-hide space-y-2 border-b border-[#E2E8F0] pb-4">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Executive management tabs"
        >
          <span className="mr-1 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            Executive:
          </span>
          {EXECUTIVE_TABS.map(renderTabButton)}
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Floor operation tabs"
        >
          <span className="mr-1 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            Floor Ops:
          </span>
          {FLOOR_TABS.map(renderTabButton)}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading && products.length === 0 ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white py-16 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-[#FF4D1C]" />
          Loading {COMPANY_NAME} executive console...
        </div>
      ) : (
        <div>
          {activeTab === 'dashboard' && (
            <ExecutiveDashboardTab
              products={products}
              rolls={rolls}
              summary={summary}
              transactions={transactions}
              dateRange={dateRange}
              onChangeDateRange={(nextRange) =>
                updateQuery({ range: nextRange })
              }
              onOpenLowStockTab={() => setActiveTab('low-stock')}
              onOpenRestockModal={(product) => setRestockProduct(product)}
              onNavigateProducts={handleNavigateProducts}
              onNavigateInventory={handleNavigateInventory}
              onNavigateRolls={handleNavigateRolls}
            />
          )}
          {activeTab === 'products' && (
            <ProductManagementTab
              products={products}
              initialCategory={productFilterState.category}
              initialStatusFilter={productFilterState.statusFilter}
              initialSearch={productFilterState.search}
              onCreateProduct={onCreateProductToast}
              onUpdateProduct={onUpdateProductToast}
            />
          )}
          {activeTab === 'vendors' && (
            <VendorManagementTab
              vendors={vendors}
              onCreateVendor={onCreateVendorToast}
              onUpdateVendor={onUpdateVendorToast}
            />
          )}
          {activeTab === 'low-stock' && (
            <LowStockAlertsTab
              products={products}
              onUpdateMinStock={onUpdateProductToast}
              onOpenRestockModal={(product) => setRestockProduct(product)}
              onOpenBulkRestockModal={(items) => setBulkRestockProducts(items)}
            />
          )}
          {activeTab === 'inventory' && (
            <InventoryViewTab
              products={products}
              initialCategory={inventoryCategory}
              onCategoryChange={(cat) => updateQuery({ category: cat })}
              onToggleRollStatus={handleToggleRollStatus}
              onNavigateToCut={handleNavigateToCut}
            />
          )}
          {activeTab === 'rolls' && (
            <RollStatusViewTab
              rolls={rolls}
              rollStatusFilter={rollStatusFilter}
              onChangeRollStatusFilter={(status) =>
                updateQuery({ rollStatus: status })
              }
              onToggleRollStatus={handleToggleRollStatus}
            />
          )}
          {activeTab === 'add-stock' && (
            <AddStockTab
              products={products}
              vendors={vendors}
              onCreateRollsBatch={handleCreateRollsBatch}
            />
          )}
          {activeTab === 'cutting' && (
            <TapeCuttingTab
              products={products}
              initialProductId={cutProductId}
              onCutRoll={handleCutRoll}
            />
          )}
          {activeTab === 'history' && (
            <StockHistoryTab
              initialTransactions={transactions}
              dateRange={dateRange}
            />
          )}
        </div>
      )}

      {restockProduct && (
        <RestockModal
          product={restockProduct}
          vendors={vendors}
          onClose={() => setRestockProduct(null)}
          onCreateRollsBatch={handleCreateRollsBatch}
        />
      )}

      {bulkRestockProducts.length > 0 && (
        <BulkRestockModal
          products={bulkRestockProducts}
          vendors={vendors}
          operatorName={operatorName}
          onClose={() => setBulkRestockProducts([])}
          onCompleted={refreshAll}
        />
      )}
    </div>
  );
}
