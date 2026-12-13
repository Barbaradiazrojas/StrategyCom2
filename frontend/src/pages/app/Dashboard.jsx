import React from 'react';
import { Activity, BarChart3, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBusinessPlan } from '../../hooks/useBusinessPlan';

const PLAN_AREAS = [
  { key: 'strategic', name: 'Dirección estratégica', path: '/mission-vision' },
  { key: 'marketing', name: 'Plan de marketing', path: '/marketing-objectives' },
  { key: 'operations', name: 'Plan de operaciones', path: '/operations-objectives' },
  { key: 'financial', name: 'Plan financiero', path: '/financial-objectives' },
  { key: 'hr', name: 'Recursos humanos', path: '/hr-objectives' }
];

const MetricCard = ({ title, value, color, icon: Icon }) => {
  const colorClasses = {
    blue: 'border-blue-200 bg-blue-50 text-blue-600',
    green: 'border-green-200 bg-green-50 text-green-600',
    purple: 'border-purple-200 bg-purple-50 text-purple-600',
    orange: 'border-orange-200 bg-orange-50 text-orange-600'
  };

  return (
    <div className={`rounded-xl border-2 p-6 shadow-lg transition-shadow hover:shadow-xl ${colorClasses[color]}`}>
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="mb-1 text-sm font-medium text-gray-600">{title}</p>
          <p className="break-words text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <Icon size={24} className="shrink-0" />
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { businessPlan, completionPercentage } = useBusinessPlan();
  const areasWithData = PLAN_AREAS.filter((area) => {
    const section = businessPlan[area.key];
    return section && Object.keys(section).length > 0;
  });
  const areasToStart = PLAN_AREAS.filter((area) => !areasWithData.includes(area));

  const metrics = [
    { title: 'Áreas con información', value: `${areasWithData.length} de ${PLAN_AREAS.length}`, color: 'blue', icon: Target },
    { title: 'Avance estimado del plan', value: `${completionPercentage}%`, color: 'green', icon: Activity },
    { title: 'Áreas por iniciar', value: areasToStart.length, color: 'orange', icon: BarChart3 }
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-lg">
        <h1 className="mb-2 text-3xl font-bold text-gray-900">Dashboard Principal</h1>
        <p className="text-gray-600">
          Resumen de las áreas de tu plan estratégico: <strong>{businessPlan.name || 'Mi plan estratégico'}</strong>
        </p>
      </section>

      <section aria-label="Resumen del plan" className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {metrics.map((metric) => <MetricCard key={metric.title} {...metric} />)}
      </section>

      <section className="rounded-xl bg-white p-6 shadow-lg">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">Áreas de tu plan</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PLAN_AREAS.map((area) => {
            const hasData = areasWithData.includes(area);
            return (
              <article key={area.key} className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <h3 className="font-semibold text-gray-900">{area.name}</h3>
                <p className={`my-2 text-sm ${hasData ? 'text-green-700' : 'text-gray-600'}`}>
                  {hasData ? 'Tiene información guardada en el plan' : 'Aún no tiene información guardada en el plan'}
                </p>
                <Link className="font-medium text-blue-700 hover:text-blue-900" to={area.path}>
                  {hasData ? 'Revisar área' : 'Empezar área'} →
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-blue-200 bg-blue-50 p-6">
        <h2 className="mb-2 text-lg font-semibold text-blue-900">
          {areasToStart.length ? 'Próximo paso' : 'Plan en marcha'}
        </h2>
        {areasToStart.length ? (
          <>
            <p className="mb-4 text-blue-800">
              Continúa estructurando tu emprendimiento. Empieza por completar {areasToStart[0].name}.
            </p>
            <Link className="font-medium text-blue-900 underline" to={areasToStart[0].path}>
              Abrir {areasToStart[0].name} →
            </Link>
          </>
        ) : (
          <p className="text-blue-800">
            Ya guardaste información en todas las áreas del plan. Revísalas y mantén tus decisiones actualizadas.
          </p>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
