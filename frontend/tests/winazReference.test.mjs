import test from 'node:test';
import assert from 'node:assert/strict';
import { getWinazReference, getWinazReferenceForPath } from '../src/constants/winazReference.mjs';
import { countPlanFields, hasPlanData } from '../src/utils/planProgress.mjs';
import { getWinazFormOverview } from '../src/utils/winazFormOverview.mjs';
import { getWinazMigration } from '../src/utils/winazMigration.mjs';
import { WINAZ_ORGANIZATIONAL_STRUCTURE } from '../src/constants/winazFormDefaults.mjs';

test('references are restricted to the demo account and the Winaz plan', () => {
  const plan = { templateId: 'winaz-sample' };
  assert.equal(getWinazReference('/canvas-method', false, plan), null);
  assert.equal(getWinazReference('/canvas-method', true, { templateId: 'other' }), null);
  assert.equal(getWinazReference('/dashboard', true, plan), null);
  assert.equal(getWinazReference('/canvas-method', true, plan).title, 'Business Model Canvas');
  assert.equal(getWinazReferenceForPath('/OPERATIONS-OBJECTIVES').title, 'Operaciones');
});

test('reference lookup does not mutate an existing plan', () => {
  const plan = { templateId: 'winaz-sample', strategic: { custom: 'edited' } };
  const before = structuredClone(plan);
  getWinazReference('/mission-vision', true, plan);
  assert.deepEqual(plan, before);
});

test('notes and empty fields do not count as plan data', () => {
  assert.equal(hasPlanData({ sourceNote: 'nota', nested: { value: '' } }), false);
  assert.equal(countPlanFields({ sourceNote: 'nota', empty: [], data: ['dato'] }), 1);
  assert.equal(hasPlanData({ amount: 0 }), true);
});

test('dashboard reflects saved edits and distinguishes unsaved defaults', () => {
  const initial = getWinazFormOverview({ strategic: {} });
  assert.equal(initial.canvasSaved, false);
  assert.equal(initial.missionSaved, false);
  const edited = getWinazFormOverview({ strategic: { winazTools: {
    canvas: { valueProposition: [{ id: 1, text: 'Propuesta editada' }] },
    mission: { whatWeDo: 'Misión editada', vision: 'Visión editada' }
  } } });
  assert.deepEqual(edited.valueProposition, ['Propuesta editada']);
  assert.equal(edited.mission, 'Misión editada');
  assert.equal(edited.canvasSaved, true);
  assert.equal(edited.missionSaved, true);
});

test('migration replaces only known outdated notes and preserves edited data', () => {
  const sample = {
    hr: { staffingByYear: [7, 7, 7, 8, 9], firstYearBudgetCLP: 75120000, sourceNote: 'nota corregida' },
    operations: { processes: 'proceso del documento', sourceNote: 'nota operativa corregida' }
  };
  const plan = {
    templateId: 'winaz-sample',
    hr: { sourceNote: 'La información fuente no describe estructura organizacional, cargos ni presupuesto de recursos humanos.', firstYearBudgetCLP: 123 },
    operations: { sourceNote: 'El documento base no detalla procesos, logística ni capacidad operativa.', processes: 'proceso editado' }
  };
  const updates = getWinazMigration(plan, sample);
  assert.equal(updates.hr.firstYearBudgetCLP, 123);
  assert.deepEqual(updates.hr.staffingByYear, [7, 7, 7, 8, 9]);
  assert.equal(updates.operations.processes, 'proceso editado');
  assert.equal(updates.operations.sourceNote, sample.operations.sourceNote);
  assert.deepEqual(getWinazMigration({ ...plan, hr: { sourceNote: 'nota propia' }, operations: {} }, sample), {});
  assert.deepEqual(getWinazMigration({ ...plan, templateId: 'other' }, sample), {});
});

test('Winaz staffing projections match the document totals', () => {
  const positions = WINAZ_ORGANIZATIONAL_STRUCTURE.positions;
  assert.deepEqual([1, 2, 3, 4, 5].map((year) => (
    positions.reduce((sum, item) => sum + item[`year${year}`], 0)
  )), [7, 7, 7, 8, 9]);
});

test('report overview uses saved Canvas segments, including an intentionally empty list', () => {
  const overview = getWinazFormOverview({ strategic: { winazTools: {
    canvas: { valueProposition: [], customerSegments: [{ id: 1, text: 'Clientes editados' }] }
  } } });
  assert.deepEqual(overview.valueProposition, []);
  assert.deepEqual(overview.customerSegments, ['Clientes editados']);
});
