import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock } from 'lucide-react';
import './BlogPage.css';

const posts = [
  {
    title: 'Cómo convertir un problema complejo en una hipótesis validable',
    excerpt: 'Un método práctico para enfocar la investigación y evitar construir soluciones sin una necesidad confirmada.',
    category: 'Análisis estratégico',
    date: '12 dic 2026',
    minutes: 5
  },
  {
    title: 'Misión, visión y objetivos: tres conceptos que deben conversar',
    excerpt: 'Cómo conectar el propósito de largo plazo con decisiones medibles y responsables.',
    category: 'Dirección',
    date: '8 dic 2026',
    minutes: 4
  },
  {
    title: '5 indicadores que todo plan operativo debería medir',
    excerpt: 'Una guía breve para elegir métricas operativas útiles, accionables y fáciles de revisar.',
    category: 'Operaciones',
    date: '3 dic 2026',
    minutes: 6
  }
];

export default function BlogPage() {
  return (
    <main className="blog-page">
      <section className="blog-hero">
        <p>Recursos estratégicos</p>
        <h1>Ideas prácticas para tomar mejores decisiones</h1>
      </section>
      <section className="blog-grid" aria-label="Artículos">
        {posts.map((post) => (
          <article key={post.title} className="blog-card">
            <span className="blog-category">{post.category}</span>
            <h2>{post.title}</h2>
            <p>{post.excerpt}</p>
            <div className="blog-meta">
              <span><Calendar size={14} /> {post.date}</span>
              <span><Clock size={14} /> {post.minutes} min</span>
            </div>
            <Link to="/problem-analysis" className="blog-link">
              Aplicar en StrategyCom <ArrowRight size={16} />
            </Link>
          </article>
        ))}
      </section>
    </main>
  );
}
