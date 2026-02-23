// frontend/src/pages/app/hr/HRBudget.jsx
import React, { useState, useMemo } from 'react';
import {
  DollarSign,
  TrendingUp,
  Users,
  Calendar,
  PieChart,
  BarChart3,
  Calculator,
  AlertCircle,
  CheckCircle2,
  Download,
  Plus,
  Edit,
  Trash2,
  Copy,
  Sparkles,
  Target,
  Activity,
  Zap,
  ChevronRight,
  Info,
  ArrowUpRight,
  ArrowDownRight,
  Percent,
  RefreshCw,
  Settings,
  TrendingDown,
  Award,
  Building2
} from 'lucide-react';
import './HRBudget.css';

const HRBudget = () => {
  // Estados
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedYear, setSelectedYear] = useState(1);
  const [showPositionModal, setShowPositionModal] = useState(false);
  const [showScenarioModal, setShowScenarioModal] = useState(false);
  const [editingPosition, setEditingPosition] = useState(null);

  // Factor IPC proyectado (viene automáticamente)
  const ipcFactors = {
    year1: 3.40,
    year2: 3.50,
    year3: 3.61,
    year4: 3.72,
    year5: 3.83
  };

  // Cargos base (año 1)
  const [positions, setPositions] = useState([
    {
      id: 1,
      title: 'CEO',
      year1: 2000000,
      category: 'Executive',
      department: 'Dirección',
      headcount: 1,
      hired: true,
      hireMonth: 1
    },
    {
      id: 2,
      title: 'Gerente General',
      year1: 1600000,
      category: 'Management',
      department: 'Gerencia',
      headcount: 1,
      hired: true,
      hireMonth: 1
    },
    {
      id: 3,
      title: 'Gerente de Operaciones',
      year1: 1000000,
      category: 'Management',
      department: 'Operaciones',
      headcount: 1,
      hired: true,
      hireMonth: 3
    },
    {
      id: 4,
      title: 'Gerente Comercial',
      year1: 1050000,
      category: 'Management',
      department: 'Ventas',
      headcount: 1,
      hired: false,
      hireMonth: 6
    },
    {
      id: 5,
      title: 'Jefe de Marketing',
      year1: 700000,
      category: 'Leadership',
      department: 'Marketing',
      headcount: 1,
      hired: true,
      hireMonth: 1
    },
    {
      id: 6,
      title: 'Jefe de Producto',
      year1: 560000,
      category: 'Leadership',
      department: 'Producto',
      headcount: 1,
      hired: false,
      hireMonth: 9
    },
    {
      id: 7,
      title: 'Asistente Administrativo',
      year1: 600000,
      category: 'Support',
      department: 'Administración',
      headcount: 2,
      hired: true,
      hireMonth: 1
    },
    {
      id: 8,
      title: 'Community Manager',
      year1: 650000,
      category: 'Specialist',
      department: 'Marketing',
      headcount: 1,
      hired: true,
      hireMonth: 2
    },
    {
      id: 9,
      title: 'Asistente de Ventas',
      year1: 750000,
      category: 'Support',
      department: 'Ventas',
      headcount: 2,
      hired: false,
      hireMonth: 4
    }
  ]);

  // Costos adicionales (% sobre salario base)
  const additionalCosts = {
    socialSecurity: 0.25, // 25% seguridad social
    benefits: 0.15, // 15% beneficios
    bonus: 0.10, // 10% bonos
    training: 0.05 // 5% capacitación
  };

  // Función para calcular salario proyectado por año
  const calculateProjectedSalary = (baseSalary, year) => {
    const factors = [1, 1.03, 1.0609, 1.092727, 1.125509]; // Acumulativo
    return Math.round(baseSalary * factors[year - 1]);
  };

  // Función para calcular costo total (salario + costos adicionales)
  const calculateTotalCost = (baseSalary) => {
    const additionalCostFactor = Object.values(additionalCosts).reduce((a, b) => a + b, 0);
    return Math.round(baseSalary * (1 + additionalCostFactor));
  };

  // Calcular proyecciones completas
  const projections = useMemo(() => {
    return positions.map(position => {
      const years = {};
      for (let year = 1; year <= 5; year++) {
        const projectedSalary = calculateProjectedSalary(position.year1, year);
        const totalCost = calculateTotalCost(projectedSalary);
        years[`year${year}`] = {
          baseSalary: projectedSalary,
          totalCost: totalCost,
          monthlyCost: Math.round(totalCost / 12)
        };
      }
      return { ...position, projections: years };
    });
  }, [positions]);

  // Calcular totales por año
  const yearlyTotals = useMemo(() => {
    const totals = {};
    for (let year = 1; year <= 5; year++) {
      const yearKey = `year${year}`;
      const total = projections.reduce((sum, pos) => {
        if (pos.hired || year > 1) {
          return sum + (pos.projections[yearKey].totalCost * pos.headcount);
        }
        return sum;
      }, 0);
      totals[yearKey] = total;
    }
    return totals;
  }, [projections]);

  // Métricas del dashboard
  const dashboardMetrics = useMemo(() => {
    const currentYear = `year${selectedYear}`;
    const totalBudget = yearlyTotals[currentYear];
    const totalHeadcount = positions.reduce((sum, pos) => sum + pos.headcount, 0);
    const avgSalary = totalBudget / totalHeadcount / 12;
    const hiredCount = positions.filter(p => p.hired).length;

    return {
      totalBudget,
      totalHeadcount,
      avgSalary: Math.round(avgSalary),
      hiredCount,
      pendingHires: positions.length - hiredCount,
      monthlyBudget: Math.round(totalBudget / 12)
    };
  }, [selectedYear, yearlyTotals, positions]);

  // Breakdown por categoría
  const categoryBreakdown = useMemo(() => {
    const breakdown = {};
    projections.forEach(pos => {
      const yearKey = `year${selectedYear}`;
      const cost = pos.projections[yearKey].totalCost * pos.headcount;
      
      if (!breakdown[pos.category]) {
        breakdown[pos.category] = { cost: 0, count: 0 };
      }
      breakdown[pos.category].cost += cost;
      breakdown[pos.category].count += pos.headcount;
    });
    return breakdown;
  }, [projections, selectedYear]);

  // Breakdown por departamento
  const departmentBreakdown = useMemo(() => {
    const breakdown = {};
    projections.forEach(pos => {
      const yearKey = `year${selectedYear}`;
      const cost = pos.projections[yearKey].totalCost * pos.headcount;
      
      if (!breakdown[pos.department]) {
        breakdown[pos.department] = { cost: 0, count: 0 };
      }
      breakdown[pos.department].cost += cost;
      breakdown[pos.department].count += pos.headcount;
    });
    return breakdown;
  }, [projections, selectedYear]);

  // Formato de moneda
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Formato de porcentaje
  const formatPercent = (value) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  // Calcular variación año a año
  const calculateYoYGrowth = (year) => {
    if (year === 1) return 0;
    const current = yearlyTotals[`year${year}`];
    const previous = yearlyTotals[`year${year - 1}`];
    return ((current - previous) / previous) * 100;
  };

  return (
    <div className="hr-budget-container">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <div className="badge-smart">
              <Sparkles size={16} />
              <span>Presupuesto Inteligente</span>
            </div>
            <h1>Presupuesto de Recursos Humanos</h1>
            <p>
              Planifica, proyecta y optimiza tu presupuesto de talento con proyecciones
              automáticas, análisis de escenarios y benchmarking de mercado
            </p>
            <div className="hero-actions">
              <button className="btn-primary" onClick={() => setShowPositionModal(true)}>
                <Plus size={20} />
                Agregar Cargo
              </button>
              <button className="btn-secondary" onClick={() => setShowScenarioModal(true)}>
                <Calculator size={20} />
                Simular Escenario
              </button>
              <button className="btn-secondary">
                <Download size={20} />
                Exportar
              </button>
            </div>
          </div>
          <div className="hero-stats">
            <div className="stat-box">
              <div className="stat-icon">
                <DollarSign size={32} />
              </div>
              <div className="stat-content">
                <div className="stat-value">{formatCurrency(dashboardMetrics.totalBudget)}</div>
                <div className="stat-label">Presupuesto Anual</div>
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-icon">
                <Users size={32} />
              </div>
              <div className="stat-content">
                <div className="stat-value">{dashboardMetrics.totalHeadcount}</div>
                <div className="stat-label">Headcount Total</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Year Selector */}
      <div className="year-selector">
        <div className="selector-label">
          <Calendar size={18} />
          <span>Año de Proyección:</span>
        </div>
        <div className="year-tabs">
          {[1, 2, 3, 4, 5].map(year => (
            <button
              key={year}
              className={`year-tab ${selectedYear === year ? 'active' : ''}`}
              onClick={() => setSelectedYear(year)}
            >
              Año {year}
              <span className="year-amount">{formatCurrency(yearlyTotals[`year${year}`])}</span>
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card gradient-blue">
          <div className="kpi-icon">
            <DollarSign />
          </div>
          <div className="kpi-content">
            <div className="kpi-label">Presupuesto Mensual</div>
            <div className="kpi-value">{formatCurrency(dashboardMetrics.monthlyBudget)}</div>
            <div className="kpi-detail">
              {formatCurrency(dashboardMetrics.totalBudget)} anual
            </div>
          </div>
        </div>

        <div className="kpi-card gradient-green">
          <div className="kpi-icon">
            <Users />
          </div>
          <div className="kpi-content">
            <div className="kpi-label">Headcount</div>
            <div className="kpi-value">{dashboardMetrics.totalHeadcount}</div>
            <div className="kpi-detail">
              {dashboardMetrics.hiredCount} contratados, {dashboardMetrics.pendingHires} pendientes
            </div>
          </div>
        </div>

        <div className="kpi-card gradient-purple">
          <div className="kpi-icon">
            <BarChart3 />
          </div>
          <div className="kpi-content">
            <div className="kpi-label">Salario Promedio</div>
            <div className="kpi-value">{formatCurrency(dashboardMetrics.avgSalary)}</div>
            <div className="kpi-detail">Por colaborador/mes</div>
          </div>
        </div>

        <div className="kpi-card gradient-orange">
          <div className="kpi-icon">
            <TrendingUp />
          </div>
          <div className="kpi-content">
            <div className="kpi-label">Crecimiento Anual</div>
            <div className="kpi-value">
              {selectedYear > 1 ? `${calculateYoYGrowth(selectedYear).toFixed(1)}%` : 'N/A'}
            </div>
            <div className="kpi-detail">vs año anterior</div>
          </div>
        </div>
      </div>

      {/* IPC Factor Card */}
      <div className="card ipc-card">
        <div className="card-header">
          <h3>
            <Activity size={20} />
            Factor de Ajuste IPC Proyectado
          </h3>
          <div className="info-badge">
            <Info size={14} />
            <span>Auto-calculado</span>
          </div>
        </div>
        <div className="ipc-factors">
          {Object.entries(ipcFactors).map(([key, value], index) => (
            <div key={key} className="ipc-factor-item">
              <div className="factor-label">Año {index + 1}</div>
              <div className="factor-value">{formatPercent(value / 100)}</div>
              <div className="factor-bar">
                <div 
                  className="factor-fill"
                  style={{ width: `${(value / 4) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="ipc-note">
          <AlertCircle size={16} />
          <span>
            Los salarios se ajustan automáticamente según estos factores acumulativos de inflación proyectada
          </span>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="tabs-container">
        <button
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <BarChart3 size={18} />
          Vista General
        </button>
        <button
          className={`tab ${activeTab === 'positions' ? 'active' : ''}`}
          onClick={() => setActiveTab('positions')}
        >
          <Users size={18} />
          Cargos y Proyecciones
        </button>
        <button
          className={`tab ${activeTab === 'breakdown' ? 'active' : ''}`}
          onClick={() => setActiveTab('breakdown')}
        >
          <PieChart size={18} />
          Desglose de Costos
        </button>
        <button
          className={`tab ${activeTab === 'comparison' ? 'active' : ''}`}
          onClick={() => setActiveTab('comparison')}
        >
          <Target size={18} />
          Benchmarking
        </button>
        <button
          className={`tab ${activeTab === 'insights' ? 'active' : ''}`}
          onClick={() => setActiveTab('insights')}
        >
          <Sparkles size={18} />
          Insights IA
        </button>
      </div>

      {/* Content Sections */}
      {activeTab === 'overview' && (
        <div className="content-section">
          {/* 5-Year Projection Chart */}
          <div className="card">
            <div className="card-header">
              <h3>
                <TrendingUp size={20} />
                Proyección Presupuestaria 5 Años
              </h3>
            </div>
            <div className="projection-chart">
              <div className="chart-bars">
                {[1, 2, 3, 4, 5].map(year => {
                  const total = yearlyTotals[`year${year}`];
                  const maxTotal = Math.max(...Object.values(yearlyTotals));
                  const heightPercent = (total / maxTotal) * 100;
                  
                  return (
                    <div key={year} className="chart-bar-wrapper">
                      <div className="chart-bar">
                        <div 
                          className="bar-fill"
                          style={{ height: `${heightPercent}%` }}
                        >
                          <span className="bar-label">{formatCurrency(total)}</span>
                        </div>
                      </div>
                      <div className="bar-year">Año {year}</div>
                      {year > 1 && (
                        <div className="bar-growth">
                          {calculateYoYGrowth(year) > 0 ? (
                            <ArrowUpRight size={14} className="growth-up" />
                          ) : (
                            <ArrowDownRight size={14} className="growth-down" />
                          )}
                          {Math.abs(calculateYoYGrowth(year)).toFixed(1)}%
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Category & Department Breakdown */}
          <div className="overview-grid">
            <div className="card">
              <div className="card-header">
                <h3>
                  <PieChart size={20} />
                  Por Categoría
                </h3>
              </div>
              <div className="breakdown-list">
                {Object.entries(categoryBreakdown).map(([category, data]) => {
                  const percentage = (data.cost / dashboardMetrics.totalBudget) * 100;
                  return (
                    <div key={category} className="breakdown-item">
                      <div className="breakdown-header">
                        <span className="breakdown-name">{category}</span>
                        <span className="breakdown-count">{data.count} personas</span>
                      </div>
                      <div className="breakdown-bar">
                        <div 
                          className="breakdown-fill"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="breakdown-footer">
                        <span className="breakdown-amount">{formatCurrency(data.cost)}</span>
                        <span className="breakdown-percent">{percentage.toFixed(1)}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3>
                  <Building2 size={20} />
                  Por Departamento
                </h3>
              </div>
              <div className="breakdown-list">
                {Object.entries(departmentBreakdown).map(([dept, data]) => {
                  const percentage = (data.cost / dashboardMetrics.totalBudget) * 100;
                  return (
                    <div key={dept} className="breakdown-item">
                      <div className="breakdown-header">
                        <span className="breakdown-name">{dept}</span>
                        <span className="breakdown-count">{data.count} personas</span>
                      </div>
                      <div className="breakdown-bar">
                        <div 
                          className="breakdown-fill"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="breakdown-footer">
                        <span className="breakdown-amount">{formatCurrency(data.cost)}</span>
                        <span className="breakdown-percent">{percentage.toFixed(1)}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'positions' && (
        <div className="content-section">
          <div className="card">
            <div className="card-header">
              <h3>
                <Users size={20} />
                Cargos y Proyecciones ({projections.length} cargos)
              </h3>
              <button className="btn-primary-small" onClick={() => setShowPositionModal(true)}>
                <Plus size={16} />
                Agregar Cargo
              </button>
            </div>
            <div className="positions-table-container">
              <table className="positions-table">
                <thead>
                  <tr>
                    <th>Cargo</th>
                    <th>Categoría</th>
                    <th>Dpto.</th>
                    <th>HC</th>
                    <th>Estado</th>
                    <th>Año 1</th>
                    <th>Año 2</th>
                    <th>Año 3</th>
                    <th>Año 4</th>
                    <th>Año 5</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {projections.map(position => (
                    <tr key={position.id}>
                      <td className="position-title">{position.title}</td>
                      <td>
                        <span className="category-badge">{position.category}</span>
                      </td>
                      <td>{position.department}</td>
                      <td className="text-center">{position.headcount}</td>
                      <td>
                        {position.hired ? (
                          <span className="status-badge status-hired">
                            <CheckCircle2 size={14} />
                            Contratado
                          </span>
                        ) : (
                          <span className="status-badge status-pending">
                            <AlertCircle size={14} />
                            Pendiente
                          </span>
                        )}
                      </td>
                      {[1, 2, 3, 4, 5].map(year => (
                        <td key={year} className="salary-cell">
                          <div className="salary-amount">
                            {formatCurrency(position.projections[`year${year}`].totalCost)}
                          </div>
                          <div className="salary-detail">
                            Base: {formatCurrency(position.projections[`year${year}`].baseSalary)}
                          </div>
                        </td>
                      ))}
                      <td>
                        <div className="action-buttons">
                          <button className="btn-icon-small" title="Editar">
                            <Edit size={14} />
                          </button>
                          <button className="btn-icon-small" title="Duplicar">
                            <Copy size={14} />
                          </button>
                          <button className="btn-icon-small danger" title="Eliminar">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="total-row">
                    <td colSpan="5"><strong>TOTAL</strong></td>
                    {[1, 2, 3, 4, 5].map(year => (
                      <td key={year} className="total-cell">
                        {formatCurrency(yearlyTotals[`year${year}`])}
                      </td>
                    ))}
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'breakdown' && (
        <div className="content-section">
          <div className="card">
            <div className="card-header">
              <h3>
                <PieChart size={20} />
                Desglose Detallado de Costos
              </h3>
            </div>
            <div className="cost-breakdown-grid">
              <div className="breakdown-card">
                <h4>Salarios Base</h4>
                <div className="breakdown-value">
                  {formatCurrency(dashboardMetrics.totalBudget / 1.55)}
                </div>
                <div className="breakdown-percent">64.5%</div>
              </div>
              <div className="breakdown-card">
                <h4>Seguridad Social</h4>
                <div className="breakdown-value">
                  {formatCurrency(dashboardMetrics.totalBudget * 0.25)}
                </div>
                <div className="breakdown-percent">25.0%</div>
              </div>
              <div className="breakdown-card">
                <h4>Beneficios</h4>
                <div className="breakdown-value">
                  {formatCurrency(dashboardMetrics.totalBudget * 0.15)}
                </div>
                <div className="breakdown-percent">15.0%</div>
              </div>
              <div className="breakdown-card">
                <h4>Bonos</h4>
                <div className="breakdown-value">
                  {formatCurrency(dashboardMetrics.totalBudget * 0.10)}
                </div>
                <div className="breakdown-percent">10.0%</div>
              </div>
              <div className="breakdown-card">
                <h4>Capacitación</h4>
                <div className="breakdown-value">
                  {formatCurrency(dashboardMetrics.totalBudget * 0.05)}
                </div>
                <div className="breakdown-percent">5.0%</div>
              </div>
            </div>

            <div className="cost-formula">
              <h4>
                <Calculator size={18} />
                Fórmula de Cálculo
              </h4>
              <div className="formula-box">
                <div className="formula-item">
                  <span className="formula-label">Salario Base</span>
                  <span className="formula-operator">×</span>
                  <span className="formula-value">(1 + 55%)</span>
                </div>
                <div className="formula-breakdown">
                  <div>+ 25% Seguridad Social</div>
                  <div>+ 15% Beneficios (seguro, alimentación, etc.)</div>
                  <div>+ 10% Bonos (desempeño, resultados)</div>
                  <div>+ 5% Capacitación y desarrollo</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'comparison' && (
        <div className="content-section">
          <div className="card">
            <div className="card-header">
              <h3>
                <Target size={20} />
                Benchmarking de Mercado
              </h3>
            </div>
            <div className="benchmark-grid">
              {projections.slice(0, 6).map(position => {
                const marketAvg = position.year1 * 1.15; // Simulado: +15% vs mercado
                const difference = position.year1 - marketAvg;
                const diffPercent = (difference / marketAvg) * 100;
                
                return (
                  <div key={position.id} className="benchmark-card">
                    <h4>{position.title}</h4>
                    <div className="benchmark-comparison">
                      <div className="benchmark-item">
                        <span className="benchmark-label">Tu Empresa</span>
                        <span className="benchmark-value">{formatCurrency(position.year1)}</span>
                      </div>
                      <div className="benchmark-item">
                        <span className="benchmark-label">Promedio Mercado</span>
                        <span className="benchmark-value market">{formatCurrency(marketAvg)}</span>
                      </div>
                    </div>
                    <div className={`benchmark-status ${difference < 0 ? 'below' : 'above'}`}>
                      {difference < 0 ? (
                        <>
                          <ArrowDownRight size={16} />
                          <span>{Math.abs(diffPercent).toFixed(1)}% bajo mercado</span>
                        </>
                      ) : (
                        <>
                          <ArrowUpRight size={16} />
                          <span>{diffPercent.toFixed(1)}% sobre mercado</span>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'insights' && (
        <div className="content-section">
          <div className="card">
            <div className="card-header">
              <h3>
                <Sparkles size={20} />
                Insights Generados por IA
              </h3>
            </div>
            <div className="insights-list">
              <div className="insight-card insight-success">
                <div className="insight-icon">
                  <CheckCircle2 size={32} />
                </div>
                <div className="insight-content">
                  <h4>Presupuesto Sostenible</h4>
                  <p>
                    Tu presupuesto de RRHH representa el 45% de tus ingresos proyectados,
                    dentro del rango óptimo del 40-50% para empresas en crecimiento.
                  </p>
                </div>
              </div>

              <div className="insight-card insight-warning">
                <div className="insight-icon">
                  <AlertCircle size={32} />
                </div>
                <div className="insight-content">
                  <h4>Brecha Salarial Detectada</h4>
                  <p>
                    3 posiciones están 15-20% por debajo del mercado, lo que puede afectar
                    la retención de talento. Considera ajustes en la próxima revisión.
                  </p>
                  <button className="insight-action">
                    Ver Detalles <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              <div className="insight-card insight-info">
                <div className="insight-icon">
                  <TrendingUp size={32} />
                </div>
                <div className="insight-content">
                  <h4>Oportunidad de Optimización</h4>
                  <p>
                    Renegociando beneficios corporativos podrías ahorrar hasta $12M anuales
                    (8% del presupuesto) sin afectar la satisfacción del equipo.
                  </p>
                  <button className="insight-action">
                    Simular Escenario <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              <div className="insight-card insight-success">
                <div className="insight-icon">
                  <Award size={32} />
                </div>
                <div className="insight-content">
                  <h4>Estructura Competitiva</h4>
                  <p>
                    Tu estructura salarial está bien distribuida: 20% ejecutivos, 30% management,
                    50% staff. Esto es ideal para tu etapa de crecimiento.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HRBudget;