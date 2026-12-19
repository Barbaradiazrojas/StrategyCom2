import test from 'node:test';
import assert from 'node:assert/strict';
import { getWinazReference, getWinazReferenceForPath } from '../src/constants/winazReference.mjs';
import { countPlanFields, hasPlanData } from '../src/utils/planProgress.mjs';
import { getWinazFormOverview } from '../src/utils/winazFormOverview.mjs';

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
