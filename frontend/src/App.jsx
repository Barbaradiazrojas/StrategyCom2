// frontend/src/App.js
import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import './App.css';

// Componentes comunes
import Navbar from './components/common/Navbar';
import Sidebar from './components/common/Sidebar';
import { useAuth } from './context/AuthContext';
import { useAccountData } from './context/AccountDataContext';
import { getWinazReferenceForPath } from './constants/winazReference.mjs';
import WinazReference from './components/common/WinazReference';

// Páginas públicas
const HomePage = lazy(() => import('./pages/public/HomePage'));
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const BlogPage = lazy(() => import('./pages/public/BlogPage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));

// Páginas de la aplicación
const Dashboard = lazy(() => import('./pages/app/Dashboard'));
const Reports = lazy(() => import('./pages/app/Reports'));

// ==================== ANÁLISIS ESTRATÉGICO ====================
const ProblemAnalysis = lazy(() => import('./pages/app/strategic/ProblemAnalysis'));
const CanvasMethod = lazy(() => import('./pages/app/strategic/CanvasMethod'));
const PestelAnalysis = lazy(() => import('./pages/app/strategic/PestelAnalysis'));
const PorterForces = lazy(() => import('./pages/app/strategic/PorterForces'));
const ValueChain = lazy(() => import('./pages/app/strategic/ValueChain'));
const SwotAnalysis = lazy(() => import('./pages/app/strategic/SwotAnalysis'));
const Benchmarking = lazy(() => import('./pages/app/strategic/Benchmarking'));
const CriticalFactors = lazy(() => import('./pages/app/strategic/CriticalFactors'));
const CompetitiveAdvantage = lazy(() => import('./pages/app/strategic/CompetitiveAdvantage'));

// ==================== DIRECCIÓN ESTRATÉGICA ====================
const MissionVision = lazy(() => import('./pages/app/direction/MissionVission'));
const StrategicObjectives = lazy(() => import('./pages/app/direction/StrategicObjectives'));
const GenericStrategy = lazy(() => import('./pages/app/direction/GenericStrategy'));
const BalancedScorecard = lazy(() => import('./pages/app/direction/BalancedScorecard'));

// ==================== PLAN FINANCIERO ====================
const FinancialObjectives = lazy(() => import('./pages/app/financial/FinancialObjectives'));
const RevenueEstimation = lazy(() => import('./pages/app/financial/RevenueEstimation'));
const CashFlow = lazy(() => import('./pages/app/financial/CashFlow'));
const RiskAnalysis = lazy(() => import('./pages/app/financial/RiskAnalysis'));
const InitialInvestment = lazy(() => import('./pages/app/financial/InitialInvestment'));
const WorkingCapital = lazy(() => import('./pages/app/financial/WorkingCapital'));
const CreditAnalysis = lazy(() => import('./pages/app/financial/CreditAnalysis'));
const FinancedFlow = lazy(() => import('./pages/app/financial/FinancedFlow'));
const Depreciation = lazy(() => import('./pages/app/financial/Depeciation'));
const ScenarioAnalysis = lazy(() => import('./pages/app/financial/ScenarioAnalysis'));
const SensitivityAnalysis = lazy(() => import('./pages/app/financial/SensitivityAnalysis'));

// ==================== PLAN DE MARKETING ====================
const MarketingObjectives = lazy(() => import('./pages/app/marketing/MarketingObjectives'));
const Segmentation = lazy(() => import('./pages/app/marketing/Segmentation'));
const MarketResearch = lazy(() => import('./pages/app/marketing/MarketResearch'));
const AnsoffMatrix = lazy(() => import('./pages/app/marketing/AnsoffMatrix'));
const Positioning = lazy(() => import('./pages/app/marketing/Positioning'));
const MarketingMix = lazy(() => import('./pages/app/marketing/MarketingMix'));
const DemandForecast = lazy(() => import('./pages/app/marketing/DemandForecast'));
const MarketingBudget = lazy(() => import('./pages/app/marketing/MarketingBudget'));

// ==================== OPERACIONES ====================
const OperationsObjectives = lazy(() => import('./pages/app/operations/OperationsObjectives'));
const FlowDiagram = lazy(() => import('./pages/app/operations/FlowDiagram'));
const GanttChart = lazy(() => import('./pages/app/operations/GanttChart'));
const OperationsBudget = lazy(() => import('./pages/app/operations/OperationsBudget'));
const OperationalPlanPage = lazy(() => import('./pages/app/operations/OperationalPlanPage'));

// ==================== RECURSOS HUMANOS ====================
const HRObjectives = lazy(() => import('./pages/app/hr/HRObjectives'));
const OrganizationalStructure = lazy(() => import('./pages/app/hr/OrganizationalStructure'));
const HRPolicies = lazy(() => import('./pages/app/hr/HRPolicies'));
const JobDescriptions = lazy(() => import('./pages/app/hr/JobDescriptions'));
const TrainingPlan = lazy(() => import('./pages/app/hr/TrainingPlan'));
const PerformanceEvaluation = lazy(() => import('./pages/app/hr/PerformanceEvaluation'));
const HRBudget = lazy(() => import('./pages/app/hr/HRBudget'));

/* ──────────────────────────────────────
   LAYOUTS
────────────────────────────────────── */

// Layout para páginas públicas (solo Navbar)
const PublicLayout = ({ children }) => (
  <div className="public-layout">
    {children}
  </div>
);

// Layout para páginas de la app (Navbar + Sidebar)
const AppLayout = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const {
    status,
    userId,
    importError: error,
    notice,
    pendingWrites,
    syncError,
    retryLoad,
    retrySync,
    dismissNotice
  } = useAccountData();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = React.useState(() => (
    typeof window === 'undefined' ? true : window.innerWidth >= 1024
  ));

  React.useEffect(() => {
    const closeSidebarOnMobile = () => {
      if (window.innerWidth < 1024) setSidebarOpen(false);
    };

    closeSidebarOnMobile();
  }, [location.pathname]);

  React.useEffect(() => {
    const desktopMedia = window.matchMedia('(min-width: 1024px)');
    const syncSidebarWithViewport = (event) => {
      setSidebarOpen(event.matches);
    };
    const closeSidebarOnEscape = (event) => {
      if (event.key === 'Escape' && window.innerWidth < 1024) setSidebarOpen(false);
    };

    setSidebarOpen(desktopMedia.matches);
    desktopMedia.addEventListener('change', syncSidebarWithViewport);
    window.addEventListener('keydown', closeSidebarOnEscape);
    return () => {
      desktopMedia.removeEventListener('change', syncSidebarWithViewport);
      window.removeEventListener('keydown', closeSidebarOnEscape);
    };
  }, []);

  if (loading) return <PageLoader />;
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (status === 'error' && userId === user?.id) {
    return (
      <div className="account-data-load-error" role="alert">
        <p>No se pudieron cargar los datos de tu cuenta. Para protegerlos, esta página no se abrirá todavía.</p>
        <p>{error}</p>
        <button type="button" onClick={retryLoad}>Reintentar</button>
      </div>
    );
  }
  if (status !== 'ready' || userId !== user?.id) return <PageLoader />;

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-content">
        <button
          type="button"
          className="mobile-sidebar-toggle"
          aria-label={sidebarOpen ? 'Cerrar menú lateral' : 'Abrir menú lateral'}
          aria-expanded={sidebarOpen}
          onClick={() => setSidebarOpen((open) => !open)}
        >
          {sidebarOpen ? '×' : '☰'}
        </button>
        {notice && (
          <div className="account-data-notice" role="status">
            <span>{notice}</span>
            <button type="button" onClick={dismissNotice} aria-label="Cerrar aviso">×</button>
          </div>
        )}
        {pendingWrites > 0 && (
          <p className="account-data-sync" role="status">Sincronizando cambios con el servidor…</p>
        )}
        {syncError && (
          <div className="account-data-sync-error" role="alert">
            <span>No se pudo sincronizar el último cambio: {syncError}</span>
            <button type="button" onClick={retrySync}>Reintentar</button>
          </div>
        )}
        {user?.isWinazDemo && getWinazReferenceForPath(location.pathname) && (
          <WinazReference path={location.pathname} />
        )}
        {children}
      </div>
    </div>
  );
};

