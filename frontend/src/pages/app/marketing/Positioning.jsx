// frontend/src/pages/app/marketing/Positioning.jsx
import React, { useState, useEffect } from 'react';
import { 
  Target, 
  TrendingUp, 
  Users, 
  Award,
  DollarSign,
  Zap,
  Shield,
  Star,
  Save,
  Sparkles,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Lightbulb,
  ArrowRight,
  Map,
  Brain,
  Link2,
  FileText
} from 'lucide-react';
import { useBusinessPlan } from '../../../hooks/useBusinessPlan';
import './Positioning.css';

const Positioning = () => {
  const { businessPlan, updateMarketingData, loading } = useBusinessPlan();
  
  // Estrategias de posicionamiento disponibles
  const positioningStrategies = [
    {
      id: 'attributes',
      name: 'Por Atributos del Producto',
      icon: Award,
      color: '#3B82F6',
      description: 'Destacar características específicas del producto o servicio',
      example: 'Ej: "El smartphone con la mejor cámara del mercado"'
    },
    {
      id: 'benefits',
      name: 'Por Beneficios',
      icon: Star,
      color: '#8B5CF6',
      description: 'Enfocarse en los beneficios que obtiene el cliente',
      example: 'Ej: "Ahorra tiempo y dinero con nuestra solución"'
    },
    {
      id: 'usage',
      name: 'Por Uso/Aplicación',
      icon: Zap,
      color: '#10B981',
      description: 'Posicionarse según el momento o forma de uso',
      example: 'Ej: "Perfecto para tus aventuras al aire libre"'
    },
    {
      id: 'user',
      name: 'Por Usuario',
      icon: Users,
      color: '#F59E0B',
      description: 'Dirigido a un segmento específico de usuarios',
      example: 'Ej: "Diseñado para profesionales creativos"'
    },
    {
      id: 'competition',
      name: 'Por Competencia',
      icon: TrendingUp,
      color: '#EF4444',
      description: 'Posicionarse frente a competidores específicos',
      example: 'Ej: "Mejor calidad que la marca líder"'
    },
    {
      id: 'quality_price',
      name: 'Por Calidad/Precio',
      icon: DollarSign,
      color: '#06B6D4',
      description: 'Enfocarse en la relación calidad-precio',
      example: 'Ej: "Lujo accesible para todos"'
    },
    {
      id: 'category',
      name: 'Por Categoría',
      icon: Target,
      color: '#EC4899',
      description: 'Crear o liderar una nueva categoría de producto',
      example: 'Ej: "El primer café orgánico de comercio justo"'
    },
    {
      id: 'cultural',
      name: 'Por Símbolo Cultural',
      icon: Shield,
      color: '#14B8A6',
      description: 'Asociarse con valores culturales o emocionales',
      example: 'Ej: "El estilo de vida sostenible"'
    }
  ];

  const [selectedStrategies, setSelectedStrategies] = useState([]);
  const [strategyDetails, setStrategyDetails] = useState({});
  const [positioningStatement, setPositioningStatement] = useState('');
  const [targetSegment, setTargetSegment] = useState('');
  const [keyDifferentiators, setKeyDifferentiators] = useState([]);
  const [newDifferentiator, setNewDifferentiator] = useState('');
  
  // Mapa de posicionamiento
  const [positioningMap, setPositioningMap] = useState({
    axis_x: { label: 'Precio', min: 'Económico', max: 'Premium' },
    axis_y: { label: 'Calidad', min: 'Básica', max: 'Superior' },
    myPosition: { x: 50, y: 50 },
    competitors: []
  });

  // IA Analysis
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState(null);
  const [linkedData, setLinkedData] = useState({
    swot: null,
    segmentation: null,
    ansoff: null,
    canvas: null
  });

  // Cargar datos guardados
  useEffect(() => {
    if (businessPlan?.marketing?.positioning) {
      const saved = businessPlan.marketing.positioning;
      if (saved.selectedStrategies) setSelectedStrategies(saved.selectedStrategies);
      if (saved.strategyDetails) setStrategyDetails(saved.strategyDetails);
      if (saved.positioningStatement) setPositioningStatement(saved.positioningStatement);
      if (saved.targetSegment) setTargetSegment(saved.targetSegment);
      if (saved.keyDifferentiators) setKeyDifferentiators(saved.keyDifferentiators);
      if (saved.positioningMap) setPositioningMap(saved.positioningMap);
      if (saved.aiAnalysis) setAiAnalysis(saved.aiAnalysis);
    }

    // Cargar datos vinculados de otras secciones
    if (businessPlan) {
      setLinkedData({
        swot: businessPlan.strategic?.swot || null,
        segmentation: businessPlan.marketing?.segmentation || null,
        ansoff: businessPlan.marketing?.ansoffMatrix || null,
        canvas: businessPlan.strategic?.canvas || null
      });
    }
  }, [businessPlan]);

  const handleStrategyToggle = (strategyId) => {
    setSelectedStrategies(prev => {
      if (prev.includes(strategyId)) {
        return prev.filter(id => id !== strategyId);
      } else {
        return [...prev, strategyId];
      }
    });
  };

  const handleStrategyDetailChange = (strategyId, value) => {
    setStrategyDetails(prev => ({
      ...prev,
      [strategyId]: value
    }));
  };

  const handleAddDifferentiator = () => {
    if (newDifferentiator.trim()) {
      setKeyDifferentiators(prev => [...prev, {
        id: Date.now(),
        text: newDifferentiator,
        timestamp: new Date().toISOString()
      }]);
      setNewDifferentiator('');
    }
  };

  const handleRemoveDifferentiator = (id) => {
    setKeyDifferentiators(prev => prev.filter(d => d.id !== id));
  };

  const handleMapPositionChange = (axis, value) => {
    setPositioningMap(prev => ({
      ...prev,
      myPosition: {
        ...prev.myPosition,
        [axis]: value
      }
    }));
  };

  const handleSave = async () => {
    try {
      await updateMarketingData({
        positioning: {
          selectedStrategies,
          strategyDetails,
          positioningStatement,
          targetSegment,
          keyDifferentiators,
          positioningMap,
          aiAnalysis,
          lastUpdated: new Date().toISOString()
        }
      });
      alert('Posicionamiento guardado exitosamente');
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
      // Preparar contexto para la IA
      const context = {
        strategies: selectedStrategies.map(id => {
          const strategy = positioningStrategies.find(s => s.id === id);
          return {
            name: strategy.name,
            detail: strategyDetails[id] || ''
          };
        }),
        positioningStatement,
        targetSegment,
        differentiators: keyDifferentiators.map(d => d.text),
        linkedData: {
          hasSwot: !!linkedData.swot,
          hasSegmentation: !!linkedData.segmentation,
          hasAnsoff: !!linkedData.ansoff,
          hasCanvas: !!linkedData.canvas,
          swotSummary: linkedData.swot ? {
            strengths: linkedData.swot.strengths?.slice(0, 3),
            opportunities: linkedData.swot.opportunities?.slice(0, 3)
          } : null,
          segmentationSummary: linkedData.segmentation ? {
            targetMarket: linkedData.segmentation.targetMarket
          } : null,
          ansoffStrategy: linkedData.ansoff ? {
            mainStrategy: linkedData.ansoff.matrixData
          } : null
        }
      };

      const prompt = `Como experto en estrategia de marketing y posicionamiento de marca, analiza la siguiente estrategia de posicionamiento y proporciona un análisis detallado en formato JSON.

**CONTEXTO DEL NEGOCIO:**
${JSON.stringify(context, null, 2)}

**INSTRUCCIONES:**
Analiza profundamente esta estrategia de posicionamiento considerando:
1. Coherencia entre las estrategias seleccionadas
2. Alineación con el mercado objetivo
3. Diferenciación vs competencia
4. Fortaleza del posicionamiento statement
5. Conexión con datos de otras secciones (SWOT, Segmentación, Ansoff, Canvas)
6. Oportunidades de mejora

Responde ÚNICAMENTE con un JSON válido con esta estructura:
{
  "overallScore": number (0-100),
  "coherenceScore": number (0-100),
  "differentiationScore": number (0-100),
  "alignmentScore": number (0-100),
  "strengths": ["fortaleza 1", "fortaleza 2", "fortaleza 3"],
  "weaknesses": ["debilidad 1", "debilidad 2"],
  "recommendations": [
    {
      "title": "Título de la recomendación",
      "description": "Descripción detallada",
      "priority": "high|medium|low",
      "impact": "Impacto esperado"
    }
  ],
  "crossSectionInsights": [
    {
      "section": "SWOT|Segmentación|Ansoff|Canvas",
      "insight": "Conexión o insight relevante"
    }
  ],
  "suggestedImprovements": [
    {
      "area": "Área a mejorar",
      "suggestion": "Sugerencia específica"
    }
  ],
  "competitiveAdvantage": "Descripción de la ventaja competitiva identificada",
  "riskFactors": ["riesgo 1", "riesgo 2"],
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
          max_tokens: 4000,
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

  const ScoreCircle = ({ score, label, color }) => (
    <div className="score-circle">
      <svg viewBox="0 0 120 120" className="score-svg">
        <circle
          cx="60"
          cy="60"
          r="50"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="10"
        />
        <circle
          cx="60"
          cy="60"
          r="50"
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeDasharray={`${(score / 100) * 314} 314`}
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
        />
        <text
          x="60"
          y="60"
          textAnchor="middle"
          dy="7"
          className="score-text"
          fill={color}
        >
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
    <div className="positioning-container">
      {/* Header */}
      <div className="positioning-header">
        <div>
          <h1 className="positioning-title">
            <Target size={32} />
            Estrategia de Posicionamiento
          </h1>
          <p className="positioning-subtitle">
            Define cómo quieres que tu marca sea percibida en el mercado
          </p>
        </div>
        <button onClick={handleSave} className="save-button">
          <Save size={20} />
          Guardar Estrategia
        </button>
      </div>

      {/* Linked Data Indicator */}
      {(linkedData.swot || linkedData.segmentation || linkedData.ansoff || linkedData.canvas) && (
        <div className="linked-data-banner">
          <Link2 size={20} />
          <span>Datos vinculados detectados:</span>
          <div className="linked-badges">
            {linkedData.swot && <span className="linked-badge">FODA</span>}
            {linkedData.segmentation && <span className="linked-badge">Segmentación</span>}
            {linkedData.ansoff && <span className="linked-badge">Ansoff</span>}
            {linkedData.canvas && <span className="linked-badge">Canvas</span>}
          </div>
        </div>
      )}

      {/* Estrategias de Posicionamiento */}
      <div className="section-card">
        <h2 className="section-title">
          <Sparkles size={24} />
          Estrategias de Posicionamiento
        </h2>
        <p className="section-description">
          Selecciona una o más estrategias que definirán cómo te posicionarás en el mercado
        </p>

        <div className="strategies-grid">
          {positioningStrategies.map(strategy => {
            const Icon = strategy.icon;
            const isSelected = selectedStrategies.includes(strategy.id);
            
            return (
              <div
                key={strategy.id}
                className={`strategy-card ${isSelected ? 'selected' : ''}`}
                onClick={() => handleStrategyToggle(strategy.id)}
                style={{ '--strategy-color': strategy.color }}
              >
                <div className="strategy-card-header">
                  <div className="strategy-icon" style={{ background: strategy.color }}>
                    <Icon size={24} color="white" />
                  </div>
                  <div className="strategy-checkbox">
                    {isSelected && <CheckCircle size={20} color={strategy.color} />}
                  </div>
                </div>
                <h3 className="strategy-name">{strategy.name}</h3>
                <p className="strategy-description">{strategy.description}</p>
                <p className="strategy-example">{strategy.example}</p>
                
                {isSelected && (
                  <div className="strategy-detail-input" onClick={(e) => e.stopPropagation()}>
                    <textarea
                      placeholder="Describe cómo aplicarás esta estrategia..."
                      value={strategyDetails[strategy.id] || ''}
                      onChange={(e) => handleStrategyDetailChange(strategy.id, e.target.value)}
                      rows={3}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Positioning Statement */}
      <div className="section-card">
        <h2 className="section-title">
          <FileText size={24} />
          Declaración de Posicionamiento
        </h2>
        <p className="section-description">
          Crea una declaración clara y concisa que defina tu posición en el mercado
        </p>

        <div className="positioning-statement-form">
          <div className="form-group">
            <label>Segmento Objetivo</label>
            <input
              type="text"
              value={targetSegment}
              onChange={(e) => setTargetSegment(e.target.value)}
              placeholder="Ej: Profesionales jóvenes de 25-35 años en zonas urbanas"
            />
          </div>

          <div className="form-group">
            <label>Declaración de Posicionamiento</label>
            <textarea
              value={positioningStatement}
              onChange={(e) => setPositioningStatement(e.target.value)}
              placeholder="Para [segmento objetivo], [marca] es [categoría] que [beneficio/diferenciación] porque [razón para creer]"
              rows={4}
            />
            <p className="form-hint">
              Ejemplo: "Para profesionales creativos, Adobe Creative Cloud es la suite de diseño que 
              ofrece herramientas profesionales integradas porque combina poder, versatilidad y 
              facilidad de uso en una sola plataforma."
            </p>
          </div>

          <div className="form-group">
            <label>Diferenciadores Clave</label>
            <div className="differentiators-list">
              {keyDifferentiators.map(diff => (
                <div key={diff.id} className="differentiator-item">
                  <CheckCircle size={16} color="#10B981" />
                  <span>{diff.text}</span>
                  <button
                    onClick={() => handleRemoveDifferentiator(diff.id)}
                    className="remove-btn"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div className="differentiator-input">
              <input
                type="text"
                value={newDifferentiator}
                onChange={(e) => setNewDifferentiator(e.target.value)}
                placeholder="Agregar diferenciador..."
                onKeyPress={(e) => e.key === 'Enter' && handleAddDifferentiator()}
              />
              <button onClick={handleAddDifferentiator}>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mapa de Posicionamiento */}
      <div className="section-card">
        <h2 className="section-title">
          <Map size={24} />
          Mapa de Posicionamiento
        </h2>
        <p className="section-description">
          Visualiza tu posición en el mercado respecto a dos dimensiones clave
        </p>

        <div className="positioning-map-container">
          <div className="map-controls">
            <div className="axis-control">
              <label>Eje X (Horizontal)</label>
              <div className="axis-labels">
                <input
                  type="text"
                  placeholder="Mínimo"
                  value={positioningMap.axis_x.min}
                  onChange={(e) => setPositioningMap(prev => ({
                    ...prev,
                    axis_x: { ...prev.axis_x, min: e.target.value }
                  }))}
                />
                <input
                  type="text"
                  placeholder="Etiqueta"
                  value={positioningMap.axis_x.label}
                  onChange={(e) => setPositioningMap(prev => ({
                    ...prev,
                    axis_x: { ...prev.axis_x, label: e.target.value }
                  }))}
                />
                <input
                  type="text"
                  placeholder="Máximo"
                  value={positioningMap.axis_x.max}
                  onChange={(e) => setPositioningMap(prev => ({
                    ...prev,
                    axis_x: { ...prev.axis_x, max: e.target.value }
                  }))}
                />
              </div>
            </div>

            <div className="axis-control">
              <label>Eje Y (Vertical)</label>
              <div className="axis-labels">
                <input
                  type="text"
                  placeholder="Mínimo"
                  value={positioningMap.axis_y.min}
                  onChange={(e) => setPositioningMap(prev => ({
                    ...prev,
                    axis_y: { ...prev.axis_y, min: e.target.value }
                  }))}
                />
                <input
                  type="text"
                  placeholder="Etiqueta"
                  value={positioningMap.axis_y.label}
                  onChange={(e) => setPositioningMap(prev => ({
                    ...prev,
                    axis_y: { ...prev.axis_y, label: e.target.value }
                  }))}
                />
                <input
                  type="text"
                  placeholder="Máximo"
                  value={positioningMap.axis_y.max}
                  onChange={(e) => setPositioningMap(prev => ({
                    ...prev,
                    axis_y: { ...prev.axis_y, max: e.target.value }
                  }))}
                />
              </div>
            </div>
          </div>

          <div className="positioning-map">
            <div className="map-y-label">{positioningMap.axis_y.label}</div>
            <div className="map-y-max">{positioningMap.axis_y.max}</div>
            <div className="map-y-min">{positioningMap.axis_y.min}</div>
            
            <div className="map-canvas">
              <div className="map-grid"></div>
              <div
                className="map-marker my-position"
                style={{
                  left: `${positioningMap.myPosition.x}%`,
                  top: `${100 - positioningMap.myPosition.y}%`
                }}
                draggable
                onDragEnd={(e) => {
                  const rect = e.target.parentElement.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width) * 100;
                  const y = ((rect.bottom - e.clientY) / rect.height) * 100;
                  setPositioningMap(prev => ({
                    ...prev,
                    myPosition: {
                      x: Math.max(0, Math.min(100, x)),
                      y: Math.max(0, Math.min(100, y))
                    }
                  }));
                }}
              >
                <Target size={24} />
                <span>Tu Marca</span>
              </div>
            </div>

            <div className="map-x-label">{positioningMap.axis_x.label}</div>
            <div className="map-x-min">{positioningMap.axis_x.min}</div>
            <div className="map-x-max">{positioningMap.axis_x.max}</div>
          </div>
        </div>
      </div>

      {/* AI Analysis Section */}
      <div className="section-card ai-analysis-section">
        <h2 className="section-title">
          <Brain size={24} />
          Análisis con Inteligencia Artificial
        </h2>
        <p className="section-description">
          Obtén un análisis profundo de tu estrategia de posicionamiento con recomendaciones personalizadas
        </p>

        {!aiAnalysis && !isAnalyzing && (
          <div className="ai-prompt">
            <Lightbulb size={48} />
            <h3>¿Listo para obtener insights profesionales?</h3>
            <p>
              Nuestra IA analizará tu estrategia de posicionamiento, la comparará con las mejores 
              prácticas del mercado y te dará recomendaciones específicas basadas en los datos de 
              tu plan comercial.
            </p>
            <button
              onClick={analyzeWithAI}
              className="analyze-button"
              disabled={selectedStrategies.length === 0}
            >
              <Sparkles size={20} />
              Analizar con IA
            </button>
            {selectedStrategies.length === 0 && (
              <p className="warning-text">
                <AlertCircle size={16} />
                Selecciona al menos una estrategia para analizar
              </p>
            )}
          </div>
        )}

        {isAnalyzing && (
          <div className="analyzing-state">
            <RefreshCw size={48} className="spin" />
            <h3>Analizando tu estrategia...</h3>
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

            {/* Scores */}
            <div className="scores-grid">
              <ScoreCircle 
                score={aiAnalysis.overallScore} 
                label="Puntuación General" 
                color="#3B82F6" 
              />
              <ScoreCircle 
                score={aiAnalysis.coherenceScore} 
                label="Coherencia" 
                color="#8B5CF6" 
              />
              <ScoreCircle 
                score={aiAnalysis.differentiationScore} 
                label="Diferenciación" 
                color="#10B981" 
              />
              <ScoreCircle 
                score={aiAnalysis.alignmentScore} 
                label="Alineación" 
                color="#F59E0B" 
              />
            </div>

            {/* Strengths & Weaknesses */}
            <div className="analysis-grid">
              <div className="analysis-box strengths">
                <h4>
                  <CheckCircle size={20} />
                  Fortalezas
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
                Recomendaciones Personalizadas
              </h4>
              <div className="recommendations-list">
                {aiAnalysis.recommendations?.map((rec, index) => (
                  <div key={index} className={`recommendation-card priority-${rec.priority}`}>
                    <div className="rec-header">
                      <span className="rec-title">{rec.title}</span>
                      <span className={`priority-badge ${rec.priority}`}>
                        {rec.priority === 'high' ? 'Alta' : rec.priority === 'medium' ? 'Media' : 'Baja'}
                      </span>
                    </div>
                    <p className="rec-description">{rec.description}</p>
                    <p className="rec-impact">
                      <TrendingUp size={16} />
                      <strong>Impacto:</strong> {rec.impact}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Cross-Section Insights */}
            {aiAnalysis.crossSectionInsights && aiAnalysis.crossSectionInsights.length > 0 && (
              <div className="cross-insights-section">
                <h4>
                  <Link2 size={20} />
                  Conexiones con Otras Secciones
                </h4>
                <div className="insights-list">
                  {aiAnalysis.crossSectionInsights.map((insight, index) => (
                    <div key={index} className="insight-card">
                      <span className="insight-section">{insight.section}</span>
                      <p>{insight.insight}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Competitive Advantage */}
            {aiAnalysis.competitiveAdvantage && (
              <div className="competitive-advantage">
                <h4>
                  <Award size={20} />
                  Ventaja Competitiva Identificada
                </h4>
                <p>{aiAnalysis.competitiveAdvantage}</p>
              </div>
            )}

            {/* Next Steps */}
            {aiAnalysis.nextSteps && aiAnalysis.nextSteps.length > 0 && (
              <div className="next-steps-section">
                <h4>
                  <ArrowRight size={20} />
                  Próximos Pasos Sugeridos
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

export default Positioning;