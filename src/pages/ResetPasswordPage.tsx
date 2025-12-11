import { Link, useNavigate, useParams } from 'react-router-dom';
import { Formik, Form, Field } from 'formik';
import cn from 'classnames';

import { usePageError } from '../hooks/usePageError';
import { useAuth } from '../components/AuthContext';
import { AxiosError } from 'axios';
import { useState } from 'react';

const EMAIL_PATTERN = /^[\w.+-]+@([\w-]+\.){1,3}[\w-]{2,}$/;

function validateEmail(value: string) {
  if (!value) return 'Email is required';
  if (!EMAIL_PATTERN.test(value)) return 'Email is not valid';
}

function validatePassword(value: string) {
  if (!value) return 'Password is required';
  if (value.length < 6) return 'At least 6 characters';
}

export const ResetPasswordPage = () => {
  const { email, resetPassToken } = useParams();
  const [error, setError] = usePageError('');
  const { resetPasswordToken, resetPassword } = useAuth();
  const [done, setDone] = useState(false);
  const navigate = useNavigate();

  const isResetStage = Boolean(email && resetPassToken);
  return (
    <>
      <Formik
        initialValues={{
          email: email ?? '',
          password: '',
          confirm: '',
        }}
        validateOnMount={true}
        onSubmit={(values, { resetForm }) => {
          if (!isResetStage) {
            return resetPasswordToken(values.email)
              .then(() => {
                setDone(true);
                resetForm();
              })
              .catch((err: AxiosError<{ message?: string }>) => {
                setError(err.response?.data?.message ?? '');
              });
          } else {
            return resetPassword(values.email, values.password, values.confirm, resetPassToken!)
              .then(() => {
                setDone(true);
                resetForm();
                navigate('/login');
              })
              .catch((err: AxiosError<{ message?: string }>) => {
                setError(err.response?.data?.message ?? '');
              });
          }
        }}
      >
        {({ touched, errors, isSubmitting }) => (
          <Form className="box">
            <h1 className="title">Reset password</h1>
            <div className="field">
              <label htmlFor="email" className="label">
                Your email
              </label>

              <div className="control has-icons-left has-icons-right">
                <Field
                  validate={validateEmail}
                  name="email"
                  type="email"
                  id="email"
                  initialValues={email}
                  placeholder="e.g. bobsmith@gmail.com"
                  className={cn('input', {
                    'is-danger': touched.email && errors.email,
                  })}
                  disabled={isResetStage}
                />

                <span className="icon is-small is-left">
                  <i className="fa fa-envelope"></i>
                </span>

                {touched.email && errors.email && (
                  <span className="icon is-small is-right has-text-danger">
                    <i className="fas fa-exclamation-triangle"></i>
                  </span>
                )}
              </div>

              {touched.email && errors.email && (
                <p className="help is-danger">{errors.email}</p>
              )}
            </div>

            {isResetStage &&
              <>
                <div className="field">
                  <label htmlFor="password" className="label">
                    Password
                  </label>

                  <div className="control has-icons-left has-icons-right">
                    <Field
                      validate={validatePassword}
                      name="password"
                      type="password"
                      id="password"
                      placeholder="*******"
                      className={cn('input', {
                        'is-danger': touched.password && errors.password,
                      })}
                    />

                    <span className="icon is-small is-left">
                      <i className="fa fa-lock"></i>
                    </span>

                    {touched.password && errors.password && (
                      <span className="icon is-small is-right has-text-danger">
                        <i className="fas fa-exclamation-triangle"></i>
                      </span>
                    )}
                  </div>

                  {touched.password && errors.password ? (
                    <p className="help is-danger">{errors.password}</p>
                  ) : (
                    <p className="help">At least 6 characters</p>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="password" className="label">
                    Confirm your password
                  </label>

                  <div className="control has-icons-left has-icons-right">
                    <Field
                      validate={validatePassword}
                      name="confirm"
                      type="password"
                      id="confirm"
                      placeholder="*******"
                      className={cn('input', {
                        'is-danger': touched.confirm && errors.confirm,
                      })}
                    />

                    <span className="icon is-small is-left">
                      <i className="fa fa-lock"></i>
                    </span>

                    {touched.password && errors.password && (
                      <span className="icon is-small is-right has-text-danger">
                        <i className="fas fa-exclamation-triangle"></i>
                      </span>
                    )}
                  </div>

                  {touched.password && errors.password ? (
                    <p className="help is-danger">{errors.password}</p>
                  ) : (
                    <p className="help">At least 6 characters</p>
                  )}
                </div>
              </>
            }

            <div className="field">
              <button
                type="submit"
                className={cn('button is-success has-text-weight-bold', {
                  'is-loading': isSubmitting,
                })}
                disabled={isSubmitting || !!errors.email}
              >
                {isResetStage ? 'Change password' : 'Send email'}
              </button>
            </div>
            Do not have an account? <Link to="/sign-up">Sign up</Link><br />
          </Form>
        )}
      </Formik>
      {done &&
        <p className="notification is-success is-light">
          Check your email to reset password.
        </p>}
      {error && <p className="notification is-danger is-light">{error}</p>}
    </>
  );
};
