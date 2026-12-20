import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from './useAuth';
import { businessPlanService } from '../services/businessPlanService';
import { accountDataStorage } from '../services/accountDataStorage';
import { WINAZ_SAMPLE_PLAN } from '../constants/winazSamplePlan';
import { hasPlanData } from '../utils/planProgress.mjs';
import { getWinazMigration } from '../utils/winazMigration.mjs';

const PLAN_TEMPLATES = [
  { id: 'new-business', name: 'Nuevo emprendimiento', description: 'Estructura inicial para una empresa en etapa de validación.' },
  { id: 'business-growth', name: 'Crecimiento', description: 'Base para planificar expansión y consolidación.' },
  { id: 'winaz-sample', name: 'Ejemplo Winaz', description: 'Plan de ejemplo basado en el documento Winaz.' }
];

const ACTIVE_PLAN_KEY = 'strategyCom_activeBusinessPlan';

const createDefaultPlan = (ownerId) => ({
  id: `default-${ownerId}`,
  name: 'Mi plan estratégico',
  status: 'draft'
});

const pendingPlanLoads = new Map();

const loadOrCreatePlanOnce = async (ownerId, isWinazDemo = false) => {
  const plans = await businessPlanService.getBusinessPlans();
  if (!Array.isArray(plans)) throw new Error('La respuesta de planes tiene un formato inválido');
  if (isWinazDemo) {
    let samplePlan = plans.find((plan) => plan.templateId === 'winaz-sample');
    if (!samplePlan) {
      try {
        samplePlan = await businessPlanService.createBusinessPlan({
          ...WINAZ_SAMPLE_PLAN,
          id: 'winaz-demo-sample'
        });
      } catch (requestError) {
        if (requestError.response?.status !== 409) throw requestError;
        const refreshedPlans = await businessPlanService.getBusinessPlans();
        samplePlan = refreshedPlans.find((plan) => plan.templateId === 'winaz-sample');
        if (!samplePlan) throw requestError;
      }
    }
    let updates = getWinazMigration(samplePlan, WINAZ_SAMPLE_PLAN);
    if (Object.keys(updates).length) {
      try {
        samplePlan = await businessPlanService.updateBusinessPlan(samplePlan.id, {
          ...updates,
          expectedUpdatedAt: samplePlan.updatedAt
        });
      } catch (requestError) {
        if (requestError.response?.status !== 409) throw requestError;
        samplePlan = await businessPlanService.getBusinessPlan(samplePlan.id);
        updates = getWinazMigration(samplePlan, WINAZ_SAMPLE_PLAN);
        if (Object.keys(updates).length) {
          samplePlan = await businessPlanService.updateBusinessPlan(samplePlan.id, {
            ...updates,
            expectedUpdatedAt: samplePlan.updatedAt
          });
        }
      }
    }
    accountDataStorage.setItem(ACTIVE_PLAN_KEY, samplePlan.id);
    return samplePlan;
  }
  if (plans.length > 0) {
    const activePlanId = accountDataStorage.getItem(ACTIVE_PLAN_KEY);
    return plans.find((plan) => plan.id === activePlanId) || plans[0];
  }
  return businessPlanService.createBusinessPlan(createDefaultPlan(ownerId));
};

const loadOrCreatePlan = (ownerId, isWinazDemo = false) => {
  const key = `${ownerId}:${isWinazDemo}`;
  if (pendingPlanLoads.has(key)) return pendingPlanLoads.get(key);
  const pending = loadOrCreatePlanOnce(ownerId, isWinazDemo).finally(() => {
    if (pendingPlanLoads.get(key) === pending) pendingPlanLoads.delete(key);
  });
  pendingPlanLoads.set(key, pending);
  return pending;
};

