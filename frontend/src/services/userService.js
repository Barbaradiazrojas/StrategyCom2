import api from './api';

export const userService = {
  async getCurrentUser() {
    const response = await api.get('/users/me');
    return response.data.user;
  },

  async updateProfile(profile) {
    const response = await api.put('/users/me', profile);
    return response.data.user;
  }
};

export default userService;