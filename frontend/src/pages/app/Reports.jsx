import React, { useState } from 'react';
import { BarChart3, CheckCircle2, Download, FileText, RefreshCw, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BUSINESS_PLAN_AREAS } from '../../constants/businessPlanAreas';
import { useBusinessPlan } from '../../hooks/useBusinessPlan';
import { countPlanFields, hasPlanData } from '../../utils/planProgress.mjs';
import { getWinazFormOverview } from '../../utils/winazFormOverview.mjs';

const Reports = () => {
  const {
    businessPlan,
    loading,
    error,
    fetchBusinessPlan,
    generateReport,
    completionPercentage
  } = useBusinessPlan();
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const [exportSuccess, setExportSuccess] = useState('');

  const areasWithData = BUSINESS_PLAN_AREAS.filter((area) => {
    const section = businessPlan[area.key];
    return hasPlanData(section);
  });
  const areasToComplete = BUSINESS_PLAN_AREAS.filter((area) => !areasWithData.includes(area));

  const handleExport = async () => {
    setExporting(true);
    setExportError('');
    setExportSuccess('');
    try {
      await generateReport('json');
      setExportSuccess('Reporte JSON descargado. Incluye la información guardada en tu plan.');
    } catch (requestError) {
      console.error('No se pudo exportar el reporte del plan:', requestError);
      setExportError(requestError.userMessage || requestError.message || 'No se pudo generar el reporte.');
    } finally {
      setExporting(false);
    }
  };

  const handleRetry = async () => {
    try {
      await fetchBusinessPlan();
    } catch (requestError) {
      console.error('No se pudo volver a cargar el plan para reportes:', requestError);
    }
  };

  if (loading) {
    return <div className="page-loading" role="status" aria-live="polite">Cargando el plan para generar reportes…</div>;
  }

  if (error) {
    return (
      <section className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-900" role="alert">
        <h1 className="mb-2 text-2xl font-bold">No se pudo cargar el reporte</h1>
        <p className="mb-4">{error}</p>
        <button
          type="button"
          className="rounded-lg bg-red-700 px-4 py-2 font-semibold text-white hover:bg-red-800"
          onClick={handleRetry}
        >
          Reintentar
        </button>
      </section>
    );
  }

  const metrics = [
    { label: 'Áreas con información', value: `${areasWithData.length} de ${BUSINESS_PLAN_AREAS.length}`, icon: CheckCircle2 },
    { label: 'Áreas con datos (%)', value: `${completionPercentage}%`, icon: BarChart3 },
    { label: 'Áreas sin datos', value: areasToComplete.length, icon: Target }
  ];
  const winazCanvas = businessPlan.templateId === 'winaz-sample'
    ? getWinazFormOverview(businessPlan)
    : null;

  return (
    <div className="space-y-6">
      <header className="rounded-xl border border-gray-200 bg-white p-6 shadow-lg">
        <div className="flex items-start gap-4">
          <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
            <FileText size={28} />
          </div>
          <div>
            <h1 className="mb-2 text-3xl font-bold text-gray-900">Reportes del plan</h1>
            <p className="text-gray-600">
              Revisa qué áreas tienen datos y descarga un archivo con la información guardada de{' '}
              <strong>{businessPlan.name || 'Mi plan estratégico'}</strong>.
            </p>
          </div>
        </div>
      </header>

      {businessPlan.templateId === 'winaz-sample' && (
        <section className="space-y-4 rounded-xl border border-violet-200 bg-violet-50 p-6" aria-labelledby="winaz-report-title">
          <div>
            <h2 id="winaz-report-title" className="text-xl font-semibold text-gray-900">Resumen del caso Winaz</h2>
            <p className="mt-1 text-sm text-gray-700">
              Ejemplo de comercio electrónico de juguetes educativos y servicios de apoyo familiar, basado en el documento fuente.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <article className="rounded-lg bg-white p-4">
              <h3 className="font-semibold text-gray-900">Propuesta y clientes</h3>
              <p className="text-sm text-gray-600">{winazCanvas.canvasSaved ? 'Canvas guardado' : 'Ejemplo inicial de Canvas aún no guardado'}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-700">
                {winazCanvas.valueProposition.map((item, index) => <li key={`propuesta-${index}`}>{item}</li>)}
                {winazCanvas.customerSegments.map((item, index) => <li key={`cliente-${index}`}>{item}</li>)}
              </ul>
            </article>
            <article className="rounded-lg bg-white p-4">
              <h3 className="font-semibold text-gray-900">Oferta y mercado</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-700">
                {businessPlan.marketing.offer.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <p className="mt-2 text-sm text-gray-700">
                Ubicaciones: {businessPlan.marketing.targetLocations.join(', ')}.
                {' '}Edades: {businessPlan.marketing.ageGroups.join(', ')}.
              </p>
            </article>
            <article className="rounded-lg bg-white p-4 md:col-span-2">
              <h3 className="font-semibold text-gray-900">Indicadores financieros reportados</h3>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3 lg:grid-cols-5">
                <div><dt className="text-gray-600">Financiamiento</dt><dd className="font-semibold">{businessPlan.financial.financingMix.debtPercent}% deuda / {businessPlan.financial.financingMix.equityPercent}% capital</dd></div>
                <div><dt className="text-gray-600">WACC</dt><dd className="font-semibold">{businessPlan.financial.waccPercent}%</dd></div>
                <div><dt className="text-gray-600">VAN reportado</dt><dd className="font-semibold">$ {businessPlan.financial.vanCLP.toLocaleString('es-CL')} CLP</dd></div>
                <div><dt className="text-gray-600">TIR reportada</dt><dd className="font-semibold">{businessPlan.financial.tirPercent}%</dd></div>
                <div><dt className="text-gray-600">Recuperación</dt><dd className="font-semibold">{businessPlan.financial.paybackYears} años</dd></div>
              </dl>
            </article>
          </div>
          <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900" role="note">
            {businessPlan.financial.sourceNote} Las inconsistencias de mercado, escenarios y etiquetas de productos también se conservan en el reporte JSON.
          </p>
        </section>
      )}

      <section aria-label="Resumen del reporte" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {metrics.map(({ label, value, icon: Icon }) => (
          <article key={label} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center gap-3 text-blue-700">
              <Icon size={22} />
              <h2 className="font-semibold">{label}</h2>
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
          </article>
        ))}
      </section>
      <p className="text-sm text-gray-600">El porcentaje indica áreas con algún dato guardado; no mide formularios completados.</p>

      <section className="rounded-xl bg-white p-6 shadow-lg">
        <div className="mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Contenido del reporte</h2>
          <p className="mt-1 text-sm text-gray-600">
            El archivo incluye las áreas con datos guardados; las pendientes se muestran aquí para que puedas completarlas.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {BUSINESS_PLAN_AREAS.map((area) => {
            const section = businessPlan[area.key];
            const fieldCount = countPlanFields(section);
            const hasData = fieldCount > 0;

            return (
              <article key={area.key} className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <h3 className="font-semibold text-gray-900">{area.name}</h3>
                <p className={`my-2 text-sm ${hasData ? 'text-green-700' : 'text-gray-600'}`}>
                  {hasData ? `${fieldCount} campos guardados en el plan` : 'Sin información guardada en el plan'}
                </p>
                <Link className="font-medium text-blue-700 hover:text-blue-900" to={area.path}>
                  {hasData ? 'Revisar área' : 'Completar área'} →
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-blue-200 bg-blue-50 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="mb-1 text-lg font-semibold text-blue-900">Descargar reporte</h2>
          <p className="text-sm text-blue-800">
            Se genera un archivo JSON con los datos actuales del plan estratégico.
          </p>
          {exportSuccess && <p className="mt-2 text-sm font-medium text-green-800" role="status">{exportSuccess}</p>}
          {exportError && <p className="mt-2 text-sm font-medium text-red-800" role="alert">{exportError}</p>}
        </div>
        <button
          type="button"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
          onClick={handleExport}
          disabled={exporting}
        >
          {exporting ? <RefreshCw size={18} className="animate-spin" /> : <Download size={18} />}
          {exporting ? 'Preparando…' : 'Descargar reporte JSON'}
        </button>
      </section>
    </div>
  );
};

export default Reports;
