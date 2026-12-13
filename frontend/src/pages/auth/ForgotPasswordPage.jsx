import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Info } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSent(true);
  };

  return (
    <main style={{ minHeight: 'calc(100vh - 72px)', display: 'grid', placeItems: 'center', padding: '24px', background: '#f8fafc' }}>
      <section style={{ width: 'min(460px, 100%)', padding: '32px', borderRadius: '16px', background: '#fff', boxShadow: '0 18px 50px rgba(15,23,42,.12)' }}>
        <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#64748b', textDecoration: 'none' }}>
          <ArrowLeft size={16} /> Volver al inicio de sesión
        </Link>
        {sent ? (
          <div style={{ textAlign: 'center', padding: '28px 0' }}>
            <Info size={44} style={{ color: '#d97706', marginBottom: '12px' }} />
            <h1 style={{ fontSize: '1.5rem' }}>Recuperación no disponible</h1>
            <p style={{ color: '#64748b' }}>No se envió ningún correo a {email}. La recuperación requiere configurar un proveedor de correo; por ahora, vuelve al inicio de sesión o crea una cuenta nueva.</p>
          </div>
        ) : (
          <>
            <h1 style={{ margin: '24px 0 8px' }}>Recuperar contraseña</h1>
            <p style={{ color: '#64748b', marginBottom: '24px' }}>Ingresa tu correo para comprobar si la recuperación está disponible. Este entorno aún no tiene envío de correo configurado.</p>
            <form onSubmit={handleSubmit}>
              <label htmlFor="recovery-email" style={{ display: 'block', marginBottom: '8px', fontWeight: 700 }}>Correo electrónico</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '10px 12px' }}>
                <Mail size={18} color="#94a3b8" />
                <input id="recovery-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="tu@correo.com" style={{ width: '100%', border: 0, outline: 0 }} />
              </div>
              <button type="submit" style={{ width: '100%', marginTop: '18px', border: 0, borderRadius: '10px', padding: '12px', background: '#6d28d9', color: '#fff', fontWeight: 800 }}>Comprobar disponibilidad</button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