export const useBusinessPlan = () => {
  const { user } = useAuth();
  const ownerId = user?.id || 'guest';
  const ownerRef = useRef(ownerId);
  ownerRef.current = ownerId;
  const [businessPlan, setBusinessPlan] = useState(() => createDefaultPlan(ownerId));
  const planRef = useRef(businessPlan);
  const syncedOwnerRef = useRef(null);
  const [loading, setLoading] = useState(Boolean(user));
  const [error, setError] = useState(null);

  const setCurrentPlan = useCallback((plan, syncedOwner = null) => {
    planRef.current = plan;
    syncedOwnerRef.current = syncedOwner;
    setBusinessPlan(plan);
  }, []);

  const fetchBusinessPlan = useCallback(async () => {
    if (!user?.id) {
      const plan = createDefaultPlan(ownerId);
      setCurrentPlan(plan);
      return plan;
    }

    setLoading(true);
    try {
      const plan = await loadOrCreatePlan(ownerId, user?.isWinazDemo);
      if (ownerRef.current === ownerId) {
        setCurrentPlan(plan, ownerId);
        setError(null);
      }
      return plan;
    } catch (requestError) {
      if (ownerRef.current === ownerId) setError(requestError.userMessage || requestError.message);
      throw requestError;
    } finally {
      if (ownerRef.current === ownerId) setLoading(false);
    }
  }, [ownerId, setCurrentPlan, user?.id, user?.isWinazDemo]);

  useEffect(() => {
    const initialPlan = createDefaultPlan(ownerId);
    setCurrentPlan(initialPlan);
    setError(null);
    if (!user?.id) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    loadOrCreatePlan(ownerId, user?.isWinazDemo)
      .then((plan) => {
        if (active) setCurrentPlan(plan, ownerId);
      })
      .catch((requestError) => {
        if (active) setError(requestError.userMessage || requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [ownerId, setCurrentPlan, user?.id, user?.isWinazDemo]);

  const createBusinessPlan = useCallback(async (planData = {}) => {
    if (!user?.id) throw new Error('Debes iniciar sesión para crear un plan');
    const plan = await businessPlanService.createBusinessPlan({
      ...planData,
      id: planData.id || `plan-${crypto.randomUUID()}`,
      name: planData.name || 'Mi plan estratégico',
      status: planData.status || 'draft'
    });
    accountDataStorage.setItem(ACTIVE_PLAN_KEY, plan.id);
    setCurrentPlan(plan, ownerId);
    setError(null);
    return plan;
  }, [ownerId, setCurrentPlan, user?.id]);

  const updateBusinessPlan = useCallback(async (updates = {}) => {
    const currentPlan = planRef.current;
    if (!user?.id) {
      const nextPlan = { ...currentPlan, ...updates };
      setCurrentPlan(nextPlan);
      return nextPlan;
    }
    if (!currentPlan?.id || syncedOwnerRef.current !== ownerId) {
      throw new Error('El plan todavía no está sincronizado con el servidor');
    }

    try {
      const updatedPlan = await businessPlanService.updateBusinessPlan(currentPlan.id, {
        ...updates,
        expectedUpdatedAt: currentPlan.updatedAt
      });
      setCurrentPlan(updatedPlan, ownerId);
      setError(null);
      return updatedPlan;
    } catch (requestError) {
      setError(requestError.userMessage || requestError.message);
      throw requestError;
    }
  }, [setCurrentPlan, user?.id]);

  const updateSection = useCallback(async (section, data) => {
    const currentSection = planRef.current[section];
    const nextSection = currentSection && typeof currentSection === 'object'
      ? { ...currentSection, ...data }
      : data;
    return updateBusinessPlan({ [section]: nextSection });
  }, [updateBusinessPlan]);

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
    const templateData = templateId === 'winaz-sample' ? WINAZ_SAMPLE_PLAN : {};
    return createBusinessPlan({
      ...templateData,
      ...planData,
      name: planData.name || templateData.name || template.name,
      description: planData.description || templateData.description || template.description,
      templateId
    });
  }, [createBusinessPlan]);

  const clearError = useCallback(() => setError(null), []);
  const sections = ['strategic', 'marketing', 'financial', 'hr', 'operations'];
  const completedSections = sections.filter((section) => hasPlanData(businessPlan[section])).length;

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
