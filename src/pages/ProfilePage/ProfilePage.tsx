import { useEffect, useState } from 'react';
import { useAuth } from '../../components/AuthContext'
import { userService } from '../../services/userService';
import { Profile } from '../../types/user';
import { useNavigate } from 'react-router-dom';
import { AxiosError } from 'axios';
import { usePageError } from '../../hooks/usePageError';
import { Loader } from '../../components/Loader';
import s from './ProfilePage.module.scss';

export const ProfilePage = () => {
  const [user, setUser] = useState<Partial<Profile> | null>(null);
  const [editableUser, setEditableUser] = useState<Partial<Profile> | null>(null);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [emailPassword, setEmailPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [confirmEmail, setConfirmEmail] = useState('');

  const [error, setError] = usePageError('');
  const navigate = useNavigate();
  const { logout, currentUser } = useAuth();

  useEffect(() => {
    userService.getUser(currentUser?.email!)
      .then(data => {
        setUser(data);
        setEditableUser(data);
      })
      .catch(async (error: AxiosError) => {
        if (error.response?.status !== 401) {
          setError(error.message);
          return;
        }

        await logout();
        navigate('/login');
      });
  }, []);

  const handleBasicSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const updated = await userService.updateProfile(editableUser!);
      setUser(updated);
      setEditableUser(updated);
      alert('Profile updated successfully');
    } catch (e) {
      setError('Failed to update profile');
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      await userService.changePassword(editableUser!.email!, oldPassword, newPassword, confirmPassword);
      alert('Password changed successfully');

      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      setError('Failed to update password');
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newEmail !== confirmEmail) {
      setError('Emails do not match');
      return;
    }

    try {
      await userService.changeEmail(editableUser!.email!, emailPassword, newEmail);
      alert('Email changed. Check your old email mailbox.');

      setEmailPassword('');
      setNewEmail('');
      setConfirmEmail('');
    } catch {
      setError('Failed to update email');
    }
  };

  if (!currentUser || !user || !editableUser) {
    return <Loader />;
  }

  return (
    <div className={s.profile}>

      <h2>Profile</h2>

      <form className={s.form} onSubmit={handleBasicSubmit}>
        <h3>Basic Information</h3>

        {Object.entries(editableUser).filter(([key]) =>
          key !== 'id' && key !== 'email' && key !== 'password'
        ).map(([key, value]) => (
          <div className={s.row} key={key}>
            <label htmlFor={key}>{key}</label>
            <input
              id={key}
              className={s.input}
              type="text"
              value={String(value)}
              onChange={(e) =>
                setEditableUser(prev => ({
                  ...prev!,
                  [key]: e.target.value,
                }))
              }
            />
          </div>
        ))}

        <button className={s.button} type='submit'>
          Save changes
        </button>
      </form>


      <form className={s.form} onSubmit={handlePasswordSubmit}>
        <h3>Change Password</h3>

        <div className={s.row}>
          <label>Old Password</label>
          <input
            type="password"
            value={oldPassword}
            onChange={e => setOldPassword(e.target.value)}
          />
        </div>

        <div className={s.row}>
          <label>New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
          />
        </div>

        <div className={s.row}>
          <label>Confirm New Password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
          />
        </div>

        <button className={s.button} type="submit">
          Change Password
        </button>
      </form>


      {/* -------- Change Email -------- */}
      <form className={s.form} onSubmit={handleEmailSubmit}>
        <h3>Change Email</h3>

        <div className={s.row}>
          <label>Password</label>
          <input
            type="password"
            value={emailPassword}
            onChange={e => setEmailPassword(e.target.value)}
          />
        </div>

        <div className={s.row}>
          <label>New Email</label>
          <input
            type="email"
            value={newEmail}
            onChange={e => setNewEmail(e.target.value)}
          />
        </div>

        <div className={s.row}>
          <label>Confirm Email</label>
          <input
            type="email"
            value={confirmEmail}
            onChange={e => setConfirmEmail(e.target.value)}
          />
        </div>

        <button className={s.button} type="submit">
          Change Email
        </button>
      </form>
      <span>{error}</span>

    </div>
  );
};
