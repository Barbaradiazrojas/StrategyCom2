import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/marketing/DemandForecast.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { aiService } from '../../../services/aiService';
import { 
  TrendingUp, 
  Target, 
  Users, 
  DollarSign, 
  Activity,
  BarChart3,
  PieChart,
  ArrowUpRight,
  Sparkles,
  AlertCircle,
  RefreshCw,
  Download,
  Save,
  Eye,
  Calendar,
  Percent
} from 'lucide-react';
import './DemandForecast.css';

const DemandForecast = () => {
  const [selectedSegment, setSelectedSegment] = useState(null);
  const [segments, setSegments] = useState([]);
  const [segmentLoadError, setSegmentLoadError] = useState('');

  const [demographicData, setDemographicData] = useState({
    totalPopulation: 0,
    targetPopulation: 0,
    socioeconomicLevels: {},
    ageDistribution: {},
    geographicDistribution: {}
  });

  const [marketData, setMarketData] = useState({
    tam: { value: 0, description: '', growth: 0 },
    sam: { value: 0, description: '', growth: 0 },
    som: { value: 0, description: '', growth: 0 }
  });

  const [calculationAssumptions, setCalculationAssumptions] = useState({
    averagePurchaseValue: '50000',
    purchaseFrequency: '4',
    serviceableShare: '40',
    obtainableShare: '10'
  });
  const [editedAssumptions, setEditedAssumptions] = useState({});
  const [actionError, setActionError] = useState('');

  const [forecast, setForecast] = useState({
    year1: 0,
    year2: 0,
    year3: 0,
    year4: 0,
    year5: 0,
    growthRate: 15,
    confidence: 'low'
  });

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);

  const [activeView, setActiveView] = useState('overview');

  useEffect(() => {
    const savedSegments = accountDataStorage.getItem('marketSegments');
    let segmentsFromStorage = [];

    if (savedSegments) {
      try {
        const parsedSegments = JSON.parse(savedSegments);
        if (!Array.isArray(parsedSegments)) {
          throw new Error('El formato guardado de segmentos no es válido');
        }

        segmentsFromStorage = parsedSegments
          .filter(segment => segment && typeof segment.name === 'string' && segment.name.trim())
          .map((segment, index) => {
            const size = Number(segment.size);
            return {
              ...segment,
              id: segment.id ?? `saved-segment-${index}`,
              name: segment.name.trim(),
              description: typeof segment.description === 'string' ? segment.description : '',
              size: Number.isFinite(size) && size > 0 ? size : null,
              demographic: segment.demographic && typeof segment.demographic === 'object'
                ? segment.demographic
                : {},
              origin: 'saved-segment'
            };
          });
      } catch (error) {
        console.error('No se pudieron cargar los segmentos guardados:', error);
        setSegmentLoadError('No se pudieron leer los segmentos guardados. Revisa la información de Segmentación de Mercado.');
      }
    }

    if (segmentsFromStorage.length > 0) {
      setSegments(segmentsFromStorage);
      if (segmentsFromStorage.length === 1) setSelectedSegment(segmentsFromStorage[0]);
      return;
    }

    const savedProfile = accountDataStorage.getItem('marketSegmentation');
    if (!savedProfile) {
      setSegments([]);
      return;
    }

    try {
      const profile = JSON.parse(savedProfile);
      const savedProfileData = profile && typeof profile === 'object' ? profile : {};
      const profileFields = [
        ['País', savedProfileData.geographic?.pais],
        ['Ciudad', savedProfileData.geographic?.ciudad],
        ['Comuna', savedProfileData.geographic?.comuna],
        ['Edad', savedProfileData.demographic?.edad],
        ['Profesión', savedProfileData.demographic?.profesion],
        ['Situación laboral', savedProfileData.demographic?.trabajo],
        ['Estilo de vida', savedProfileData.psychographic?.estiloVida],
        ['Intereses', savedProfileData.psychographic?.interesesPasatiempos],
        ['Conducta de uso', savedProfileData.behavioral?.tasaUso]
      ].filter(([, value]) => typeof value === 'string' && value.trim());

      if (profileFields.length === 0) {
        setSegments([]);
        return;
      }

      const profileSegment = {
        id: 'saved-market-segmentation',
        name: 'Perfil guardado en Segmentación de Mercado',
        description: profileFields.map(([label, value]) => `${label}: ${value.trim()}`).join(' · '),
        demographic: {
          ...savedProfileData.geographic,
          ...savedProfileData.demographic,
          ...savedProfileData.psychographic,
          ...savedProfileData.behavioral
        },
        size: null,
        origin: 'saved-profile'
      };

      setSegments([profileSegment]);
      setSelectedSegment(profileSegment);
    } catch (error) {
      console.error('No se pudo cargar el perfil de segmentación guardado:', error);
      setSegmentLoadError('No se pudo leer el perfil guardado de Segmentación de Mercado.');
      setSegments([]);
    }
  }, []);

  const getValidatedAssumptions = (values) => {
    const parsedValues = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, Number(value)])
    );
    const hasEmptyValue = Object.values(values).some(value => value === '' || value === null || value === undefined);

    if (
      hasEmptyValue
      || !Number.isFinite(parsedValues.averagePurchaseValue)
      || parsedValues.averagePurchaseValue <= 0
      || !Number.isFinite(parsedValues.purchaseFrequency)
      || parsedValues.purchaseFrequency <= 0
      || !Number.isFinite(parsedValues.serviceableShare)
      || parsedValues.serviceableShare < 0
      || parsedValues.serviceableShare > 100
      || !Number.isFinite(parsedValues.obtainableShare)
      || parsedValues.obtainableShare < 0
      || parsedValues.obtainableShare > 100
    ) {
      throw new Error('Revisa los supuestos: ticket y frecuencia deben ser mayores que cero; SAM y SOM deben estar entre 0% y 100%.');
    }

    return parsedValues;
  };

  const handleSegmentSelect = (segment) => {
    if (selectedSegment?.id === segment.id) return;

    setSelectedSegment(segment);
    setAiResponse(null);
    setDemographicData({
      totalPopulation: 0,
      targetPopulation: 0,
      socioeconomicLevels: {},
      ageDistribution: {},
      geographicDistribution: {}
    });
    setMarketData({
      tam: { value: 0, description: '', growth: 0 },
      sam: { value: 0, description: '', growth: 0 },
      som: { value: 0, description: '', growth: 0 }
    });
    setForecast({
      year1: 0,
      year2: 0,
      year3: 0,
      year4: 0,
      year5: 0,
      growthRate: 15,
      confidence: 'low'
    });
    setActionError('');
  };

  const generateExploratoryEstimate = async () => {
    if (!selectedSegment) {
      setActionError('Define o selecciona un segmento antes de generar una estimación.');
      return;
    }

    let assumptions;
    try {
      assumptions = getValidatedAssumptions(calculationAssumptions);
    } catch (error) {
      setActionError(error.message);
      return;
    }

    setAiLoading(true);
    setActionError('');
    setAiResponse(null);

    try {
      const prompt = `Eres un asistente de planificación comercial. No tienes acceso a internet, al INE ni a bases de datos externas. No afirmes que consultaste fuentes ni inventes citas, enlaces o datos oficiales. Genera un escenario exploratorio, claramente estimativo, usando la información del segmento como contexto:

Segmento: ${selectedSegment.name}
Descripción: ${selectedSegment.description}
Características: ${JSON.stringify(selectedSegment.demographic)}

Proporciona hipótesis aproximadas, no cifras verificadas. Si falta información, dilo en "assumptions" y mantén baja la confianza. No incluyas una lista de fuentes. Los ceros del esquema solo muestran el formato: reemplázalos por estimaciones y haz que cada distribución porcentual sume aproximadamente 100. Responde ÚNICAMENTE con JSON válido:
{
  "totalPopulation": 0,
  "targetPopulation": 0,
  "socioeconomicLevels": {
    "ABC1": 0,
    "C2": 0,
    "C3": 0,
    "D": 0,
    "E": 0
  },
  "ageDistribution": {
    "18-24": 0,
    "25-34": 0,
    "35-44": 0,
    "45-54": 0,
    "55+": 0
  },
  "geographicDistribution": {
    "Metropolitana": 0,
    "Valparaíso": 0,
    "Biobío": 0,
    "Otras": 0
  },
  "growthRate": 0,
  "marketTrends": [],
  "assumptions": []
}`;

      const parsedData = await aiService.generateAnalysis('demand-forecast', prompt);
      if (!parsedData || typeof parsedData !== 'object' || Array.isArray(parsedData)) {
        throw new Error('La estimación recibida no tiene un formato válido. Intenta nuevamente.');
      }

      const totalPopulation = Number(parsedData.totalPopulation);
      const targetPopulation = Number(parsedData.targetPopulation);
      const growthRate = Number(parsedData.growthRate);
      const normalizeDistribution = (distribution, label) => {
        if (!distribution || typeof distribution !== 'object' || Array.isArray(distribution)) {
          throw new Error(`La estimación de ${label} no tiene un formato válido.`);
        }

        const entries = Object.entries(distribution).map(([name, percentage]) => [name, Number(percentage)]);
        const total = entries.reduce((sum, [, percentage]) => sum + percentage, 0);
        if (
          entries.length === 0
          || entries.some(([, percentage]) => !Number.isFinite(percentage) || percentage < 0 || percentage > 100)
          || Math.abs(total - 100) > 2
        ) {
          throw new Error(`La estimación de ${label} contiene porcentajes inválidos.`);
        }

        return Object.fromEntries(entries);
      };

      if (
        !Number.isFinite(totalPopulation)
        || totalPopulation <= 0
        || !Number.isFinite(targetPopulation)
        || targetPopulation <= 0
        || targetPopulation > totalPopulation
        || !Number.isFinite(growthRate)
        || growthRate < 0
        || growthRate > 100
      ) {
        throw new Error('La estimación recibida contiene valores numéricos inválidos. Intenta nuevamente.');
      }

      const estimate = {
        totalPopulation,
        targetPopulation,
        growthRate,
        socioeconomicLevels: normalizeDistribution(parsedData.socioeconomicLevels, 'nivel socioeconómico'),
        ageDistribution: normalizeDistribution(parsedData.ageDistribution, 'edad'),
        geographicDistribution: normalizeDistribution(parsedData.geographicDistribution, 'distribución geográfica')
      };

      setDemographicData(estimate);
      setAiResponse({
        marketTrends: Array.isArray(parsedData.marketTrends)
          ? parsedData.marketTrends.filter(item => typeof item === 'string')
          : [],
        assumptions: Array.isArray(parsedData.assumptions)
          ? parsedData.assumptions.filter(item => typeof item === 'string')
          : []
      });
      calculateMarketSizes(estimate, assumptions);
      setDemographicData(estimate);

    } catch (error) {
      setAiResponse(null);
      console.error('Error al generar la estimación exploratoria:', error);
      setActionError(error.userMessage || error.message || 'No se pudo generar la estimación. Intenta nuevamente.');
    } finally {
      setAiLoading(false);
    }
  };

  const calculateMarketSizes = (data, assumptions) => {
    const tamValue = data.targetPopulation
      * assumptions.averagePurchaseValue
      * assumptions.purchaseFrequency;
    const samValue = tamValue * assumptions.serviceableShare / 100;
    const somValue = samValue * assumptions.obtainableShare / 100;
    const growthRate = data.growthRate;

    if (![tamValue, samValue, somValue].every(Number.isFinite)) {
      throw new Error('Los supuestos producen un resultado fuera de rango. Ajusta los valores e intenta nuevamente.');
    }

    generateForecast(somValue, growthRate);
    setMarketData({
      tam: {
        value: tamValue,
        description: 'Mercado total calculado con población estimada y supuestos editables.',
        growth: growthRate
      },
      sam: {
        value: samValue,
        description: 'Mercado atendible según el porcentaje supuesto del TAM.',
        growth: growthRate
      },
      som: {
        value: somValue,
        description: 'Mercado obtenible según el porcentaje supuesto del SAM.',
        growth: growthRate
      }
    });
  };

  const generateForecast = (initialValue, growthRate) => {
    const projectedValues = [0, 1, 2, 3, 4].map(year => (
      initialValue * Math.pow(1 + growthRate / 100, year)
    ));
    if (!projectedValues.every(Number.isFinite)) {
      throw new Error('El pronóstico excede el rango calculable. Reduce el monto inicial o el crecimiento.');
    }

    setForecast({
      year1: projectedValues[0],
      year2: projectedValues[1],
      year3: projectedValues[2],
      year4: projectedValues[3],
      year5: projectedValues[4],
      growthRate: growthRate,
      confidence: 'low'
    });
  };

  const handleGrowthRateChange = (newRate) => {
    const rate = parseFloat(newRate);
    if (!isNaN(rate) && rate >= 0 && rate <= 100) {
      try {
        generateForecast(marketData.som.value, rate);
        setMarketData(previous => ({
          tam: { ...previous.tam, growth: rate },
          sam: { ...previous.sam, growth: rate },
          som: { ...previous.som, growth: rate }
        }));
        setActionError('');
      } catch (error) {
        setActionError(error.message);
      }
    }
  };

  const handleAssumptionChange = (field, value) => {
    const nextAssumptions = { ...calculationAssumptions, [field]: value };
    setCalculationAssumptions(nextAssumptions);
    setEditedAssumptions(previous => ({ ...previous, [field]: true }));

    if (aiResponse) {
      try {
        calculateMarketSizes(demographicData, getValidatedAssumptions(nextAssumptions));
        setActionError('');
      } catch (error) {
        setActionError(`${error.message} Los resultados visibles corresponden al último cálculo válido.`);
      }
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatNumber = (value) => {
    return new Intl.NumberFormat('es-CL').format(Math.round(value));
  };

  const assumptionFields = [
    { key: 'averagePurchaseValue', label: 'Ticket promedio por compra', suffix: 'CLP', min: 1, step: 1000 },
    { key: 'purchaseFrequency', label: 'Compras por cliente al año', suffix: 'veces', min: 0.1, step: 0.5 },
    { key: 'serviceableShare', label: 'Porción atendible del TAM', suffix: '%', min: 0, max: 100, step: 1 },
    { key: 'obtainableShare', label: 'Porción obtenible del SAM', suffix: '%', min: 0, max: 100, step: 1 }
  ];

  return (
    <div className="demand-forecast">
      {/* Header */}
      <div className="forecast-header">
        <div className="header-content">
          <div className="header-icon">
            <TrendingUp size={32} />
          </div>
          <div>
            <h1>Estimación de Demanda y Pronóstico de Ventas</h1>
            <p>Escenarios orientativos: no hay conexión automática con el INE</p>
          </div>
        </div>
        <div className="header-actions">
          <button className="action-button secondary">
            <Download size={18} />
            Exportar
          </button>
          <button className="action-button primary">
            <Save size={18} />
            Guardar
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="view-tabs">
        <button 
          className={`tab ${activeView === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveView('overview')}
        >
          <Eye size={18} />
          Vista General
        </button>
        <button 
          className={`tab ${activeView === 'tam-sam-som' ? 'active' : ''}`}
          onClick={() => setActiveView('tam-sam-som')}
        >
          <Target size={18} />
          TAM/SAM/SOM
        </button>
        <button 
          className={`tab ${activeView === 'forecast' ? 'active' : ''}`}
          onClick={() => setActiveView('forecast')}
        >
          <Calendar size={18} />
          Pronóstico 5 Años
        </button>
        <button 
          className={`tab ${activeView === 'demographics' ? 'active' : ''}`}
          onClick={() => setActiveView('demographics')}
        >
          <Users size={18} />
          Demografía estimada
        </button>
      </div>

      <div className={`provenance-banner ${aiResponse ? 'estimated' : 'unverified'}`} role="note">
        <AlertCircle size={20} />
        <div>
          <strong>{aiResponse ? 'Estimación generada por IA; no está validada' : 'No hay datos de mercado validados'}</strong>
          <p>
            Esta vista no consulta el INE ni otras fuentes. Contrasta las cifras manualmente antes de usarlas.
            {' '}
            <a href="https://www.ine.gob.cl/" target="_blank" rel="noreferrer">Consultar el sitio oficial del INE</a>
          </p>
        </div>
      </div>

      {/* Vista General */}
      {activeView === 'overview' && (
        <div className="overview-section">
          {/* Selector de Segmento */}
          <div className="card segment-selector">
            <div className="card-header">
              <h2>
                <Users size={24} />
                1. Selecciona un Segmento
              </h2>
            </div>
            <div className="card-content">
              {segmentLoadError && <p className="forecast-error" role="alert">{segmentLoadError}</p>}
              {segments.length > 0 ? (
                <div className="segments-grid">
                  {segments.map(segment => (
                    <button
                      type="button"
                      key={segment.id}
                      className={`segment-card ${selectedSegment?.id === segment.id ? 'selected' : ''}`}
                      aria-pressed={selectedSegment?.id === segment.id}
                      onClick={() => handleSegmentSelect(segment)}
                    >
                      <div className="segment-header">
                        <Target size={20} />
                        <h3>{segment.name}</h3>
                      </div>
                      <p>{segment.description || 'Sin descripción guardada.'}</p>
                      <div className="segment-meta">
                        {segment.size ? (
                          <span className="meta-item">
                            <Users size={14} />
                            Tamaño guardado: {formatNumber(segment.size)} personas; fuente no verificada
                          </span>
                        ) : (
                          <span className="provenance-tag">
                            {segment.origin === 'saved-profile'
                              ? 'Criterios ingresados por ti; tamaño aún no definido'
                              : 'Segmento guardado; tamaño y fuente no verificados'}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="segments-empty-state">
                  <p>No hay segmentos guardados ni ejemplos precargados.</p>
                  <p>Define primero los criterios de tu público objetivo para generar una estimación útil.</p>
                  <Link to="/segmentation" className="action-button primary">
                    Definir mi segmentación
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="card assumptions-section">
            <div className="card-header">
              <h2><Percent size={24} />Supuestos para el cálculo</h2>
            </div>
            <div className="card-content">
              <p className="info-text">
                Los valores iniciales son ejemplos editables, no datos observados del mercado. TAM = población objetivo estimada × ticket × frecuencia; SAM y SOM aplican los porcentajes indicados. Al modificarlos siguen siendo supuestos y no se validan automáticamente.
              </p>
              <div className="assumptions-grid">
                {assumptionFields.map(field => (
                  <label className="assumption-field" key={field.key}>
                    <span>{field.label}</span>
                    <div className="assumption-input">
                      <input
                        type="number"
                        min={field.min}
                        max={field.max}
                        step={field.step}
                        value={calculationAssumptions[field.key]}
                        onChange={(event) => handleAssumptionChange(field.key, event.target.value)}
                      />
                      <span>{field.suffix}</span>
                    </div>
                    <small>{editedAssumptions[field.key] ? 'Ingresado por ti · no verificado' : 'Ejemplo · no verificado'}</small>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="card ai-section">
            <div className="card-header">
              <h2>
                <Sparkles size={24} />
                Generar una estimación exploratoria con IA
              </h2>
            </div>
            <div className="card-content">
              <p className="info-text">
                La IA no consulta el INE ni fuentes externas. El resultado es una hipótesis aproximada basada en la descripción del segmento; no es una cifra oficial ni validada.
              </p>
              
              <button 
                className={`ai-button ${aiLoading ? 'loading' : ''}`}
                onClick={generateExploratoryEstimate}
                disabled={!selectedSegment || aiLoading}
              >
                {aiLoading ? (
                  <>
                    <RefreshCw size={20} className="spinning" />
                    Generando estimación orientativa...
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    Generar estimación
                  </>
                )}
              </button>

              {!selectedSegment && <p className="helper-text">Selecciona un perfil guardado o define tu segmentación para continuar.</p>}
              {actionError && <p className="forecast-error" role="alert">{actionError}</p>}
            </div>
          </div>

          {/* Métricas Rápidas */}
          {aiResponse && (
            <div className="metrics-grid">
              <div className="metric-card blue">
                <div className="metric-icon">
                  <Target size={28} />
                </div>
                <div className="metric-content">
                  <span className="metric-label">TAM (Mercado Total)</span>
                  <span className="metric-value">{formatCurrency(marketData.tam.value)}</span>
                  <span className="metric-trend positive">
                    <ArrowUpRight size={16} />
                    {marketData.tam.growth}% anual
                  </span>
                </div>
              </div>

              <div className="metric-card green">
                <div className="metric-icon">
                  <Activity size={28} />
                </div>
                <div className="metric-content">
                  <span className="metric-label">SAM (Mercado Alcanzable)</span>
                  <span className="metric-value">{formatCurrency(marketData.sam.value)}</span>
                  <span className="metric-trend positive">
                    <ArrowUpRight size={16} />
                    {marketData.sam.growth}% anual
                  </span>
                </div>
              </div>

              <div className="metric-card purple">
                <div className="metric-icon">
                  <DollarSign size={28} />
                </div>
                <div className="metric-content">
                  <span className="metric-label">SOM (Mercado Obtenible)</span>
                  <span className="metric-value">{formatCurrency(marketData.som.value)}</span>
                  <span className="metric-trend positive">
                    <ArrowUpRight size={16} />
                    {marketData.som.growth}% anual
                  </span>
                </div>
              </div>

              <div className="metric-card orange">
                <div className="metric-icon">
                  <Users size={28} />
                </div>
                <div className="metric-content">
                  <span className="metric-label">Población objetivo estimada</span>
                  <span className="metric-value">{formatNumber(demographicData.targetPopulation)}</span>
                  <span className="metric-trend neutral">
                    personas en Chile
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Vista TAM/SAM/SOM Detallada */}
      {activeView === 'tam-sam-som' && aiResponse && (
        <div className="tam-sam-som-section">
          <div className="market-funnel">
            <div className="funnel-stage tam-stage">
              <div className="stage-header">
                <Target size={32} />
                <h2>TAM - Total Addressable Market</h2>
              </div>
              <div className="stage-content">
                <div className="stage-value">{formatCurrency(marketData.tam.value)}</div>
                <p className="stage-description">{marketData.tam.description}</p>
                <div className="stage-details">
                  <div className="detail-item">
                    <span className="detail-label">Población total estimada:</span>
                    <span className="detail-value">{formatNumber(demographicData.totalPopulation)}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Crecimiento anual estimado:</span>
                    <span className="detail-value positive">{marketData.tam.growth}%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="funnel-arrow">↓</div>

            <div className="funnel-stage sam-stage">
              <div className="stage-header">
                <Activity size={32} />
                <h2>SAM - Serviceable Available Market</h2>
              </div>
              <div className="stage-content">
                <div className="stage-value">{formatCurrency(marketData.sam.value)}</div>
                <p className="stage-description">{marketData.sam.description}</p>
                <div className="stage-details">
                  <div className="detail-item">
                    <span className="detail-label">Supuesto del TAM:</span>
                    <span className="detail-value">{calculationAssumptions.serviceableShare}%</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Crecimiento anual estimado:</span>
                    <span className="detail-value positive">{marketData.sam.growth}%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="funnel-arrow">↓</div>

            <div className="funnel-stage som-stage">
              <div className="stage-header">
                <DollarSign size={32} />
                <h2>SOM - Serviceable Obtainable Market</h2>
              </div>
              <div className="stage-content">
                <div className="stage-value highlight">{formatCurrency(marketData.som.value)}</div>
                <p className="stage-description">{marketData.som.description}</p>
                <div className="stage-details">
                  <div className="detail-item">
                    <span className="detail-label">Supuesto del SAM:</span>
                    <span className="detail-value">{calculationAssumptions.obtainableShare}%</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Crecimiento anual estimado:</span>
                    <span className="detail-value positive">{marketData.som.growth}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Chart Visual */}
          <div className="card market-chart">
            <div className="card-header">
              <h2>
                <PieChart size={24} />
                Visualización del Mercado
              </h2>
            </div>
            <div className="card-content">
              <div className="chart-bars">
                <div className="chart-bar tam-bar">
                  <div className="bar-label">TAM</div>
                  <div className="bar-fill" style={{ width: '100%' }}>
                    <span>{formatCurrency(marketData.tam.value)}</span>
                  </div>
                </div>
                <div className="chart-bar sam-bar">
                  <div className="bar-label">SAM</div>
                  <div className="bar-fill" style={{ width: `${calculationAssumptions.serviceableShare}%` }}>
                    <span>{formatCurrency(marketData.sam.value)}</span>
                  </div>
                </div>
                <div className="chart-bar som-bar">
                  <div className="bar-label">SOM</div>
                  <div
                    className="bar-fill"
                    style={{
                      width: `${calculationAssumptions.serviceableShare * calculationAssumptions.obtainableShare / 100}%`
                    }}
                  >
                    <span>{formatCurrency(marketData.som.value)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vista Pronóstico 5 Años */}
      {activeView === 'forecast' && aiResponse && (
        <div className="forecast-section">
          <div className="card growth-controls">
            <div className="card-header">
              <h2>
                <Percent size={24} />
                Configurar Proyección
              </h2>
            </div>
            <div className="card-content">
              <div className="growth-input-group">
                <label>Tasa de Crecimiento Anual:</label>
                <div className="input-with-suffix">
                  <input 
                    type="number" 
                    value={forecast.growthRate}
                    onChange={(e) => handleGrowthRateChange(e.target.value)}
                    min="0"
                    max="100"
                    step="0.5"
                  />
                  <span className="suffix">%</span>
                </div>
                <small>Valor estimado inicial, editable y no validado.</small>
              </div>
            </div>
          </div>

          <div className="forecast-timeline">
            {[1, 2, 3, 4, 5].map(year => (
              <div key={year} className="forecast-year">
                <div className="year-header">
                  <Calendar size={20} />
                  <h3>Año {year}</h3>
                </div>
                <div className="year-value">
                  {formatCurrency(forecast[`year${year}`])}
                </div>
                <div className="year-growth">
                  {year > 1 && (
                    <span className="growth-indicator positive">
                      <ArrowUpRight size={16} />
                      +{forecast.growthRate}%
                    </span>
                  )}
                </div>
                <div className="year-bar">
                  <div 
                    className="bar-progress"
                    style={{ 
                      width: forecast.year5 > 0
                        ? `${(forecast[`year${year}`] / forecast.year5) * 100}%`
                        : '0%'
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="card forecast-summary">
            <div className="card-header">
              <h2>
                <BarChart3 size={24} />
                Resumen de Proyección
              </h2>
            </div>
            <div className="card-content">
              <div className="summary-grid">
                <div className="summary-item">
                  <span className="summary-label">Ingreso Inicial (Año 1)</span>
                  <span className="summary-value">{formatCurrency(forecast.year1)}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Ingreso Proyectado (Año 5)</span>
                  <span className="summary-value highlight">{formatCurrency(forecast.year5)}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Crecimiento Total</span>
                  <span className={`summary-value ${forecast.year1 > 0 ? 'positive' : ''}`}>
                    {forecast.year1 > 0
                      ? `${((forecast.year5 / forecast.year1 - 1) * 100).toFixed(1)}%`
                      : 'Sin base de ingresos'}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Nivel de Confianza</span>
                  <span className={`confidence-badge ${forecast.confidence}`}>
                    Bajo · estimación no validada
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vista de demografía estimada */}
      {activeView === 'demographics' && aiResponse && (
        <div className="demographics-section">
          <div className="demographics-grid">
            {/* Nivel Socioeconómico */}
            <div className="card demo-card">
              <div className="card-header">
                <h2>
                  <DollarSign size={24} />
                  Nivel socioeconómico estimado
                </h2>
              </div>
              <div className="card-content">
                <div className="demo-bars">
                  {Object.entries(demographicData.socioeconomicLevels).map(([level, percentage]) => (
                    <div key={level} className="demo-bar-item">
                      <div className="demo-bar-label">
                        <span>{level}</span>
                        <span>{percentage}%</span>
                      </div>
                      <div className="demo-bar-bg">
                        <div 
                          className="demo-bar-fill"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Distribución por Edad */}
            <div className="card demo-card">
              <div className="card-header">
                <h2>
                  <Users size={24} />
                  Distribución por edad estimada
                </h2>
              </div>
              <div className="card-content">
                <div className="demo-bars">
                  {Object.entries(demographicData.ageDistribution).map(([range, percentage]) => (
                    <div key={range} className="demo-bar-item">
                      <div className="demo-bar-label">
                        <span>{range} años</span>
                        <span>{percentage}%</span>
                      </div>
                      <div className="demo-bar-bg">
                        <div 
                          className="demo-bar-fill"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Distribución Geográfica */}
            <div className="card demo-card full-width">
              <div className="card-header">
                <h2>
                  <Activity size={24} />
                  Distribución geográfica estimada
                </h2>
              </div>
              <div className="card-content">
                <div className="geo-grid">
                  {Object.entries(demographicData.geographicDistribution).map(([region, percentage]) => (
                    <div key={region} className="geo-item">
                      <div className="geo-icon">📍</div>
                      <div className="geo-info">
                        <span className="geo-region">{region}</span>
                        <span className="geo-percentage">{percentage}%</span>
                      </div>
                      <div className="geo-bar">
                        <div 
                          className="geo-bar-fill"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {aiResponse.assumptions.length > 0 && (
            <div className="card assumptions-card">
              <div className="card-header">
                <h2>
                  <AlertCircle size={24} />
                  Supuestos y limitaciones
                </h2>
              </div>
              <div className="card-content">
                <ul>
                  {aiResponse.assumptions.map((assumption, index) => (
                    <li key={index}>{assumption}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {aiResponse.marketTrends.length > 0 && (
            <div className="card trends-card">
              <div className="card-header">
                <h2>
                  <TrendingUp size={24} />
                  Hipótesis de mercado generadas por IA
                </h2>
              </div>
              <div className="card-content">
                <p className="info-text">Son ideas para investigar, no tendencias verificadas ni datos de una fuente externa.</p>
                <div className="trends-grid">
                  {aiResponse.marketTrends.map((trend, index) => (
                    <div key={index} className="trend-item">
                      <ArrowUpRight size={20} />
                      <span>{trend}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mensaje inicial si no hay datos */}
      {!aiResponse && activeView !== 'overview' && (
        <div className="empty-state">
          <AlertCircle size={48} />
          <h3>No hay una estimación para mostrar</h3>
          <p>Primero selecciona un segmento y genera una estimación orientativa. Esta vista no dispone de datos oficiales validados.</p>
          <button 
            className="action-button primary"
            onClick={() => setActiveView('overview')}
          >
            Ir a Vista General
          </button>
        </div>
      )}
    </div>
  );
};

export default DemandForecast;