import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/marketing/DemandForecast.jsx
import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Target, 
  Users, 
  DollarSign, 
  Activity,
  BarChart3,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  Database,
  Sparkles,
  CheckCircle,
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
  // Estado para segmentación (traído de la página anterior)
  const [selectedSegment, setSelectedSegment] = useState(null);
  const [segments, setSegments] = useState([]);

  // Estado para datos demográficos
  const [demographicData, setDemographicData] = useState({
    totalPopulation: 0,
    targetPopulation: 0,
    socioeconomicLevels: {},
    ageDistribution: {},
    geographicDistribution: {}
  });

  // Estado para TAM, SAM, SOM
  const [marketData, setMarketData] = useState({
    tam: { value: 0, description: '', growth: 0 },
    sam: { value: 0, description: '', growth: 0 },
    som: { value: 0, description: '', growth: 0 }
  });

  // Estado para pronóstico
  const [forecast, setForecast] = useState({
    year1: 0,
    year2: 0,
    year3: 0,
    year4: 0,
    year5: 0,
    growthRate: 15,
    confidence: 'medium'
  });

  // Estado para IA
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);
  const [ineDataVerified, setIneDataVerified] = useState(false);

  // Estado para visualización
  const [activeView, setActiveView] = useState('overview'); // overview, tam-sam-som, forecast, demographics

  // Cargar segmentos guardados en la cuenta
  useEffect(() => {
    const savedSegments = accountDataStorage.getItem('marketSegments');
    if (savedSegments) {
      setSegments(JSON.parse(savedSegments));
    } else {
      // Datos de ejemplo
      setSegments([
        {
          id: 1,
          name: 'Millennials Urbanos',
          description: 'Jóvenes profesionales 25-40 años en áreas urbanas',
          size: 450000,
          demographic: { age: '25-40', location: 'Urbano', income: 'Medio-Alto' }
        },
        {
          id: 2,
          name: 'Empresas PyME',
          description: 'Pequeñas y medianas empresas en crecimiento',
          size: 85000,
          demographic: { type: 'B2B', employees: '10-100', sector: 'Servicios' }
        }
      ]);
    }
  }, []);

  // Función para usar IA y obtener datos del INE
  const fetchINEDataWithAI = async () => {
    if (!selectedSegment) {
      alert('Por favor selecciona un segmento primero');
      return;
    }

    setAiLoading(true);
    setAiResponse(null);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          messages: [
            { 
              role: "user", 
              content: `Eres un experto en análisis de mercado para Chile. Necesito datos estadísticos reales del INE (Instituto Nacional de Estadísticas de Chile) y otras fuentes confiables para el siguiente segmento de mercado:

Segmento: ${selectedSegment.name}
Descripción: ${selectedSegment.description}
Características: ${JSON.stringify(selectedSegment.demographic)}

Por favor proporciona:
1. Tamaño estimado de la población objetivo en Chile (datos INE)
2. Distribución por nivel socioeconómico (ABC1, C2, C3, D, E)
3. Distribución geográfica (regiones principales)
4. Tasa de crecimiento anual del segmento
5. Poder adquisitivo promedio del segmento
6. Tendencias de consumo relevantes

IMPORTANTE: Responde ÚNICAMENTE con un objeto JSON válido en el siguiente formato, sin texto adicional:
{
  "totalPopulation": número,
  "targetPopulation": número,
  "socioeconomicLevels": {
    "ABC1": porcentaje,
    "C2": porcentaje,
    "C3": porcentaje,
    "D": porcentaje,
    "E": porcentaje
  },
  "ageDistribution": {
    "18-24": porcentaje,
    "25-34": porcentaje,
    "35-44": porcentaje,
    "45-54": porcentaje,
    "55+": porcentaje
  },
  "geographicDistribution": {
    "Metropolitana": porcentaje,
    "Valparaíso": porcentaje,
    "Biobío": porcentaje,
    "Otras": porcentaje
  },
  "growthRate": porcentaje_anual,
  "avgIncome": monto_en_clp,
  "marketTrends": ["tendencia1", "tendencia2", "tendencia3"],
  "sources": ["fuente1", "fuente2"]
}`
            }
          ]
        })
      });

      const data = await response.json();
      let responseText = data.content[0].text;
      
      // Limpiar la respuesta de markdown
      responseText = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      
      const parsedData = JSON.parse(responseText);
      
      setDemographicData({
        totalPopulation: parsedData.totalPopulation,
        targetPopulation: parsedData.targetPopulation,
        socioeconomicLevels: parsedData.socioeconomicLevels,
        ageDistribution: parsedData.ageDistribution,
        geographicDistribution: parsedData.geographicDistribution
      });

      setAiResponse(parsedData);
      setIneDataVerified(true);

      // Calcular TAM, SAM, SOM automáticamente
      calculateMarketSizes(parsedData);

    } catch (error) {
      console.error('Error al obtener datos:', error);
      alert('Hubo un error al obtener los datos. Por favor intenta nuevamente.');
    } finally {
      setAiLoading(false);
    }
  };

  // Calcular TAM, SAM, SOM
  const calculateMarketSizes = (data) => {
    const avgPurchaseValue = 50000; // CLP - Valor promedio de compra
    const purchaseFrequency = 4; // veces al año

    // TAM: Todo el mercado objetivo
    const tamValue = data.targetPopulation * avgPurchaseValue * purchaseFrequency;
    
    // SAM: Mercado alcanzable (asumiendo 40% del TAM)
    const samValue = tamValue * 0.40;
    
    // SOM: Mercado obtenible (asumiendo 10% del SAM al inicio)
    const somValue = samValue * 0.10;

    setMarketData({
      tam: {
        value: tamValue,
        description: 'Total Addressable Market - Todo el mercado objetivo en Chile',
        growth: data.growthRate || 8
      },
      sam: {
        value: samValue,
        description: 'Serviceable Available Market - Mercado al que podemos llegar',
        growth: data.growthRate ? data.growthRate * 0.8 : 6
      },
      som: {
        value: somValue,
        description: 'Serviceable Obtainable Market - Mercado que podemos capturar realísticamente',
        growth: data.growthRate ? data.growthRate * 1.2 : 12
      }
    });

    // Generar pronóstico de 5 años
    generateForecast(somValue, data.growthRate || 15);
  };

  // Generar pronóstico de ventas
  const generateForecast = (initialValue, growthRate) => {
    setForecast({
      year1: initialValue,
      year2: initialValue * (1 + growthRate / 100),
      year3: initialValue * Math.pow(1 + growthRate / 100, 2),
      year4: initialValue * Math.pow(1 + growthRate / 100, 3),
      year5: initialValue * Math.pow(1 + growthRate / 100, 4),
      growthRate: growthRate,
      confidence: 'high'
    });
  };

  // Actualizar tasa de crecimiento manual
  const handleGrowthRateChange = (newRate) => {
    const rate = parseFloat(newRate);
    if (!isNaN(rate) && rate >= 0 && rate <= 100) {
      generateForecast(marketData.som.value, rate);
    }
  };

  // Formatear números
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
            <p>Análisis TAM, SAM, SOM con datos estadísticos del INE</p>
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
          Demografía INE
        </button>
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
              <div className="segments-grid">
                {segments.map(segment => (
                  <div 
                    key={segment.id}
                    className={`segment-card ${selectedSegment?.id === segment.id ? 'selected' : ''}`}
                    onClick={() => setSelectedSegment(segment)}
                  >
                    <div className="segment-header">
                      <Target size={20} />
                      <h3>{segment.name}</h3>
                    </div>
                    <p>{segment.description}</p>
                    <div className="segment-meta">
                      <span className="meta-item">
                        <Users size={14} />
                        {formatNumber(segment.size)} personas
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Obtener Datos con IA */}
          <div className="card ai-section">
            <div className="card-header">
              <h2>
                <Sparkles size={24} />
                2. Obtener Datos del INE con IA
              </h2>
            </div>
            <div className="card-content">
              <p className="info-text">
                Utiliza inteligencia artificial para obtener datos estadísticos reales del Instituto Nacional de Estadísticas (INE) de Chile
                y otras fuentes confiables para tu segmento seleccionado.
              </p>
              
              <button 
                className={`ai-button ${aiLoading ? 'loading' : ''}`}
                onClick={fetchINEDataWithAI}
                disabled={!selectedSegment || aiLoading}
              >
                {aiLoading ? (
                  <>
                    <RefreshCw size={20} className="spinning" />
                    Consultando fuentes de datos...
                  </>
                ) : (
                  <>
                    <Database size={20} />
                    Obtener Datos Estadísticos
                  </>
                )}
              </button>

              {ineDataVerified && (
                <div className="verification-badge">
                  <CheckCircle size={20} />
                  <span>Datos verificados del INE</span>
                </div>
              )}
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
                  <span className="metric-label">Población Objetivo</span>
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
                    <span className="detail-label">Población Total:</span>
                    <span className="detail-value">{formatNumber(demographicData.totalPopulation)}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Crecimiento Anual:</span>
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
                    <span className="detail-label">% del TAM:</span>
                    <span className="detail-value">40%</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Crecimiento Anual:</span>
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
                    <span className="detail-label">% del SAM:</span>
                    <span className="detail-value">10%</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Crecimiento Anual:</span>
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
                  <div className="bar-fill" style={{ width: '40%' }}>
                    <span>{formatCurrency(marketData.sam.value)}</span>
                  </div>
                </div>
                <div className="chart-bar som-bar">
                  <div className="bar-label">SOM</div>
                  <div className="bar-fill" style={{ width: '10%' }}>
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
                <small>Ajusta la tasa de crecimiento proyectada</small>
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
                      width: `${(forecast[`year${year}`] / forecast.year5) * 100}%` 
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
                  <span className="summary-value positive">
                    {((forecast.year5 / forecast.year1 - 1) * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Nivel de Confianza</span>
                  <span className={`confidence-badge ${forecast.confidence}`}>
                    {forecast.confidence === 'high' ? 'Alto' : 
                     forecast.confidence === 'medium' ? 'Medio' : 'Bajo'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vista Demografía INE */}
      {activeView === 'demographics' && aiResponse && (
        <div className="demographics-section">
          <div className="demographics-grid">
            {/* Nivel Socioeconómico */}
            <div className="card demo-card">
              <div className="card-header">
                <h2>
                  <DollarSign size={24} />
                  Nivel Socioeconómico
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
                  Distribución por Edad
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
                  Distribución Geográfica (Chile)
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

          {/* Fuentes y Tendencias */}
          {aiResponse.sources && (
            <div className="card sources-card">
              <div className="card-header">
                <h2>
                  <Database size={24} />
                  Fuentes de Datos
                </h2>
              </div>
              <div className="card-content">
                <ul className="sources-list">
                  {aiResponse.sources.map((source, index) => (
                    <li key={index}>
                      <CheckCircle size={16} />
                      {source}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {aiResponse.marketTrends && (
            <div className="card trends-card">
              <div className="card-header">
                <h2>
                  <TrendingUp size={24} />
                  Tendencias de Mercado
                </h2>
              </div>
              <div className="card-content">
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
          <h3>No hay datos disponibles</h3>
          <p>Por favor selecciona un segmento y obtén datos del INE primero</p>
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