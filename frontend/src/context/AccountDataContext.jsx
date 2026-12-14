import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import {
  accountDataStorage,
  clearAccountData,
  configureAccountData
} from '../services/accountDataStorage';
import '../styles/accountData.css';

const AccountDataContext = createContext(null);

const LEGACY_KEYS = [
  'strategyCom_problemAnalysis',
  'strategyCom_porter',
  'strategyCom_pestel',
  'strategyCom_canvas',
  'strategyCom_benchmarking',
  'operationsBudgetData',
  'ganttChart',
  'flowDiagram',
  'marketSegmentation',
  'marketResearch',
  'marketingObjectives',
  'marketSegments',
  'demandForecast',
  'marketingBudget',
  'workingCapitalData',
  'sensitivityAnalysisData',
  'scenarioAnalysisData',
  'riskAnalysisData',
  'revenueEstimationData',
  'initialInvestmentData',
  'financialObjectivesData',
  'financedFlowData',
  'depreciationData',
  'creditAnalysisData',
  'cashFlowData',
  'strategyCom_strategicObjectives',
  'strategyCom_missionVision',
  'hrObjectives',
  'strategyCom_qualityControl',
  'strategyCom_logistics'
];

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function authConfig(token) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

function collectLegacyItems(userId) {
  const keys = new Set(LEGACY_KEYS);
  const planKey = `strategyCom_currentPlan:${userId}`;
  const accountScopedKeys = [
    planKey,
    `strategyCom_qualityControl:${userId}`,
    `strategyCom_logistics:${userId}`
  ];
  accountScopedKeys.forEach((key) => keys.add(key));

  const currentPlan = window.localStorage.getItem(planKey);
  if (currentPlan) {
    try {
      const planId = JSON.parse(currentPlan)?.id;
      if (typeof planId === 'string' && /^[A-Za-z0-9_-]{1,120}$/.test(planId)) {
        const analysisKey = `strategyCom_problemAnalysis:${planId}`;
        keys.add(analysisKey);
        accountScopedKeys.push(analysisKey);
      }
    } catch {
      // The plan remains available for an explicit import under its own key.
    }
  }

  const items = {};
  for (const key of keys) {
    const value = window.localStorage.getItem(key);
    if (value !== null) items[key] = value;
  }
  return { items, accountScopedKeys };
}

