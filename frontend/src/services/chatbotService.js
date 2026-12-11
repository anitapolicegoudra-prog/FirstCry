import api from './api';

export const chatbotService = {
  ask: async (message) => {
    const res = await api.post('/chatbot/ask', { message });
    return res.data;
  }
};
