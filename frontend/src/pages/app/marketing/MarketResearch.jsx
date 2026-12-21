import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/marketing/MarketResearch.jsx
import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Save, 
  CheckCircle2,
  ChevronRight,
  AlertCircle,
  Users,
  Target,
  FileQuestion,
  Calculator,
  BarChart3,
  MessageSquare,
  TrendingUp,
  Info
} from 'lucide-react';
import './MarketResearch.css';

const qualitativeResearchPreset = {
  problem:
    'Existe una brecha importante en el acceso a servicios y apoyos para las personas con TEA en Chile, especialmente en educación, salud y empleo. Las familias son las principales responsables del cuidado y apoyo de los niños con TEA, lo que genera una gran carga emocional y económica.',
  objectives: {
    general:
      'Diseñar una mezcla de marketing para que permita a la empresa “Winaz” ser líder en ventas de juguetes educativos para padres de niños con TEA al finalizar el quinto año de operación en la comuna de Viña del Mar, Concón y Santiago.',
    specific: [
      'Categorizar los atributos más relevantes para la elaboración del portafolio de productos.',
      'Validar la importancia de herramientas que ayuden a disminuir la frustración de los padres de niños con TEA.',
      'Fijar los precios de los productos del portafolio.',
      'Establecer los dos canales de distribución más utilizados para el alcance de los clientes objetivos.'
    ]
  },
  hypothesis: {
    h0:
      'El Plan de Marketing NO permitirá a Winaz ser líder en ventas en la industria de juguetes para niños con TEA en Chile el quinto año de operación.',
    h1:
      'El Plan de Marketing permitirá a Winaz ser líder en ventas en la industria de juguetes para niños con TEA en Chile el quinto año de operación.'
  },
  researchDesign: {
    tipo: 'descriptivo',
    instrumentos: ['Entrevista a Expertos', 'Estudios Existentes']
  },
  sample: {
    poblacion: '9',
    tipo: 'finita',
    nivelConfianza: '95',
    errorMuestral: '5',
    desviacionEstandar: '0.5',
    tamanoMuestra: 9
  }
};

const qualitativeExperts = [
  ['Francesca Peirano', 'Psicopedagoga', 'Universidad Andres Bello', 'Tutora de una niña con TEA con mutismo'],
  ['Mauricio Hidalgo', 'Fonoaudiólogo', 'Universidad de Valparaíso', 'Apoyo a NNA con diagnóstico de Autismo'],
  ['Makarena Alcázar', 'Fonoaudióloga', 'Universidad Santo Tomas', 'Hospital Gustavo Fricke, área infantil'],
  ['Jayne Araya', 'Fonoaudióloga', 'Universidad Santo Tomas', 'Escuela Isabel Peña Morales'],
  ['Alondra Mella', 'Fonoaudióloga', 'Universidad de Valparaíso', 'Evaluación y terapia a niños con TEA'],
  ['Dayans Pacheco Alday', 'Educadora de Párvulos, mención TEL', 'Universidad de Viña del Mar', 'Docente del PIE'],
  ['Claudio Anabalon', 'Psicólogo', 'Universidad de Valparaíso', 'Psicólogo PIE'],
  ['Michelle Baeza Daroch', 'Terapeuta ocupacional', 'Universidad Andrés Bello', 'Escuela Naciones Unidas, PIE'],
  ['Andrea Nuñez', 'Pedagogía en Educación Diferencial', 'USEK', 'Escuela Naciones Unidas, PIE']
];

