import {
  Boxes,
  History,
  Loader2,
  PlusCircle,
  Scissors,
} from 'lucide-react';
import { useState } from 'react';
import PortalBanner from '../components/PortalBanner.jsx';
import StockSummaryCards from '../components/StockSummaryCards.jsx';
import AddStockTab from '../components/employee/AddStockTab.jsx';
import InventoryViewTab from '../components/employee/InventoryViewTab.jsx';
import ProductRollsDrawer from '../components/employee/ProductRollsDrawer.jsx';
import QuickRollLookupBar from '../components/employee/QuickRollLookupBar.jsx';
import StockHistoryTab from '../components/employee/StockHistoryTab.jsx';
import TapeCuttingTab from '../components/employee/TapeCuttingTab.jsx';
import { COMPANY_NAME } from '../constants/catalog.js';
import { useActiveOperator } from '../hooks/useActiveOperator.js';
import { useEmployeeWorkspace } from '../hooks/useEmployeeWorkspace.js';

const TABS = [
  { id: 'inventory', label: 'Inventory View', icon: Boxes },
  { id: 'add-stock', label: 'Add New Stock', icon: PlusCircle },
  { id: 'cutting', label: 'Tape Cutting / Stock Reduction', icon: Scissors },
  { id: 'history', label: 'Stock History', icon: History },
];

export default function EmployeePage() {
  const [operatorName, setOperatorName] = useActiveOperator(
    'motobond_operator_employee',
    'Floor Operator'
  );
  const {
    products,
    vendors,
    transactions,
    summary,
    loading,
    error,
    refreshAll,
    handleCreateRollsBatch,
    handleCutRoll,
    handleToggleRollStatus,
  } = useEmployeeWorkspace(operatorName);

  const [activeTab, setActiveTab] = useState('inventory');
  const [cutProductId, setCutProductId] = useState('');
  const [cutRollId, setCutRollId] = useState('');
  const [quickInspectProduct, setQuickInspectProduct] = useState(null);

  const handleNavigateToCut = (productId, rollId = '') => {
    setCutProductId(productId);
    setCutRollId(rollId);
    setActiveTab('cutting');
  };

  return (
    <div className="space-y-6">
      <PortalBanner
        eyebrow="Direct Floor Access • Zero Login Required"
        title={`${COMPANY_NAME} — Employee Operations Portal`}
        description="Track individual tape rolls, scan Roll IDs, receive vendor batches, execute best-fit or batch cuts, and audit stock movements. Damaged rolls are excluded from available stock."
        loading={loading}
        syncLabel="Sync Inventory"
        onSync={refreshAll}
        operatorName={operatorName}
        onChangeOperator={setOperatorName}
      />

      <QuickRollLookupBar
        onOpenInCut={(prodId, rId) => handleNavigateToCut(prodId, rId)}
        onInspectProduct={(prod) => setQuickInspectProduct(prod)}
      />

      <StockSummaryCards summary={summary} />

      <div
        className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-3"
        role="tablist"
        aria-label="Employee workspace tabs"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] ${
                isActive
                  ? 'bg-[#0B0F17] text-white shadow-xs'
                  : 'bg-white text-slate-600 ring-1 ring-[#E2E8F0] hover:bg-[#F5F4F0] hover:text-[#0B0F17]'
              }`}
            >
              <Icon
                className={`h-4 w-4 ${isActive ? 'text-[#FF4D1C]' : 'text-[#FF4D1C]'}`}
              />
              {label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading && products.length === 0 ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white py-16 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-[#FF4D1C]" />
          Loading {COMPANY_NAME} inventory data...
        </div>
      ) : (
        <div>
          {activeTab === 'inventory' && (
            <InventoryViewTab
              products={products}
              onToggleRollStatus={handleToggleRollStatus}
              onNavigateToCut={(prodId) => handleNavigateToCut(prodId, '')}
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
              initialRollId={cutRollId}
              onCutRoll={handleCutRoll}
            />
          )}
          {activeTab === 'history' && (
            <StockHistoryTab initialTransactions={transactions} />
          )}
        </div>
      )}

      {quickInspectProduct && (
        <ProductRollsDrawer
          product={quickInspectProduct}
          onClose={() => setQuickInspectProduct(null)}
          onToggleRollStatus={handleToggleRollStatus}
        />
      )}
    </div>
  );
}
