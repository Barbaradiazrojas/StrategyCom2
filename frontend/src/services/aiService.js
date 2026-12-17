import api from './api';

function parseJsonResponse(text) {
  const cleanedText = text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  try {
    return JSON.parse(cleanedText);
  } catch {
    throw new Error('La respuesta de IA no contiene un JSON válido');
  }
}

export const aiService = {
  async generateText(task, prompt) {
    const response = await api.post('/ai/analysis', { task, prompt }, { timeout: 55_000 });
    if (typeof response.data?.text !== 'string') {
      throw new Error('El backend devolvió una respuesta de IA inválida');
    }
    return response.data.text;
  },

  async generateAnalysis(task, prompt) {
    const response = await api.post('/ai/analysis', { task, prompt }, { timeout: 55_000 });
    if (typeof response.data?.text !== 'string') {
      throw new Error('El backend devolvió una respuesta de IA inválida');
    }
    return parseJsonResponse(response.data.text);
  }
};

export default aiService;
