import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cog,
  Compass,
  FileText,
  Layers,
  Megaphone,
  RefreshCw,
  Rocket,
  Sparkles,
  Target,
  Users,
  Wallet
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BUSINESS_PLAN_AREAS } from '../../constants/businessPlanAreas';
import { WINAZ_SAMPLE_PLAN } from '../../constants/winazSamplePlan';
import { WINAZ_FINANCIAL_OBJECTIVES, WINAZ_OPERATIONS_OBJECTIVES, WINAZ_SEGMENTATION } from '../../constants/winazFormDefaults.mjs';
import { getWinazReference } from '../../constants/winazReference.mjs';
import { useAuth } from '../../hooks/useAuth';
import { useBusinessPlan } from '../../hooks/useBusinessPlan';
import { countPlanFields, hasPlanData } from '../../utils/planProgress.mjs';
import { getWinazFormOverview } from '../../utils/winazFormOverview.mjs';
import './Dashboard.css';

const AREA_VISUALS = {
  strategic: { icon: Compass, tone: 'violet', description: 'Misión, visión, objetivos y estrategia del negocio.' },
  marketing: { icon: Megaphone, tone: 'amber', description: 'Segmentación, posicionamiento y mix de marketing.' },
  operations: { icon: Cog, tone: 'blue', description: 'Procesos, capacidad y control de calidad.' },
  financial: { icon: Wallet, tone: 'emerald', description: 'Inversión, flujos y escenarios de riesgo.' },
  hr: { icon: Users, tone: 'indigo', description: 'Estructura, políticas y plan de capacitación.' }
};

const QUICK_LINKS = [
  { to: '/problem-analysis', label: 'Análisis del problema', icon: Target },
  { to: '/canvas-method', label: 'Business Model Canvas', icon: Layers },
  { to: '/reports', label: 'Reportes del plan', icon: FileText }
];

const RING_RADIUS = 54;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

const prefersReducedMotion = () => (
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
);

const useCountUp = (target, duration = 900) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setValue(target);
      return undefined;
    }
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      setValue(Math.round(target * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 20) return 'Buenas tardes';
  return 'Buenas noches';
};

const ProgressRing = ({ percent }) => {
  const [drawn, setDrawn] = useState(false);
  const displayed = useCountUp(percent, 1100);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const offset = RING_LENGTH * (1 - (drawn ? percent : 0) / 100);

  return (
    <div className="dash-ring" role="img" aria-label={`Áreas con datos: ${percent}%`}>
      <svg viewBox="0 0 128 128" aria-hidden="true">
        <defs>
          <linearGradient id="dash-ring-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--c-violet)" />
            <stop offset="100%" stopColor="var(--c-blue)" />
          </linearGradient>
        </defs>
        <circle className="dash-ring__track" cx="64" cy="64" r={RING_RADIUS} />
        <circle
          className="dash-ring__bar"
          cx="64"
          cy="64"
          r={RING_RADIUS}
          strokeDasharray={RING_LENGTH}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="dash-ring__label">
        <strong>{displayed}<span>%</span></strong>
        <small>áreas con datos</small>
      </div>
    </div>
  );
};

const MetricCard = ({ title, value, suffix = '', icon: Icon, tone, index }) => {
  const displayed = useCountUp(value);
  return (
    <article className={`dash-metric dash-tone--${tone} dash-reveal`} style={{ '--i': index }}>
      <span className="dash-metric__icon"><Icon size={20} aria-hidden="true" /></span>
      <p className="dash-metric__value">{displayed}{suffix}</p>
      <p className="dash-metric__title">{title}</p>
    </article>
  );
};