export function AccountDataProvider({ children }) {
  const { user, token, isAuthenticated, loading: authLoading } = useAuth();
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [dataState, setDataState] = useState({
    status: 'idle',
    userId: null,
    legacyItems: {},
    importError: null,
    importing: false,
    notice: null
  });
  const [syncState, setSyncState] = useState({
    userId: null,
    pendingIds: [],
    error: null
  });
  const activeUserId = useRef(user?.id || null);
  activeUserId.current = user?.id || null;

  useEffect(() => accountDataStorage.subscribe((event) => {
    setSyncState((current) => {
      if (event.userId !== current.userId) return current;
      const pendingIds = new Set(current.pendingIds);
      if (event.type === 'pending') pendingIds.add(event.requestId);
      if (event.type === 'success' || event.type === 'error') pendingIds.delete(event.requestId);
      return {
        ...current,
        pendingIds: [...pendingIds],
        error: event.type === 'error'
          ? event.message
          : event.type === 'recovered' ? null : current.error
      };
    });
  }), []);

  useEffect(() => {
    let active = true;
    clearAccountData();

    if (authLoading) {
      setDataState({
        status: 'loading',
        userId: user?.id || null,
        legacyItems: {},
        importError: null,
        importing: false,
        notice: null
      });
      setSyncState({ userId: null, pendingIds: [], error: null });
      return () => { active = false; };
    }

    if (!isAuthenticated || !user?.id || !token) {
      setDataState({
        status: 'idle',
        userId: null,
        legacyItems: {},
        importError: null,
        importing: false,
        notice: null
      });
      setSyncState({ userId: null, pendingIds: [], error: null });
      return () => { active = false; };
    }

    setDataState({
      status: 'loading',
      userId: user.id,
      legacyItems: {},
      importError: null,
      importing: false,
      notice: null
    });
    setSyncState({ userId: user.id, pendingIds: [], error: null });

    api.get('/account-data', authConfig(token))
      .then(({ data }) => {
        if (!active) return;
        if (!isRecord(data?.items) || Object.values(data.items).some((value) => typeof value !== 'string')) {
          throw new Error('El servidor devolvió datos de cuenta con un formato inválido');
        }

        configureAccountData({ userId: user.id, token, data: data.items });
        const { items: legacyItems, accountScopedKeys } = collectLegacyItems(user.id);
        const importableItems = {};
        const reviewedLegacyData = window.localStorage.getItem(
          `strategyCom_legacyImportReviewed:${user.id}`
        ) === 'true';
        let cleanupFailures = 0;
        for (const [key, value] of Object.entries(legacyItems)) {
          if (Object.prototype.hasOwnProperty.call(data.items, key)) {
            if (accountScopedKeys.includes(key) && data.items[key] === value) {
              try {
                window.localStorage.removeItem(key);
              } catch {
                cleanupFailures += 1;
              }
            } else if (data.items[key] !== value) {
              importableItems[key] = value;
            }
          } else {
            importableItems[key] = value;
          }
        }

        setDataState({
          status: Object.keys(importableItems).length && !reviewedLegacyData ? 'legacy' : 'ready',
          userId: user.id,
          legacyItems: reviewedLegacyData ? {} : importableItems,
          importError: null,
          importing: false,
          notice: [
            cleanupFailures
              ? `No se pudieron eliminar ${cleanupFailures} copias locales que ya están guardadas en tu cuenta.`
              : null,
            reviewedLegacyData && Object.keys(importableItems).length
              ? 'Hay datos antiguos sin asignar que decidiste no importar a esta cuenta.'
              : null
          ].filter(Boolean).join(' ')
        });
      })
      .catch((error) => {
        if (!active) return;
        clearAccountData();
        setDataState({
          status: 'error',
          userId: user.id,
          legacyItems: {},
          importError: error.userMessage || error.message || 'No se pudieron cargar tus datos.',
          importing: false,
          notice: null
        });
      });

    return () => { active = false; };
  }, [authLoading, isAuthenticated, user?.id, token, loadAttempt]);

  const retryLoad = useCallback(() => setLoadAttempt((attempt) => attempt + 1), []);

  const skipLegacyImport = useCallback(() => {
    if (activeUserId.current !== dataState.userId) return;
    let notice = 'Los datos anteriores no se importaron y quedaron sin asignar a esta cuenta.';
    try {
      window.localStorage.setItem(`strategyCom_legacyImportReviewed:${dataState.userId}`, 'true');
    } catch {
      notice += ' El navegador no pudo recordar esta decisión y podría volver a preguntarte.';
    }
    setDataState((current) => ({
      ...current,
      status: 'ready',
      legacyItems: {},
      importing: false,
      notice
    }));
  }, [dataState.userId]);

  const importLegacy = useCallback(async () => {
    if (activeUserId.current !== dataState.userId || !token) return;
    setDataState((current) => ({ ...current, importError: null, importing: true }));

    try {
      const { data } = await api.post(
        '/account-data/import-legacy',
        { items: dataState.legacyItems },
        authConfig(token)
      );
      if (activeUserId.current !== dataState.userId) return;

      let cleanupFailures = 0;
      for (const key of data.importedKeys) {
        try {
          window.localStorage.removeItem(key);
        } catch {
          cleanupFailures += 1;
        }
      }
      try {
        window.localStorage.setItem(`strategyCom_legacyImportReviewed:${dataState.userId}`, 'true');
      } catch {
        cleanupFailures += 1;
      }

      configureAccountData({ userId: dataState.userId, token, data: data.items });
      const parts = [`Se importaron ${data.importedKeys.length} elementos`];
      if (data.skippedKeys.length) parts.push(`${data.skippedKeys.length} no se reemplazaron porque ya existían`);
      if (cleanupFailures) parts.push(`${cleanupFailures} copias locales no se pudieron eliminar`);
      setDataState({
        status: 'ready',
        userId: dataState.userId,
        legacyItems: {},
        importError: null,
        importing: false,
        notice: `${parts.join('; ')}.`
      });
    } catch (error) {
      if (activeUserId.current !== dataState.userId) return;
      setDataState((current) => ({
        ...current,
        importing: false,
        importError: error.userMessage || error.message || 'No se pudieron importar los datos.'
      }));
    }
  }, [dataState.legacyItems, dataState.userId, token]);

  const retrySync = useCallback(() => accountDataStorage.retryFailedWrites(), []);
  const dismissNotice = useCallback(() => {
    setDataState((current) => ({ ...current, notice: null }));
  }, []);
  const value = useMemo(() => ({
    ...dataState,
    pendingWrites: syncState.pendingIds.length,
    syncError: syncState.error,
    retryLoad,
    retrySync,
    skipLegacyImport,
    importLegacy,
    dismissNotice
  }), [dataState, syncState, retryLoad, retrySync, skipLegacyImport, importLegacy, dismissNotice]);

  return (
    <AccountDataContext.Provider value={value}>
      {children}
      {dataState.status === 'legacy' && dataState.userId === user?.id && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legacy-data-title"
          className="account-data-dialog-backdrop"
        >
          <section className="account-data-dialog">
            <h2 id="legacy-data-title">Se encontraron datos guardados en este navegador</h2>
            <p>
              Esos datos no tienen una cuenta asociada. Solo impórtalos si confirmas que
              pertenecen a <strong>{user?.email}</strong>. Los datos que ya existan en esta
              cuenta no serán reemplazados.
            </p>
            <p>{Object.keys(dataState.legacyItems).length} elementos disponibles para importar.</p>
            {dataState.importError && <p role="alert">{dataState.importError}</p>}
            <div className="account-data-dialog__actions">
              <button type="button" onClick={importLegacy} disabled={dataState.importing}>
                {dataState.importing ? 'Importando…' : 'Importar a mi cuenta'}
              </button>
              <button type="button" onClick={skipLegacyImport} disabled={dataState.importing}>
                Continuar sin importar
              </button>
            </div>
          </section>
        </div>
      )}
    </AccountDataContext.Provider>
  );
}

export function useAccountData() {
  const context = useContext(AccountDataContext);
  if (!context) throw new Error('useAccountData must be used within AccountDataProvider');
  return context;
}
