import React, { useMemo, useState } from 'react';
import { accessTokenService } from '../services/accessTokenService';
import { authService } from '../services/authService';
import { User } from '../types/user';

/* eslint-disable @typescript-eslint/no-unused-vars */
const AuthContext = React.createContext({
  isChecked: false,
  currentUser: null as User | null,
  checkAuth: async () => { },
  activate: async (_token: string) => { },
  login: async (_email: string, _password: string) => { },
  logout: async () => { },
  resetPasswordToken: async (_email: string) => { },
  resetPassword: async (_email: string, _password: string, _confirmPassword: string, _token: string) => { },
});
/* eslint-enable @typescript-eslint/no-unused-vars */

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isChecked, setChecked] = useState(true);

  async function resetPasswordToken(email: string) {
    await authService.resetPasswordToken(email);
  }
  async function resetPassword(email: string, password: string, confirmPassword: string, token: string) {
    await authService.resetPassword(email, password, confirmPassword, token);
  }

  async function activate(token: string) {
    const { accessToken, user } = await authService.activate(token);

    accessTokenService.save(accessToken);
    setCurrentUser(user);
  }

  async function checkAuth() {
    try {
      const { accessToken, user } = await authService.refresh();

      accessTokenService.save(accessToken);
      setCurrentUser(user);
    } catch (error) {
      console.log('User is not authentincated');
    } finally {
      setChecked(true);
    }
  }

  async function login(email: string, password: string) {
    const { accessToken, user } = await authService.login(email, password);

    accessTokenService.save(accessToken);
    setCurrentUser(user);
  }

  async function logout() {
    await authService.logout();

    accessTokenService.remove();
    setCurrentUser(null);
  }

  const value = useMemo(
    () => ({
      isChecked,
      currentUser,
      checkAuth,
      activate,
      login,
      logout,
      resetPasswordToken,
      resetPassword,
    }),
    [currentUser, isChecked],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => React.useContext(AuthContext);
