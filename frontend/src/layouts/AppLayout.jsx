// frontend/src/layouts/AppLayout.jsx
import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Target,
  BarChart3,
  TrendingUp,
  Users,
  Settings,
  Package,
  DollarSign,
  Menu,
  X,
  LogOut,
  Home,
  FileText,
  Compass
} from 'lucide-react';

const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    {
      title: 'Dashboard',
      icon: Home,
      path: '/',
      exact: true
    },
    {
      title: 'Análisis Estratégico',
      icon: Compass,
      submenu: [
        { title: 'Definición del Problema', path: '/analysis/problem' },
        { title: 'Canvas', path: '/analysis/canvas' },
        { title: 'PESTEL', path: '/analysis/pestel' },
        { title: 'Porter', path: '/analysis/porter' },
        { title: 'Benchmarking', path: '/analysis/benchmarking' },
        { title: 'Cadena de Valor', path: '/analysis/value-chain' },
        { title: 'FODA', path: '/analysis/swot' },
        { title: 'Factores Críticos', path: '/analysis/critical-factors' },
        { title: 'Ventaja Competitiva', path: '/analysis/competitive-advantage' }
      ]
    },
    {
      title: 'Dirección Estratégica',
      icon: Target,
      submenu: [
        { title: 'Misión y Visión', path: '/direction/mission-vision' },
        { title: 'Objetivos Estratégicos', path: '/direction/strategic-objectives' },
        { title: 'Estrategia Genérica', path: '/direction/generic-strategy' },
        { title: 'Balanced Scorecard', path: '/direction/balanced-scorecard' }
      ]
    },
    {
      title: 'Marketing',
      icon: TrendingUp,
      submenu: [
        { title: 'Objetivos', path: '/marketing/objectives' },
        { title: 'Segmentación', path: '/marketing/segmentation' },
        { title: 'Investigación', path: '/marketing/market-research' },
        { title: 'Matriz Ansoff', path: '/marketing/ansoff-matrix' },
        { title: 'Posicionamiento', path: '/marketing/positioning' },
        { title: 'Mix de Marketing', path: '/marketing/marketing-mix' },
        { title: 'Estrategia de Demanda', path: '/marketing/demand-strategy' },
        { title: 'Presupuesto', path: '/marketing/budget' }
      ]
    },
    {
      title: 'Recursos Humanos',
      icon: Users,
      submenu: [
        { title: 'Objetivos', path: '/hr/objectives' },
        { title: 'Estructura Organizacional', path: '/hr/organizational-structure' },
        { title: 'Políticas', path: '/hr/policies' }
      ]
    },
    {
      title: 'Operaciones',
      icon: Package,
      submenu: [
        { title: 'Objetivos', path: '/operations/objectives' },
        { title: 'Diagrama de Flujo', path: '/operations/flow-diagram' },
        { title: 'Gantt', path: '/operations/gantt-chart' },
        { title: 'Presupuesto', path: '/operations/budget' }
      ]
    },
    {
      title: 'Finanzas',
      icon: DollarSign,
      submenu: [
        { title: 'Objetivos', path: '/finance/objectives' },
        { title: 'Estimación de Ingresos', path: '/finance/revenue-estimation' },
        { title: 'Inversión Inicial', path: '/finance/initial-investment' },
        { title: 'Depreciación', path: '/finance/depreciation' },
        { title: 'Flujo Puro', path: '/finance/pure-flow' },
        { title: 'Capital de Trabajo', path: '/finance/working-capital' },
        { title: 'Crédito', path: '/finance/credit' },
        { title: 'Flujo Financiado', path: '/finance/financed-flow' },
        { title: 'Sensibilidad', path: '/finance/sensitivity' },
        { title: 'Escenario Optimista', path: '/finance/optimistic-scenario' },
        { title: 'Escenario Pesimista', path: '/finance/pessimistic-scenario' },
        { title: 'Análisis de Riesgo', path: '/finance/risk-analysis' }
      ]
    }
  ];

  const MenuItem = ({ item }) => {
    const [isOpen, setIsOpen] = useState(false);
    const isActive = item.exact 
      ? location.pathname === item.path
      : item.submenu?.some(sub => location.pathname === sub.path);

    if (item.submenu) {
      return (
        <div className="mb-1">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
              isActive
                ? 'bg-blue-100 text-blue-700'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <item.icon size={20} />
              <span className="font-medium">{item.title}</span>
            </div>
            <svg
              className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {isOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {item.submenu.map((subItem, index) => (
                <Link
                  key={index}
                  to={subItem.path}
                  className={`block px-4 py-2 rounded-lg text-sm transition-colors ${
                    location.pathname === subItem.path
                      ? 'bg-blue-50 text-blue-700 font-medium'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {subItem.title}
                </Link>
              ))}
            </div>
          )}
        </div>
      );
    }

    return (
      <Link
        to={item.path}
        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors mb-1 ${
          isActive
            ? 'bg-blue-100 text-blue-700'
            : 'text-gray-700 hover:bg-gray-100'
        }`}
      >
        <item.icon size={20} />
        <span className="font-medium">{item.title}</span>
      </Link>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-72' : 'w-0'
        } bg-white border-r border-gray-200 transition-all duration-300 overflow-hidden`}
      >
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-400 rounded-lg flex items-center justify-center">
                <BarChart3 className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">StrategyCom</h1>
                <p className="text-xs text-gray-500">Plan de Negocios</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4">
            <div className="space-y-1">
              {menuItems.map((item, index) => (
                <MenuItem key={index} item={item} />
              ))}
            </div>
          </nav>

          {/* User Info */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-700 font-semibold">
                    {user?.name?.charAt(0) || 'U'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {user?.name || 'Usuario'}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {user?.email || 'usuario@email.com'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Cerrar sesión"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <div className="flex items-center gap-4">
              <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <Settings size={20} />
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;