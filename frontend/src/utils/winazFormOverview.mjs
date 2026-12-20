import { WINAZ_CANVAS, WINAZ_MISSION } from '../constants/winazFormDefaults.mjs';

export function getWinazFormOverview(plan) {
  const tools = plan?.strategic?.winazTools;
  const canvas = tools?.canvas ?? WINAZ_CANVAS;
  const mission = tools?.mission ?? WINAZ_MISSION;
  return {
    canvasSaved: Boolean(tools?.canvas),
    missionSaved: Boolean(tools?.mission),
    valueProposition: Array.isArray(canvas.valueProposition)
      ? canvas.valueProposition.map((item) => item.text).filter(Boolean)
      : [],
    customerSegments: Array.isArray(canvas.customerSegments)
      ? canvas.customerSegments.map((item) => item.text).filter(Boolean)
      : [],
    mission: mission.whatWeDo || '',
    vision: mission.vision || ''
  };
}
