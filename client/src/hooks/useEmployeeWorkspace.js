import { useCallback, useEffect, useState } from 'react';
import { COMPANY_NAME } from '../constants/catalog.js';
import { clearApiCache } from '../services/apiClient.js';
import {
  createProduct,
  fetchProducts,
  updateProduct,
} from '../services/productsApi.js';
import {
  createRoll,
  cutRoll,
  fetchRolls,
  updateRollStatus,
} from '../services/rollsApi.js';
import { fetchTransactions } from '../services/transactionsApi.js';
import {
  createVendor,
  fetchVendors,
  updateVendor,
} from '../services/vendorsApi.js';

export function useEmployeeWorkspace(operatorName = 'Floor Operator') {
  const [products, setProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [rolls, setRolls] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({
    company: COMPANY_NAME,
    totalRolls: 0,
    availableRollCount: 0,
    availableTotalLengthM: 0,
    damagedRollCount: 0,
    depletedRollCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState(() => Date.now());

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setError('');
    clearApiCache();
    try {
      const [productsData, rollsData, vendorsData, txData] = await Promise.all([
        fetchProducts({ isActive: undefined }),
        fetchRolls({ limit: 1000 }),
        fetchVendors(),
        fetchTransactions({ limit: 500 }),
      ]);

      setProducts(productsData.products || []);
      setRolls(rollsData.rolls || []);
      if (rollsData.summary) {
        setSummary(rollsData.summary);
      }
      setVendors(vendorsData.vendors || []);
      setTransactions(txData.transactions || []);
      setLastSyncedAt(Date.now());
    } catch (err) {
      setError(
        err.message || `Failed to load ${COMPANY_NAME} inventory workspace.`
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const handleCreateRollsBatch = async (rollPayloads) => {
    const created = [];
    for (const payload of rollPayloads) {
      const result = await createRoll({
        operatorName,
        ...payload,
      });
      created.push(result.roll);
    }
    await refreshAll();
    return created;
  };

  const handleCutRoll = async (rollId, payload) => {
    const result = await cutRoll(rollId, {
      operatorName,
      ...payload,
    });
    await refreshAll();
    return result;
  };

  const handleToggleRollStatus = async (rollId, nextStatus, note = '') => {
    const result = await updateRollStatus(rollId, nextStatus, note, operatorName);
    await refreshAll();
    return result;
  };

  const handleCreateProduct = async (payload) => {
    const created = await createProduct(payload);
    await refreshAll();
    return created;
  };

  const handleUpdateProduct = async (id, payload) => {
    const updated = await updateProduct(id, payload);
    await refreshAll();
    return updated;
  };

  const handleCreateVendor = async (payload) => {
    const created = await createVendor(payload);
    await refreshAll();
    return created;
  };

  const handleUpdateVendor = async (id, payload) => {
    const updated = await updateVendor(id, payload);
    await refreshAll();
    return updated;
  };

  return {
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
  };
}
