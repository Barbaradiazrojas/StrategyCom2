/* 
ARCHIVO: HomePage.jsx
RUTA: C:\Users\user\Downloads\StrategyCom-main\frontend\src\pages\public\HomePage.jsx
*/

import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle,
  Target,
  TrendingUp,
  Users,
  BarChart3,
  Lightbulb,
  Shield,
  Play,
  Star,
  ChevronDown,
  Award,
  Globe,
  Sparkles,
  MapPin,
  Clock,
} from 'lucide-react';
import './HomePage.css';

const STATS = [
  { value: '500+', label: 'Emprendedores' },
  { value: '50+', label: 'Industrias' },
  { value: '37+', label: 'Módulos' },
  { value: '95%', label: 'Satisfacción' },
];

const FEATURES = [
  {
    icon: Target,
    title: 'Análisis estratégico',
    desc: 'Canvas, PESTEL, Porter y FODA integrados para decisiones más rápidas y claras.',
    color: 'violet',
  },
  {
    icon: BarChart3,
    title: 'Datos de industria local',
    desc: 'Benchmarks de más de 50 industrias chilenas para comparar tu plan con el mercado real.',
    color: 'emerald',
  },
  {
    icon: TrendingUp,
    title: 'Ventajas competitivas',
    desc: 'Detecta tu ventaja y transforma el análisis en pasos prácticos hacia el crecimiento.',
    color: 'amber',
  },
  {
    icon: Users,
    title: 'Diseñado para emprendedores',
    desc: 'Sin jerga. Sin complejidad extra. Solo foco en lo que necesitas para avanzar.',
    color: 'rose',
  },
  {
    icon: Lightbulb,
    title: 'Metodología validada',
    desc: 'Frameworks reconocidos adaptados a tu realidad, no a una plantilla genérica.',
    color: 'blue',
  },
  {
    icon: Shield,
    title: 'Ejecución clara',
    desc: 'Cada análisis termina con un plan accionable, para que no te quedes solo en ideas.',
    color: 'indigo',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Define tu foco',
    desc: 'Afina qué problema resuelves y para quién lo haces.',
    img: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=480&q=80',
  },
  {
    num: '02',
    title: 'Mide tu mercado',
    desc: 'Descubre las oportunidades y riesgos que rodean tu idea.',
    img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=480&q=80',
  },
  {
    num: '03',
    title: 'Elige tu ventaja',
    desc: 'Identifica lo que te hace único frente a la competencia.',
    img: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=480&q=80',
  },
  {
    num: '04',
    title: 'Prepara la ejecución',
    desc: 'Convierte el análisis en acciones con impacto inmediato.',
    img: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=480&q=80',
  },
];

const BENEFITS = [
  {
    title: 'Metodología con respaldo académico',
    desc: 'Frameworks reconocidos y ajustados al ritmo de los emprendedores.',
  },
  {
    title: 'Datos reales del mercado chileno',
    desc: 'Información aplicable para decisiones defensibles ante clientes e inversores.',
  },
  {
    title: 'Interfaz clara y simple',
    desc: 'Cada módulo guía tu análisis paso a paso sin saturarte de opciones.',
  },
  {
    title: 'Resultados accionables',
    desc: 'No hay trabajo sin uso: termina con un plan y tareas concretas.',
  },
];

const TESTIMONIALS = [
  {
    name: 'María González',
    role: 'Fundadora · TechStart',
    city: 'Santiago',
    rating: 5,
    content: 'Por fin una herramienta que no asume que soy MBA. Pude estructurar mi pitch para inversores en una tarde.',
    img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&q=80',
  },
  {
    name: 'Carlos Mendoza',
    role: 'CEO · GreenSolutions',
    city: 'Valparaíso',
    rating: 5,
    content: 'Tener Canvas, Porter y FODA integrados me ahorró semanas. Los datos de industria son un diferencial enorme.',
    img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&q=80',
  },
  {
    name: 'Ana Rodríguez',
    role: 'Emprendedora · FoodTech',
    city: 'Concepción',
    rating: 5,
    content: 'Los benchmarks reales me dieron argumentos concretos. Antes los inventaba, ahora los sé.',
    img: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&q=80',
  },
];

const CITIES = ['Santiago', 'Valparaíso', 'Concepción', 'Temuco', 'Antofagasta', 'La Serena'];

