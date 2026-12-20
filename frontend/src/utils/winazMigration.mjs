const OLD_HR_NOTE = 'La información fuente no describe estructura organizacional, cargos ni presupuesto de recursos humanos.';
const OLD_OPERATIONS_NOTE = 'El documento base no detalla procesos, logística ni capacidad operativa.';

export function getWinazMigration(plan, sample) {
  if (plan?.templateId !== 'winaz-sample') return {};
  const updates = {};
  if (plan.hr?.sourceNote === OLD_HR_NOTE) {
    updates.hr = {
      ...plan.hr,
      staffingByYear: plan.hr.staffingByYear ?? sample.hr.staffingByYear,
      firstYearBudgetCLP: plan.hr.firstYearBudgetCLP ?? sample.hr.firstYearBudgetCLP,
      sourceNote: sample.hr.sourceNote
    };
  }
  if (plan.operations?.sourceNote === OLD_OPERATIONS_NOTE) {
    updates.operations = {
      ...plan.operations,
      processes: plan.operations.processes ?? sample.operations.processes,
      sourceNote: sample.operations.sourceNote
    };
  }
  return updates;
}
