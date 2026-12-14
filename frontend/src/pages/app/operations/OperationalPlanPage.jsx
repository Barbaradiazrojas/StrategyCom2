import { accountDataStorage } from '../../../services/accountDataStorage.js';
import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import './OperationalPlanPage.css';

const templates = {
  quality: {
    title: 'Control de Calidad',
    description: 'Define estándares, indicadores y controles para asegurar la calidad del producto o servicio.',
    storageKey: 'strategyCom_qualityControl',
    fields: [
      { key: 'process', label: 'Proceso o entregable', placeholder: 'Ej. Atención de pedidos' },
      { key: 'standard', label: 'Estándar de calidad', placeholder: 'Ej. Pedido completo y sin errores' },
      { key: 'metric', label: 'Indicador', placeholder: 'Ej. Porcentaje de pedidos correctos' },
      { key: 'target', label: 'Meta', placeholder: 'Ej. ≥ 98%' },
      { key: 'frequency', label: 'Frecuencia de revisión', placeholder: 'Ej. Semanal' }
    ],
    initial: [
      { process: '', standard: '', metric: '', target: '', frequency: '' }
    ]
  },
  logistics: {
    title: 'Logística y Distribución',
    description: 'Mapea el recorrido desde el abastecimiento hasta la entrega e identifica riesgos y mitigaciones.',
    storageKey: 'strategyCom_logistics',
    fields: [
      { key: 'stage', label: 'Etapa', placeholder: 'Ej. Abastecimiento' },
      { key: 'partner', label: 'Proveedor o responsable', placeholder: 'Nombre o rol' },
      { key: 'leadTime', label: 'Plazo estimado', placeholder: 'Ej. 3 días' },
      { key: 'risk', label: 'Riesgo principal', placeholder: 'Ej. Retraso del proveedor' },
      { key: 'mitigation', label: 'Plan de mitigación', placeholder: 'Ej. Mantener proveedor alternativo' }
    ],
    initial: [
      { stage: 'Abastecimiento', partner: '', leadTime: '', risk: '', mitigation: '' },
      { stage: 'Entrega al cliente', partner: '', leadTime: '', risk: '', mitigation: '' }
    ]
  }
};

function readItems(key, defaults) {
  try {
    return JSON.parse(accountDataStorage.getItem(key)) || defaults;
  } catch {
    return defaults;
  }
}

export default function OperationalPlanPage({ mode }) {
  const template = templates[mode];
  const { user } = useAuth();
  const storageKey = `${template.storageKey}:${user?.id || 'guest'}`;
  const [items, setItems] = useState(() => readItems(storageKey, template.initial));
  const [message, setMessage] = useState('');

  useEffect(() => {
    setItems(readItems(storageKey, template.initial));
  }, [storageKey, template.initial]);

  const updateItem = (index, key, value) => {
    setItems((current) => current.map((item, itemIndex) => (
      itemIndex === index ? { ...item, [key]: value } : item
    )));
    setMessage('');
  };

  const addItem = () => {
    setItems((current) => [...current, Object.fromEntries(template.fields.map(({ key }) => [key, '']))]);
  };

  const removeItem = (index) => {
    setItems((current) => current.filter((_, itemIndex) => itemIndex !== index));
  };

  const save = () => {
    try {
      accountDataStorage.setItem(storageKey, JSON.stringify(items));
      setMessage('Cambios enviados para guardar en tu cuenta.');
    } catch (error) {
      console.error('No se pudo guardar el plan operativo:', error);
      setMessage('No se pudo iniciar el guardado. Vuelve a cargar los datos y reintenta.');
    }
  };

  return (
    <section className="operational-plan">
      <header className="operational-plan__header">
        <div>
          <p className="operational-plan__eyebrow">Plan de Operaciones</p>
          <h1>{template.title}</h1>
          <p>{template.description}</p>
        </div>
        <button type="button" className="operational-plan__save" onClick={save}>
          <Save size={17} /> Guardar
        </button>
      </header>

      {message && <p className="operational-plan__message" role="status">{message}</p>}

      <div className="operational-plan__list">
        {items.map((item, index) => (
          <article className="operational-plan__card" key={`${mode}-${index}`}>
            <div className="operational-plan__card-heading">
              <h2>{mode === 'quality' ? `Control ${index + 1}` : `Etapa ${index + 1}`}</h2>
              <button
                type="button"
                className="operational-plan__remove"
                aria-label={`Eliminar ${mode === 'quality' ? 'control' : 'etapa'} ${index + 1}`}
                onClick={() => removeItem(index)}
                disabled={items.length === 1}
              >
                <Trash2 size={17} />
              </button>
            </div>
            <div className="operational-plan__fields">
              {template.fields.map(({ key, label, placeholder }) => (
                <label key={key}>
                  <span>{label}</span>
                  <input
                    value={item[key] || ''}
                    placeholder={placeholder}
                    onChange={(event) => updateItem(index, key, event.target.value)}
                  />
                </label>
              ))}
            </div>
          </article>
        ))}
      </div>

      <button type="button" className="operational-plan__add" onClick={addItem}>
        <Plus size={17} /> Añadir {mode === 'quality' ? 'control' : 'etapa'}
      </button>
    </section>
  );
}
