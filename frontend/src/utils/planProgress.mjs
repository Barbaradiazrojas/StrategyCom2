export function hasPlanData(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.some(hasPlanData);
  if (typeof value === 'object') {
    return Object.entries(value).some(([key, item]) => (
      !['sourceNote', 'dataLimitations'].includes(key) && hasPlanData(item)
    ));
  }
  return typeof value === 'number' || typeof value === 'boolean';
}

export function countPlanFields(section) {
  if (!section || typeof section !== 'object' || Array.isArray(section)) return 0;
  return Object.entries(section).filter(([key, value]) => (
    !['sourceNote', 'dataLimitations'].includes(key) && hasPlanData(value)
  )).length;
}
