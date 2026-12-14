import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/marketing/MarketingBudget.jsx
import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  PieChart, 
  BarChart3,
  Lightbulb,
  Plus,
  Trash2,
  Edit2,
  Save,
  Download,
  Calculator,
  AlertCircle,
  CheckCircle,
  Sparkles,
  RefreshCw,
  Eye,
  Target,
  Users
} from 'lucide-react';
import './MarketingBudget.css';

const MarketingBudget = () => {
  // Estado para información del negocio
  const [businessInfo, setBusinessInfo] = useState({
    industry: '',
    stage: 'startup', // startup, growth, mature
    annualRevenue: 0,
    targetMarket: ''
  });

  // Estado para líneas de presupuesto
  const [budgetItems, setBudgetItems] = useState([
    { id: 1, category: 'Branding', description: 'Branding / Manual de Marca', initialInvestment: 500000, year1: 0, year2: 0, year3: 0, year4: 0, year5: 0, isRecurring: false },
    { id: 2, category: 'Web', description: 'Diseño de Página Web - Dominio CL', initialInvestment: 375000, year1: 0, year2: 0, year3: 0, year4: 0, year5: 0, isRecurring: false },
    { id: 3, category: 'Web', description: 'Desarrollo Web', initialInvestment: 0, year1: 100000, year2: 1200000, year3: 1300000, year4: 1367000, year5: 1404400, isRecurring: true },
    { id: 4, category: 'Web', description: 'Mantención RRSS', initialInvestment: 748500, year1: 150000, year2: 600000, year3: 600000, year4: 375300, year5: 952200, isRecurring: true },
    { id: 5, category: 'Paid Ads', description: 'Google Ads', initialInvestment: 585000, year1: 120000, year2: 2400000, year3: 2500000, year4: 3174000, year5: 3438000, isRecurring: true },
    { id: 6, category: 'Paid Ads', description: 'Meta Ads (Facebook/Instagram)', initialInvestment: 450000, year1: 100000, year2: 1800000, year3: 2000000, year4: 2100000, year5: 2200000, isRecurring: true },
    { id: 7, category: 'Content', description: 'Marketing de Contenidos', initialInvestment: 200000, year1: 80000, year2: 400000, year3: 500000, year4: 600000, year5: 700000, isRecurring: true },
    { id: 8, category: 'Email', description: 'Email Marketing', initialInvestment: 150000, year1: 50000, year2: 200000, year3: 250000, year4: 300000, year5: 350000, isRecurring: true },
    { id: 9, category: 'SEO', description: 'SEO y Optimización', initialInvestment: 300000, year1: 100000, year2: 400000, year3: 500000, year4: 600000, year5: 700000, isRecurring: true },
  ]);

  // Estado para recomendaciones de IA
  const [aiRecommendations, setAiRecommendations] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Estado para vista activa
  const [activeView, setActiveView] = useState('budget'); // budget, analysis, recommendations

  // Estado para edición
  const [editMode, setEditMode] = useState(false);

  // Cargar datos de módulos anteriores
  useEffect(() => {
    loadPreviousData();
  }, []);

  const loadPreviousData = () => {
    // Intentar cargar datos de segmentación
    const savedSegments = accountDataStorage.getItem('marketSegments');
    if (savedSegments) {
      const segments = JSON.parse(savedSegments);
      if (segments.length > 0) {
        setBusinessInfo(prev => ({
          ...prev,
          targetMarket: segments[0].name
        }));
      }
    }

    // Intentar cargar datos de demanda
    const savedForecast = accountDataStorage.getItem('demandForecast');
    if (savedForecast) {
      const forecast = JSON.parse(savedForecast);
      if (forecast.som) {
        setBusinessInfo(prev => ({
          ...prev,
          annualRevenue: forecast.som
        }));
      }
    }
  };

  // Calcular totales
  const calculateTotals = () => {
    const totals = {
      initialInvestment: 0,
      year1: 0,
      year2: 0,
      year3: 0,
      year4: 0,
      year5: 0,
      total: 0
    };

    budgetItems.forEach(item => {
      totals.initialInvestment += item.initialInvestment || 0;
      totals.year1 += item.year1 || 0;
      totals.year2 += item.year2 || 0;
      totals.year3 += item.year3 || 0;
      totals.year4 += item.year4 || 0;
      totals.year5 += item.year5 || 0;
    });

    totals.total = totals.initialInvestment + totals.year1 + totals.year2 + totals.year3 + totals.year4 + totals.year5;

    return totals;
  };

  // Calcular distribución por categoría
  const getCategoryDistribution = () => {
    const distribution = {};
    
    budgetItems.forEach(item => {
      const total = (item.initialInvestment || 0) + (item.year1 || 0) + (item.year2 || 0) + 
                    (item.year3 || 0) + (item.year4 || 0) + (item.year5 || 0);
      
      if (distribution[item.category]) {
        distribution[item.category] += total;
      } else {
        distribution[item.category] = total;
      }
    });

    return Object.entries(distribution).map(([name, value]) => ({ name, value }));
  };

  // Obtener recomendaciones con IA
  const getAIRecommendations = async () => {
    setAiLoading(true);
    setAiRecommendations(null);

    try {
      const totals = calculateTotals();
      const categoryDist = getCategoryDistribution();

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2500,
          messages: [
            { 
              role: "user", 
              content: `Eres un experto en marketing digital y presupuestos de marketing. Analiza el siguiente presupuesto de marketing y proporciona recomendaciones estratégicas detalladas.

INFORMACIÓN DEL NEGOCIO:
- Industria: ${businessInfo.industry || 'No especificada'}
- Etapa: ${businessInfo.stage}
- Ingreso Anual Proyectado: ${formatCurrency(businessInfo.annualRevenue)}
- Mercado Objetivo: ${businessInfo.targetMarket || 'No especificado'}

PRESUPUESTO ACTUAL:
Inversión Inicial: ${formatCurrency(totals.initialInvestment)}
Año 1: ${formatCurrency(totals.year1)}
Año 2: ${formatCurrency(totals.year2)}
Año 3: ${formatCurrency(totals.year3)}
Año 4: ${formatCurrency(totals.year4)}
Año 5: ${formatCurrency(totals.year5)}
Total 5 años: ${formatCurrency(totals.total)}

DISTRIBUCIÓN POR CATEGORÍA:
${categoryDist.map(c => `${c.name}: ${formatCurrency(c.value)} (${((c.value / totals.total) * 100).toFixed(1)}%)`).join('\n')}

LÍNEAS DE PRESUPUESTO DETALLADAS:
${budgetItems.map(item => `- ${item.description}: Inicial ${formatCurrency(item.initialInvestment)}, Y1: ${formatCurrency(item.year1)}, Y2: ${formatCurrency(item.year2)}, Y3: ${formatCurrency(item.year3)}, Y4: ${formatCurrency(item.year4)}, Y5: ${formatCurrency(item.year5)}`).join('\n')}

Por favor proporciona:
1. Análisis del presupuesto actual (fortalezas y debilidades)
2. % de presupuesto recomendado sobre ingresos para esta industria/etapa
3. Distribución ideal por canal de marketing
4. 5 recomendaciones específicas para optimizar el presupuesto
5. Canales que están sub-invertidos o sobre-invertidos
6. Proyección de ROI esperado por canal
7. Prioridades de inversión para los próximos 12 meses

IMPORTANTE: Responde ÚNICAMENTE con un objeto JSON válido en el siguiente formato:
{
  "analysis": {
    "strengths": ["fortaleza1", "fortaleza2", "fortaleza3"],
    "weaknesses": ["debilidad1", "debilidad2", "debilidad3"],
    "overallScore": número_del_1_al_10
  },
  "recommendedBudgetPercent": número_porcentaje,
  "idealDistribution": {
    "Paid Ads": porcentaje,
    "Content": porcentaje,
    "SEO": porcentaje,
    "Web": porcentaje,
    "Branding": porcentaje,
    "Email": porcentaje,
    "Otros": porcentaje
  },
  "recommendations": [
    {
      "title": "Título corto",
      "description": "Descripción detallada",
      "priority": "high/medium/low",
      "impact": "Impacto esperado",
      "timeline": "Cuándo implementar"
    }
  ],
  "channelAnalysis": [
    {
      "channel": "Nombre del canal",
      "status": "underinvested/overinvested/optimal",
      "currentPercent": porcentaje,
      "recommendedPercent": porcentaje,
      "expectedROI": "ROI esperado"
    }
  ],
  "priorities12Months": [
    {
      "action": "Acción prioritaria",
      "budget": monto_sugerido,
      "reasoning": "Por qué es prioritario"
    }
  ],
  "industryBenchmarks": {
    "avgMarketingBudget": "% típico de la industria",
    "topChannels": ["canal1", "canal2", "canal3"],
    "emergingTrends": ["tendencia1", "tendencia2"]
  }
}`
            }
          ]
        })
      });

      const data = await response.json();
      let responseText = data.content[0].text;
      
      // Limpiar markdown
      responseText = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      
      const parsedRecommendations = JSON.parse(responseText);
      setAiRecommendations(parsedRecommendations);

    } catch (error) {
      console.error('Error al obtener recomendaciones:', error);
      alert('Hubo un error al obtener las recomendaciones. Por favor intenta nuevamente.');
    } finally {
      setAiLoading(false);
    }
  };

  // Agregar nueva línea de presupuesto
  const addBudgetItem = () => {
    const newItem = {
      id: Date.now(),
      category: 'Otros',
      description: 'Nueva línea de presupuesto',
      initialInvestment: 0,
      year1: 0,
      year2: 0,
      year3: 0,
      year4: 0,
      year5: 0,
      isRecurring: false
    };
    setBudgetItems([...budgetItems, newItem]);
  };

  // Eliminar línea de presupuesto
  const removeBudgetItem = (id) => {
    setBudgetItems(budgetItems.filter(item => item.id !== id));
  };

  // Actualizar valor de línea
  const updateBudgetItem = (id, field, value) => {
    setBudgetItems(budgetItems.map(item => 
      item.id === id ? { ...item, [field]: parseFloat(value) || 0 } : item
    ));
  };

  // Formatear moneda
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value || 0);
  };

  // Guardar presupuesto
  const saveBudget = () => {
    accountDataStorage.setItem('marketingBudget', JSON.stringify({
      businessInfo,
      budgetItems,
      totals: calculateTotals(),
      timestamp: new Date().toISOString()
    }));
    alert('Presupuesto guardado exitosamente');
  };

  const totals = calculateTotals();
  const categoryDistribution = getCategoryDistribution();

  return (
    <div className="marketing-budget">
      {/* Header */}
      <div className="budget-header">
        <div className="header-content">
          <div className="header-icon">
            <DollarSign size={32} />
          </div>
          <div>
            <h1>Presupuesto de Marketing</h1>
            <p>Planificación estratégica de inversión en marketing a 5 años</p>
          </div>
        </div>
        <div className="header-actions">
          <button className="action-button secondary" onClick={() => setEditMode(!editMode)}>
            {editMode ? <Save size={18} /> : <Edit2 size={18} />}
            {editMode ? 'Guardar' : 'Editar'}
          </button>
          <button className="action-button secondary">
            <Download size={18} />
            Exportar
          </button>
          <button className="action-button primary" onClick={saveBudget}>
            <Save size={18} />
            Guardar
          </button>
        </div>
      </div>

      {/* Tabs de Navegación */}
      <div className="view-tabs">
        <button 
          className={`tab ${activeView === 'budget' ? 'active' : ''}`}
          onClick={() => setActiveView('budget')}
        >
          <Calculator size={18} />
          Presupuesto
        </button>
        <button 
          className={`tab ${activeView === 'analysis' ? 'active' : ''}`}
          onClick={() => setActiveView('analysis')}
        >
          <PieChart size={18} />
          Análisis
        </button>
        <button 
          className={`tab ${activeView === 'recommendations' ? 'active' : ''}`}
          onClick={() => setActiveView('recommendations')}
        >
          <Lightbulb size={18} />
          Recomendaciones IA
        </button>
      </div>

      {/* Vista de Presupuesto */}
      {activeView === 'budget' && (
        <div className="budget-view">
          {/* Información del Negocio */}
          <div className="card business-info-card">
            <div className="card-header">
              <h2>
                <Target size={24} />
                Información del Negocio
              </h2>
            </div>
            <div className="card-content">
              <div className="business-info-grid">
                <div className="info-field">
                  <label>Industria</label>
                  <input 
                    type="text"
                    value={businessInfo.industry}
                    onChange={(e) => setBusinessInfo({...businessInfo, industry: e.target.value})}
                    placeholder="Ej: E-commerce, SaaS, Servicios"
                  />
                </div>
                <div className="info-field">
                  <label>Etapa del Negocio</label>
                  <select 
                    value={businessInfo.stage}
                    onChange={(e) => setBusinessInfo({...businessInfo, stage: e.target.value})}
                  >
                    <option value="startup">Startup (0-2 años)</option>
                    <option value="growth">Crecimiento (3-5 años)</option>
                    <option value="mature">Maduro (5+ años)</option>
                  </select>
                </div>
                <div className="info-field">
                  <label>Ingreso Anual Proyectado</label>
                  <input 
                    type="number"
                    value={businessInfo.annualRevenue}
                    onChange={(e) => setBusinessInfo({...businessInfo, annualRevenue: parseFloat(e.target.value) || 0})}
                    placeholder="0"
                  />
                </div>
                <div className="info-field">
                  <label>Mercado Objetivo</label>
                  <input 
                    type="text"
                    value={businessInfo.targetMarket}
                    onChange={(e) => setBusinessInfo({...businessInfo, targetMarket: e.target.value})}
                    placeholder="Descripción del mercado"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Tabla de Presupuesto */}
          <div className="card budget-table-card">
            <div className="card-header">
              <h2>
                <BarChart3 size={24} />
                Distribución del Presupuesto
              </h2>
              {editMode && (
                <button className="add-item-button" onClick={addBudgetItem}>
                  <Plus size={18} />
                  Agregar Línea
                </button>
              )}
            </div>
            <div className="card-content">
              <div className="budget-table-wrapper">
                <table className="budget-table">
                  <thead>
                    <tr>
                      <th>Categoría</th>
                      <th>Descripción</th>
                      <th>Inversión Inicial</th>
                      <th>Año 1</th>
                      <th>Año 2</th>
                      <th>Año 3</th>
                      <th>Año 4</th>
                      <th>Año 5</th>
                      {editMode && <th>Acciones</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {budgetItems.map(item => (
                      <tr key={item.id}>
                        <td>
                          {editMode ? (
                            <input 
                              type="text"
                              value={item.category}
                              onChange={(e) => updateBudgetItem(item.id, 'category', e.target.value)}
                              className="table-input small"
                            />
                          ) : (
                            <span className="category-badge">{item.category}</span>
                          )}
                        </td>
                        <td>
                          {editMode ? (
                            <input 
                              type="text"
                              value={item.description}
                              onChange={(e) => updateBudgetItem(item.id, 'description', e.target.value)}
                              className="table-input"
                            />
                          ) : (
                            item.description
                          )}
                        </td>
                        <td>
                          {editMode ? (
                            <input 
                              type="number"
                              value={item.initialInvestment}
                              onChange={(e) => updateBudgetItem(item.id, 'initialInvestment', e.target.value)}
                              className="table-input number"
                            />
                          ) : (
                            formatCurrency(item.initialInvestment)
                          )}
                        </td>
                        <td>
                          {editMode ? (
                            <input 
                              type="number"
                              value={item.year1}
                              onChange={(e) => updateBudgetItem(item.id, 'year1', e.target.value)}
                              className="table-input number"
                            />
                          ) : (
                            formatCurrency(item.year1)
                          )}
                        </td>
                        <td>
                          {editMode ? (
                            <input 
                              type="number"
                              value={item.year2}
                              onChange={(e) => updateBudgetItem(item.id, 'year2', e.target.value)}
                              className="table-input number"
                            />
                          ) : (
                            formatCurrency(item.year2)
                          )}
                        </td>
                        <td>
                          {editMode ? (
                            <input 
                              type="number"
                              value={item.year3}
                              onChange={(e) => updateBudgetItem(item.id, 'year3', e.target.value)}
                              className="table-input number"
                            />
                          ) : (
                            formatCurrency(item.year3)
                          )}
                        </td>
                        <td>
                          {editMode ? (
                            <input 
                              type="number"
                              value={item.year4}
                              onChange={(e) => updateBudgetItem(item.id, 'year4', e.target.value)}
                              className="table-input number"
                            />
                          ) : (
                            formatCurrency(item.year4)
                          )}
                        </td>
                        <td>
                          {editMode ? (
                            <input 
                              type="number"
                              value={item.year5}
                              onChange={(e) => updateBudgetItem(item.id, 'year5', e.target.value)}
                              className="table-input number"
                            />
                          ) : (
                            formatCurrency(item.year5)
                          )}
                        </td>
                        {editMode && (
                          <td>
                            <button 
                              className="delete-button"
                              onClick={() => removeBudgetItem(item.id)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                    {/* Fila de Totales */}
                    <tr className="totals-row">
                      <td colSpan="2"><strong>TOTAL</strong></td>
                      <td><strong>{formatCurrency(totals.initialInvestment)}</strong></td>
                      <td><strong>{formatCurrency(totals.year1)}</strong></td>
                      <td><strong>{formatCurrency(totals.year2)}</strong></td>
                      <td><strong>{formatCurrency(totals.year3)}</strong></td>
                      <td><strong>{formatCurrency(totals.year4)}</strong></td>
                      <td><strong>{formatCurrency(totals.year5)}</strong></td>
                      {editMode && <td></td>}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Resumen Rápido */}
          <div className="metrics-grid">
            <div className="metric-card blue">
              <div className="metric-icon">
                <DollarSign size={28} />
              </div>
              <div className="metric-content">
                <span className="metric-label">Inversión Inicial</span>
                <span className="metric-value">{formatCurrency(totals.initialInvestment)}</span>
              </div>
            </div>
            <div className="metric-card green">
              <div className="metric-icon">
                <TrendingUp size={28} />
              </div>
              <div className="metric-content">
                <span className="metric-label">Total 5 Años</span>
                <span className="metric-value">{formatCurrency(totals.total)}</span>
              </div>
            </div>
            <div className="metric-card purple">
              <div className="metric-icon">
                <Calculator size={28} />
              </div>
              <div className="metric-content">
                <span className="metric-label">Promedio Anual</span>
                <span className="metric-value">{formatCurrency((totals.year1 + totals.year2 + totals.year3 + totals.year4 + totals.year5) / 5)}</span>
              </div>
            </div>
            <div className="metric-card orange">
              <div className="metric-icon">
                <BarChart3 size={28} />
              </div>
              <div className="metric-content">
                <span className="metric-label">% sobre Ingresos</span>
                <span className="metric-value">
                  {businessInfo.annualRevenue > 0 
                    ? ((totals.total / (businessInfo.annualRevenue * 5)) * 100).toFixed(1) + '%'
                    : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vista de Análisis */}
      {activeView === 'analysis' && (
        <div className="analysis-view">
          <div className="analysis-grid">
            {/* Distribución por Categoría */}
            <div className="card distribution-card">
              <div className="card-header">
                <h2>
                  <PieChart size={24} />
                  Distribución por Categoría
                </h2>
              </div>
              <div className="card-content">
                <div className="distribution-bars">
                  {categoryDistribution.map(cat => {
                    const percentage = (cat.value / totals.total) * 100;
                    return (
                      <div key={cat.name} className="distribution-item">
                        <div className="distribution-label">
                          <span className="category-name">{cat.name}</span>
                          <span className="category-amount">{formatCurrency(cat.value)}</span>
                        </div>
                        <div className="distribution-bar-container">
                          <div 
                            className="distribution-bar-fill"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="distribution-percent">{percentage.toFixed(1)}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Evolución Anual */}
            <div className="card evolution-card">
              <div className="card-header">
                <h2>
                  <TrendingUp size={24} />
                  Evolución del Presupuesto
                </h2>
              </div>
              <div className="card-content">
                <div className="evolution-chart">
                  {[
                    { label: 'Inicial', value: totals.initialInvestment },
                    { label: 'Año 1', value: totals.year1 },
                    { label: 'Año 2', value: totals.year2 },
                    { label: 'Año 3', value: totals.year3 },
                    { label: 'Año 4', value: totals.year4 },
                    { label: 'Año 5', value: totals.year5 }
                  ].map((year, index) => {
                    const maxValue = Math.max(totals.initialInvestment, totals.year1, totals.year2, totals.year3, totals.year4, totals.year5);
                    const height = (year.value / maxValue) * 100;
                    return (
                      <div key={index} className="evolution-bar">
                        <div className="evolution-bar-container">
                          <div 
                            className="evolution-bar-fill"
                            style={{ height: `${height}%` }}
                            title={formatCurrency(year.value)}
                          />
                        </div>
                        <span className="evolution-label">{year.label}</span>
                        <span className="evolution-value">{formatCurrency(year.value)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Indicadores Clave */}
          <div className="card kpi-card">
            <div className="card-header">
              <h2>
                <BarChart3 size={24} />
                Indicadores Clave de Inversión
              </h2>
            </div>
            <div className="card-content">
              <div className="kpi-grid">
                <div className="kpi-item">
                  <span className="kpi-label">Mayor Inversión</span>
                  <span className="kpi-value">
                    {categoryDistribution.length > 0 
                      ? categoryDistribution.reduce((max, cat) => cat.value > max.value ? cat : max).name
                      : 'N/A'}
                  </span>
                </div>
                <div className="kpi-item">
                  <span className="kpi-label">Crecimiento Anual Promedio</span>
                  <span className="kpi-value">
                    {totals.year1 > 0 
                      ? (((totals.year5 / totals.year1) ** 0.2 - 1) * 100).toFixed(1) + '%'
                      : 'N/A'}
                  </span>
                </div>
                <div className="kpi-item">
                  <span className="kpi-label">Inversión Total vs Objetivo</span>
                  <span className="kpi-value">
                    {businessInfo.annualRevenue > 0
                      ? ((totals.total / (businessInfo.annualRevenue * 5)) * 100).toFixed(1) + '%'
                      : 'N/A'}
                  </span>
                </div>
                <div className="kpi-item">
                  <span className="kpi-label">Canales Activos</span>
                  <span className="kpi-value">{budgetItems.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vista de Recomendaciones IA */}
      {activeView === 'recommendations' && (
        <div className="recommendations-view">
          <div className="card ai-card">
            <div className="card-header">
              <h2>
                <Sparkles size={24} />
                Recomendaciones Inteligentes
              </h2>
            </div>
            <div className="card-content">
              <p className="ai-description">
                Obtén recomendaciones personalizadas basadas en tu industria, etapa del negocio y presupuesto actual.
                Nuestro análisis considera benchmarks de la industria y mejores prácticas.
              </p>
              
              <button 
                className={`ai-button ${aiLoading ? 'loading' : ''}`}
                onClick={getAIRecommendations}
                disabled={aiLoading}
              >
                {aiLoading ? (
                  <>
                    <RefreshCw size={20} className="spinning" />
                    Analizando presupuesto...
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    Obtener Recomendaciones con IA
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Resultados de IA */}
          {aiRecommendations && (
            <div className="ai-results">
              {/* Análisis General */}
              <div className="card analysis-summary-card">
                <div className="card-header">
                  <h2>
                    <Eye size={24} />
                    Análisis del Presupuesto
                  </h2>
                  <div className="score-badge">
                    Puntuación: {aiRecommendations.analysis.overallScore}/10
                  </div>
                </div>
                <div className="card-content">
                  <div className="analysis-columns">
                    <div className="analysis-column strengths">
                      <h3>
                        <CheckCircle size={20} />
                        Fortalezas
                      </h3>
                      <ul>
                        {aiRecommendations.analysis.strengths.map((strength, index) => (
                          <li key={index}>{strength}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="analysis-column weaknesses">
                      <h3>
                        <AlertCircle size={20} />
                        Áreas de Mejora
                      </h3>
                      <ul>
                        {aiRecommendations.analysis.weaknesses.map((weakness, index) => (
                          <li key={index}>{weakness}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recomendaciones Principales */}
              <div className="card recommendations-card">
                <div className="card-header">
                  <h2>
                    <Lightbulb size={24} />
                    Recomendaciones Estratégicas
                  </h2>
                </div>
                <div className="card-content">
                  <div className="recommendations-list">
                    {aiRecommendations.recommendations.map((rec, index) => (
                      <div key={index} className={`recommendation-item priority-${rec.priority}`}>
                        <div className="recommendation-header">
                          <h4>{rec.title}</h4>
                          <span className={`priority-badge ${rec.priority}`}>
                            {rec.priority === 'high' ? 'Alta Prioridad' : 
                             rec.priority === 'medium' ? 'Media Prioridad' : 'Baja Prioridad'}
                          </span>
                        </div>
                        <p className="recommendation-description">{rec.description}</p>
                        <div className="recommendation-footer">
                          <span className="recommendation-impact">
                            <TrendingUp size={16} />
                            {rec.impact}
                          </span>
                          <span className="recommendation-timeline">{rec.timeline}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Análisis por Canal */}
              <div className="card channel-analysis-card">
                <div className="card-header">
                  <h2>
                    <BarChart3 size={24} />
                    Análisis por Canal
                  </h2>
                </div>
                <div className="card-content">
                  <div className="channel-analysis-grid">
                    {aiRecommendations.channelAnalysis.map((channel, index) => (
                      <div key={index} className={`channel-item status-${channel.status}`}>
                        <h4>{channel.channel}</h4>
                        <div className="channel-status">
                          <span className={`status-badge ${channel.status}`}>
                            {channel.status === 'underinvested' ? 'Sub-invertido' :
                             channel.status === 'overinvested' ? 'Sobre-invertido' : 'Óptimo'}
                          </span>
                        </div>
                        <div className="channel-metrics">
                          <div className="channel-metric">
                            <span>Actual:</span>
                            <strong>{channel.currentPercent}%</strong>
                          </div>
                          <div className="channel-metric">
                            <span>Recomendado:</span>
                            <strong>{channel.recommendedPercent}%</strong>
                          </div>
                        </div>
                        <div className="channel-roi">
                          <span>ROI Esperado:</span>
                          <strong>{channel.expectedROI}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Prioridades 12 Meses */}
              <div className="card priorities-card">
                <div className="card-header">
                  <h2>
                    <Target size={24} />
                    Prioridades para los Próximos 12 Meses
                  </h2>
                </div>
                <div className="card-content">
                  <div className="priorities-list">
                    {aiRecommendations.priorities12Months.map((priority, index) => (
                      <div key={index} className="priority-item">
                        <div className="priority-number">{index + 1}</div>
                        <div className="priority-content">
                          <h4>{priority.action}</h4>
                          <p className="priority-reasoning">{priority.reasoning}</p>
                          <div className="priority-budget">
                            Presupuesto sugerido: <strong>{formatCurrency(priority.budget)}</strong>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Benchmarks de Industria */}
              {aiRecommendations.industryBenchmarks && (
                <div className="card benchmarks-card">
                  <div className="card-header">
                    <h2>
                      <Users size={24} />
                      Benchmarks de la Industria
                    </h2>
                  </div>
                  <div className="card-content">
                    <div className="benchmarks-grid">
                      <div className="benchmark-item">
                        <h4>Presupuesto Promedio</h4>
                        <p>{aiRecommendations.industryBenchmarks.avgMarketingBudget}</p>
                      </div>
                      <div className="benchmark-item">
                        <h4>Canales Principales</h4>
                        <ul>
                          {aiRecommendations.industryBenchmarks.topChannels.map((channel, index) => (
                            <li key={index}>{channel}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="benchmark-item">
                        <h4>Tendencias Emergentes</h4>
                        <ul>
                          {aiRecommendations.industryBenchmarks.emergingTrends.map((trend, index) => (
                            <li key={index}>{trend}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MarketingBudget;