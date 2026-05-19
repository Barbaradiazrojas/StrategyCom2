// frontend/src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';

// Componentes comunes
import Navbar from './components/common/Navbar';
import Sidebar from './components/common/Sidebar';

// Páginas públicas
import HomePage  from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';

// Páginas de la aplicación
import Dashboard from './pages/app/Dashboard';

// ==================== ANÁLISIS ESTRATÉGICO ====================
import ProblemAnalysis      from './pages/app/strategic/ProblemAnalysis';
import CanvasMethod         from './pages/app/strategic/CanvasMethod';
import PestelAnalysis       from './pages/app/strategic/PestelAnalysis';
import PorterForces         from './pages/app/strategic/PorterForces';
import ValueChain           from './pages/app/strategic/ValueChain';
import SwotAnalysis         from './pages/app/strategic/SwotAnalysis';
import Benchmarking         from './pages/app/strategic/Benchmarking';
import CriticalFactors      from './pages/app/strategic/CriticalFactors';
import CompetitiveAdvantage from './pages/app/strategic/CompetitiveAdvantage';

// ==================== DIRECCIÓN ESTRATÉGICA ====================
import MissionVision       from './pages/app/direction/MissionVission';
import StrategicObjectives from './pages/app/direction/StrategicObjectives';
import GenericStrategy     from './pages/app/direction/GenericStrategy';
import BalancedScorecard   from './pages/app/direction/BalancedScorecard';

// ==================== PLAN FINANCIERO ====================
import FinancialObjectives from './pages/app/financial/FinancialObjectives';
import RevenueEstimation   from './pages/app/financial/RevenueEstimation';
import CashFlow            from './pages/app/financial/CashFlow';
import RiskAnalysis        from './pages/app/financial/RiskAnalysis';

// ==================== PLAN DE MARKETING ====================
import MarketingObjectives from './pages/app/marketing/MarketingObjectives';
import Segmentation        from './pages/app/marketing/Segmentation';
import MarketResearch      from './pages/app/marketing/MarketResearch';
import AnsoffMatrix        from './pages/app/marketing/AnsoffMatrix';
import Positioning         from './pages/app/marketing/Positioning';
import MarketingMix        from './pages/app/marketing/MarketingMix';
import DemandForecast      from './pages/app/marketing/DemandForecast';
import MarketingBudget     from './pages/app/marketing/MarketingBudget';

// ==================== OPERACIONES ====================
import OperationsObjectives from './pages/app/operations/OperationsObjectives';
import FlowDiagram          from './pages/app/operations/FlowDiagram';
import GanttChart           from './pages/app/operations/GanttChart';
import OperationsBudget     from './pages/app/operations/OperationsBudget';

// ==================== RECURSOS HUMANOS ====================
import HRObjectives            from './pages/app/hr/HRObjectives';
import OrganizationalStructure from './pages/app/hr/OrganizationalStructure';
import HRPolicies              from './pages/app/hr/HRPolicies';
import JobDescriptions         from './pages/app/hr/JobDescriptions';
import TrainingPlan            from './pages/app/hr/TrainingPlan';
import PerformanceEvaluation   from './pages/app/hr/PerformanceEvaluation';
import HRBudget                from './pages/app/hr/HRBudget';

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
const AppLayout = ({ children }) => (
  <div className="app-layout">
    <Sidebar />
    <div className="app-content">
      {children}
    </div>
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
                {/* TODO: reemplazar por <BlogPage /> cuando esté lista */}
                <div className="page-container">
                  <div className="coming-soon">
                    <h1>Blog</h1>
                    <p>Nuestro blog estará disponible próximamente.</p>
                  </div>
                </div>
              </PublicLayout>
            } />

            {/* ============================================ */}
            {/*                  DASHBOARD                   */}
            {/* ============================================ */}

            <Route path="/dashboard" element={
              <AppLayout>
                <Dashboard />
              </AppLayout>
            } />

            <Route path="/reports" element={
              <AppLayout>
                <div className="page-container">
                  <div className="coming-soon">
                    <h1>Reportes</h1>
                    <p>La sección de reportes estará disponible pronto.</p>
                  </div>
                </div>
              </AppLayout>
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

            {/* ============================================ */}
            {/*               OPERACIONES                    */}
            {/* ============================================ */}

            <Route path="/operations-objectives" element={<AppLayout><OperationsObjectives /></AppLayout>} />
            <Route path="/flow-diagram"          element={<AppLayout><FlowDiagram /></AppLayout>} />
            <Route path="/gantt-chart"           element={<AppLayout><GanttChart /></AppLayout>} />
            <Route path="/operations-budget"     element={<AppLayout><OperationsBudget /></AppLayout>} />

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
        </main>

      </div>
    </Router>
  );
}

export default App;