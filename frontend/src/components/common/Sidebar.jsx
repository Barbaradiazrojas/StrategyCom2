import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Target,
  MessageSquare,
  Users,
  Calendar,
  FileText,
  TrendingUp,
  Brain,
  Lightbulb,
  PieChart,
  Building,
  DollarSign,
  ChevronDown,
  ChevronRight,
  Compass,
  Flag
} from 'lucide-react';
import './Sidebar.css';

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const [expandedSections, setExpandedSections] = React.useState({
    strategic: false,
    direction: false,
    marketing: false,
    hr: false,
    operations: false,
    financial: false
  });

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: BarChart3,
      type: 'single',
      path: '/dashboard'
    },
    {
      id: 'strategic',
      label: 'Análisis Estratégico',
      icon: Brain,
      type: 'section',
      expanded: expandedSections.strategic,
      items: [
        { id: 'problem-analysis', label: 'Análisis de Problemas', icon: Target, path: '/problem-analysis' },
        { id: 'canvas-method', label: 'Canvas Method', icon: Lightbulb, path: '/canvas-method' },
        { id: 'pestel-analysis', label: 'Análisis PESTEL', icon: TrendingUp, path: '/pestel-analysis' },
        { id: 'porter-forces', label: 'Fuerzas de Porter', icon: Building, path: '/porter-forces' },
        { id: 'critical-factors', label: 'Factores Críticos', icon: Flag, path: '/critical-factors' },
        { id: 'value-chain', label: 'Cadena de Valor', icon: TrendingUp, path: '/value-chain' },
        { id: 'swot-analysis', label: 'Análisis SWOT', icon: Target, path: '/swot-analysis' },
        { id: 'benchmarking', label: 'Benchmarking', icon: PieChart, path: '/benchmarking' },
        { id: 'competitive-advantage', label: 'Ventaja Competitiva', icon: TrendingUp, path: '/competitive-advantage' }
      ]
    },
    {
      id: 'direction',
      label: 'Dirección Estratégica',
      icon: Compass,
      type: 'section',
      expanded: expandedSections.direction,
      items: [
        { id: 'mission-vision', label: 'Misión, Visión y Valores', icon: Flag, path: '/mission-vision' },
        { id: 'strategic-objectives', label: 'Objetivos Estratégicos', icon: Target, path: '/strategic-objectives' },
        { id: 'generic-strategy', label: 'Estrategia Genérica', icon: Lightbulb, path: '/generic-strategy' },
        { id: 'balanced-scorecard', label: 'Cuadro de Mando', icon: BarChart3, path: '/balanced-scorecard' }
      ]
    },
    {
      id: 'marketing',
      label: 'Plan de Marketing',
      icon: MessageSquare,
      type: 'section',
      expanded: expandedSections.marketing,
      items: [
        { id: 'marketing-objectives', label: 'Objetivos de Marketing', icon: Target, path: '/marketing-objectives' },
        { id: 'segmentation', label: 'Segmentación', icon: Users, path: '/segmentation' },
        { id: 'market-research', label: 'Investigación de Mercado', icon: BarChart3, path: '/market-research' },
        { id: 'positioning', label: 'Posicionamiento', icon: TrendingUp, path: '/positioning' },
        { id: 'marketing-mix', label: 'Marketing Mix', icon: MessageSquare, path: '/marketing-mix' },
        { id: 'marketing-budget', label: 'Presupuesto Marketing', icon: DollarSign, path: '/marketing-budget' }
      ]
    },
    {
      id: 'hr',
      label: 'Recursos Humanos',
      icon: Users,
      type: 'section',
      expanded: expandedSections.hr,
      items: [
        { id: 'hr-objectives', label: 'Objetivos de RR. HH.', icon: Target, path: '/hr-objectives' },
        { id: 'organizational-structure', label: 'Estructura Organizacional', icon: Building, path: '/organizational-structure' },
        { id: 'hr-policies', label: 'Políticas de RR. HH.', icon: FileText, path: '/hr-policies' },
        { id: 'hr-budget', label: 'Presupuesto de RR. HH.', icon: DollarSign, path: '/hr-budget' }
      ]
    },
    {
      id: 'operations',
      label: 'Operaciones',
      icon: Building,
      type: 'section',
      expanded: expandedSections.operations,
      items: [
        { id: 'operations-objectives', label: 'Objetivos Operacionales', icon: Target, path: '/operations-objectives' },
        { id: 'flow-diagram', label: 'Diagrama de Flujo', icon: TrendingUp, path: '/flow-diagram' },
        { id: 'gantt-chart', label: 'Cronograma Gantt', icon: Calendar, path: '/gantt-chart' },
        { id: 'operations-budget', label: 'Presupuesto Operacional', icon: DollarSign, path: '/operations-budget' }
      ]
    },
    {
      id: 'financial',
      label: 'Plan Financiero',
      icon: DollarSign,
      type: 'section',
      expanded: expandedSections.financial,
      items: [
        { id: 'financial-objectives', label: 'Objetivos Financieros', icon: Target, path: '/financial-objectives' },
        { id: 'revenue-estimation', label: 'Estimación de Ingresos', icon: TrendingUp, path: '/revenue-estimation' },
        { id: 'cash-flow', label: 'Flujo de Caja', icon: BarChart3, path: '/cash-flow' },
        { id: 'risk-analysis', label: 'Análisis de Riesgos', icon: PieChart, path: '/risk-analysis' }
      ]
    },
    {
      id: 'reports',
      label: 'Reportes',
      icon: FileText,
      type: 'single',
      path: '/reports'
    }
  ];

  React.useEffect(() => {
    const currentSection = menuItems.find(
      (section) =>
        section.type === 'section' &&
        section.items.some((item) => item.path === location.pathname)
    );

    if (currentSection) {
      setExpandedSections((prev) => ({
        ...prev,
        [currentSection.id]: true
      }));
    }
  }, [location.pathname]);

  const handleToggle = (sectionId) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  const isActive = (path) => location.pathname === path;

  const NavItem = ({ item, isSubItem = false }) => {
    const active = isActive(item.path);
    const Icon = item.icon;

    return (
      <Link
        to={item.path}
        onClick={onClose}
        className={`nav-item ${isSubItem ? 'nav-item-sub' : ''} ${active ? 'active' : ''}`}
        aria-current={active ? 'page' : undefined}
      >
        <Icon className={isSubItem ? 'nav-icon-sub' : 'nav-icon'} />
        <span>{item.label}</span>
      </Link>
    );
  };

  const SectionHeader = ({ section }) => {
    const Icon = section.icon;
    const ChevronIcon = section.expanded ? ChevronDown : ChevronRight;

    return (
      <button
        type="button"
        onClick={() => handleToggle(section.id)}
        className={`section-header ${section.expanded ? 'expanded' : ''}`}
      >
        <div className="section-header-content">
          <Icon className="section-icon" />
          <span>{section.label}</span>
        </div>
        <ChevronIcon className="chevron-icon" />
      </button>
    );
  };

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}

      <aside className={`sidebar-container ${isOpen ? 'open' : ''}`} aria-label="Panel de navegación">
        <div className="sidebar-brand">
          <div>
            <p className="sidebar-brand-title">StrategyCom</p>
            <p className="sidebar-brand-subtitle">Centro de toma de decisiones</p>
          </div>
          <span className="sidebar-brand-tag">Beta</span>
        </div>

        <nav className="sidebar-nav" role="navigation" aria-label="Menú principal">
          {menuItems.map((item) => (
            <div key={item.id}>
              {item.type === 'single' ? (
                <NavItem item={item} />
              ) : (
                <div className="section-group">
                  <SectionHeader section={item} />
                  {item.expanded && (
                    <div className="sub-items-container">
                      {item.items.map((subItem) => (
                        <NavItem key={subItem.id} item={subItem} isSubItem />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="help-card">
            <h4 className="help-card-title">¿Necesitas ayuda?</h4>
            <p className="help-card-text">Consulta la documentación estratégica y guías rápidas.</p>
            <Link to="/about" className="help-card-button" onClick={onClose}>Ver guías</Link>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
