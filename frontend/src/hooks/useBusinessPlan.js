import { accountDataStorage } from '../services/accountDataStorage.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from './useAuth';

const PLAN_TEMPLATES = [
  { id: 'new-business', name: 'Nuevo emprendimiento', description: 'Estructura inicial para una empresa en etapa de validación.' },
  { id: 'business-growth', name: 'Crecimiento', description: 'Base para planificar expansión y consolidación.' }
];

const createDefaultPlan = (ownerId) => ({
  id: `default-${ownerId}`,
  name: 'Mi plan estratégico',
  status: 'draft'
});

const readPlan = (key, ownerId) => {
  try {
    return JSON.parse(accountDataStorage.getItem(key)) || createDefaultPlan(ownerId);
  } catch {
    return createDefaultPlan(ownerId);
  }
};

export const useBusinessPlan = () => {
  const { user } = useAuth();
  const ownerId = user?.id || 'guest';
  const storageKey = `strategyCom_currentPlan:${ownerId}`;
  const [businessPlan, setBusinessPlan] = useState(() => readPlan(storageKey, ownerId));
  const planRef = useRef(businessPlan);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const plan = readPlan(storageKey, ownerId);
    planRef.current = plan;
    setBusinessPlan(plan);
  }, [ownerId, storageKey]);

  const persistPlan = useCallback((updates) => {
    const nextPlan = { ...planRef.current, ...updates };
    accountDataStorage.setItem(storageKey, JSON.stringify(nextPlan));
    planRef.current = nextPlan;
    setBusinessPlan(nextPlan);
    setError(null);
    return nextPlan;
  }, [storageKey]);

  const fetchBusinessPlan = useCallback(async () => {
    setLoading(true);
    try {
      const plan = readPlan(storageKey, ownerId);
      planRef.current = plan;
      setBusinessPlan(plan);
      setError(null);
      return plan;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [ownerId, storageKey]);

  const createBusinessPlan = useCallback(async (planData = {}) => {
    const plan = {
      ...createDefaultPlan(ownerId),
      ...planData,
      id: planData.id || `plan-${crypto.randomUUID()}`
    };
    return persistPlan(plan);
  }, [ownerId, persistPlan]);

  const updateBusinessPlan = useCallback(async (updates = {}) => (
    persistPlan(updates)
  ), [persistPlan]);

  const updateSection = useCallback(async (section, data) => {
    const current = planRef.current[section] || {};
    return persistPlan({ [section]: { ...current, ...data } });
  }, [persistPlan]);

  const updateMarketingData = useCallback((data) => updateSection('marketing', data), [updateSection]);
  const updateFinancialData = useCallback((data) => updateSection('financial', data), [updateSection]);
  const updateStrategicData = useCallback((data) => updateSection('strategic', data), [updateSection]);

  const generateReport = useCallback(async (format = 'json') => {
    if (format !== 'json') throw new Error('Por ahora solo se puede exportar el plan en formato JSON');
    const report = {
      ...planRef.current,
      generatedAt: new Date().toISOString()
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json'
    }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'strategycom-plan.json';
    link.click();
    URL.revokeObjectURL(url);
    return report;
  }, []);

  const getTemplates = useCallback(async () => PLAN_TEMPLATES, []);

  const createFromTemplate = useCallback(async (templateId, planData = {}) => {
    const template = PLAN_TEMPLATES.find((item) => item.id === templateId);
    if (!template) throw new Error('La plantilla seleccionada no existe');
    return persistPlan({
      ...createDefaultPlan(ownerId),
      ...planData,
      name: planData.name || template.name,
      templateId
    });
  }, [ownerId, persistPlan]);

  const clearError = useCallback(() => setError(null), []);
  const sections = ['strategic', 'marketing', 'financial', 'hr', 'operations'];
  const completedSections = sections.filter((section) => (
    businessPlan[section] && Object.keys(businessPlan[section]).length > 0
  )).length;

  return {
    businessPlan,
    loading,
    error,
    fetchBusinessPlan,
    createBusinessPlan,
    updateBusinessPlan,
    updateSection,
    updateMarketingData,
    updateFinancialData,
    updateStrategicData,
    generateReport,
    getTemplates,
    createFromTemplate,
    clearError,
    hasStrategicAnalysis: Boolean(businessPlan.strategic),
    hasMarketingPlan: Boolean(businessPlan.marketing),
    hasFinancialPlan: Boolean(businessPlan.financial),
    completionPercentage: Math.round((completedSections / sections.length) * 100)
  };
};