const PageLoader = () => (
  <div className="page-loading" role="status" aria-live="polite">
    Cargando...
  </div>
);

/* ──────────────────────────────────────
   APP
────────────────────────────────────── */
function App() {
  return (
    <Router>
      <div className="App">

        {/* Navbar fijo — visible en todas las páginas */}
        <Navbar />

        <main className="main-content">
          <Suspense fallback={<PageLoader />}>
            <Routes>

            {/* ============================================ */}
            {/*         PÁGINAS PÚBLICAS — SIN SIDEBAR       */}
            {/* ============================================ */}

            <Route path="/" element={
              <PublicLayout>
                <HomePage />
              </PublicLayout>
            } />

            <Route path="/about" element={
              <PublicLayout>
                <AboutPage />
              </PublicLayout>
            } />

            <Route path="/blog" element={
              <PublicLayout>
                <BlogPage />
              </PublicLayout>
            } />
            <Route path="/login" element={<PublicLayout><LoginPage /></PublicLayout>} />
            <Route path="/register" element={<PublicLayout><RegisterPage /></PublicLayout>} />
            <Route path="/forgot-password" element={<PublicLayout><ForgotPasswordPage /></PublicLayout>} />

            {/* ============================================ */}
            {/*                  DASHBOARD                   */}
            {/* ============================================ */}

            <Route path="/dashboard" element={
              <AppLayout>
                <Dashboard />
              </AppLayout>
            } />

            <Route path="/reports" element={
              <AppLayout><Reports /></AppLayout>
            } />

            {/* ============================================ */}
            {/*           ANÁLISIS ESTRATÉGICO               */}
            {/* ============================================ */}

            <Route path="/problem-analysis"    element={<AppLayout><ProblemAnalysis /></AppLayout>} />
            <Route path="/canvas-method"       element={<AppLayout><CanvasMethod /></AppLayout>} />
            <Route path="/pestel-analysis"     element={<AppLayout><PestelAnalysis /></AppLayout>} />
            <Route path="/porter-forces"       element={<AppLayout><PorterForces /></AppLayout>} />
            <Route path="/critical-factors"    element={<AppLayout><CriticalFactors /></AppLayout>} />
            <Route path="/value-chain"         element={<AppLayout><ValueChain /></AppLayout>} />
            <Route path="/swot-analysis"       element={<AppLayout><SwotAnalysis /></AppLayout>} />
            <Route path="/benchmarking"        element={<AppLayout><Benchmarking /></AppLayout>} />
            <Route path="/competitive-advantage" element={<AppLayout><CompetitiveAdvantage /></AppLayout>} />

            {/* ============================================ */}
            {/*          DIRECCIÓN ESTRATÉGICA               */}
            {/* ============================================ */}

            <Route path="/mission-vision"       element={<AppLayout><MissionVision /></AppLayout>} />
            <Route path="/strategic-objectives" element={<AppLayout><StrategicObjectives /></AppLayout>} />
            <Route path="/generic-strategy"     element={<AppLayout><GenericStrategy /></AppLayout>} />
            <Route path="/balanced-scorecard"   element={<AppLayout><BalancedScorecard /></AppLayout>} />

            {/* ============================================ */}
            {/*            PLAN DE MARKETING                 */}
            {/* ============================================ */}

            <Route path="/marketing-objectives" element={<AppLayout><MarketingObjectives /></AppLayout>} />
            <Route path="/segmentation"         element={<AppLayout><Segmentation /></AppLayout>} />
            <Route path="/market-research"      element={<AppLayout><MarketResearch /></AppLayout>} />
            <Route path="/ansoff-matrix"        element={<AppLayout><AnsoffMatrix /></AppLayout>} />
            <Route path="/positioning"          element={<AppLayout><Positioning /></AppLayout>} />
            <Route path="/marketing-mix"        element={<AppLayout><MarketingMix /></AppLayout>} />
            <Route path="/demand-forecast"      element={<AppLayout><DemandForecast /></AppLayout>} />
            <Route path="/marketing-budget"     element={<AppLayout><MarketingBudget /></AppLayout>} />

            {/* ============================================ */}
            {/*               PLAN FINANCIERO               */}
            {/* ============================================ */}

            <Route path="/financial-objectives" element={<AppLayout><FinancialObjectives /></AppLayout>} />
            <Route path="/revenue-estimation"  element={<AppLayout><RevenueEstimation /></AppLayout>} />
            <Route path="/cash-flow"           element={<AppLayout><CashFlow /></AppLayout>} />
            <Route path="/risk-analysis"       element={<AppLayout><RiskAnalysis /></AppLayout>} />
            <Route path="/initial-investment" element={<AppLayout><InitialInvestment /></AppLayout>} />
            <Route path="/working-capital" element={<AppLayout><WorkingCapital /></AppLayout>} />
            <Route path="/credit-analysis" element={<AppLayout><CreditAnalysis /></AppLayout>} />
            <Route path="/financed-flow" element={<AppLayout><FinancedFlow /></AppLayout>} />
            <Route path="/depreciation" element={<AppLayout><Depreciation /></AppLayout>} />
            <Route path="/scenario-analysis" element={<AppLayout><ScenarioAnalysis /></AppLayout>} />
            <Route path="/sensitivity-analysis" element={<AppLayout><SensitivityAnalysis /></AppLayout>} />

            {/* ============================================ */}
            {/*               OPERACIONES                    */}
            {/* ============================================ */}

            <Route
              caseSensitive
              path="/Operations-objectives"
              element={<Navigate to="/operations-objectives" replace />}
            />
            <Route caseSensitive path="/operations-objectives" element={<AppLayout><OperationsObjectives /></AppLayout>} />
            <Route path="/flow-diagram"          element={<AppLayout><FlowDiagram /></AppLayout>} />
            <Route path="/gantt-chart"           element={<AppLayout><GanttChart /></AppLayout>} />
            <Route path="/operations-budget"     element={<AppLayout><OperationsBudget /></AppLayout>} />
            <Route path="/operational-processes" element={<AppLayout><FlowDiagram /></AppLayout>} />
            <Route path="/capacity-resources" element={<AppLayout><GanttChart /></AppLayout>} />
            <Route path="/quality-control" element={<AppLayout><OperationalPlanPage mode="quality" /></AppLayout>} />
            <Route path="/logistics-distribution" element={<AppLayout><OperationalPlanPage mode="logistics" /></AppLayout>} />

            {/* ============================================ */}
            {/*            RECURSOS HUMANOS                  */}
            {/* ============================================ */}

            <Route path="/hr-objectives"           element={<AppLayout><HRObjectives /></AppLayout>} />
            <Route path="/organizational-structure" element={<AppLayout><OrganizationalStructure /></AppLayout>} />
            <Route path="/hr-policies"             element={<AppLayout><HRPolicies /></AppLayout>} />
            <Route path="/job-descriptions"        element={<AppLayout><JobDescriptions /></AppLayout>} />
            <Route path="/training-plan"           element={<AppLayout><TrainingPlan /></AppLayout>} />
            <Route path="/performance-evaluation"  element={<AppLayout><PerformanceEvaluation /></AppLayout>} />
            <Route path="/hr-budget"               element={<AppLayout><HRBudget /></AppLayout>} />

            {/* ============================================ */}
            {/*              404 — NO ENCONTRADO             */}
            {/* ============================================ */}

            <Route path="*" element={
              <PublicLayout>
                <div className="page-container">
                  <div className="coming-soon">
                    <h1>Página no encontrada</h1>
                    <p>La ruta que buscas no existe.</p>
                  </div>
                </div>
              </PublicLayout>
            } />

            </Routes>
          </Suspense>
        </main>

      </div>
    </Router>
  );
}

export default App;