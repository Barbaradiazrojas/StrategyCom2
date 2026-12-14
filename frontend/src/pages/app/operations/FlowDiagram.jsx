import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/operations/FlowDiagram.jsx
import React, { useState, useEffect } from 'react';
import {
  GitBranch,
  Plus,
  Trash2,
  Save,
  Download,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Square,
  Circle,
  Diamond,
  ArrowDownCircle,
  Edit,
  Copy
} from 'lucide-react';
import './FlowDiagram.css';

const FlowDiagram = () => {
  const [processName, setProcessName] = useState('');
  const [processDescription, setProcessDescription] = useState('');

  const [flowSteps, setFlowSteps] = useState([
    {
      id: 1,
      type: 'start',
      label: 'Inicio',
      description: 'Punto de inicio del proceso',
      responsible: '',
      duration: ''
    }
  ]);

  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // Tipos de pasos en el diagrama de flujo
  const stepTypes = [
    { value: 'start', label: 'Inicio', icon: Circle, color: '#10b981' },
    { value: 'process', label: 'Proceso', icon: Square, color: '#3b82f6' },
    { value: 'decision', label: 'Decisión', icon: Diamond, color: '#f59e0b' },
    { value: 'end', label: 'Fin', icon: Circle, color: '#ef4444' }
  ];

  // Cargar datos guardados
  useEffect(() => {
    const savedData = accountDataStorage.getItem('flowDiagram');
    if (savedData) {
      const data = JSON.parse(savedData);
      setProcessName(data.processName || '');
      setProcessDescription(data.processDescription || '');
      setFlowSteps(data.flowSteps || flowSteps);
    }
  }, []);

  const handleAddStep = () => {
    const newId = Math.max(...flowSteps.map(s => s.id), 0) + 1;
    setFlowSteps([...flowSteps, {
      id: newId,
      type: 'process',
      label: '',
      description: '',
      responsible: '',
      duration: ''
    }]);
    setSaved(false);
  };

  const handleUpdateStep = (id, field, value) => {
    setFlowSteps(flowSteps.map(step =>
      step.id === id ? { ...step, [field]: value } : step
    ));
    setSaved(false);
  };

  const handleDeleteStep = (id) => {
    if (flowSteps.length > 1) {
      setFlowSteps(flowSteps.filter(step => step.id !== id));
      setSaved(false);
    }
  };

  const handleDuplicateStep = (id) => {
    const stepToDuplicate = flowSteps.find(step => step.id === id);
    if (stepToDuplicate) {
      const newId = Math.max(...flowSteps.map(s => s.id), 0) + 1;
      const newStep = { ...stepToDuplicate, id: newId, label: `${stepToDuplicate.label} (copia)` };
      const index = flowSteps.findIndex(step => step.id === id);
      const newSteps = [...flowSteps];
      newSteps.splice(index + 1, 0, newStep);
      setFlowSteps(newSteps);
      setSaved(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!processName.trim()) {
      newErrors.processName = 'El nombre del proceso es requerido';
    }

    flowSteps.forEach((step, index) => {
      if (!step.label.trim()) {
        newErrors[`step_${step.id}_label`] = `La etiqueta del paso ${index + 1} es requerida`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validateForm()) {
      const dataToSave = {
        processName,
        processDescription,
        flowSteps,
        lastUpdated: new Date().toISOString()
      };
      accountDataStorage.setItem('flowDiagram', JSON.stringify(dataToSave));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  const handleExport = () => {
    const dataToExport = {
      processName,
      processDescription,
      flowSteps
    };
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diagrama-flujo-${processName.replace(/\s+/g, '-').toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getStepTypeInfo = (type) => {
    return stepTypes.find(t => t.value === type) || stepTypes[1];
  };

  return (
    <div className="flow-diagram-container">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <GitBranch size={32} className="header-icon" />
          <div>
            <h1>Diagrama de Flujo de Operaciones</h1>
            <p>Define y documenta los procesos operativos de tu organización</p>
          </div>
        </div>
        <div className="header-actions">
          <button className="btn-secondary" onClick={handleExport}>
            <Download size={20} />
            Exportar
          </button>
          <button className="btn-primary" onClick={handleSave}>
            <Save size={20} />
            Guardar
          </button>
        </div>
      </div>

      {/* Mensaje de guardado */}
      {saved && (
        <div className="alert alert-success">
          <CheckCircle2 size={20} />
          <span>¡Diagrama guardado exitosamente!</span>
        </div>
      )}

      {/* Información del proceso */}
      <div className="card">
        <div className="card-header">
          <h3>Información del Proceso</h3>
        </div>
        <div className="form-group">
          <label>Nombre del Proceso *</label>
          <input
            type="text"
            value={processName}
            onChange={(e) => {
              setProcessName(e.target.value);
              setSaved(false);
            }}
            placeholder="Ej: Proceso de atención al cliente"
            className={errors.processName ? 'error' : ''}
          />
          {errors.processName && (
            <span className="error-message">
              <AlertCircle size={14} />
              {errors.processName}
            </span>
          )}
        </div>
        <div className="form-group">
          <label>Descripción del Proceso</label>
          <textarea
            value={processDescription}
            onChange={(e) => {
              setProcessDescription(e.target.value);
              setSaved(false);
            }}
            placeholder="Describe el propósito y alcance del proceso..."
            rows={4}
          />
        </div>
      </div>

      {/* Pasos del diagrama */}
      <div className="card">
        <div className="card-header">
          <h3>Pasos del Proceso ({flowSteps.length})</h3>
          <button className="btn-primary-small" onClick={handleAddStep}>
            <Plus size={16} />
            Agregar Paso
          </button>
        </div>

        <div className="flow-steps-container">
          {flowSteps.map((step, index) => {
            const stepTypeInfo = getStepTypeInfo(step.type);
            const StepIcon = stepTypeInfo.icon;

            return (
              <div key={step.id} className="flow-step-wrapper">
                <div className="flow-step-card" style={{ borderColor: stepTypeInfo.color }}>
                  <div className="step-number" style={{ background: stepTypeInfo.color }}>
                    {index + 1}
                  </div>

                  <div className="step-content">
                    <div className="step-header">
                      <div className="step-type-selector">
                        <StepIcon size={20} style={{ color: stepTypeInfo.color }} />
                        <select
                          value={step.type}
                          onChange={(e) => handleUpdateStep(step.id, 'type', e.target.value)}
                          className="step-type-select"
                        >
                          {stepTypes.map(type => (
                            <option key={type.value} value={type.value}>
                              {type.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="step-actions">
                        <button
                          className="btn-icon"
                          onClick={() => handleDuplicateStep(step.id)}
                          title="Duplicar paso"
                        >
                          <Copy size={16} />
                        </button>
                        <button
                          className="btn-icon danger"
                          onClick={() => handleDeleteStep(step.id)}
                          disabled={flowSteps.length === 1}
                          title="Eliminar paso"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="step-form">
                      <div className="form-group">
                        <label>Etiqueta del Paso *</label>
                        <input
                          type="text"
                          value={step.label}
                          onChange={(e) => handleUpdateStep(step.id, 'label', e.target.value)}
                          placeholder="Ej: Recibir solicitud del cliente"
                          className={errors[`step_${step.id}_label`] ? 'error' : ''}
                        />
                        {errors[`step_${step.id}_label`] && (
                          <span className="error-message">
                            <AlertCircle size={14} />
                            {errors[`step_${step.id}_label`]}
                          </span>
                        )}
                      </div>

                      <div className="form-group">
                        <label>Descripción</label>
                        <textarea
                          value={step.description}
                          onChange={(e) => handleUpdateStep(step.id, 'description', e.target.value)}
                          placeholder="Describe las actividades de este paso..."
                          rows={3}
                        />
                      </div>

                      <div className="form-row">
                        <div className="form-group">
                          <label>Responsable</label>
                          <input
                            type="text"
                            value={step.responsible}
                            onChange={(e) => handleUpdateStep(step.id, 'responsible', e.target.value)}
                            placeholder="Ej: Departamento de Ventas"
                          />
                        </div>
                        <div className="form-group">
                          <label>Duración Estimada</label>
                          <input
                            type="text"
                            value={step.duration}
                            onChange={(e) => handleUpdateStep(step.id, 'duration', e.target.value)}
                            placeholder="Ej: 2 horas"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Arrow connector */}
                {index < flowSteps.length - 1 && (
                  <div className="flow-connector">
                    <ArrowDownCircle size={24} className="arrow-icon" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Resumen */}
      <div className="card">
        <div className="card-header">
          <h3>Resumen del Proceso</h3>
        </div>
        <div className="summary-grid">
          <div className="summary-card">
            <div className="summary-label">Total de Pasos</div>
            <div className="summary-value">{flowSteps.length}</div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Procesos</div>
            <div className="summary-value">
              {flowSteps.filter(s => s.type === 'process').length}
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Decisiones</div>
            <div className="summary-value">
              {flowSteps.filter(s => s.type === 'decision').length}
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Duración Total</div>
            <div className="summary-value">
              {flowSteps.filter(s => s.duration).length > 0
                ? `${flowSteps.filter(s => s.duration).length} pasos definidos`
                : 'No definida'}
            </div>
          </div>
        </div>
      </div>

      {/* Guía de uso */}
      <div className="card info-card">
        <div className="card-header">
          <h3>Guía de Uso</h3>
        </div>
        <div className="guide-content">
          <div className="guide-section">
            <h4>Tipos de Pasos:</h4>
            <ul>
              {stepTypes.map(type => {
                const Icon = type.icon;
                return (
                  <li key={type.value}>
                    <Icon size={16} style={{ color: type.color }} />
                    <strong>{type.label}:</strong>
                    {type.value === 'start' && ' Marca el inicio del proceso'}
                    {type.value === 'process' && ' Actividad o tarea a realizar'}
                    {type.value === 'decision' && ' Punto de decisión que divide el flujo'}
                    {type.value === 'end' && ' Marca el fin del proceso'}
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="guide-section">
            <h4>Consejos:</h4>
            <ul>
              <li>Define claramente cada paso del proceso</li>
              <li>Asigna responsables específicos a cada actividad</li>
              <li>Estima tiempos realistas para cada paso</li>
              <li>Usa decisiones para ramificar el flujo cuando sea necesario</li>
              <li>Revisa y actualiza el diagrama periódicamente</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlowDiagram;
