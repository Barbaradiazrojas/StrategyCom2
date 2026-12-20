import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/marketing/Segmentation.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { useBusinessPlan } from '../../../hooks/useBusinessPlan';
import { WINAZ_SEGMENTATION } from '../../../constants/winazFormDefaults.mjs';
import { 
  Target, 
  Save, 
  MapPin, 
  Users, 
  Brain, 
  TrendingUp,
  CheckCircle2,
  Info,
  Globe,
  Building,
  Cloud,
  Heart,
  Lightbulb,
  User,
  Briefcase,
  BarChart3
} from 'lucide-react';
import './Segmentation.css';

const Segmentation = () => {
  const { user } = useAuth();
  return user?.isWinazDemo ? <WinazSegmentation /> : <SegmentationForm />;
};

const WinazSegmentation = () => {
  const demoPlan = useBusinessPlan();
  return <SegmentationForm demoPlan={demoPlan} />;
};

const SegmentationForm = ({ demoPlan }) => {
  const { businessPlan, loading, error, updateSection } = demoPlan || {};
  const isWinaz = businessPlan?.templateId === 'winaz-sample';
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // Segmentación Geográfica
  const [geographic, setGeographic] = useState({
    pais: '',
    ciudad: '',
    comuna: '',
    clima: ''
  });

  // Segmentación Demográfica
  const [demographic, setDemographic] = useState({
    edad: '',
    profesion: '',
    trabajo: ''
  });

  // Segmentación Psicográfica
  const [psychographic, setPsychographic] = useState({
    estiloVida: '',
    valoresCreencias: '',
    interesesPasatiempos: ''
  });

  // Segmentación Conductual
  const [behavioral, setBehavioral] = useState({
    tasaUso: ''
  });

  // Cargar datos guardados en la cuenta
  useEffect(() => {
    if (demoPlan && (loading || error || !isWinaz)) return;
    const savedData = accountDataStorage.getItem('marketSegmentation');
    const data = (isWinaz && businessPlan.marketing?.segmentation)
      || (savedData && JSON.parse(savedData))
      || (isWinaz && WINAZ_SEGMENTATION);
    if (data) {
      setGeographic(data.geographic || geographic);
      setDemographic(data.demographic || demographic);
      setPsychographic(data.psychographic || psychographic);
      setBehavioral(data.behavioral || behavioral);
    }
  }, [demoPlan ? loading : false, error, isWinaz, businessPlan?.marketing?.segmentation]);

  const handleGeographicChange = (field, value) => {
    setGeographic(prev => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleDemographicChange = (field, value) => {
    setDemographic(prev => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handlePsychographicChange = (field, value) => {
    setPsychographic(prev => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleBehavioralChange = (field, value) => {
    setBehavioral(prev => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Validar que al menos un campo por segmentación esté lleno
    const hasGeographic = Object.values(geographic).some(val => val.trim());
    const hasDemographic = Object.values(demographic).some(val => val.trim());
    const hasPsychographic = Object.values(psychographic).some(val => val.trim());
    const hasBehavioral = Object.values(behavioral).some(val => val.trim());

    if (!hasGeographic && !hasDemographic && !hasPsychographic && !hasBehavioral) {
      newErrors.general = 'Debes completar al menos un criterio de segmentación';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (validateForm()) {
      const dataToSave = {
        geographic,
        demographic,
        psychographic,
        behavioral,
        savedAt: new Date().toISOString()
      };
      setSaving(true);
      setSaveError('');
      try {
        if (isWinaz) {
          await updateSection('marketing', { segmentation: dataToSave });
        } else {
          accountDataStorage.setItem('marketSegmentation', JSON.stringify(dataToSave));
        }
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } catch (requestError) {
        setSaveError(requestError.userMessage || requestError.message || 'No se pudo guardar la segmentación.');
      } finally {
        setSaving(false);
      }
    }
  };

  const getCompletionPercentage = () => {
    const allFields = [
      ...Object.values(geographic),
      ...Object.values(demographic),
      ...Object.values(psychographic),
      ...Object.values(behavioral)
    ];
    const filledFields = allFields.filter(field => field.trim()).length;
    return Math.round((filledFields / allFields.length) * 100);
  };

  if (demoPlan && loading) return <p role="status">Cargando la segmentación del plan…</p>;
  if (demoPlan && !isWinaz) return <p role="alert">No se pudo cargar el plan Winaz: {error || 'plan no disponible'}</p>;

  return (
    <div className="segmentation-container">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center space-x-3">
          <div className="icon-wrapper">
            <Target className="w-8 h-8 text-purple-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Segmentación de Mercado</h1>
            <p className="text-gray-600 mt-1">Define los criterios para segmentar tu mercado objetivo</p>
          </div>
        </div>
        
        <div className="header-actions">
          <div className="completion-badge">
            <div className="completion-circle">
              <span className="completion-text">{getCompletionPercentage()}%</span>
            </div>
            <span className="completion-label">Completado</span>
          </div>
          <button onClick={handleSave} className="save-button" disabled={saving}>
            <Save className="w-5 h-5" />
            Guardar Segmentación
          </button>
        </div>
      </div>

      {/* Mensaje de guardado exitoso */}
      {isWinaz && !businessPlan.marketing?.segmentation && <p role="status">Datos aún no guardados en este plan; revísalos y guarda el formulario.</p>}
      {saveError && <p role="alert">{saveError}</p>}
      {saved && (
        <div className="success-message">
          <CheckCircle2 className="w-5 h-5" />
          <span>Segmentación guardada exitosamente</span>
        </div>
      )}

      {/* Error general */}
      {errors.general && (
        <div className="error-message">
          <Info className="w-5 h-5" />
          <span>{errors.general}</span>
        </div>
      )}

      {/* Segmentación Geográfica */}
      <div className="segmentation-card geographic">
        <div className="card-header-segment">
          <div className="header-left">
            <div className="segment-icon geographic-icon">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h2 className="card-title">Segmentación Geográfica</h2>
              <p className="card-subtitle">Define la ubicación física de tu mercado objetivo</p>
            </div>
          </div>
        </div>

        <div className="segment-grid">
          <div className="segment-field">
            <label className="segment-label">
              <Globe className="w-4 h-4" />
              País
            </label>
            <input
              type="text"
              className="segment-input"
              placeholder="Ej: Chile, Argentina, Perú..."
              value={geographic.pais}
              onChange={(e) => handleGeographicChange('pais', e.target.value)}
            />
          </div>

          <div className="segment-field">
            <label className="segment-label">
              <Building className="w-4 h-4" />
              Ciudad
            </label>
            <input
              type="text"
              className="segment-input"
              placeholder="Ej: Santiago, Buenos Aires, Lima..."
              value={geographic.ciudad}
              onChange={(e) => handleGeographicChange('ciudad', e.target.value)}
            />
          </div>

          <div className="segment-field">
            <label className="segment-label">
              <MapPin className="w-4 h-4" />
              Comuna/Distrito
            </label>
            <input
              type="text"
              className="segment-input"
              placeholder="Ej: Las Condes, Providencia..."
              value={geographic.comuna}
              onChange={(e) => handleGeographicChange('comuna', e.target.value)}
            />
          </div>

          <div className="segment-field">
            <label className="segment-label">
              <Cloud className="w-4 h-4" />
              Clima
            </label>
            <input
              type="text"
              className="segment-input"
              placeholder="Ej: Templado, Tropical, Árido..."
              value={geographic.clima}
              onChange={(e) => handleGeographicChange('clima', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Segmentación Demográfica */}
      <div className="segmentation-card demographic">
        <div className="card-header-segment">
          <div className="header-left">
            <div className="segment-icon demographic-icon">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h2 className="card-title">Segmentación Demográfica</h2>
              <p className="card-subtitle">Características medibles de tu audiencia</p>
            </div>
          </div>
        </div>

        <div className="segment-grid">
          <div className="segment-field">
            <label className="segment-label">
              <User className="w-4 h-4" />
              Edad
            </label>
            <input
              type="text"
              className="segment-input"
              placeholder="Ej: 25-35 años, Millennials, Generación Z..."
              value={demographic.edad}
              onChange={(e) => handleDemographicChange('edad', e.target.value)}
            />
          </div>

          <div className="segment-field">
            <label className="segment-label">
              <Briefcase className="w-4 h-4" />
              Profesión
            </label>
            <input
              type="text"
              className="segment-input"
              placeholder="Ej: Ingenieros, Médicos, Emprendedores..."
              value={demographic.profesion}
              onChange={(e) => handleDemographicChange('profesion', e.target.value)}
            />
          </div>

          <div className="segment-field full-width">
            <label className="segment-label">
              <Briefcase className="w-4 h-4" />
              Situación Laboral
            </label>
            <input
              type="text"
              className="segment-input"
              placeholder="Ej: Empleados tiempo completo, Freelancers, Estudiantes..."
              value={demographic.trabajo}
              onChange={(e) => handleDemographicChange('trabajo', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Segmentación Psicográfica */}
      <div className="segmentation-card psychographic">
        <div className="card-header-segment">
          <div className="header-left">
            <div className="segment-icon psychographic-icon">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h2 className="card-title">Segmentación Psicográfica</h2>
              <p className="card-subtitle">Personalidad, valores y estilo de vida de tu audiencia</p>
            </div>
          </div>
        </div>

        <div className="segment-grid">
          <div className="segment-field">
            <label className="segment-label">
              <Lightbulb className="w-4 h-4" />
              Estilo de Vida
            </label>
            <textarea
              className="segment-textarea"
              rows="3"
              placeholder="Ej: Urbanos activos, Amantes del fitness, Viajeros frecuentes, Eco-conscientes..."
              value={psychographic.estiloVida}
              onChange={(e) => handlePsychographicChange('estiloVida', e.target.value)}
            />
          </div>

          <div className="segment-field">
            <label className="segment-label">
              <Heart className="w-4 h-4" />
              Valores y Creencias
            </label>
            <textarea
              className="segment-textarea"
              rows="3"
              placeholder="Ej: Sostenibilidad, Innovación, Tradición familiar, Responsabilidad social..."
              value={psychographic.valoresCreencias}
              onChange={(e) => handlePsychographicChange('valoresCreencias', e.target.value)}
            />
          </div>

          <div className="segment-field full-width">
            <label className="segment-label">
              <Target className="w-4 h-4" />
              Intereses y Pasatiempos
            </label>
            <textarea
              className="segment-textarea"
              rows="3"
              placeholder="Ej: Deportes, Tecnología, Arte, Cocina gourmet, Videojuegos, Música..."
              value={psychographic.interesesPasatiempos}
              onChange={(e) => handlePsychographicChange('interesesPasatiempos', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Segmentación Conductual */}
      <div className="segmentation-card behavioral">
        <div className="card-header-segment">
          <div className="header-left">
            <div className="segment-icon behavioral-icon">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <h2 className="card-title">Segmentación Conductual</h2>
              <p className="card-subtitle">Patrones de comportamiento y uso del producto</p>
            </div>
          </div>
        </div>

        <div className="segment-grid">
          <div className="segment-field full-width">
            <label className="segment-label">
              <BarChart3 className="w-4 h-4" />
              Tasa de Uso
            </label>
            <textarea
              className="segment-textarea"
              rows="4"
              placeholder="Ej: Usuarios frecuentes (diarios), Usuarios ocasionales (semanales), Usuarios esporádicos (mensuales), No usuarios con potencial..."
              value={behavioral.tasaUso}
              onChange={(e) => handleBehavioralChange('tasaUso', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Información adicional */}
      <div className="info-panel">
        <h3 className="info-title">¿Por qué es importante la Segmentación de Mercado?</h3>
        <div className="info-grid">
          <div className="info-card">
            <div className="info-icon geographic-bg">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="info-content">
              <h4>Geográfica</h4>
              <p>Permite adaptar tu estrategia a las características físicas y culturales de cada región.</p>
            </div>
          </div>

          <div className="info-card">
            <div className="info-icon demographic-bg">
              <Users className="w-5 h-5" />
            </div>
            <div className="info-content">
              <h4>Demográfica</h4>
              <p>Facilita la personalización del mensaje según edad, profesión y situación laboral.</p>
            </div>
          </div>

          <div className="info-card">
            <div className="info-icon psychographic-bg">
              <Brain className="w-5 h-5" />
            </div>
            <div className="info-content">
              <h4>Psicográfica</h4>
              <p>Conecta emocionalmente con tu audiencia a través de sus valores y estilo de vida.</p>
            </div>
          </div>

          <div className="info-card">
            <div className="info-icon behavioral-bg">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="info-content">
              <h4>Conductual</h4>
              <p>Optimiza tus recursos enfocándote en los patrones de uso más rentables.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Segmentation;