// frontend/src/pages/app/marketing/MarketingMix.jsx
import React, { useState, useEffect } from 'react';
import { 
  Package,
  DollarSign,
  MapPin,
  Megaphone,
  Users,
  Settings,
  Award,
  Save,
  Sparkles,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Lightbulb,
  RefreshCw,
  Brain,
  Link2,
  BarChart3,
  Target,
  ShoppingCart,
  Truck,
  MessageSquare,
  Star
} from 'lucide-react';
import { useBusinessPlan } from '../../../hooks/useBusinessPlan';
import './MarketingMix.css';

const MarketingMix = () => {
  const { businessPlan, updateMarketingData, loading } = useBusinessPlan();

  // Las 7P del Marketing Mix (actualizado 2025)
  const marketingPElements = [
    {
      id: 'product',
      name: 'Producto',
      icon: Package,
      color: '#3B82F6',
      description: 'Características, beneficios y propuesta de valor del producto/servicio',
      fields: [
        { key: 'name', label: 'Nombre del Producto/Servicio', type: 'text', placeholder: 'Ej: App de gestión empresarial' },
        { key: 'features', label: 'Características Principales', type: 'textarea', placeholder: 'Lista las características clave...' },
        { key: 'benefits', label: 'Beneficios para el Cliente', type: 'textarea', placeholder: 'Qué problemas resuelve...' },
        { key: 'differentiation', label: 'Diferenciación', type: 'textarea', placeholder: 'Qué te hace único...' },
        { key: 'lifecycle', label: 'Etapa del Ciclo de Vida', type: 'select', options: ['Introducción', 'Crecimiento', 'Madurez', 'Declive'] },
        { key: 'quality', label: 'Nivel de Calidad', type: 'select', options: ['Premium', 'Media-Alta', 'Media', 'Económica'] }
      ]
    },
    {
      id: 'price',
      name: 'Precio',
      icon: DollarSign,
      color: '#10B981',
      description: 'Estrategia de precios, modelos de negocio y valor percibido',
      fields: [
        { key: 'strategy', label: 'Estrategia de Pricing', type: 'select', options: ['Penetración', 'Descremado', 'Competitiva', 'Valor', 'Freemium', 'Suscripción', 'Dinámica'] },
        { key: 'basePrice', label: 'Precio Base', type: 'text', placeholder: 'Ej: $99/mes' },
        { key: 'positioning', label: 'Posicionamiento de Precio', type: 'select', options: ['Premium', 'Medio-Alto', 'Medio', 'Económico', 'Low-Cost'] },
        { key: 'model', label: 'Modelo de Negocio', type: 'select', options: ['One-time', 'Suscripción', 'Freemium', 'Marketplace', 'Pay-per-use', 'Licencia'] },
        { key: 'discounts', label: 'Descuentos y Promociones', type: 'textarea', placeholder: 'Describe tu estrategia de descuentos...' },
        { key: 'paymentMethods', label: 'Métodos de Pago', type: 'textarea', placeholder: 'Tarjetas, transferencias, cripto, etc.' }
      ]
    },
    {
      id: 'place',
      name: 'Plaza/Distribución',
      icon: MapPin,
      color: '#8B5CF6',
      description: 'Canales de distribución, logística y presencia omnicanal',
      fields: [
        { key: 'channels', label: 'Canales de Distribución', type: 'textarea', placeholder: 'Online, físico, marketplaces, partners...' },
        { key: 'strategy', label: 'Estrategia de Distribución', type: 'select', options: ['Directa', 'Indirecta', 'Mixta', 'Omnicanal', 'E-commerce only', 'Marketplace'] },
        { key: 'coverage', label: 'Cobertura Geográfica', type: 'text', placeholder: 'Local, regional, nacional, internacional' },
        { key: 'logistics', label: 'Logística y Entrega', type: 'textarea', placeholder: 'Tiempos de entrega, costos, partners...' },
        { key: 'inventory', label: 'Gestión de Inventario', type: 'select', options: ['Just-in-time', 'Stock permanente', 'Dropshipping', 'Pre-orden', 'Digital (sin inventario)'] },
        { key: 'ecommerce', label: 'Presencia E-commerce', type: 'textarea', placeholder: 'Website, apps, marketplaces...' }
      ]
    },
    {
      id: 'promotion',
      name: 'Promoción',
      icon: Megaphone,
      color: '#F59E0B',
      description: 'Marketing digital, comunicación y estrategias promocionales 2025',
      fields: [
        { key: 'digitalMarketing', label: 'Marketing Digital', type: 'textarea', placeholder: 'SEO, SEM, Social Media, Email, Influencers...' },
        { key: 'contentStrategy', label: 'Estrategia de Contenido', type: 'textarea', placeholder: 'Blog, videos, podcasts, webinars...' },
        { key: 'socialMedia', label: 'Redes Sociales', type: 'textarea', placeholder: 'Instagram, TikTok, LinkedIn, Twitter/X...' },
        { key: 'advertising', label: 'Publicidad Pagada', type: 'textarea', placeholder: 'Google Ads, Meta Ads, programmatic...' },
        { key: 'pr', label: 'Relaciones Públicas', type: 'textarea', placeholder: 'PR, prensa, eventos, partnerships...' },
        { key: 'budget', label: 'Presupuesto Marketing', type: 'text', placeholder: 'Mensual o anual' },
        { key: 'kpis', label: 'KPIs de Marketing', type: 'textarea', placeholder: 'CAC, ROAS, engagement, conversión...' }
      ]
    },
    {
      id: 'people',
      name: 'Personas',
      icon: Users,
      color: '#EF4444',
      description: 'Equipo, cultura organizacional y experiencia del cliente',
      fields: [
        { key: 'team', label: 'Estructura del Equipo', type: 'textarea', placeholder: 'Roles clave, tamaño del equipo...' },
        { key: 'culture', label: 'Cultura Organizacional', type: 'textarea', placeholder: 'Valores, misión, ambiente de trabajo...' },
        { key: 'training', label: 'Capacitación', type: 'textarea', placeholder: 'Programas de formación, desarrollo...' },
        { key: 'customerService', label: 'Servicio al Cliente', type: 'textarea', placeholder: 'Canales de soporte, SLAs, chatbots...' },
        { key: 'employeeAdvocacy', label: 'Employee Advocacy', type: 'textarea', placeholder: 'Cómo los empleados promueven la marca...' },
        { key: 'leadership', label: 'Liderazgo', type: 'textarea', placeholder: 'Estilo de liderazgo, toma de decisiones...' }
      ]
    },
    {
      id: 'process',
      name: 'Procesos',
      icon: Settings,
      color: '#06B6D4',
      description: 'Customer journey, automatización y optimización de procesos',
      fields: [
        { key: 'customerJourney', label: 'Customer Journey', type: 'textarea', placeholder: 'Awareness → Consideration → Purchase → Retention...' },
        { key: 'automation', label: 'Automatización', type: 'textarea', placeholder: 'CRM, marketing automation, workflows...' },
        { key: 'crm', label: 'Sistema CRM', type: 'text', placeholder: 'Salesforce, HubSpot, etc.' },
        { key: 'sales', label: 'Proceso de Ventas', type: 'textarea', placeholder: 'Etapas del funnel, duración, conversión...' },
        { key: 'onboarding', label: 'Onboarding de Clientes', type: 'textarea', placeholder: 'Cómo incorporas nuevos clientes...' },
        { key: 'optimization', label: 'Optimización Continua', type: 'textarea', placeholder: 'A/B testing, analytics, mejoras...' }
      ]
    },
    {
      id: 'physical',
      name: 'Evidencia Física',
      icon: Award,
      color: '#EC4899',
      description: 'Branding, packaging, presencia digital y experiencia tangible',
      fields: [
        { key: 'branding', label: 'Identidad de Marca', type: 'textarea', placeholder: 'Logo, colores, tipografía, tono...' },
        { key: 'packaging', label: 'Packaging', type: 'textarea', placeholder: 'Diseño, materiales, sustentabilidad...' },
        { key: 'website', label: 'Presencia Web', type: 'textarea', placeholder: 'Website, UX/UI, performance...' },
        { key: 'physicalSpaces', label: 'Espacios Físicos', type: 'textarea', placeholder: 'Oficinas, tiendas, showrooms...' },
        { key: 'materials', label: 'Materiales de Marketing', type: 'textarea', placeholder: 'Brochures, presentaciones, demos...' },
        { key: 'digitalAssets', label: 'Assets Digitales', type: 'textarea', placeholder: 'Imágenes, videos, templates...' }
      ]
    }
  ];

  const [formData, setFormData] = useState({});
  const [currentTab, setCurrentTab] = useState('product');
  const [completionStatus, setCompletionStatus] = useState({});
  
  // AI Analysis
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState(null);
  const [linkedData, setLinkedData] = useState({
    positioning: null,
    segmentation: null,
    swot: null
  });

  // Cargar datos guardados
  useEffect(() => {
    if (businessPlan?.marketing?.marketingMix) {
      const saved = businessPlan.marketing.marketingMix;
      if (saved.formData) setFormData(saved.formData);
      if (saved.completionStatus) setCompletionStatus(saved.completionStatus);
      if (saved.aiAnalysis) setAiAnalysis(saved.aiAnalysis);
    }

    // Cargar datos vinculados
    if (businessPlan) {
      setLinkedData({
        positioning: businessPlan.marketing?.positioning || null,
        segmentation: businessPlan.marketing?.segmentation || null,
        swot: businessPlan.strategic?.swot || null
      });
    }
  }, [businessPlan]);

  // Calcular porcentaje de completitud
  useEffect(() => {
    const status = {};
    marketingPElements.forEach(element => {
      const elementData = formData[element.id] || {};
      const totalFields = element.fields.length;
      const completedFields = element.fields.filter(field => 
        elementData[field.key] && elementData[field.key].toString().trim() !== ''
      ).length;
      status[element.id] = Math.round((completedFields / totalFields) * 100);
    });
    setCompletionStatus(status);
  }, [formData]);

  const handleInputChange = (elementId, fieldKey, value) => {
    setFormData(prev => ({
      ...prev,
      [elementId]: {
        ...(prev[elementId] || {}),
        [fieldKey]: value
      }
    }));
  };

  const handleSave = async () => {
    try {
      await updateMarketingData({
        marketingMix: {
          formData,
          completionStatus,
          aiAnalysis,
          lastUpdated: new Date().toISOString()
        }
      });
      alert('Marketing Mix guardado exitosamente');
    } catch (error) {
      console.error('Error al guardar:', error);
      alert('Error al guardar los datos');
    }
  };

  // Análisis con IA
  const analyzeWithAI = async () => {
    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const context = {
        marketingMix: formData,
        completionStatus,
        linkedData: {
          hasPositioning: !!linkedData.positioning,
          hasSegmentation: !!linkedData.segmentation,
          hasSwot: !!linkedData.swot,
          positioningStatement: linkedData.positioning?.positioningStatement,
          targetSegment: linkedData.segmentation?.targetMarket || linkedData.positioning?.targetSegment,
          strengths: linkedData.swot?.strengths?.slice(0, 3)
        }
      };

      const prompt = `Como experto en Marketing Mix y estrategia comercial, analiza el siguiente Marketing Mix (7P) y proporciona un análisis detallado en formato JSON.

**CONTEXTO DEL MARKETING MIX:**
${JSON.stringify(context, null, 2)}

**INSTRUCCIONES:**
Analiza profundamente este Marketing Mix considerando:
1. Coherencia entre las 7P (Producto, Precio, Plaza, Promoción, Personas, Procesos, Evidencia Física)
2. Alineación con el posicionamiento y segmentación (si están disponibles)
3. Viabilidad y competitividad de cada estrategia
4. Oportunidades de mejora en cada P
5. Tendencias de marketing 2025 aplicables
6. ROI y efectividad estimada

Responde ÚNICAMENTE con un JSON válido con esta estructura:
{
  "overallScore": number (0-100),
  "coherenceScore": number (0-100),
  "innovationScore": number (0-100),
  "viabilityScore": number (0-100),
  "elementScores": {
    "product": number (0-100),
    "price": number (0-100),
    "place": number (0-100),
    "promotion": number (0-100),
    "people": number (0-100),
    "process": number (0-100),
    "physical": number (0-100)
  },
  "strengths": ["fortaleza 1", "fortaleza 2", "fortaleza 3"],
  "weaknesses": ["debilidad 1", "debilidad 2"],
  "recommendations": [
    {
      "element": "product|price|place|promotion|people|process|physical",
      "title": "Título de la recomendación",
      "description": "Descripción detallada",
      "priority": "high|medium|low",
      "impact": "Impacto esperado",
      "trend2025": "Tendencia de marketing 2025 relacionada"
    }
  ],
  "trends2025": [
    {
      "trend": "Nombre de la tendencia",
      "description": "Cómo aplicarla en tu negocio",
      "relevance": "high|medium|low"
    }
  ],
  "crossPInsights": [
    {
      "elements": ["product", "price"],
      "insight": "Conexión o sinergia identificada"
    }
  ],
  "estimatedROI": "Estimación de retorno de inversión",
  "competitiveAdvantage": "Principal ventaja competitiva del mix",
  "nextSteps": ["paso 1", "paso 2", "paso 3"]
}

RESPONDE SOLO CON EL JSON, SIN TEXTO ADICIONAL.`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4500,
          messages: [
            { role: "user", content: prompt }
          ]
        })
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      let responseText = data.content[0].text;
      
      // Limpiar respuesta
      responseText = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      
      const analysis = JSON.parse(responseText);
      setAiAnalysis(analysis);

    } catch (error) {
      console.error('Error en análisis de IA:', error);
      setAnalysisError('Error al analizar con IA. Por favor intenta nuevamente.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const currentElement = marketingPElements.find(el => el.id === currentTab);
  const currentCompletion = completionStatus[currentTab] || 0;

  const ScoreCircle = ({ score, label, color }) => (
    <div className="score-circle">
      <svg viewBox="0 0 120 120" className="score-svg">
        <circle cx="60" cy="60" r="50" fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <circle
          cx="60" cy="60" r="50" fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={`${(score / 100) * 314} 314`}
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
        />
        <text x="60" y="60" textAnchor="middle" dy="7" className="score-text" fill={color}>
          {score}
        </text>
      </svg>
      <p className="score-label">{label}</p>
    </div>
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="marketing-mix-container">
      {/* Header */}
      <div className="marketing-mix-header">
        <div>
          <h1 className="marketing-mix-title">
            <BarChart3 size={32} />
            Marketing Mix - Las 7P (2025)
          </h1>
          <p className="marketing-mix-subtitle">
            Estrategia integral: Producto, Precio, Plaza, Promoción, Personas, Procesos y Evidencia Física
          </p>
        </div>
        <button onClick={handleSave} className="save-button">
          <Save size={20} />
          Guardar Marketing Mix
        </button>
      </div>

      {/* Linked Data Banner */}
      {(linkedData.positioning || linkedData.segmentation || linkedData.swot) && (
        <div className="linked-data-banner">
          <Link2 size={20} />
          <span>Datos vinculados detectados:</span>
          <div className="linked-badges">
            {linkedData.positioning && <span className="linked-badge">Posicionamiento</span>}
            {linkedData.segmentation && <span className="linked-badge">Segmentación</span>}
            {linkedData.swot && <span className="linked-badge">FODA</span>}
          </div>
        </div>
      )}

      {/* Tabs de las 7P */}
      <div className="mix-tabs">
        {marketingPElements.map(element => {
          const Icon = element.icon;
          const completion = completionStatus[element.id] || 0;
          
          return (
            <div
              key={element.id}
              className={`mix-tab ${currentTab === element.id ? 'active' : ''}`}
              onClick={() => setCurrentTab(element.id)}
              style={{ '--element-color': element.color }}
            >
              <div className="tab-icon" style={{ background: element.color }}>
                <Icon size={24} color="white" />
              </div>
              <div className="tab-content">
                <span className="tab-name">{element.name}</span>
                <div className="tab-progress">
                  <div 
                    className="tab-progress-bar" 
                    style={{ width: `${completion}%`, background: element.color }}
                  />
                </div>
                <span className="tab-percentage">{completion}%</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Contenido del Tab Actual */}
      <div className="mix-content">
        <div className="content-header">
          <div className="content-title-section">
            <h2 className="content-title" style={{ color: currentElement.color }}>
              {currentElement.name}
            </h2>
            <p className="content-description">{currentElement.description}</p>
          </div>
          <div className="completion-badge" style={{ background: currentElement.color }}>
            {currentCompletion}% Completado
          </div>
        </div>

        <div className="form-container">
          {currentElement.fields.map(field => (
            <div key={field.key} className="form-field">
              <label className="field-label">{field.label}</label>
              
              {field.type === 'text' && (
                <input
                  type="text"
                  value={formData[currentElement.id]?.[field.key] || ''}
                  onChange={(e) => handleInputChange(currentElement.id, field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="field-input"
                />
              )}

              {field.type === 'textarea' && (
                <textarea
                  value={formData[currentElement.id]?.[field.key] || ''}
                  onChange={(e) => handleInputChange(currentElement.id, field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="field-textarea"
                  rows={4}
                />
              )}

              {field.type === 'select' && (
                <select
                  value={formData[currentElement.id]?.[field.key] || ''}
                  onChange={(e) => handleInputChange(currentElement.id, field.key, e.target.value)}
                  className="field-select"
                >
                  <option value="">Selecciona una opción...</option>
                  {field.options.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Resumen de Completitud */}
      <div className="completion-summary">
        <h3>Resumen de Completitud</h3>
        <div className="completion-grid">
          {marketingPElements.map(element => {
            const Icon = element.icon;
            const completion = completionStatus[element.id] || 0;
            
            return (
              <div key={element.id} className="completion-card">
                <div className="completion-icon" style={{ background: element.color }}>
                  <Icon size={24} color="white" />
                </div>
                <div className="completion-info">
                  <span className="completion-name">{element.name}</span>
                  <div className="completion-bar-container">
                    <div 
                      className="completion-bar" 
                      style={{ width: `${completion}%`, background: element.color }}
                    />
                  </div>
                  <span className="completion-percent">{completion}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Analysis Section */}
      <div className="section-card ai-analysis-section">
        <h2 className="section-title">
          <Brain size={24} />
          Análisis con Inteligencia Artificial
        </h2>
        <p className="section-description">
          Obtén un análisis profesional de tu Marketing Mix con recomendaciones basadas en tendencias 2025
        </p>

        {!aiAnalysis && !isAnalyzing && (
          <div className="ai-prompt">
            <Lightbulb size={48} />
            <h3>¿Listo para el análisis profesional?</h3>
            <p>
              La IA analizará tu Marketing Mix completo, evaluará la coherencia entre las 7P, 
              identificará oportunidades y te dará recomendaciones específicas basadas en las 
              últimas tendencias de marketing 2025.
            </p>
            <button
              onClick={analyzeWithAI}
              className="analyze-button"
              disabled={Object.keys(formData).length === 0}
            >
              <Sparkles size={20} />
              Analizar con IA
            </button>
            {Object.keys(formData).length === 0 && (
              <p className="warning-text">
                <AlertCircle size={16} />
                Completa al menos un elemento para analizar
              </p>
            )}
          </div>
        )}

        {isAnalyzing && (
          <div className="analyzing-state">
            <RefreshCw size={48} className="spin" />
            <h3>Analizando tu Marketing Mix...</h3>
            <p>Esto puede tomar unos segundos</p>
          </div>
        )}

        {analysisError && (
          <div className="error-state">
            <AlertCircle size={48} />
            <h3>Error en el análisis</h3>
            <p>{analysisError}</p>
            <button onClick={analyzeWithAI} className="retry-button">
              <RefreshCw size={16} />
              Reintentar
            </button>
          </div>
        )}

        {aiAnalysis && !isAnalyzing && (
          <div className="ai-results">
            <div className="results-header">
              <CheckCircle size={24} color="#10B981" />
              <h3>Análisis Completado</h3>
              <button onClick={analyzeWithAI} className="reanalyze-button">
                <RefreshCw size={16} />
                Re-analizar
              </button>
            </div>

            {/* Main Scores */}
            <div className="scores-grid">
              <ScoreCircle score={aiAnalysis.overallScore} label="Puntuación General" color="#3B82F6" />
              <ScoreCircle score={aiAnalysis.coherenceScore} label="Coherencia" color="#8B5CF6" />
              <ScoreCircle score={aiAnalysis.innovationScore} label="Innovación" color="#10B981" />
              <ScoreCircle score={aiAnalysis.viabilityScore} label="Viabilidad" color="#F59E0B" />
            </div>

            {/* Element Scores */}
            {aiAnalysis.elementScores && (
              <div className="element-scores-section">
                <h4>
                  <Target size={20} />
                  Puntuación por Elemento
                </h4>
                <div className="element-scores-grid">
                  {Object.entries(aiAnalysis.elementScores).map(([key, score]) => {
                    const element = marketingPElements.find(el => el.id === key);
                    if (!element) return null;
                    const Icon = element.icon;
                    
                    return (
                      <div key={key} className="element-score-card">
                        <div className="element-score-header">
                          <div className="element-score-icon" style={{ background: element.color }}>
                            <Icon size={20} color="white" />
                          </div>
                          <span>{element.name}</span>
                        </div>
                        <div className="element-score-bar-container">
                          <div 
                            className="element-score-bar" 
                            style={{ width: `${score}%`, background: element.color }}
                          />
                        </div>
                        <span className="element-score-value">{score}/100</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Strengths & Weaknesses */}
            <div className="analysis-grid">
              <div className="analysis-box strengths">
                <h4>
                  <CheckCircle size={20} />
                  Fortalezas del Mix
                </h4>
                <ul>
                  {aiAnalysis.strengths?.map((strength, index) => (
                    <li key={index}>{strength}</li>
                  ))}
                </ul>
              </div>

              <div className="analysis-box weaknesses">
                <h4>
                  <AlertCircle size={20} />
                  Áreas de Mejora
                </h4>
                <ul>
                  {aiAnalysis.weaknesses?.map((weakness, index) => (
                    <li key={index}>{weakness}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Recommendations */}
            <div className="recommendations-section">
              <h4>
                <Lightbulb size={20} />
                Recomendaciones por Elemento
              </h4>
              <div className="recommendations-list">
                {aiAnalysis.recommendations?.map((rec, index) => {
                  const element = marketingPElements.find(el => el.id === rec.element);
                  const Icon = element?.icon || Target;
                  
                  return (
                    <div key={index} className={`recommendation-card priority-${rec.priority}`}>
                      <div className="rec-header">
                        <div className="rec-element-badge" style={{ background: element?.color || '#6B7280' }}>
                          <Icon size={16} color="white" />
                          <span>{element?.name || rec.element}</span>
                        </div>
                        <span className={`priority-badge ${rec.priority}`}>
                          {rec.priority === 'high' ? 'Alta' : rec.priority === 'medium' ? 'Media' : 'Baja'}
                        </span>
                      </div>
                      <h5 className="rec-title">{rec.title}</h5>
                      <p className="rec-description">{rec.description}</p>
                      <div className="rec-footer">
                        <p className="rec-impact">
                          <TrendingUp size={16} />
                          <strong>Impacto:</strong> {rec.impact}
                        </p>
                        {rec.trend2025 && (
                          <p className="rec-trend">
                            <Sparkles size={16} />
                            <strong>Tendencia 2025:</strong> {rec.trend2025}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Trends 2025 */}
            {aiAnalysis.trends2025 && aiAnalysis.trends2025.length > 0 && (
              <div className="trends-section">
                <h4>
                  <Sparkles size={20} />
                  Tendencias de Marketing 2025
                </h4>
                <div className="trends-grid">
                  {aiAnalysis.trends2025.map((trend, index) => (
                    <div key={index} className={`trend-card relevance-${trend.relevance}`}>
                      <div className="trend-header">
                        <Star size={20} />
                        <span className="trend-name">{trend.trend}</span>
                        <span className={`relevance-badge ${trend.relevance}`}>
                          {trend.relevance === 'high' ? 'Alta Relevancia' : trend.relevance === 'medium' ? 'Relevancia Media' : 'Baja Relevancia'}
                        </span>
                      </div>
                      <p className="trend-description">{trend.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Cross-P Insights */}
            {aiAnalysis.crossPInsights && aiAnalysis.crossPInsights.length > 0 && (
              <div className="cross-insights-section">
                <h4>
                  <Link2 size={20} />
                  Sinergias entre las P
                </h4>
                <div className="insights-list">
                  {aiAnalysis.crossPInsights.map((insight, index) => (
                    <div key={index} className="insight-card">
                      <div className="insight-elements">
                        {insight.elements.map((elId, i) => {
                          const el = marketingPElements.find(e => e.id === elId);
                          if (!el) return null;
                          const Icon = el.icon;
                          return (
                            <div key={i} className="insight-element-badge" style={{ background: el.color }}>
                              <Icon size={16} color="white" />
                              <span>{el.name}</span>
                            </div>
                          );
                        })}
                      </div>
                      <p className="insight-text">{insight.insight}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Estimated ROI */}
            {aiAnalysis.estimatedROI && (
              <div className="roi-section">
                <h4>
                  <DollarSign size={20} />
                  ROI Estimado
                </h4>
                <p>{aiAnalysis.estimatedROI}</p>
              </div>
            )}

            {/* Competitive Advantage */}
            {aiAnalysis.competitiveAdvantage && (
              <div className="competitive-advantage">
                <h4>
                  <Award size={20} />
                  Ventaja Competitiva del Mix
                </h4>
                <p>{aiAnalysis.competitiveAdvantage}</p>
              </div>
            )}

            {/* Next Steps */}
            {aiAnalysis.nextSteps && aiAnalysis.nextSteps.length > 0 && (
              <div className="next-steps-section">
                <h4>
                  <CheckCircle size={20} />
                  Próximos Pasos
                </h4>
                <ol className="next-steps-list">
                  {aiAnalysis.nextSteps.map((step, index) => (
                    <li key={index}>{step}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MarketingMix;