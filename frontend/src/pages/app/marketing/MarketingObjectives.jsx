import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/marketing/MarketingObjectives.jsx
import React, { useState, useEffect } from 'react';
import { Target, Plus, Trash2, Save, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import './MarketingObjectives.css';

const winazMarketingObjectivesPreset = {
  generalObjective: {
    company: 'Winaz',
    product: 'Juguetes educativos para padres de niños con TEA',
    location: 'Viña del Mar, Concón y Santiago',
    description:
      'Diseñar un Plan de Marketing que permita a Winaz ser líder en ventas en la industria de Juguetes educativos para padres de niños con TEA en Viña, Concón y Santiago el quinto año de operación.'
  },
  specificObjectives: [
    {
      id: 1,
      especifico: 'Diseñar un portafolio compuesto por 4 productos y 2 servicios.',
      medible: 'Lograr un atractivo del 80% del nicho de mercado.',
      alcanzable: 'Actualizar los productos y servicios una vez al año según las necesidades identificadas.',
      relevante: 'Ampliar y renovar la oferta para responder a las preferencias de padres de niños con TEA.',
      temporal: 'Mantener el portafolio actualizado durante toda la operación.'
    },
    {
      id: 2,
      especifico: 'Generar una fidelización del 77% mediante una estrategia de marketing digital.',
      medible: 'Alcanzar y mantener una tasa de fidelización del 77%.',
      alcanzable: 'Diseñar contenido relevante y atractivo en múltiples formatos, centrado en la conciencia y la educación.',
      relevante: 'Fortalecer la relación con los clientes y aumentar el reconocimiento de la marca Winaz.',
      temporal: 'Implementar la estrategia desde el segundo año de operación.'
    },
    {
      id: 3,
      especifico: 'Aumentar la presencia de la marca mediante redes sociales y asociaciones.',
      medible: 'Obtener 5000 seguidores durante el primer año y aumentar la comunidad en 30% desde el tercer año.',
      alcanzable: 'Registrar interacciones de Guardado, Comentario y Me gusta, y establecer asociaciones con aliados relevantes.',
      relevante: 'Ampliar el alcance de la marca y generar relaciones comerciales sostenibles.',
      temporal: 'Alcanzar 5000 seguidores al término del primer año y aplicar el crecimiento del 30% desde el tercer año.'
    },
    {
      id: 4,
      especifico: 'Incorporar alianzas estratégicas para ampliar el alcance comercial.',
      medible: 'Alcanzar una penetración de mercado del 22%.',
      alcanzable: 'Establecer alianzas con organizaciones, instituciones y canales vinculados al nicho de niños con TEA.',
      relevante: 'Acceder a nuevos clientes y fortalecer la posición de Winaz en el mercado objetivo.',
      temporal: 'Lograr una penetración del 22% desde el segundo año de operación.'
    }
  ]
};

const MarketingObjectives = () => {
  const { user } = useAuth();
  const isWinazDemo = Boolean(user?.isWinazDemo);
  const [generalObjective, setGeneralObjective] = useState(() => (
    isWinazDemo
      ? { ...winazMarketingObjectivesPreset.generalObjective }
      : { company: '', product: '', location: '', description: '' }
  ));

  const [specificObjectives, setSpecificObjectives] = useState(() => (
    isWinazDemo
      ? winazMarketingObjectivesPreset.specificObjectives.map(objective => ({ ...objective }))
      : [{ id: 1, especifico: '', medible: '', alcanzable: '', relevante: '', temporal: '' }]
  ));

  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // Cargar datos guardados en la cuenta
  useEffect(() => {
    const savedData = accountDataStorage.getItem('marketingObjectives');
    if (savedData) {
      const data = JSON.parse(savedData);
      setGeneralObjective(data.generalObjective || generalObjective);
      setSpecificObjectives(data.specificObjectives || specificObjectives);
    }
  }, []);

  const handleGeneralObjectiveChange = (field, value) => {
    setGeneralObjective(prev => ({
      ...prev,
      [field]: value,
      description: ''
    }));
    setSaved(false);
  };

  const loadWinazExample = () => {
    if (!window.confirm('Se reemplazarán los campos visibles por el ejemplo de Winaz. Los datos guardados solo cambiarán si pulsas Guardar Objetivos. ¿Continuar?')) {
      return;
    }
    setGeneralObjective({ ...winazMarketingObjectivesPreset.generalObjective });
    setSpecificObjectives(winazMarketingObjectivesPreset.specificObjectives.map(objective => ({ ...objective })));
    setErrors({});
    setSaved(false);
  };

  const handleSpecificObjectiveChange = (id, field, value) => {
    setSpecificObjectives(prev => 
      prev.map(obj => 
        obj.id === id ? { ...obj, [field]: value } : obj
      )
    );
    setSaved(false);
  };

  const addSpecificObjective = () => {
    const newId = Math.max(...specificObjectives.map(o => o.id), 0) + 1;
    setSpecificObjectives(prev => [...prev, {
      id: newId,
      especifico: '',
      medible: '',
      alcanzable: '',
      relevante: '',
      temporal: ''
    }]);
  };

  const removeSpecificObjective = (id) => {
    if (specificObjectives.length > 1) {
      setSpecificObjectives(prev => prev.filter(obj => obj.id !== id));
      setSaved(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!generalObjective.company.trim()) {
      newErrors.company = 'El nombre de la empresa es requerido';
    }
    if (!generalObjective.product.trim()) {
      newErrors.product = 'El producto/servicio es requerido';
    }
    if (!generalObjective.location.trim()) {
      newErrors.location = 'La ubicación es requerida';
    }

    specificObjectives.forEach((obj, index) => {
      if (!obj.especifico.trim() || !obj.medible.trim() || !obj.alcanzable.trim() || 
          !obj.relevante.trim() || !obj.temporal.trim()) {
        newErrors[`objective_${obj.id}`] = `Todos los campos del objetivo ${index + 1} son requeridos`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validateForm()) {
      const dataToSave = {
        generalObjective,
        specificObjectives,
        savedAt: new Date().toISOString()
      };
      accountDataStorage.setItem('marketingObjectives', JSON.stringify(dataToSave));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  const getGeneralObjectiveText = () => {
    if (generalObjective.description) {
      return generalObjective.description;
    }
    const { company, product, location } = generalObjective;
    if (company && product && location) {
      return `Diseñar un plan de marketing que permita a la empresa "${company}" ser líder en ventas de ${product} al finalizar el quinto año de operación en ${location}`;
    }
    return generalObjective.description;
  };

  return (
    <div className="marketing-objectives-container">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center space-x-3">
          <div className="icon-wrapper">
            <Target className="w-8 h-8 text-blue-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Objetivos de Marketing</h1>
            <p className="text-gray-600 mt-1">Define los objetivos estratégicos de tu plan de marketing</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {isWinazDemo && (
            <button type="button" onClick={loadWinazExample} className="add-button">
              Cargar ejemplo Winaz
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            className="save-button"
          >
            <Save className="w-5 h-5" />
            Guardar Objetivos
          </button>
        </div>
      </div>

      {/* Mensaje de guardado exitoso */}
      {saved && (
        <div className="success-message">
          <CheckCircle2 className="w-5 h-5" />
          <span>Objetivos guardados exitosamente</span>
        </div>
      )}

      {/* Objetivo General */}
      <div className="objective-card">
        <div className="card-header">
          <h2 className="card-title">Objetivo General</h2>
          <p className="card-subtitle">Define el objetivo principal de tu plan de marketing</p>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">
              Nombre de la Empresa <span className="required">*</span>
            </label>
            <input
              type="text"
              className={`form-input ${errors.company ? 'error' : ''}`}
              placeholder="Ej: TechSolutions S.A."
              value={generalObjective.company}
              onChange={(e) => handleGeneralObjectiveChange('company', e.target.value)}
            />
            {errors.company && <span className="error-text">{errors.company}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">
              Producto/Servicio <span className="required">*</span>
            </label>
            <input
              type="text"
              className={`form-input ${errors.product ? 'error' : ''}`}
              placeholder="Ej: software de gestión empresarial"
              value={generalObjective.product}
              onChange={(e) => handleGeneralObjectiveChange('product', e.target.value)}
            />
            {errors.product && <span className="error-text">{errors.product}</span>}
          </div>

          <div className="form-group full-width">
            <label className="form-label">
              Ciudad/País <span className="required">*</span>
            </label>
            <input
              type="text"
              className={`form-input ${errors.location ? 'error' : ''}`}
              placeholder="Ej: Santiago, Chile"
              value={generalObjective.location}
              onChange={(e) => handleGeneralObjectiveChange('location', e.target.value)}
            />
            {errors.location && <span className="error-text">{errors.location}</span>}
          </div>
        </div>

        {/* Vista previa del objetivo general */}
        {(generalObjective.company || generalObjective.product || generalObjective.location) && (
          <div className="objective-preview">
            <div className="preview-header">
              <AlertCircle className="w-5 h-5 text-blue-600" />
              <span className="preview-title">Vista Previa del Objetivo General</span>
            </div>
            <p className="preview-text">{getGeneralObjectiveText()}</p>
          </div>
        )}
      </div>

      {/* Objetivos Específicos */}
      <div className="objective-card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Objetivos Específicos (SMART)</h2>
            <p className="card-subtitle">Define objetivos específicos, medibles, alcanzables, relevantes y temporales</p>
          </div>
          <button 
            onClick={addSpecificObjective}
            className="add-button"
          >
            <Plus className="w-5 h-5" />
            Agregar Objetivo
          </button>
        </div>

        <div className="objectives-list">
          {specificObjectives.map((objective, index) => (
            <div key={objective.id} className="specific-objective-card">
              <div className="objective-number-header">
                <div className="objective-number">
                  <span className="number-badge">Objetivo {index + 1}</span>
                  {specificObjectives.length > 1 && (
                    <button
                      onClick={() => removeSpecificObjective(objective.id)}
                      className="delete-button"
                      title="Eliminar objetivo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {errors[`objective_${objective.id}`] && (
                  <span className="error-text">{errors[`objective_${objective.id}`]}</span>
                )}
              </div>

              <div className="smart-grid">
                <div className="smart-item">
                  <div className="smart-header">
                    <span className="smart-badge blue">E</span>
                    <label className="smart-label">Específico</label>
                  </div>
                  <textarea
                    className="smart-textarea"
                    placeholder="¿Qué quieres lograr exactamente? Ej: Diseñar un portafolio con al menos 15 productos..."
                    rows="3"
                    value={objective.especifico}
                    onChange={(e) => handleSpecificObjectiveChange(objective.id, 'especifico', e.target.value)}
                  />
                </div>

                <div className="smart-item">
                  <div className="smart-header">
                    <span className="smart-badge green">M</span>
                    <label className="smart-label">Medible</label>
                  </div>
                  <textarea
                    className="smart-textarea"
                    placeholder="¿Cómo medirás el éxito? Ej: Lograr un nivel de fidelización de al menos el 75%..."
                    rows="3"
                    value={objective.medible}
                    onChange={(e) => handleSpecificObjectiveChange(objective.id, 'medible', e.target.value)}
                  />
                </div>

                <div className="smart-item">
                  <div className="smart-header">
                    <span className="smart-badge purple">A</span>
                    <label className="smart-label">Alcanzable</label>
                  </div>
                  <textarea
                    className="smart-textarea"
                    placeholder="¿Es realista con tus recursos? Ej: Alcanzar una participación de mercado del 20%..."
                    rows="3"
                    value={objective.alcanzable}
                    onChange={(e) => handleSpecificObjectiveChange(objective.id, 'alcanzable', e.target.value)}
                  />
                </div>

                <div className="smart-item">
                  <div className="smart-header">
                    <span className="smart-badge orange">R</span>
                    <label className="smart-label">Relevante</label>
                  </div>
                  <textarea
                    className="smart-textarea"
                    placeholder="¿Por qué es importante? Ej: Registrar 500 interacciones en redes sociales..."
                    rows="3"
                    value={objective.relevante}
                    onChange={(e) => handleSpecificObjectiveChange(objective.id, 'relevante', e.target.value)}
                  />
                </div>

                <div className="smart-item full-width">
                  <div className="smart-header">
                    <span className="smart-badge red">T</span>
                    <label className="smart-label">Temporal</label>
                  </div>
                  <textarea
                    className="smart-textarea"
                    placeholder="¿Cuándo se logrará? Ej: Al finalizar el primer año de operación..."
                    rows="2"
                    value={objective.temporal}
                    onChange={(e) => handleSpecificObjectiveChange(objective.id, 'temporal', e.target.value)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Información SMART */}
      <div className="info-card">
        <h3 className="info-title">¿Qué es un objetivo SMART?</h3>
        <div className="info-grid">
          <div className="info-item">
            <span className="info-badge blue">E</span>
            <div>
              <strong>Específico:</strong> Debe ser claro y concreto sobre qué se quiere lograr.
            </div>
          </div>
          <div className="info-item">
            <span className="info-badge green">M</span>
            <div>
              <strong>Medible:</strong> Debe incluir criterios cuantificables para medir el progreso.
            </div>
          </div>
          <div className="info-item">
            <span className="info-badge purple">A</span>
            <div>
              <strong>Alcanzable:</strong> Debe ser realista y posible de lograr con los recursos disponibles.
            </div>
          </div>
          <div className="info-item">
            <span className="info-badge orange">R</span>
            <div>
              <strong>Relevante:</strong> Debe estar alineado con los objetivos generales del negocio.
            </div>
          </div>
          <div className="info-item">
            <span className="info-badge red">T</span>
            <div>
              <strong>Temporal:</strong> Debe tener un plazo definido para su cumplimiento.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketingObjectives;