const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isProgress = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;
const isText = (value) => typeof value === 'string';

export function hasDetailedObjectivesContent(generalObjective, specificObjectives) {
  return Boolean(generalObjective.description.trim() || generalObjective.timeframe.trim()
    || generalObjective.owner.trim() || generalObjective.progress !== 0
    || generalObjective.status !== 'planning' || specificObjectives.length);
}

export function isValidDetailedObjectives(value) {
  if (!isRecord(value) || !isRecord(value.generalObjective) || !Array.isArray(value.specificObjectives)) return false;
  const general = value.generalObjective;
  if (!['description', 'timeframe', 'owner', 'status'].every((key) => isText(general[key]))
    || !isProgress(general.progress)
    || (value.isExample !== undefined && typeof value.isExample !== 'boolean')) return false;

  return value.specificObjectives.every((objective) => (
    isRecord(objective)
    && (typeof objective.id === 'number' || typeof objective.id === 'string')
    && ['title', 'description', 'category', 'priority', 'status', 'startDate', 'endDate', 'owner']
      .every((key) => isText(objective[key]))
    && isProgress(objective.progress)
    && isRecord(objective.smart)
    && ['specific', 'measurable', 'achievable', 'relevant', 'timebound']
      .every((key) => isText(objective.smart[key]))
    && Array.isArray(objective.team)
    && Array.isArray(objective.kpis)
    && objective.kpis.every((kpi) => isRecord(kpi) && isText(kpi.name) && isText(kpi.unit)
      && typeof kpi.current === 'number' && Number.isFinite(kpi.current)
      && typeof kpi.target === 'number' && Number.isFinite(kpi.target))
    && Array.isArray(objective.milestones)
    && objective.milestones.every((milestone) => isRecord(milestone)
      && isText(milestone.name) && typeof milestone.completed === 'boolean')
  ));
}