const MarketResearch = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // Tipo de investigación
  const [researchType, setResearchType] = useState('');

  // Paso 1: Problema de investigación
  const [problem, setProblem] = useState('');

  // Paso 2: Objetivos
  const [objectives, setObjectives] = useState({
    general: '',
    specific: ['', '', '', '']
  });

  // Paso 3: Hipótesis
  const [hypothesis, setHypothesis] = useState({
    h0: '',
    h1: ''
  });

  // Paso 4: Diseño de investigación
  const [researchDesign, setResearchDesign] = useState({
    tipo: '',
    instrumentos: []
  });

  // Paso 5: Muestra
  const [sample, setSample] = useState({
    poblacion: '',
    tipo: '', // finita o infinita
    nivelConfianza: '95',
    errorMuestral: '5',
    desviacionEstandar: '0.5',
    tamanoMuestra: 0
  });

  // Cargar datos guardados
  useEffect(() => {
    const savedData = accountDataStorage.getItem('marketResearch');
    if (savedData) {
      const data = JSON.parse(savedData);
      setResearchType(data.researchType || '');
      setProblem(data.problem || '');
      setObjectives(data.objectives || objectives);
      setHypothesis(data.hypothesis || hypothesis);
      setResearchDesign(data.researchDesign || researchDesign);
      setSample(data.sample || sample);
    }
  }, []);

  // Calcular tamaño de muestra
  useEffect(() => {
    calculateSampleSize();
  }, [sample.poblacion, sample.tipo, sample.nivelConfianza, sample.errorMuestral, sample.desviacionEstandar]);

  const calculateSampleSize = () => {
    const N = parseFloat(sample.poblacion) || 0;
    const z = sample.nivelConfianza === '95' ? 1.96 : sample.nivelConfianza === '90' ? 1.645 : 2.576;
    const e = parseFloat(sample.errorMuestral) / 100 || 0.05;
    const p = parseFloat(sample.desviacionEstandar) || 0.5;
    const q = 1 - p;

    let n = 0;
    
    if (sample.tipo === 'infinita' || N === 0) {
      // Fórmula para población infinita
      n = (z * z * p * q) / (e * e);
    } else if (sample.tipo === 'finita' && N > 0) {
      // Fórmula para población finita
      n = (N * z * z * p * q) / ((N - 1) * e * e + z * z * p * q);
    }

    setSample(prev => ({ ...prev, tamanoMuestra: Math.ceil(n) }));
  };

  const handleObjectiveChange = (index, value) => {
    const newSpecific = [...objectives.specific];
    newSpecific[index] = value;
    setObjectives(prev => ({ ...prev, specific: newSpecific }));
  };

  const handleInstrumentToggle = (instrument) => {
    const current = researchDesign.instrumentos;
    const updated = current.includes(instrument)
      ? current.filter(i => i !== instrument)
      : [...current, instrument];
    setResearchDesign(prev => ({ ...prev, instrumentos: updated }));
  };

  const handleResearchTypeChange = (type) => {
    setResearchType(type);
    if (type === 'cualitativa') {
      setProblem(qualitativeResearchPreset.problem);
      setObjectives(qualitativeResearchPreset.objectives);
      setHypothesis(qualitativeResearchPreset.hypothesis);
      setResearchDesign(qualitativeResearchPreset.researchDesign);
      setSample(qualitativeResearchPreset.sample);
      setErrors({});
      setCurrentStep(1);
      window.scrollTo(0, 0);
    }
  };

  const stepIsCompleted = (stepNumber) => {
    switch (stepNumber) {
      case 1:
        return Boolean(problem.trim());
      case 2:
        return Boolean(objectives.general.trim() && objectives.specific.some(obj => obj.trim()));
      case 3:
        return Boolean(hypothesis.h0.trim() && hypothesis.h1.trim());
      case 4:
        return Boolean(researchDesign.tipo && researchDesign.instrumentos.length > 0);
      case 5:
        return Boolean(sample.poblacion && sample.tipo);
      case 6:
        return researchDesign.instrumentos.length > 0;
      case 7:
        return Boolean(problem && objectives.general && hypothesis.h0 && hypothesis.h1);
      default:
        return false;
    }
  };

  const validateStep = (step) => {
    const newErrors = {};
    
    switch(step) {
      case 1:
        if (!problem.trim()) newErrors.problem = 'El problema de investigación es requerido';
        break;
      case 2:
        if (!objectives.general.trim()) newErrors.general = 'El objetivo general es requerido';
        if (objectives.specific.every(obj => !obj.trim())) {
          newErrors.specific = 'Debes definir al menos un objetivo específico';
        }
        break;
      case 3:
        if (!hypothesis.h0.trim()) newErrors.h0 = 'La hipótesis nula es requerida';
        if (!hypothesis.h1.trim()) newErrors.h1 = 'La hipótesis alternativa es requerida';
        break;
      case 4:
        if (!researchDesign.tipo) newErrors.tipo = 'Selecciona el tipo de investigación';
        if (researchDesign.instrumentos.length === 0) {
          newErrors.instrumentos = 'Selecciona al menos un instrumento';
        }
        break;
      case 5:
        if (!sample.poblacion || sample.poblacion <= 0) {
          newErrors.poblacion = 'Define el tamaño de la población';
        }
        if (!sample.tipo) newErrors.tipoMuestra = 'Selecciona el tipo de población';
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      if (currentStep < 7) {
        setCurrentStep(currentStep + 1);
        window.scrollTo(0, 0);
      }
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo(0, 0);
    }
  };

  const handleSave = () => {
    const dataToSave = {
      researchType,
      problem,
      objectives,
      hypothesis,
      researchDesign,
      sample,
      savedAt: new Date().toISOString()
    };
    accountDataStorage.setItem('marketResearch', JSON.stringify(dataToSave));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const steps = [
    { number: 1, title: 'Problema', icon: FileQuestion },
    { number: 2, title: 'Objetivos', icon: Target },
    { number: 3, title: 'Hipótesis', icon: AlertCircle },
    { number: 4, title: 'Diseño', icon: BarChart3 },
    { number: 5, title: 'Muestra', icon: Calculator },
    { number: 6, title: 'Encuesta', icon: MessageSquare },
    { number: 7, title: 'Análisis', icon: TrendingUp }
  ];

  return (
    <div className="market-research-container">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center space-x-3">
          <div className="icon-wrapper">
            <Search className="w-8 h-8 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Investigación de Mercado</h1>
            <p className="text-gray-600 mt-1">Diseña tu proceso de investigación paso a paso</p>
          </div>
        </div>
        
        <button onClick={handleSave} className="save-button">
          <Save className="w-5 h-5" />
          Guardar Investigación
        </button>
      </div>

      {/* Mensaje de guardado */}
      {saved && (
        <div className="success-message">
          <CheckCircle2 className="w-5 h-5" />
          <span>Investigación guardada exitosamente</span>
        </div>
      )}

      {/* Tipo de Investigación */}
      <div className="research-type-section">
        <h3 className="section-title">Tipo de Investigación</h3>
        <div className="research-type-grid">
          <div 
            className={`type-card ${researchType === 'cuantitativa' ? 'active' : ''}`}
            onClick={() => handleResearchTypeChange('cuantitativa')}
          >
            <Calculator className="w-8 h-8" />
            <h4>Investigación Cuantitativa</h4>
            <p>Datos numéricos, muestras grandes, análisis estadístico</p>
          </div>
          <div 
            className={`type-card ${researchType === 'cualitativa' ? 'active' : ''}`}
            onClick={() => handleResearchTypeChange('cualitativa')}
          >
            <MessageSquare className="w-8 h-8" />
            <h4>Investigación Cualitativa</h4>
            <p>Entrevistas, focus groups, análisis profundo</p>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="steps-container">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <div key={step.number} className="step-wrapper">
              <div 
                className={`step-item ${currentStep === step.number ? 'active' : ''} ${stepIsCompleted(step.number) ? 'completed' : ''}`}
                onClick={() => setCurrentStep(step.number)}
              >
                <div className="step-number">
                  {stepIsCompleted(step.number) ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : (
                    <Icon className="w-6 h-6" />
                  )}
                </div>
                <span className="step-title">{step.title}</span>
              </div>
              {index < steps.length - 1 && (
                <ChevronRight className="step-separator" />
              )}
            </div>
          );
        })}
      </div>

      {/* Step Content */}
      <div className="step-content">
        
        {/* PASO 1: Problema de Investigación */}
        {currentStep === 1 && (
          <div className="content-card">
            <div className="content-header">
              <FileQuestion className="w-6 h-6 text-indigo-600" />
              <h2>Paso 1: Problema de Investigación</h2>
            </div>
            <p className="content-description">
              Define claramente cuál es el problema o pregunta que deseas investigar
            </p>
            
            <div className="form-group">
              <label className="form-label">Problema de Investigación *</label>
              <textarea
                className={`form-textarea ${errors.problem ? 'error' : ''}`}
                rows="4"
                placeholder="Ej: ¿Cómo podemos diseñar una mezcla de marketing efectiva para posicionar nuestra empresa como líder en el mercado?"
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
              />
              {errors.problem && <span className="error-text">{errors.problem}</span>}
            </div>

            <div className="info-box">
              <Info className="w-5 h-5" />
              <div>
                <strong>Tip:</strong> Un buen problema de investigación debe ser específico, medible y relevante para tu negocio.
              </div>
            </div>
          </div>
        )}

        {/* PASO 2: Objetivos */}
        {currentStep === 2 && (
          <div className="content-card">
            <div className="content-header">
              <Target className="w-6 h-6 text-indigo-600" />
              <h2>Paso 2: Objetivos de Investigación</h2>
            </div>
            <p className="content-description">
              Establece qué quieres lograr con esta investigación
            </p>

            <div className="form-group">
              <label className="form-label">Objetivo General *</label>
              <textarea
                className={`form-textarea ${errors.general ? 'error' : ''}`}
                rows="3"
                placeholder="Ej: Diseñar una mezcla de marketing que permita a la empresa 'XXX' ser líder en ventas de XXX al finalizar el quinto año de operación en la ciudad/país XXX"
                value={objectives.general}
                onChange={(e) => setObjectives(prev => ({ ...prev, general: e.target.value }))}
              />
              {errors.general && <span className="error-text">{errors.general}</span>}
            </div>

            <div className="objectives-specific">
              <h3 className="subsection-title">Objetivos Específicos</h3>
              <p className="subsection-description">Se sugiere uno por variable operativa (Producto, Precio, Plaza, Promoción)</p>
              
              {objectives.specific.map((obj, index) => (
                <div key={index} className="form-group">
                  <label className="form-label">Objetivo Específico {index + 1}</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder={
                      index === 0 ? "Ej: Categorizar los atributos más relevantes para la elaboración del portafolio de productos" :
                      index === 1 ? "Ej: Determinar la frecuencia de compra de los productos del portafolio" :
                      index === 2 ? "Ej: Fijar los precios de los productos del portafolio" :
                      "Ej: Establecer los canales de distribución más utilizados"
                    }
                    value={obj}
                    onChange={(e) => handleObjectiveChange(index, e.target.value)}
                  />
                </div>
              ))}
              {errors.specific && <span className="error-text">{errors.specific}</span>}
            </div>
          </div>
        )}

        {/* PASO 3: Hipótesis */}
        {currentStep === 3 && (
          <div className="content-card">
            <div className="content-header">
              <AlertCircle className="w-6 h-6 text-indigo-600" />
              <h2>Paso 3: Plantear Hipótesis</h2>
            </div>
            <p className="content-description">
              Formula tus hipótesis nula (H0) y alternativa (H1)
            </p>

            <div className="hypothesis-grid">
              <div className="form-group">
                <label className="form-label hypothesis-h0">Hipótesis Nula (H0) *</label>
                <textarea
                  className={`form-textarea ${errors.h0 ? 'error' : ''}`}
                  rows="4"
                  placeholder="Ej: La mezcla de marketing aplicado por la empresa NO permitirá a la empresa 'XXX' ser líder en ventas de XXX al finalizar el quinto año"
                  value={hypothesis.h0}
                  onChange={(e) => setHypothesis(prev => ({ ...prev, h0: e.target.value }))}
                />
                {errors.h0 && <span className="error-text">{errors.h0}</span>}
              </div>

              <div className="form-group">
                <label className="form-label hypothesis-h1">Hipótesis Alternativa (H1) *</label>
                <textarea
                  className={`form-textarea ${errors.h1 ? 'error' : ''}`}
                  rows="4"
                  placeholder="Ej: La mezcla de marketing aplicado por la empresa SÍ permitirá a la empresa 'XXX' ser líder en ventas de XXX al finalizar el quinto año"
                  value={hypothesis.h1}
                  onChange={(e) => setHypothesis(prev => ({ ...prev, h1: e.target.value }))}
                />
                {errors.h1 && <span className="error-text">{errors.h1}</span>}
              </div>
            </div>

            <div className="info-box">
              <Info className="w-5 h-5" />
              <div>
                <strong>Recuerda:</strong> H0 plantea que NO hay efecto, mientras que H1 plantea que SÍ hay efecto.
              </div>
            </div>
          </div>
        )}

        {/* PASO 4: Diseño de Investigación */}
        {currentStep === 4 && (
          <div className="content-card">
            <div className="content-header">
              <BarChart3 className="w-6 h-6 text-indigo-600" />
              <h2>Paso 4: Diseño de Investigación</h2>
            </div>
            <p className="content-description">
              Selecciona el tipo y los instrumentos de investigación
            </p>

            <div className="form-group">
              <label className="form-label">Tipo de Diseño *</label>
              <div className="radio-group">
                <label className="radio-option">
                  <input
                    type="radio"
                    name="tipo"
                    value="exploratorio"
                    checked={researchDesign.tipo === 'exploratorio'}
                    onChange={(e) => setResearchDesign(prev => ({ ...prev, tipo: e.target.value }))}
                  />
                  <span>Exploratorio</span>
                </label>
                <label className="radio-option">
                  <input
                    type="radio"
                    name="tipo"
                    value="descriptivo"
                    checked={researchDesign.tipo === 'descriptivo'}
                    onChange={(e) => setResearchDesign(prev => ({ ...prev, tipo: e.target.value }))}
                  />
                  <span>Descriptivo</span>
                </label>
                <label className="radio-option">
                  <input
                    type="radio"
                    name="tipo"
                    value="causal"
                    checked={researchDesign.tipo === 'causal'}
                    onChange={(e) => setResearchDesign(prev => ({ ...prev, tipo: e.target.value }))}
                  />
                  <span>Causal</span>
                </label>
              </div>
              {errors.tipo && <span className="error-text">{errors.tipo}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Instrumentos de Investigación *</label>
              <div className="instruments-grid">
                {['Encuestas', 'Focus Group', 'Entrevista a Expertos', 'Observación', 'Estudios Existentes'].map(instrument => (
                  <label key={instrument} className="checkbox-card">
                    <input
                      type="checkbox"
                      checked={researchDesign.instrumentos.includes(instrument)}
                      onChange={() => handleInstrumentToggle(instrument)}
                    />
                    <span>{instrument}</span>
                  </label>
                ))}
              </div>
              {errors.instrumentos && <span className="error-text">{errors.instrumentos}</span>}
            </div>
          </div>
        )}

        {/* PASO 5: Establecer Muestra */}
        {currentStep === 5 && (
          <div className="content-card">
            <div className="content-header">
              <Calculator className="w-6 h-6 text-indigo-600" />
              <h2>Paso 5: Establecer Muestra</h2>
            </div>
            <p className="content-description">
              Calcula el tamaño de muestra necesario para tu investigación
            </p>

            <div className="sample-calculator">
              <div className="calculator-grid">
                <div className="form-group">
                  <label className="form-label">Tamaño de la Población (N) *</label>
                  <input
                    type="number"
                    className={`form-input ${errors.poblacion ? 'error' : ''}`}
                    placeholder="Ej: 10000"
                    value={sample.poblacion}
                    onChange={(e) => setSample(prev => ({ ...prev, poblacion: e.target.value }))}
                  />
                  {errors.poblacion && <span className="error-text">{errors.poblacion}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Tipo de Población *</label>
                  <select
                    className={`form-select ${errors.tipoMuestra ? 'error' : ''}`}
                    value={sample.tipo}
                    onChange={(e) => setSample(prev => ({ ...prev, tipo: e.target.value }))}
                  >
                    <option value="">Seleccionar...</option>
                    <option value="finita">Población Finita (N conocida)</option>
                    <option value="infinita">Población Infinita (N &gt; 100,000)</option>
                  </select>
                  {errors.tipoMuestra && <span className="error-text">{errors.tipoMuestra}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Nivel de Confianza</label>
                  <select
                    className="form-select"
                    value={sample.nivelConfianza}
                    onChange={(e) => setSample(prev => ({ ...prev, nivelConfianza: e.target.value }))}
                  >
                    <option value="90">90% (Z = 1.645)</option>
                    <option value="95">95% (Z = 1.96)</option>
                    <option value="99">99% (Z = 2.576)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Error Muestral (%)</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="5"
                    min="1"
                    max="10"
                    value={sample.errorMuestral}
                    onChange={(e) => setSample(prev => ({ ...prev, errorMuestral: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Desviación Estándar (p)</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="0.5"
                    step="0.01"
                    min="0"
                    max="1"
                    value={sample.desviacionEstandar}
                    onChange={(e) => setSample(prev => ({ ...prev, desviacionEstandar: e.target.value }))}
                  />
                </div>
              </div>

              {/* Resultado */}
              <div className="sample-result">
                <div className="result-icon">
                  <Users className="w-8 h-8" />
                </div>
                <div className="result-content">
                  <span className="result-label">Tamaño de Muestra Requerido</span>
                  <span className="result-value">{sample.tamanoMuestra.toLocaleString()}</span>
                  <span className="result-description">
                    {sample.tipo === 'finita' ? 'Población Finita' : 'Población Infinita'}
                  </span>
                </div>
              </div>

              {/* Fórmula */}
              <div className="formula-box">
                <h4>Fórmula Utilizada:</h4>
                {sample.tipo === 'finita' ? (
                  <div className="formula">
                    n = (N × Z² × p × q) / ((N-1) × e² + Z² × p × q)
                  </div>
                ) : (
                  <div className="formula">
                    n = (Z² × p × q) / e²
                  </div>
                )}
                <p className="formula-description">
                  Donde: N = Población, Z = Nivel de confianza, p = Desviación estándar, 
                  q = (1-p), e = Error muestral
                </p>
              </div>
            </div>
          </div>
        )}

        {/* PASO 6: Hacer Encuesta */}
        {currentStep === 6 && (
          <div className="content-card">
            <div className="content-header">
              <MessageSquare className="w-6 h-6 text-indigo-600" />
              <h2>Paso 6: Realizar Encuesta/Recolección de Datos</h2>
            </div>
            <p className="content-description">
              Ejecuta tu investigación utilizando los instrumentos seleccionados
            </p>

            <div className="checklist-section">
              <h3 className="subsection-title">Instrumentos Seleccionados:</h3>
              <div className="instruments-list">
                {researchDesign.instrumentos.length > 0 ? (
                  researchDesign.instrumentos.map(instrument => (
                    <div key={instrument} className="instrument-item">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      <span>{instrument}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500">Vuelve al Paso 4 para seleccionar instrumentos</p>
                )}
              </div>
            </div>

            {researchType === 'cualitativa' && (
              <>
                <div className="qualitative-details">
                  <h3 className="subsection-title">Entrevistas realizadas</h3>
                  <p className="subsection-description">
                    Se realizaron entrevistas a 9 especialistas de TEA en Viña del Mar y Santiago.
                  </p>
                  <div className="expert-table-wrap">
                    <table className="expert-table">
                      <thead>
                        <tr>
                          <th>Nombre</th>
                          <th>Profesión</th>
                          <th>Institución</th>
                          <th>Relación con el TEA</th>
                        </tr>
                      </thead>
                      <tbody>
                        {qualitativeExperts.map(([name, profession, institution, relation]) => (
                          <tr key={name}>
                            <td>{name}</td>
                            <td>{profession}</td>
                            <td>{institution}</td>
                            <td>{relation}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="qualitative-details">
                  <h3 className="subsection-title">Preguntas de la entrevista</h3>
                  <ol className="interview-questions">
                    <li>¿Cuáles son las principales barreras que enfrentan los niños con TEA en el desarrollo de su autonomía en distintos entornos?</li>
                    <li>¿Qué hace que las herramientas actuales sean efectivas para generar autonomía en los niños con TEA?</li>
                    <li>¿Existen tecnologías o innovaciones digitales que puedan integrarse en juguetes o herramientas educativas?</li>
                    <li>¿Con qué recursos pueden ser apoyados los padres para facilitar el desarrollo de la autonomía?</li>
                    <li>¿Qué aspectos de la frustración parental son más comunes y cómo puede abordarlos un modelo de negocios?</li>
                    <li>¿Consideras que los padres tienen las herramientas necesarias para generar autonomía?</li>
                    <li>¿Qué opinas respecto a la interacción entre autonomía y entorno social-educativo?</li>
                    <li>¿Qué valores podrían reforzarse para generar autonomía en los niños con TEA?</li>
                    <li>¿Qué disciplinas serían beneficiosas para integrar en un equipo de trabajo enfocado en autonomía?</li>
                    <li>¿Qué herramientas serían buenas para integrar en productos destinados a la autonomía?</li>
                  </ol>
                </div>
              </>
            )}

            <div className="info-box">
              <Info className="w-5 h-5" />
              <div>
                <strong>Recomendaciones:</strong>
                <ul>
                  <li>Realiza un piloto antes de la encuesta final</li>
                  <li>Asegúrate de alcanzar el tamaño de muestra calculado ({sample.tamanoMuestra} encuestas)</li>
                  <li>Documenta todo el proceso de recolección de datos</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* PASO 7: Analizar Datos */}
        {currentStep === 7 && (
          <div className="content-card">
            <div className="content-header">
              <TrendingUp className="w-6 h-6 text-indigo-600" />
              <h2>Paso 7: Análisis de Datos</h2>
            </div>
            <p className="content-description">
              Procesa y analiza los datos recolectados para obtener conclusiones
            </p>

            <div className="analysis-guide">
              <div className="analysis-step">
                <div className="step-badge">1</div>
                <div>
                  <h4>Limpieza de Datos</h4>
                  <p>Revisa y elimina datos inconsistentes o incompletos</p>
                </div>
              </div>

              <div className="analysis-step">
                <div className="step-badge">2</div>
                <div>
                  <h4>Análisis Estadístico</h4>
                  <p>Aplica estadística descriptiva e inferencial según tu tipo de investigación</p>
                </div>
              </div>

              <div className="analysis-step">
                <div className="step-badge">3</div>
                <div>
                  <h4>Validación de Hipótesis</h4>
                  <p>Determina si aceptas H0 o H1 basándote en los resultados</p>
                </div>
              </div>

              <div className="analysis-step">
                <div className="step-badge">4</div>
                <div>
                  <h4>Conclusiones</h4>
                  <p>Interpreta los resultados y genera recomendaciones accionables</p>
                </div>
              </div>
            </div>

            {researchType === 'cualitativa' && (
              <div className="qualitative-conclusions">
                <h3 className="subsection-title">Conclusiones de la investigación cualitativa</h3>
                <div className="conclusion-grid">
                  <div className="conclusion-item">
                    <h4>Barreras para la autonomía</h4>
                    <ul>
                      <li>Entornos inadecuados y escasez de adaptaciones.</li>
                      <li>Dificultades en vestirse, ir al baño y comunicar necesidades.</li>
                      <li>Discriminación, exclusión y sobreprotección parental.</li>
                      <li>Insuficiencia de recursos y redes de apoyo para las familias.</li>
                    </ul>
                  </div>
                  <div className="conclusion-item">
                    <h4>Herramientas efectivas</h4>
                    <ul>
                      <li>Herramientas adaptables a diferentes niveles de necesidad.</li>
                      <li>Tecnologías digitales y apoyo de profesionales especializados.</li>
                      <li>Apoyos visuales, auditivos y sensoriales con rutinas claras.</li>
                    </ul>
                  </div>
                  <div className="conclusion-item">
                    <h4>Apoyo a las familias</h4>
                    <ul>
                      <li>Educación sobre TEA y talleres prácticos.</li>
                      <li>Acompañamiento profesional y apoyo emocional.</li>
                      <li>Herramientas digitales para enseñar estrategias a los padres.</li>
                    </ul>
                  </div>
                  <div className="conclusion-item">
                    <h4>Equipo interdisciplinario recomendado</h4>
                    <ul>
                      <li>Terapeutas ocupacionales y fonoaudiólogos.</li>
                      <li>Psicólogos y educadores especializados.</li>
                      <li>Integración con el entorno social y educativo.</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            <div className="info-box success">
              <CheckCircle2 className="w-5 h-5" />
              <div>
                <strong>¡Proceso Completo!</strong> Has definido todos los pasos de tu investigación de mercado. 
                Ahora puedes ejecutarla y obtener insights valiosos para tu negocio.
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="step-navigation">
          <button 
            className="btn-secondary"
            onClick={handlePrevStep}
            disabled={currentStep === 1}
          >
            Anterior
          </button>
          
          <div className="step-indicator">
            Paso {currentStep} de 7
          </div>

          {currentStep < 7 ? (
            <button 
              className="btn-primary"
              onClick={handleNextStep}
            >
              Siguiente
            </button>
          ) : (
            <button 
              className="btn-success"
              onClick={handleSave}
            >
              <CheckCircle2 className="w-5 h-5" />
              Finalizar
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MarketResearch;