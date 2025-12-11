import { httpClient } from '../http/httpClient';
import { Profile, User } from '../types/user';

export const userService = {
  getAll: (): Promise<User[]> => httpClient.get('/users'),

  getUser: (email: string): Promise<Profile> => {
    return httpClient.post('/profile', { email });
  },

  updateProfile(data: Partial<Profile>): Promise<Profile> {
    return httpClient.patch('/profile-data', data);
  },

  changePassword(email: string, oldPassword: string, newPassword: string, confirmPassword: string) {
    return httpClient.patch(`/change-password/${email}`, { oldPassword, newPassword, confirmPassword });
  },

  changeEmail(email: string, password: string, newEmail: string) {
    return httpClient.patch(`/change-email/${email}`, { password, newEmail });
  },
};
