/*
ARCHIVO: AboutPage.jsx
RUTA: C:\Users\user\Downloads\StrategyCom-main\frontend\src\pages\public\AboutPage.jsx
*/

import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  Shield,
  Zap,
  HeartHandshake,
  Target,
  TrendingUp,
  Users,
  BarChart3,
  CheckCircle,
  XCircle,
  Sparkles,
  BookOpen,
  Code2,
  Lightbulb,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import './AboutPage.css';

/* ── Aparición al hacer scroll ── */
const FadeIn = ({ children, delay = 0, className = '' }) => {
  const ref  = useRef(null);
  const [vis, setVis] = useState(false);

  useEffect(() => {
    const ob = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVis(true); ob.disconnect(); } },
      { threshold: 0.15 }
    );
    if (ref.current) ob.observe(ref.current);
    return () => ob.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`ab-fadein ${vis ? 'is-vis' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

/* ════════════════════════════════════════
   PÁGINA SOBRE NOSOTROS
════════════════════════════════════════ */
const AboutPage = () => {
  const [heroVis, setHeroVis] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setHeroVis(true), 80);
    return () => clearTimeout(t);
  }, []);

  /* ── DATA ── */
  const values = [
    {
      icon: Shield,
      label: 'Confianza',
      color: 'violet',
      desc: 'Cada dato y metodología tiene respaldo académico. No inventamos, citamos.',
    },
    {
      icon: Zap,
      label: 'Asertividad',
      color: 'amber',
      desc: 'Vamos al punto. Sin rodeos, sin jerga innecesaria, sin pasos de relleno.',
    },
    {
      icon: HeartHandshake,
      label: 'Cercanía',
      color: 'emerald',
      desc: 'Hablamos como emprendedores, no como consultores. Tu contexto importa.',
    },
  ];

  const problems = [
    {
      side: 'sin',
      color: 'rose',
      icon: XCircle,
      label: 'Sin StrategyCom',
      items: [
        'Herramientas dispersas en múltiples plataformas',
        'Frameworks académicos sin adaptación práctica',
        'Sin datos reales del mercado chileno',
        'Sin guía de qué hacer después del análisis',
        'Análisis que no se conectan entre sí',
      ],
    },
    {
      side: 'con',
      color: 'emerald',
      icon: CheckCircle,
      label: 'Con StrategyCom',
      items: [
        'Todo integrado en un solo flujo coherente',
        'Metodologías explicadas paso a paso',
        'Benchmarks reales de +50 industrias chilenas',
        'Cada módulo termina con acciones concretas',
        'Los análisis se alimentan entre sí automáticamente',
      ],
    },
  ];

  const areas = [
    {
      color: 'violet',
      icon: Target,
      title: 'Análisis Estratégico',
      modules: ['Business Model Canvas', 'PESTEL', '5 Fuerzas de Porter', 'Análisis FODA', 'Cadena de Valor'],
      count: 12,
    },
    {
      color: 'amber',
      icon: Lightbulb,
      title: 'Dirección Estratégica',
      modules: ['Misión y Visión', 'Objetivos SMART', 'FCE por industria', 'Ventajas competitivas'],
      count: 8,
    },
    {
      color: 'emerald',
      icon: TrendingUp,
      title: 'Plan de Marketing',
      modules: ['Segmentación STP', 'Marketing Mix 4Ps', 'Posicionamiento', 'Plan de comunicación'],
      count: 9,
    },
    {
      color: 'blue',
      icon: BarChart3,
      title: 'Finanzas y Operaciones',
      modules: ['Proyecciones financieras', 'Flujo de caja', 'Estructura RRHH', 'KPIs y métricas'],
      count: 8,
    },
  ];

  const skills = [
    { icon: BookOpen, label: 'Ingeniería Comercial', sub: 'Estrategia, economía y gestión' },
    { icon: Code2,    label: 'Desarrollo Full Stack', sub: 'React · Node.js · PostgreSQL' },
    { icon: Target,   label: 'Planificación Estratégica', sub: '+37 módulos implementados' },
    { icon: Sparkles, label: 'IA Aplicada',           sub: 'Integración Claude API' },
  ];

  const metaStats = [
    { value: '37+', label: 'Módulos' },
    { value: '5',   label: 'Áreas temáticas' },
    { value: 'INE', label: 'Fuente de datos' },
    { value: 'IA',  label: 'Análisis asistido' },
  ];

  /* ════════════════════════════════════
     RENDER
  ════════════════════════════════════ */
  return (
    <div className="ab">

      {/* ─── 01 HERO ─── */}
      <section className="ab-hero">
        <div className="ab-hero__bg">
          <img
            src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1920&q=85"
            alt=""
            className="ab-hero__bg-img"
          />
          <div className="ab-hero__overlay" />
        </div>

        <div className="ab-hero__inner">
          <div className={`ab-hero__badge ${heroVis ? 'is-vis' : ''}`}>
            <Sparkles size={13} />
            Proyecto de tesis · Ingeniería Comercial
          </div>

          <h1 className={`ab-hero__title ${heroVis ? 'is-vis' : ''}`}>
            Detrás de StrategyCom
            <br />
            <em>hay una pregunta.</em>
          </h1>

          <p className={`ab-hero__sub ${heroVis ? 'is-vis' : ''}`}>
            ¿Por qué los emprendedores no tienen acceso a las mismas herramientas
            de planificación estratégica que las grandes empresas?
          </p>

          <div className={`ab-hero__actions ${heroVis ? 'is-vis' : ''}`}>
            <a href="#origen" className="btn btn--ghost ab-hero__scroll-btn">
              Conocer la historia <ChevronDown size={16} />
            </a>
          </div>
        </div>

        <a href="#origen" className="ab-hero__scroll" aria-label="Bajar">
          <ChevronDown size={22} />
        </a>
      </section>

      {/* ─── 02 ORIGEN ─── */}
      <section id="origen" className="ab-section ab-origin">
        <div className="ab-container">
          <div className="ab-origin__grid">

            <FadeIn className="ab-origin__img-col">
              <div className="ab-origin__img-wrap">
                <img
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&q=85"
                  alt="Estudiantes universitarios trabajando"
                  className="ab-origin__img"
                  loading="lazy"
                />
                <div className="ab-origin__img-tag">
                  <MapPin size={13} />
                  Valparaíso, Chile · 2024
                </div>
              </div>
            </FadeIn>

            <FadeIn delay={120} className="ab-origin__text">
              <p className="ab-eyebrow">El origen</p>
              <h2 className="ab-title">
                Nació en una sala de clases,<br />
                <em>de una frustración real.</em>
              </h2>
              <p className="ab-lead">
                Estudiando Ingeniería Comercial me di cuenta de algo: las mejores herramientas
                de planificación estratégica existían hace décadas, pero estaban reservadas
                para empresas con equipos de consultores y presupuestos millonarios.
              </p>
              <p className="ab-body">
                Los emprendedores con quienes trabajé en prácticas sabían lo que querían
                construir, pero no tenían claridad sobre cómo estructurarlo. No era falta
                de talento ni de esfuerzo — era falta de acceso a metodologías serias,
                adaptadas a su contexto y presentadas de manera comprensible.
              </p>
              <blockquote className="ab-quote">
                "StrategyCom es la tesis que quería haber tenido disponible cuando empecé a
                asesorar a mis primeros emprendedores."
              </blockquote>
            </FadeIn>

          </div>
        </div>
      </section>

      {/* ─── 03 MISIÓN / VISIÓN / VALORES ─── */}
      <section className="ab-section ab-mvv">
        <div className="ab-container">

          <FadeIn>
            <div className="ab-head">
              <p className="ab-eyebrow">Propósito</p>
              <h2 className="ab-title ab-title--center">
                Lo que nos mueve<br />
                <em>cada día.</em>
              </h2>
            </div>
          </FadeIn>

          <div className="ab-mv__grid">
            <FadeIn delay={0}>
              <div className="ab-mv-card ab-mv-card--mission">
                <span className="ab-mv-card__label">Misión</span>
                <p className="ab-mv-card__text">
                  Democratizar el acceso a herramientas de planificación estratégica
                  para que cualquier emprendedor chileno pueda construir su negocio
                  con rigor, claridad y confianza.
                </p>
              </div>
            </FadeIn>
            <FadeIn delay={100}>
              <div className="ab-mv-card ab-mv-card--vision">
                <span className="ab-mv-card__label">Visión</span>
                <p className="ab-mv-card__text">
                  Ser la plataforma de referencia en Latinoamérica para emprendedores
                  que quieren planificar con el mismo nivel de profundidad que las
                  grandes empresas, sin necesitar un MBA ni una consultora.
                </p>
              </div>
            </FadeIn>
          </div>

          <div className="ab-values__grid">
            {values.map((v, i) => {
              const Icon = v.icon;
              return (
                <FadeIn key={i} delay={i * 90}>
                  <div className={`ab-value ab-value--${v.color}`}>
                    <div className="ab-value__icon"><Icon size={22} /></div>
                    <h3 className="ab-value__label">{v.label}</h3>
                    <p className="ab-value__desc">{v.desc}</p>
                  </div>
                </FadeIn>
              );
            })}
          </div>

        </div>
      </section>

      {/* ─── 04 EL PROBLEMA ─── */}
      <section className="ab-section ab-problem">
        <div className="ab-container">

          <FadeIn>
            <div className="ab-head">
              <p className="ab-eyebrow">El problema</p>
              <h2 className="ab-title ab-title--center">
                No es falta de ideas,<br />
                <em>es falta de claridad.</em>
              </h2>
              <p className="ab-subtitle">
                El 80% de los emprendedores tiene la motivación. El problema es la estructura.
              </p>
            </div>
          </FadeIn>

          <div className="ab-problem__grid">
            {problems.map((p, i) => {
              const Icon = p.icon;
              return (
                <FadeIn key={i} delay={i * 120}>
                  <div className={`ab-problem-card ab-problem-card--${p.color}`}>
                    <div className="ab-problem-card__header">
                      <Icon size={20} />
                      <span>{p.label}</span>
                    </div>
                    <ul className="ab-problem-card__list">
                      {p.items.map((item, j) => (
                        <li key={j} className="ab-problem-card__item">
                          <span className="ab-problem-card__dot" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </FadeIn>
              );
            })}
          </div>

        </div>
      </section>

      {/* ─── 05 METODOLOGÍA ─── */}
      <section className="ab-section ab-method">
        <div className="ab-container">

          <FadeIn>
            <div className="ab-head">
              <p className="ab-eyebrow">Lo que hay adentro</p>
              <h2 className="ab-title ab-title--center">
                37 módulos organizados<br />
                <em>en 5 áreas estratégicas.</em>
              </h2>
              <p className="ab-subtitle">
                Cada módulo está basado en frameworks académicos y termina con
                acciones concretas implementables.
              </p>
            </div>
          </FadeIn>

          <div className="ab-areas__grid">
            {areas.map((a, i) => {
              const Icon = a.icon;
              return (
                <FadeIn key={i} delay={i * 80}>
                  <div className={`ab-area ab-area--${a.color}`}>
                    <div className="ab-area__top">
                      <div className="ab-area__icon"><Icon size={20} /></div>
                      <span className="ab-area__count">{a.count} módulos</span>
                    </div>
                    <h3 className="ab-area__title">{a.title}</h3>
                    <ul className="ab-area__list">
                      {a.modules.map((m, j) => (
                        <li key={j} className="ab-area__item">
                          <span className="ab-area__bullet" />
                          {m}
                        </li>
                      ))}
                    </ul>
                  </div>
                </FadeIn>
              );
            })}
          </div>

          {/* Strip de métricas */}
          <FadeIn delay={200}>
            <div className="ab-method__strip">
              {metaStats.map((s, i) => (
                <div key={i} className="ab-method__stat">
                  <strong>{s.value}</strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </FadeIn>

        </div>
      </section>

      {/* ─── 06 CREADORA ─── */}
      <section className="ab-section ab-creator">
        <div className="ab-container">

          <FadeIn>
            <div className="ab-head">
              <p className="ab-eyebrow">La persona detrás</p>
              <h2 className="ab-title ab-title--center">
                Quién construyó<br />
                <em>StrategyCom.</em>
              </h2>
            </div>
          </FadeIn>

          <div className="ab-creator__grid">

            <FadeIn className="ab-creator__img-col">
              <div className="ab-creator__img-wrap">
                <div className="ab-creator__avatar">
                  <span>BD</span>
                </div>
                <div className="ab-creator__img-info">
                  <strong>Barbara Francisca Díaz</strong>
                  <span>Ingeniería Comercial · Full Stack Developer</span>
                  <span className="ab-creator__location">
                    <MapPin size={12} /> Valparaíso, Chile
                  </span>
                </div>
              </div>

              <div className="ab-creator__skills">
                {skills.map((s, i) => {
                  const Icon = s.icon;
                  return (
                    <div key={i} className="ab-creator__skill">
                      <div className="ab-creator__skill-icon"><Icon size={16} /></div>
                      <div>
                        <strong>{s.label}</strong>
                        <span>{s.sub}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </FadeIn>

            <FadeIn delay={140} className="ab-creator__text">
              <h3 className="ab-creator__name">
                Estudiante de negocios<br />
                <em>que aprendió a programar.</em>
              </h3>
              <p className="ab-body">
                Soy estudiante de Ingeniería Comercial con una convicción simple: las herramientas
                más poderosas de estrategia empresarial deberían estar al alcance de todos, no
                solo de quienes pueden contratar una consultora.
              </p>
              <p className="ab-body">
                Aprendí a desarrollar software para poder construir lo que imaginaba. StrategyCom
                nació de combinar lo que aprendí en la facultad — Canvas, Porter, FODA, finanzas —
                con la capacidad técnica de materializarlo en una plataforma real, funcional y
                pensada para el mercado chileno.
              </p>
              <p className="ab-body">
                No soy consultora ni CEO de nada. Soy una estudiante que identificó un problema
                real y decidió resolverlo con las herramientas que tenía disponibles.
              </p>

              <div className="ab-creator__links">
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ab-creator__link"
                >
                  <ExternalLink size={14} />
                  LinkedIn
                </a>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ab-creator__link"
                >
                  <ExternalLink size={14} />
                  GitHub
                </a>
              </div>
            </FadeIn>

          </div>
        </div>
      </section>

      {/* ─── 07 CTA ─── */}
      <section className="ab-cta">
        <div className="ab-container">
          <FadeIn>
            <div className="ab-cta__inner">
              <span className="ab-cta__eyebrow">
                <Sparkles size={14} />
                ¿Te identificas con el problema?
              </span>
              <h2 className="ab-cta__title">
                Entonces StrategyCom<br />
                <em>es para ti.</em>
              </h2>
              <p className="ab-cta__sub">
                Empieza con el análisis del problema — el primer paso toma menos de 30 minutos
                y ya te va a dar claridad sobre tu emprendimiento.
              </p>
              <div className="ab-cta__actions">
                <Link to="/problem-analysis" className="btn btn--primary ab-btn-lg">
                  Empezar ahora <ArrowRight size={18} />
                </Link>
                <Link to="/" className="ab-cta__back">
                  ← Volver al inicio
                </Link>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

    </div>
  );
};

export default AboutPage;