const AnimatedCounter = ({ target }) => {
  const [value, setValue] = useState('0');
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started.current) return;

        started.current = true;
        const prefix = target.match(/^[^0-9]*/)?.[0] || '';
        const suffix = target.match(/[^0-9]*$/)?.[0] || '';
        const number = parseFloat(target.replace(/[^0-9.]/g, '')) || 0;
        const steps = 50;
        let frame = 0;

        const tick = () => {
          frame += 1;
          const current = (number / steps) * frame;
          if (frame >= steps) {
            setValue(`${prefix}${target}${suffix}`);
            return;
          }
          setValue(`${prefix}${current.toFixed(target.includes('.') ? 1 : 0)}${suffix}`);
          requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
      },
      { threshold: 0.35 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return <span ref={ref}>{value}</span>;
};

const HomePage = () => {
  const [visible, setVisible] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  useEffect(() => {
    setVisible(true);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveTestimonial((current) => (current + 1) % TESTIMONIALS.length);
    }, 5200);
    return () => window.clearInterval(interval);
  }, []);

  const scrollToFeatures = () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="hp">
      <section className="hp-hero">
        <div className="hp-hero__bg">
          <img
            src="https://images.unsplash.com/photo-1553484771-371a605b060b?w=1920&q=85"
            alt="Equipo colaborando en planificación estratégica"
            className="hp-hero__bg-img"
          />
          <div className="hp-hero__overlay" />
        </div>

        <div className={`hp-hero__inner ${visible ? 'is-visible' : ''}`}>
          <div className="hp-hero__badge">
            <Sparkles size={14} />
            Plataforma estratégica para emprendedores chilenos
          </div>

          <h1 className="hp-hero__title">
            Claridad estratégica
            <br />
            <em>cuando más la necesitas.</em>
          </h1>

          <p className="hp-hero__sub">
            StrategyCom reúne las mejores metodologías de planificación en una sola plataforma,
            diseñada para quienes quieren avanzar con foco y resultados.
          </p>

          <div className="hp-hero__actions">
            <Link to="/problem-analysis" className="btn btn--primary">
              Comenzar ahora <ArrowRight size={18} />
            </Link>
            <button type="button" className="btn btn--ghost" onClick={scrollToFeatures}>
              <span className="btn__play">
                <Play size={13} fill="currentColor" />
              </span>
              Ver cómo funciona
            </button>
          </div>

          <div className="hp-hero__stats">
            {STATS.map((stat) => (
              <div key={stat.label} className="hp-hero__stat">
                <strong>
                  <AnimatedCounter target={stat.value} />
                </strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        <button type="button" className="hp-hero__scroll" onClick={scrollToFeatures} aria-label="Bajar al contenido">
          <ChevronDown size={22} />
        </button>
      </section>

      <div className="hp-strip">
        <div className="hp-strip__inner">
          <span className="hp-strip__lbl">Emprendedores de</span>
          {CITIES.map((city) => (
            <span key={city} className="hp-strip__city">
              <MapPin size={11} />
              {city}
            </span>
          ))}
        </div>
      </div>

      <section id="features" className="hp-section hp-features">
        <div className="hp-container">
          <div className="hp-head">
            <p className="hp-head__eyebrow">Herramientas</p>
            <h2 className="hp-head__title">
              Todo lo que necesitas,
              <br />
              <em>en un solo lugar.</em>
            </h2>
            <p className="hp-head__sub">
              Un espacio pensado para avanzar desde el análisis hacia la ejecución sin perder el foco.
            </p>
          </div>

          <div className="hp-features__grid">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article key={feature.title} className={`hp-feat hp-feat--${feature.color}`}>
                  <div className="hp-feat__icon">
                    <Icon size={20} />
                  </div>
                  <h3 className="hp-feat__title">{feature.title}</h3>
                  <p className="hp-feat__desc">{feature.desc}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="hp-section hp-how">
        <div className="hp-container">
          <div className="hp-head">
            <p className="hp-head__eyebrow">El proceso</p>
            <h2 className="hp-head__title">
              De la idea al plan,
              <br />
              <em>paso a paso.</em>
            </h2>
            <p className="hp-head__sub">
              Un flujo estructurado que te guía desde la pregunta inicial hasta una estrategia ejecutable.
            </p>
          </div>

          <div className="hp-steps">
            {STEPS.map((step) => (
              <article key={step.num} className="hp-step">
                <div className="hp-step__img-wrap">
                  <img src={step.img} alt={step.title} className="hp-step__img" loading="lazy" />
                  <span className="hp-step__num">{step.num}</span>
                </div>
                <h3 className="hp-step__title">{step.title}</h3>
                <p className="hp-step__desc">{step.desc}</p>
              </article>
            ))}
          </div>

          <div className="hp-how__foot">
            <Link to="/problem-analysis" className="btn btn--primary">
              Iniciar proceso estratégico <ArrowRight size={18} />
            </Link>
            <span className="hp-how__time">
              <Clock size={14} /> Primera sesión: ~30 min
            </span>
          </div>
        </div>
      </section>

      <section className="hp-section hp-benefits">
        <div className="hp-container hp-benefits__grid">
          <div className="hp-benefits__img-col">
            <div className="hp-benefits__img-wrap">
              <img
                src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=85"
                alt="Equipo trabajando en estrategia"
                className="hp-benefits__img"
                loading="lazy"
              />
              <div className="hp-benefits__pill hp-benefits__pill--1">
                <Award size={16} />
                <div>
                  <strong>+500</strong>
                  <span>emprendedores</span>
                </div>
              </div>
              <div className="hp-benefits__pill hp-benefits__pill--2">
                <Globe size={16} />
                <div>
                  <strong>95%</strong>
                  <span>satisfacción</span>
                </div>
              </div>
            </div>
          </div>

          <div className="hp-benefits__text">
            <p className="hp-head__eyebrow">Por qué StrategyCom</p>
            <h2 className="hp-benefits__title">
              Diseñado para emprendedores,
              <br />
              <em>no para consultores.</em>
            </h2>
            <p className="hp-benefits__lead">
              Las metodologías existen desde hace décadas. El problema es que muchas veces estaban reservadas para
              grandes empresas. StrategyCom las pone al alcance de tu estrategia.
            </p>
            <ul className="hp-benefits__list">
              {BENEFITS.map((benefit) => (
                <li key={benefit.title} className="hp-benefits__item">
                  <CheckCircle size={18} className="hp-benefits__check" />
                  <div>
                    <strong>{benefit.title}</strong>
                    <p>{benefit.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link to="/problem-analysis" className="btn btn--primary hp-benefits__cta">
              Empezar ahora <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <section className="hp-section hp-testi">
        <div className="hp-container">
          <div className="hp-head">
            <p className="hp-head__eyebrow">Testimonios</p>
            <h2 className="hp-head__title">
              Lo que dicen quienes
              <br />
              <em>ya lo están usando.</em>
            </h2>
          </div>

          <div className="hp-testi__grid">
            {TESTIMONIALS.map((testimonial, index) => (
              <article
                key={testimonial.name}
                className={`hp-testi__card ${index === activeTestimonial ? 'is-active' : ''}`}
                onClick={() => setActiveTestimonial(index)}
              >
                <div className="hp-testi__stars">
                  {Array.from({ length: testimonial.rating }).map((_, starIndex) => (
                    <Star key={starIndex} size={14} fill="currentColor" />
                  ))}
                </div>
                <blockquote className="hp-testi__quote">"{testimonial.content}"</blockquote>
                <div className="hp-testi__author">
                  <img src={testimonial.img} alt={testimonial.name} className="hp-testi__avatar" />
                  <div>
                    <strong>{testimonial.name}</strong>
                    <span>{testimonial.role}</span>
                    <span className="hp-testi__city">
                      <MapPin size={11} />
                      {testimonial.city}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="hp-testi__nav">
            {TESTIMONIALS.map((_, index) => (
              <button
                key={index}
                type="button"
                className={`hp-testi__dot ${index === activeTestimonial ? 'is-active' : ''}`}
                onClick={() => setActiveTestimonial(index)}
                aria-label={`Mostrar testimonio ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="hp-cta">
        <div className="hp-cta__bg">
          <img
            src="https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1920&q=80"
            alt="Personas trabajando en planificación estratégica"
            className="hp-cta__bg-img"
          />
          <div className="hp-cta__overlay" />
        </div>
        <div className="hp-cta__inner">
          <span className="hp-cta__badge">
            <Award size={14} /> Sin tarjeta de crédito · Acceso inmediato
          </span>
          <h2 className="hp-cta__title">
            Tu negocio merece
            <br />
            <em>una estrategia real.</em>
          </h2>
          <p className="hp-cta__sub">
            Únete a los emprendedores que ya tienen claridad sobre hacia dónde van y cómo llegar ahí.
          </p>
          <div className="hp-cta__actions">
            <Link to="/problem-analysis" className="btn btn--cta">
              Empezar gratis ahora <ArrowRight size={20} />
            </Link>
            <Link to="/about" className="btn btn--cta-ghost">
              Conocer el proyecto
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
