import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/strategic/ProblemAnalysis.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Target,
  Lightbulb,
  TrendingUp,
  CheckCircle,
  Info,
  Save,
  ArrowRight,
  Book,
  Users,
  Zap
} from 'lucide-react';
import { useBusinessPlan } from '../../../hooks/useBusinessPlan';
import './ProblemAnalysis.css';
import { strategicService } from '../../../services/businessPlanService';
import { useAuth } from '../../../context/AuthContext';


const ProblemAnalysis = () => {
  const navigate = useNavigate();
  const { businessPlan, updateBusinessPlan } = useBusinessPlan();
  const { isAuthenticated } = useAuth();
  const storageKey = `strategyCom_problemAnalysis:${businessPlan?.id || 'guest'}`;
  const createEmptyFormData = () => ({
    problemDefinition: {
      mainFocus: '',
      centralHypothesis: '',
      supportingStudies: [{ author: '', studyName: '', year: '', relevance: '' }]
    },
    necessity: {
      expectedResults: '',
      similarSolutions: '',
      differentiation: '',
      proposalClarity: ''
    },
    opportunity: {
      needSegmentRelation: '',
      targetSegment: '',
      marketTiming: '',
      competitiveGap: ''
    },
    innovativeSolution: {
      proposalDescription: '',
      currentTrendsAlignment: '',
      environmentalAnalysis: '',
      innovationLevel: '',
      implementationFeasibility: ''
    }
  });
  const [formData, setFormData] = useState(createEmptyFormData);

  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');
  const [savedStatus, setSavedStatus] = useState('success');

  const normalizeFormData = (data = {}) => {
    const defaults = createEmptyFormData();
    const studies = Array.isArray(data.problemDefinition?.supportingStudies)
      && data.problemDefinition.supportingStudies.length > 0
      ? data.problemDefinition.supportingStudies.map((study) => ({
          author: study?.author || '',
          studyName: study?.studyName || '',
          year: study?.year || '',
          relevance: study?.relevance || ''
        }))
      : defaults.problemDefinition.supportingStudies;

    return {
      problemDefinition: {
        ...defaults.problemDefinition,
        ...data.problemDefinition,
        supportingStudies: studies
      },
      necessity: { ...defaults.necessity, ...data.necessity },
      opportunity: { ...defaults.opportunity, ...data.opportunity },
      innovativeSolution: { ...defaults.innovativeSolution, ...data.innovativeSolution }
    };
  };

  // Cargar datos existentes al montar el componente
  useEffect(() => {
    let active = true;
    const saved = accountDataStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (active) {
          setFormData(normalizeFormData(parsed));
          markCompletedSteps(parsed);
        }
      } catch {
        accountDataStorage.removeItem(storageKey);
      }
    }
    loadExistingData().catch(() => {});
    return () => { active = false; };
  }, [storageKey, isAuthenticated]);

  const loadExistingData = async () => {
    try {
      if (isAuthenticated && businessPlan?.id) {
        const existingData = await strategicService.getProblemAnalysis(businessPlan.id);
        if (existingData) {
          setFormData(normalizeFormData(existingData));
          // Marcar pasos completados basado en datos existentes
          markCompletedSteps(existingData);
        }
      }
    } catch (error) {
      console.error('Error cargando datos existentes:', error);
    }
  };

  const markCompletedSteps = (data) => {
    const completed = new Set();
    if (data.problemDefinition?.mainFocus) completed.add(0);
    if (data.necessity?.expectedResults) completed.add(1);
    if (data.opportunity?.needSegmentRelation) completed.add(2);
    if (data.innovativeSolution?.proposalDescription) completed.add(3);
    setCompletedSteps(completed);
  };

  const handleInputChange = (section, field, value, index = null) => {
    setFormData(prev => {
      const currentSection = prev[section];
      if (index !== null && Array.isArray(currentSection[field])) {
        return {
          ...prev,
          [section]: {
            ...currentSection,
            [field]: currentSection[field].map((item, itemIndex) => (
              itemIndex === index ? { ...item, ...value } : item
            ))
          }
        };
      }

      return {
        ...prev,
        [section]: { ...currentSection, [field]: value }
      };
    });

    // Limpiar errores cuando el usuario empiece a escribir
    if (errors[`${section}.${field}`]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[`${section}.${field}`];
        return newErrors;
      });
    }
  };

  const addSupportingStudy = () => {
    setFormData(prev => ({
      ...prev,
      problemDefinition: {
        ...prev.problemDefinition,
        supportingStudies: [
          ...prev.problemDefinition.supportingStudies,
          { author: '', studyName: '', year: '', relevance: '' }
        ]
      }
    }));
  };

  const removeSupportingStudy = (index) => {
    setFormData(prev => ({
      ...prev,
      problemDefinition: {
        ...prev.problemDefinition,
        supportingStudies: prev.problemDefinition.supportingStudies.filter((_, i) => i !== index)
      }
    }));
  };

  const getStepErrors = (step) => {
    const newErrors = {};
    
    switch (step) {
      case 0: // Problem Definition
        if (!formData.problemDefinition.mainFocus.trim()) {
          newErrors['problemDefinition.mainFocus'] = 'El foco principal es requerido';
        }
        if (!formData.problemDefinition.centralHypothesis.trim()) {
          newErrors['problemDefinition.centralHypothesis'] = 'La hipótesis central es requerida';
        }
        break;
      case 1: // Necessity
        if (!formData.necessity.expectedResults.trim()) {
          newErrors['necessity.expectedResults'] = 'Los resultados esperados son requeridos';
        }
        break;
      case 2: // Opportunity
        if (!formData.opportunity.needSegmentRelation.trim()) {
          newErrors['opportunity.needSegmentRelation'] = 'La relación necesidad-segmento es requerida';
        }
        break;
      case 3: // Innovative Solution
        if (!formData.innovativeSolution.proposalDescription.trim()) {
          newErrors['innovativeSolution.proposalDescription'] = 'La descripción de la propuesta es requerida';
        }
        break;
    }

    return newErrors;
  };

  const validateStep = (step) => {
    const newErrors = getStepErrors(step);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateAllSteps = () => {
    const allErrors = steps.reduce((combined, _, index) => ({
      ...combined,
      ...getStepErrors(index)
    }), {});
    setErrors(allErrors);
    return Object.keys(allErrors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCompletedSteps(prev => new Set([...prev, currentStep]));
      if (currentStep < 3) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handleSave = async ({ complete = false } = {}) => {
    if (complete ? !validateAllSteps() : !validateStep(currentStep)) return false;
    setIsLoading(true);
    try {
      const planId = businessPlan?.id || 'default-plan';
      const dataToSave = {
        businessPlanId: planId,
        ...formData,
        completedAt: complete ? new Date().toISOString() : null
      };

      accountDataStorage.setItem(storageKey, JSON.stringify(dataToSave));
      let savedToServer = false;
      if (isAuthenticated) {
        try {
          await strategicService.saveProblemAnalysis(dataToSave);
          savedToServer = true;
        } catch (error) {
          console.error('No se pudo sincronizar el análisis con el servidor:', error);
        }
      }
      await updateBusinessPlan({ problemAnalysis: dataToSave });
      if (savedToServer) {
        setSavedStatus('success');
        setSavedMessage('Análisis guardado y sincronizado');
      } else if (isAuthenticated) {
        setSavedStatus('warning');
        setSavedMessage('Se guardó localmente. No se pudo sincronizar con el servidor.');
      } else {
        setSavedStatus('success');
        setSavedMessage('Análisis guardado en este dispositivo');
      }
      window.setTimeout(() => setSavedMessage(''), 3000);
      if (complete) setCompletedSteps(new Set([0, 1, 2, 3]));
      return true;
    } catch (error) {
      console.error('Error guardando análisis:', error);
      setSavedStatus('error');
      setSavedMessage('No fue posible guardar. Revisa los datos e intenta nuevamente.');
      window.setTimeout(() => setSavedMessage(''), 4000);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const goToStep = (step) => {
    if (step > currentStep) {
      for (let index = 0; index < step; index += 1) {
        if (Object.keys(getStepErrors(index)).length > 0) {
          setErrors(getStepErrors(index));
          setCurrentStep(index);
          return;
        }
      }
    }
    setCurrentStep(step);
  };

  const downloadTemplate = () => {
    const content = [
      'ANÁLISIS DEL PROBLEMA',
      '',
      'Foco principal:',
      'Hipótesis central:',
      '',
      'Resultados esperados:',
      'Soluciones similares:',
      'Diferenciación:',
      '',
      'Segmento objetivo:',
      'Relación necesidad-segmento:',
      '',
      'Descripción de la solución:',
      'Tendencias actuales:',
      'Análisis del entorno:',
      'Nivel de innovación:',
      'Factibilidad de implementación:'
    ].join('\n');
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'plantilla-analisis-problema.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  const steps = [
    {
      title: 'Definir Problema',
      icon: AlertCircle,
      color: 'red',
      description: 'Establece el foco principal y la hipótesis central'
    },
    {
      title: 'Necesidad',
      icon: Target,
      color: 'blue',
      description: 'Identifica resultados esperados y diferenciación'
    },
    {
      title: 'Oportunidad',
      icon: TrendingUp,
      color: 'green',
      description: 'Analiza la relación entre necesidad, segmento y propuesta'
    },
    {
      title: 'Solución Innovadora',
      icon: Lightbulb,
      color: 'purple',
      description: 'Desarrolla una propuesta actualizada y fundamentada'
    }
  ];

  const necessityCompletedCount = [
    formData.necessity.expectedResults,
    formData.necessity.similarSolutions,
    formData.necessity.differentiation,
    formData.necessity.proposalClarity
  ].filter((value) => typeof value === 'string' && value.trim()).length;

  const getStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6">
              <div className="flex">
                <Info className="h-5 w-5 text-blue-400 mt-0.5" />
                <div className="ml-3">
                  <h4 className="text-sm font-medium text-blue-800">Guía para definir el problema</h4>
                  <p className="text-sm text-blue-700 mt-1">
                    Escoge un foco principal donde expongas el problema más relevante. Define cuál es la hipótesis central 
                    que generará tres definiciones validadas por estudios y datos relevantes.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Foco Principal del Problema *
              </label>
              <textarea
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors['problemDefinition.mainFocus'] ? 'border-red-500' : 'border-gray-300'
                }`}
                rows="4"
                placeholder="Describe cuál es el problema más relevante que tu emprendimiento busca resolver..."
                value={formData.problemDefinition.mainFocus}
                onChange={(e) => handleInputChange('problemDefinition', 'mainFocus', e.target.value)}
              />
              {errors['problemDefinition.mainFocus'] && (
                <p className="text-red-500 text-sm mt-1">{errors['problemDefinition.mainFocus']}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Hipótesis Central *
              </label>
              <textarea
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors['problemDefinition.centralHypothesis'] ? 'border-red-500' : 'border-gray-300'
                }`}
                rows="4"
                placeholder="Plantea la hipótesis central que sustenta tu identificación del problema..."
                value={formData.problemDefinition.centralHypothesis}
                onChange={(e) => handleInputChange('problemDefinition', 'centralHypothesis', e.target.value)}
              />
              {errors['problemDefinition.centralHypothesis'] && (
                <p className="text-red-500 text-sm mt-1">{errors['problemDefinition.centralHypothesis']}</p>
              )}
            </div>

            <div>
              <div className="flex justify-between items-center mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  Estudios y Datos de Respaldo
                </label>
                <button
                  type="button"
                  onClick={addSupportingStudy}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  + Agregar Estudio
                </button>
              </div>

              {formData.problemDefinition.supportingStudies.map((study, index) => (
                <div key={index} className="border rounded-lg p-4 mb-4 bg-gray-50">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Autor"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      value={study.author}
                      onChange={(e) => handleInputChange('problemDefinition', 'supportingStudies', { author: e.target.value }, index)}
                    />
                    <input
                      type="text"
                      placeholder="Nombre del Estudio"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      value={study.studyName}
                      onChange={(e) => handleInputChange('problemDefinition', 'supportingStudies', { studyName: e.target.value }, index)}
                    />
                    <input
                      type="text"
                      placeholder="Año"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      value={study.year}
                      onChange={(e) => handleInputChange('problemDefinition', 'supportingStudies', { year: e.target.value }, index)}
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Relevancia"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        value={study.relevance}
                        onChange={(e) => handleInputChange('problemDefinition', 'supportingStudies', { relevance: e.target.value }, index)}
                      />
                      {formData.problemDefinition.supportingStudies.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeSupportingStudy(index)}
                          className="study-remove-button"
                          aria-label={`Eliminar estudio ${index + 1}`}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            {necessityCompletedCount === 4 && (
              <section className="necessity-summary" aria-label="Resumen de la necesidad">
                <div className="necessity-summary-header">
                  <div>
                    <span className="necessity-summary-kicker">Sección completada</span>
                    <h3>Resumen de la necesidad</h3>
                  </div>
                  <CheckCircle className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="necessity-summary-grid">
                  <article>
                    <span>Resultados esperados</span>
                    <p>{formData.necessity.expectedResults}</p>
                  </article>
                  <article>
                    <span>Soluciones similares</span>
                    <p>{formData.necessity.similarSolutions}</p>
                  </article>
                  <article>
                    <span>Diferenciación</span>
                    <p>{formData.necessity.differentiation}</p>
                  </article>
                  <article>
                    <span>Claridad de la propuesta</span>
                    <p>{formData.necessity.proposalClarity}</p>
                  </article>
                </div>
              </section>
            )}
            <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-6">
              <div className="flex">
                <Target className="h-5 w-5 text-green-400 mt-0.5" />
                <div className="ml-3">
                  <h4 className="text-sm font-medium text-green-800">Definir la Necesidad</h4>
                  <p className="text-sm text-green-700 mt-1">
                    Obtén resultados que satisfagan el problema. Investiga soluciones similares y define la diferenciación 
                    para generar claridad en tu propuesta.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resultados Esperados *
              </label>
              <textarea
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors['necessity.expectedResults'] ? 'border-red-500' : 'border-gray-300'
                }`}
                rows="4"
                placeholder="Describe qué resultados esperas obtener que satisfagan el problema identificado..."
                value={formData.necessity.expectedResults}
                onChange={(e) => handleInputChange('necessity', 'expectedResults', e.target.value)}
              />
              {errors['necessity.expectedResults'] && (
                <p className="text-red-500 text-sm mt-1">{errors['necessity.expectedResults']}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Soluciones Similares Existentes
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="4"
                placeholder="Investiga y describe soluciones que se hayan presentado de manera similar a este problema..."
                value={formData.necessity.similarSolutions}
                onChange={(e) => handleInputChange('necessity', 'similarSolutions', e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Diferenciación de tu Propuesta
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="4"
                placeholder="Define con detalle la diferenciación de tu propuesta respecto a las soluciones existentes..."
                value={formData.necessity.differentiation}
                onChange={(e) => handleInputChange('necessity', 'differentiation', e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Claridad en la Propuesta
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="3"
                placeholder="Resume de manera clara y concisa cuál es tu propuesta de valor..."
                value={formData.necessity.proposalClarity}
                onChange={(e) => handleInputChange('necessity', 'proposalClarity', e.target.value)}
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
              <div className="flex">
                <TrendingUp className="h-5 w-5 text-yellow-400 mt-0.5" />
                <div className="ml-3">
                  <h4 className="text-sm font-medium text-yellow-800">Identificar la Oportunidad</h4>
                  <p className="text-sm text-yellow-700 mt-1">
                    La oportunidad es la relación entre la necesidad, el segmento objetivo y la propuesta presentada por tu proyecto.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Relación Necesidad-Segmento-Propuesta *
              </label>
              <textarea
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors['opportunity.needSegmentRelation'] ? 'border-red-500' : 'border-gray-300'
                }`}
                rows="4"
                placeholder="Explica cómo se relaciona la necesidad identificada con tu segmento objetivo y tu propuesta..."
                value={formData.opportunity.needSegmentRelation}
                onChange={(e) => handleInputChange('opportunity', 'needSegmentRelation', e.target.value)}
              />
              {errors['opportunity.needSegmentRelation'] && (
                <p className="text-red-500 text-sm mt-1">{errors['opportunity.needSegmentRelation']}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Segmento Objetivo
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="3"
                placeholder="Define claramente cuál es tu segmento objetivo y sus características..."
                value={formData.opportunity.targetSegment}
                onChange={(e) => handleInputChange('opportunity', 'targetSegment', e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Momento del Mercado
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="3"
                placeholder="Analiza por qué este es el momento adecuado para tu propuesta en el mercado..."
                value={formData.opportunity.marketTiming}
                onChange={(e) => handleInputChange('opportunity', 'marketTiming', e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Brecha Competitiva
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="3"
                placeholder="Identifica qué brecha en el mercado vas a cubrir que la competencia no está atendiendo..."
                value={formData.opportunity.competitiveGap}
                onChange={(e) => handleInputChange('opportunity', 'competitiveGap', e.target.value)}
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="bg-purple-50 border-l-4 border-purple-400 p-4 mb-6">
              <div className="flex">
                <Lightbulb className="h-5 w-5 text-purple-400 mt-0.5" />
                <div className="ml-3">
                  <h4 className="text-sm font-medium text-purple-800">Propuesta de Solución Innovadora</h4>
                  <p className="text-sm text-purple-700 mt-1">
                    Desarrolla una propuesta actualizada a los tiempos actuales, respaldada por un estudio y análisis del entorno.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descripción de la Propuesta *
              </label>
              <textarea
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors['innovativeSolution.proposalDescription'] ? 'border-red-500' : 'border-gray-300'
                }`}
                rows="4"
                placeholder="Describe detalladamente tu propuesta de solución innovadora..."
                value={formData.innovativeSolution.proposalDescription}
                onChange={(e) => handleInputChange('innovativeSolution', 'proposalDescription', e.target.value)}
              />
              {errors['innovativeSolution.proposalDescription'] && (
                <p className="text-red-500 text-sm mt-1">{errors['innovativeSolution.proposalDescription']}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Alineación con Tendencias Actuales
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="4"
                placeholder="Explica cómo tu propuesta se alinea con las tendencias y necesidades actuales del mercado..."
                value={formData.innovativeSolution.currentTrendsAlignment}
                onChange={(e) => handleInputChange('innovativeSolution', 'currentTrendsAlignment', e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Análisis del Entorno
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="4"
                placeholder="Realiza un análisis del entorno que sustenta la viabilidad de tu propuesta..."
                value={formData.innovativeSolution.environmentalAnalysis}
                onChange={(e) => handleInputChange('innovativeSolution', 'environmentalAnalysis', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nivel de Innovación
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={formData.innovativeSolution.innovationLevel}
                  onChange={(e) => handleInputChange('innovativeSolution', 'innovationLevel', e.target.value)}
                >
                  <option value="">Selecciona...</option>
                  <option value="incremental">Incremental</option>
                  <option value="sustancial">Sustancial</option>
                  <option value="radical">Radical</option>
                  <option value="disruptiva">Disruptiva</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Factibilidad de Implementación
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={formData.innovativeSolution.implementationFeasibility}
                  onChange={(e) => handleInputChange('innovativeSolution', 'implementationFeasibility', e.target.value)}
                >
                  <option value="">Selecciona...</option>
                  <option value="alta">Alta</option>
                  <option value="media">Media</option>
                  <option value="baja">Baja</option>
                </select>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="problem-analysis-container">
      {/* Header */}
      <div className="problem-analysis-header">
        <div className="header-content">
          <div className="p-2 bg-blue-100 rounded-lg">
            <AlertCircle className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Análisis del Problema</h1>
            <p className="text-gray-600 mt-1">Define y estructura el problema fundamental de tu emprendimiento</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="progress-bar">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = completedSteps.has(index);
            const isCurrent = currentStep === index;
            
            return (
              <React.Fragment key={index}>
                <button
                  type="button"
                  className={`progress-step progress-step-${step.color} ${isCurrent ? 'is-current' : ''} ${isCompleted ? 'is-completed' : ''}`}
                  onClick={() => goToStep(index)}
                  aria-current={isCurrent ? 'step' : undefined}
                >
                  <span className="progress-step-icon">
                    {isCompleted ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                  </span>
                  <div className="hidden md:block">
                    <h3>
                      {step.title}
                    </h3>
                    <p className="text-xs text-gray-600">{step.description}</p>
                  </div>
                </button>
                {index < steps.length - 1 && (
                  <ArrowRight className="h-4 w-4 text-gray-400 hidden lg:block" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {savedMessage && (
          <div className={`pa-save-status pa-save-status-${savedStatus}`} role="status" aria-live="polite">
            {savedMessage}
          </div>
        )}
        {/* Form Content */}
        <div className="form-content">
          <div className="form-container">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                {steps[currentStep].title}
              </h2>
              <p className="text-gray-600">{steps[currentStep].description}</p>
            </div>

            {getStepContent()}

            {/* Action Buttons */}
            <div className="action-buttons">
              <button
                onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                disabled={currentStep === 0}
                className="btn btn-secondary"
              >
                Anterior
              </button>

              <div className="flex gap-3">
                <button
                  onClick={handleSave}
                  disabled={isLoading}
                  className="btn btn-gray"
                >
                  <Save className="h-4 w-4" />
                  {isLoading ? 'Guardando...' : 'Guardar'}
                </button>

                {currentStep < 3 ? (
                  <button
                    onClick={handleNextStep}
                    className="btn btn-primary"
                  >
                    Siguiente
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      handleSave({ complete: true }).then((saved) => {
                        if (saved) setShowSuccess(true);
                      });
                    }}
                    disabled={isLoading}
                    className="btn btn-success"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Completar Análisis
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar with Guide */}
        <aside className="sidebar" aria-label="Guía colaborativa">
          <div className="guide-panel">
            <h3 className="guide-title">
              <Book className="h-5 w-5 text-blue-600" />
              Guía de Ayuda
            </h3>

            <div className="guide-current">
              <span>Paso {currentStep + 1} de {steps.length}</span>
              <h4>{steps[currentStep].title}</h4>
              <p>
                {currentStep === 0 && "Describe el problema desde la evidencia: quién lo vive, cuándo ocurre y qué consecuencias genera."}
                {currentStep === 1 && "Aclara qué resultado debes lograr, qué ya existe y qué hará diferente a tu propuesta."}
                {currentStep === 2 && "Conecta una necesidad concreta con un segmento definido y una propuesta que pueda generar valor."}
                {currentStep === 3 && "Explica por qué la solución es innovadora y qué permite que pueda implementarse."}
              </p>
            </div>

            <section className="guide-section" aria-labelledby="collaboration-checklist">
              <h4 id="collaboration-checklist" className="guide-section-title">
                <Zap className="h-4 w-4" />
                Antes de continuar
              </h4>
              <ul className="guide-checklist">
                <li>Incluye datos o ejemplos verificables.</li>
                <li>Evita afirmaciones generales sin evidencia.</li>
                <li>Explica el criterio con palabras simples.</li>
              </ul>
            </section>

            {necessityCompletedCount > 0 && currentStep === 1 && (
              <section className="guide-section guide-progress-detail" aria-label="Avance de la necesidad">
                <h4 className="guide-section-title">
                  <Users className="h-4 w-4" />
                  Necesidad en progreso
                </h4>
                <div className="guide-progress-label">
                  <span>{necessityCompletedCount} de 4 campos</span>
                  <strong>{Math.round((necessityCompletedCount / 4) * 100)}%</strong>
                </div>
                <div className="guide-progress-track">
                  <span style={{ width: `${(necessityCompletedCount / 4) * 100}%` }} />
                </div>
              </section>
            )}

            <section className="guide-section" aria-labelledby="analysis-progress">
              <h4 id="analysis-progress" className="guide-section-title">
                <Users className="h-4 w-4" />
                Progreso del análisis
              </h4>
              <div className="guide-progress-list">
                {steps.map((step, index) => (
                  <button
                    type="button"
                    key={step.title}
                    className={`guide-progress-item ${completedSteps.has(index) ? 'is-complete' : ''} ${currentStep === index ? 'is-active' : ''}`}
                    onClick={() => goToStep(index)}
                  >
                    {completedSteps.has(index) ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      <span className="guide-progress-dot" />
                    )}
                    <span>{step.title}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="guide-actions" aria-label="Acciones rápidas">
              <h4>Acciones rápidas</h4>
              <button type="button" onClick={() => navigate('/swot-analysis')}>
                Ver ejemplos de análisis
              </button>
              <button type="button" onClick={downloadTemplate}>
                Descargar plantilla
              </button>
              <button type="button" onClick={() => navigate('/about')}>
                Solicitar asesoría
              </button>
            </section>
          </div>
        </aside>
      </div>

      {/* Success Modal would go here */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 max-w-md mx-4">
            <div className="text-center">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                ¡Análisis del Problema Completado!
              </h3>
              <p className="text-gray-600 mb-6">
                Has definido exitosamente el problema fundamental de tu emprendimiento. 
                Ahora puedes continuar con el siguiente módulo del análisis estratégico.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => navigate('/canvas-method')}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
                >
                  Siguiente Módulo
                </button>
                <button
                  onClick={() => setShowSuccess(false)}
                  className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300"
                >
                  Revisar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProblemAnalysis;



