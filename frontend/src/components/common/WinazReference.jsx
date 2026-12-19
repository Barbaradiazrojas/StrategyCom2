import React from 'react';
import { getWinazReference } from '../../constants/winazReference.mjs';
import { useBusinessPlan } from '../../hooks/useBusinessPlan';
import './WinazReference.css';

export default function WinazReference({ path }) {
  const { businessPlan, loading, error } = useBusinessPlan();
  if (loading) return null;
  if (error) {
    return <p className="winaz-reference" role="alert">No se pudo cargar el caso Winaz: {error}</p>;
  }
  const reference = getWinazReference(path, true, businessPlan);
  if (!reference) return null;

  return (
    <aside className="winaz-reference" aria-label={`Referencia Winaz: ${reference.title}`}>
      <h2>Caso Winaz · {reference.title}</h2>
      <p>Referencia del documento original ({reference.source}). Los datos son proyecciones del estudio.</p>
      <ul>{reference.items.map((item) => <li key={item}>{item}</li>)}</ul>
      <p>Esta referencia es de solo lectura y no modifica los datos de los formularios.</p>
    </aside>
  );
}
