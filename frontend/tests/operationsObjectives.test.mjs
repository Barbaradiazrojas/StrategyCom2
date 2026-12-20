import test from 'node:test';
import assert from 'node:assert/strict';
import { hasDetailedObjectivesContent, isValidDetailedObjectives } from '../src/utils/operationsObjectives.mjs';

const generalObjective = {
  description: 'Mejorar operaciones', timeframe: 'Un año', owner: 'Operaciones', status: 'planning', progress: 0
};
const specificObjective = {
  id: 'one', title: 'Mejorar entregas', description: 'Reducir el plazo', category: 'Efficiency',
  priority: 'alta', status: 'planning', progress: 25, startDate: '', endDate: '', owner: '',
  smart: { specific: '', measurable: '', achievable: '', relevant: '', timebound: '' },
  team: [], kpis: [], milestones: []
};

test('accepts stored operational objectives including empty lists and zero progress', () => {
  assert.equal(isValidDetailedObjectives({ generalObjective, specificObjectives: [] }), true);
  assert.equal(isValidDetailedObjectives({ generalObjective, specificObjectives: [specificObjective], isExample: false }), true);
});

test('rejects invalid stored objectives rather than allowing them to be overwritten', () => {
  assert.equal(isValidDetailedObjectives({ generalObjective, specificObjectives: [{ ...specificObjective, smart: null }] }), false);
  assert.equal(isValidDetailedObjectives({ generalObjective, specificObjectives: [{ ...specificObjective, progress: 101 }] }), false);
  assert.equal(isValidDetailedObjectives({ generalObjective: null, specificObjectives: [] }), false);
});

test('preserves a partially filled general objective and clears truly empty objectives', () => {
  const empty = { description: '', timeframe: '', owner: '', status: 'planning', progress: 0 };
  assert.equal(hasDetailedObjectivesContent(empty, []), false);
  assert.equal(hasDetailedObjectivesContent({ ...empty, owner: 'Operaciones' }, []), true);
  assert.equal(hasDetailedObjectivesContent({ ...empty, progress: 20 }, []), true);
  assert.equal(hasDetailedObjectivesContent(empty, [specificObjective]), true);
});