const DashboardSkeleton = () => (
  <div className="dash" role="status" aria-live="polite" aria-label="Cargando el plan">
    <div className="dash-skeleton dash-skeleton--hero" />
    <div className="dash-metrics">
      {[0, 1, 2, 3].map((item) => <div key={item} className="dash-skeleton dash-skeleton--metric" />)}
    </div>
    <div className="dash-areas">
      {BUSINESS_PLAN_AREAS.map((area) => <div key={area.key} className="dash-skeleton dash-skeleton--area" />)}
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const {
    businessPlan,
    loading,
    error,
    fetchBusinessPlan,
    createBusinessPlan,
    completionPercentage
  } = useBusinessPlan();
  const [creatingWinaz, setCreatingWinaz] = useState(false);
  const [winazError, setWinazError] = useState('');

  if (loading) return <DashboardSkeleton />;

  const areas = BUSINESS_PLAN_AREAS.map((area) => {
    const section = businessPlan[area.key];
    const done = hasPlanData(section);
    return {
      ...area,
      ...AREA_VISUALS[area.key],
      done,
      records: countPlanFields(section)
    };
  });
  const areasDone = areas.filter((area) => area.done);
  const areasToStart = areas.filter((area) => !area.done);
  const totalRecords = areas.reduce((sum, area) => sum + area.records, 0);
  const nextArea = areasToStart[0];
  const firstName = user?.name?.trim().split(/\s+/)[0];
  const planName = businessPlan.name || 'Mi plan estratégico';
  const isWinazSample = businessPlan.templateId === 'winaz-sample';
  const winazForms = isWinazSample ? getWinazFormOverview(businessPlan) : null;

  const handleCreateWinazSample = async () => {
    setCreatingWinaz(true);
    setWinazError('');
    try {
      await createBusinessPlan(WINAZ_SAMPLE_PLAN);
    } catch (requestError) {
      console.error('No se pudo crear el plan de ejemplo Winaz:', requestError);
      setWinazError(requestError.userMessage || requestError.message || 'No se pudo crear el ejemplo.');
    } finally {
      setCreatingWinaz(false);
    }
  };

  const metrics = [
    { title: 'Áreas con información', value: areasDone.length, suffix: `/${areas.length}`, icon: CheckCircle2, tone: 'emerald' },
    { title: 'Áreas con datos (%)', value: completionPercentage, suffix: '%', icon: Rocket, tone: 'violet' },
    { title: 'Áreas por iniciar', value: areasToStart.length, icon: Sparkles, tone: 'amber' },
    { title: 'Campos en el plan', value: totalRecords, icon: Layers, tone: 'blue' }
  ];

  return (
    <div className="dash">
      {error && (
        <div className="dash-alert" role="alert">
          <span>No se pudo actualizar tu plan: {error}</span>
          <button type="button" onClick={() => fetchBusinessPlan().catch(() => {})}>
            <RefreshCw size={14} aria-hidden="true" /> Reintentar
          </button>
        </div>
      )}

      <section className="dash-hero dash-reveal" style={{ '--i': 0 }}>
        <span className="dash-orb dash-orb--one" aria-hidden="true" />
        <span className="dash-orb dash-orb--two" aria-hidden="true" />

        <div className="dash-hero__main">
          <p className="dash-eyebrow"><Sparkles size={14} aria-hidden="true" /> Panel de control</p>
          <h1 className="dash-hero__title">
            {getGreeting()}{firstName ? ',' : ''} {firstName && <em>{firstName}</em>}
          </h1>
          <p className="dash-hero__text">
            Así va tu plan <strong>{planName}</strong>.{' '}
            {areasToStart.length
              ? `Hay ${areasToStart.length} ${areasToStart.length === 1 ? 'área sin información guardada' : 'áreas sin información guardada'}.`
              : 'Todas las áreas ya tienen información. ¡Excelente trabajo!'}
          </p>
          <div className="dash-hero__actions">
            {nextArea ? (
              <Link className="dash-btn dash-btn--primary" to={nextArea.path}>
                Continuar con {nextArea.name} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ) : (
              <Link className="dash-btn dash-btn--primary" to="/reports">
                Ver reportes <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
            <Link className="dash-btn dash-btn--ghost" to="/reports">Reportes</Link>
          </div>
        </div>

        <ProgressRing percent={completionPercentage} />

        <ol className="dash-journey" aria-label="Ruta del plan">
          {areas.map((area, index) => {
            const Icon = area.icon;
            return (
              <li
                key={area.key}
                className={`dash-journey__step dash-tone--${area.tone}${area.done ? ' is-done' : ''}`}
                style={{ '--i': index }}
              >
                <Link to={area.path} title={area.name}>
                  <span className="dash-journey__dot"><Icon size={16} aria-hidden="true" /></span>
                  <span className="dash-journey__label">{area.name}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="dash-metrics" aria-label="Resumen del plan">
        {metrics.map((metric, index) => (
          <MetricCard key={metric.title} {...metric} index={index + 1} />
        ))}
      </section>
      <p>El porcentaje muestra áreas con algún dato guardado; no mide formularios completados.</p>

      {user?.isWinazDemo && <section className="dash-example" aria-labelledby="dash-example-title">
        <div>
          <p className="dash-eyebrow"><Sparkles size={14} aria-hidden="true" /> Caso de demostración</p>
          <h2 id="dash-example-title">{isWinazSample ? 'Estás revisando el ejemplo Winaz' : 'Explora el plan con el caso Winaz'}</h2>
          <p>
            {isWinazSample
              ? 'El plan se creó como un ejemplo independiente. Revisa sus áreas o descarga el reporte.'
              : 'Crea un plan separado con la información del documento: juguetes educativos, apoyo familiar y proyecciones financieras.'}
            {' '}Las diferencias internas del documento fuente se mantienen indicadas para revisión.
          </p>
          {winazError && <p className="dash-example__error" role="alert">{winazError}</p>}
        </div>
        {isWinazSample ? (
          <Link className="dash-btn dash-btn--primary" to="/reports">
            Ver reporte <ArrowRight size={16} aria-hidden="true" />
          </Link>
        ) : (
          <button
            type="button"
            className="dash-btn dash-btn--primary"
            onClick={handleCreateWinazSample}
            disabled={creatingWinaz}
          >
            {creatingWinaz ? 'Creando ejemplo…' : 'Crear plan Winaz'}
            {!creatingWinaz && <ArrowRight size={16} aria-hidden="true" />}
          </button>
        )}
      </section>}

      {user?.isWinazDemo && isWinazSample && (
        <section aria-labelledby="dash-winaz-areas-title">
          <div className="dash-section-head">
            <h2 id="dash-winaz-areas-title">Formularios del caso Winaz</h2>
            <p>Al guardar los cambios en estas herramientas, el resumen se actualiza al volver al dashboard.</p>
          </div>
          <div className="dash-winaz-overview">
            <article>
              <h3>Misión y visión</h3>
              <p>{winazForms.missionSaved ? 'Guardado en el plan' : 'Ejemplo inicial aún no guardado'}</p>
              <ul><li>{winazForms.mission || 'Sin misión'}</li><li>{winazForms.vision || 'Sin visión'}</li></ul>
              <Link to="/mission-vision">Editar misión y visión →</Link>
            </article>
            <article>
              <h3>Propuesta de valor del Canvas</h3>
              <p>{winazForms.canvasSaved ? 'Guardado en el plan' : 'Ejemplo inicial aún no guardado'}</p>
              {winazForms.valueProposition.length
                ? <ul>{winazForms.valueProposition.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
                : <p>Sin elementos.</p>}
              <Link to="/canvas-method">Editar Canvas →</Link>
            </article>
            <article>
              <h3>Segmentación</h3>
              <p>{businessPlan.marketing?.segmentation ? 'Guardado en el plan' : 'Ejemplo inicial aún no guardado'}</p>
              <p>{(businessPlan.marketing?.segmentation || WINAZ_SEGMENTATION).geographic.ciudad}</p>
              <Link to="/segmentation">Editar segmentación →</Link>
            </article>
            <article>
              <h3>Objetivos financieros</h3>
              <p>{businessPlan.financial?.objectives ? 'Guardado en el plan' : 'Ejemplo inicial aún no guardado'}</p>
              <p>{(businessPlan.financial?.objectives || WINAZ_FINANCIAL_OBJECTIVES).generalObjective.financialGoal}</p>
              <Link to="/financial-objectives">Editar objetivos financieros →</Link>
            </article>
            <article>
              <h3>Objetivos de operaciones</h3>
              <p>{businessPlan.operations?.objectives ? 'Guardado en el plan' : 'Ejemplo inicial aún no guardado'}</p>
              <p>{(businessPlan.operations?.objectives || WINAZ_OPERATIONS_OBJECTIVES).general}</p>
              <Link to="/operations-objectives">Editar objetivos de operaciones →</Link>
            </article>
            <article>
              <h3>Estructura organizacional</h3>
              <p>{businessPlan.hr?.organizationalStructure ? 'Guardado en el plan' : 'Ejemplo inicial aún no guardado'}</p>
              <p>Dotación proyectada y cargos del estudio.</p>
              <Link to="/organizational-structure">Editar estructura →</Link>
            </article>
          </div>
        </section>
      )}

      {user?.isWinazDemo && isWinazSample && (
        <section aria-labelledby="dash-winaz-reference-title">
          <div className="dash-section-head">
            <h2 id="dash-winaz-reference-title">Referencias del documento Winaz</h2>
            <p>Referencias del documento original; no son resultados actuales ni datos de los formularios.</p>
          </div>
          <div className="dash-winaz-overview">
            {areas.map((area) => {
              const reference = getWinazReference(area.path, true, businessPlan);
              return (
                <article key={area.key}>
                  <h3>{area.name}</h3>
                  <ul>{reference.items.map((item) => <li key={item}>{item}</li>)}</ul>
                  <p>Fuente: {reference.source} <Link to={area.path}>Abrir herramienta →</Link></p>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section aria-labelledby="dash-areas-title">
        <div className="dash-section-head dash-reveal" style={{ '--i': 5 }}>
          <h2 id="dash-areas-title">Áreas de tu plan</h2>
          <p>{areasDone.length} de {areas.length} con información guardada</p>
        </div>
        <div className="dash-areas">
          {areas.map((area, index) => {
            const Icon = area.icon;
            return (
              <Link
                key={area.key}
                to={area.path}
                className={`dash-area dash-tone--${area.tone} dash-reveal${area.done ? ' is-done' : ''}`}
                style={{ '--i': index + 6 }}
              >
                <span className="dash-area__icon"><Icon size={22} aria-hidden="true" /></span>
                <span className={`dash-chip${area.done ? ' dash-chip--done' : ''}`}>
                  <i aria-hidden="true" />{area.done ? 'Con información' : 'Por iniciar'}
                </span>
                <h3>{area.name}</h3>
                <p>{area.description}</p>
                <span className="dash-area__foot">
                  <small>{area.done ? `${area.records} ${area.records === 1 ? 'campo' : 'campos'} en el plan` : 'Sin datos aún'}</small>
                  <span className="dash-area__cta">
                    {area.done ? 'Revisar' : 'Empezar'} <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="dash-bottom">
        <article className="dash-next dash-reveal" style={{ '--i': 11 }}>
          <p className="dash-eyebrow dash-eyebrow--light"><Rocket size={14} aria-hidden="true" />{nextArea ? 'Próximo paso' : 'Plan en marcha'}</p>
          {nextArea ? (
            <>
              <h2>Da el siguiente paso con <em>{nextArea.name}</em></h2>
              <p>Continúa estructurando tu emprendimiento: cada área completada acerca tu plan a ser ejecutable.</p>
              <Link className="dash-btn dash-btn--light" to={nextArea.path}>
                Abrir {nextArea.name} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </>
          ) : (
            <>
              <h2>Tu plan está <em>en marcha</em></h2>
              <p>Todas las áreas tienen alguna información guardada. Esto no implica que estén completas.</p>
              <Link className="dash-btn dash-btn--light" to="/reports">
                Ver reportes <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </>
          )}
        </article>

        <article className="dash-quick dash-reveal" style={{ '--i': 12 }}>
          <h2>Accesos rápidos</h2>
          <ul>
            {QUICK_LINKS.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Link to={to}>
                  <span><Icon size={16} aria-hidden="true" /></span>
                  {label}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </div>
  );
};

export default Dashboard;
