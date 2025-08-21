import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { useAuth } from '../contexts/AuthContext';
import { changePasswordSchema } from '../utils/validationSchemas';
import { FaEye, FaEyeSlash, FaCheck, FaTimes, FaLock, FaArrowLeft } from 'react-icons/fa';

const ChangePassword = () => {
  const { changePassword } = useAuth();
  const navigate = useNavigate();
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (values, { setSubmitting, setFieldError, resetForm }) => {
    try {
      const result = await changePassword(values);
      if (result.success) {
        setIsSuccess(true);
        resetForm();
        // Redirect to dashboard after 3 seconds
        setTimeout(() => {
          navigate('/dashboard');
        }, 3000);
      } else if (result.error) {
        if (result.error.includes('current password')) {
          setFieldError('currentPassword', result.error);
        } else {
          setFieldError('newPassword', result.error);
        }
      }
    } catch (error) {
      console.error('Change password error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const PasswordStrengthIndicator = ({ password }) => {
    const checks = [
      { label: 'At least 8 characters', test: password.length >= 8 },
      { label: 'One uppercase letter', test: /[A-Z]/.test(password) },
      { label: 'One lowercase letter', test: /[a-z]/.test(password) },
      { label: 'One number', test: /\d/.test(password) },
      { label: 'One special character', test: /[@$!%*?&]/.test(password) },
    ];

    const strength = checks.filter(check => check.test).length;
    const strengthText = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    const strengthColor = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#16a34a'];

    return (
      <div className="mt-2">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-600">Password strength:</span>
          <span 
            className="text-xs font-medium"
            style={{ color: strengthColor[strength - 1] || '#9ca3af' }}
          >
            {strengthText[strength - 1] || 'Very Weak'}
          </span>
        </div>
        <div className="flex gap-1 mb-2">
          {checks.map((check, index) => (
            <div
              key={index}
              className={`h-1 flex-1 rounded ${
                check.test ? 'bg-green-500' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
        <div className="space-y-1">
          {checks.map((check, index) => (
            <div key={index} className="flex items-center gap-2 text-xs">
              {check.test ? (
                <FaCheck className="text-green-500" size={12} />
              ) : (
                <FaTimes className="text-gray-400" size={12} />
              )}
              <span className={check.test ? 'text-green-700' : 'text-gray-500'}>
                {check.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (isSuccess) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <FaCheck className="h-8 w-8 text-green-600" />
            </div>
            <h1 className="auth-title">Password Changed!</h1>
            <p className="auth-subtitle">
              Your password has been successfully updated.
            </p>
          </div>

          <div className="text-center space-y-4">
            <p className="text-gray-600">
              You will be redirected to your dashboard in a few seconds.
            </p>
            
            <Link to="/dashboard" className="btn btn-primary">
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="flex items-center justify-center mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
              <FaLock className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <h1 className="auth-title">Change Password</h1>
          <p className="auth-subtitle">
            Enter your current password and choose a new one.
          </p>
        </div>

        <Formik
          initialValues={{
            currentPassword: '',
            newPassword: '',
            confirmNewPassword: '',
          }}
          validationSchema={changePasswordSchema}
          onSubmit={handleSubmit}
        >
          {({ errors, touched, isSubmitting, isValid, dirty, values }) => (
            <Form>
              <div className="form-group">
                <label htmlFor="currentPassword" className="form-label">
                  Current Password
                </label>
                <div className="relative">
                  <Field
                    type={showCurrentPassword ? 'text' : 'password'}
                    id="currentPassword"
                    name="currentPassword"
                    className={`form-input pr-12 ${errors.currentPassword && touched.currentPassword ? 'error' : ''}`}
                    placeholder="Enter your current password"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  >
                    {showCurrentPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                  </button>
                </div>
                <ErrorMessage name="currentPassword" component="div" className="form-error" />
              </div>

              <div className="form-group">
                <label htmlFor="newPassword" className="form-label">
                  New Password
                </label>
                <div className="relative">
                  <Field
                    type={showNewPassword ? 'text' : 'password'}
                    id="newPassword"
                    name="newPassword"
                    className={`form-input pr-12 ${errors.newPassword && touched.newPassword ? 'error' : ''}`}
                    placeholder="Create a new strong password"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                  >
                    {showNewPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                  </button>
                </div>
                <PasswordStrengthIndicator password={values.newPassword} />
                <ErrorMessage name="newPassword" component="div" className="form-error" />
              </div>

              <div className="form-group">
                <label htmlFor="confirmNewPassword" className="form-label">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Field
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmNewPassword"
                    name="confirmNewPassword"
                    className={`form-input pr-12 ${errors.confirmNewPassword && touched.confirmNewPassword ? 'error' : ''}`}
                    placeholder="Confirm your new password"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                  </button>
                </div>
                <ErrorMessage name="confirmNewPassword" component="div" className="form-error" />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !isValid || !dirty}
                className="btn btn-primary"
              >
                {isSubmitting ? (
                  <>
                    <div className="spinner mr-2"></div>
                    Changing password...
                  </>
                ) : (
                  'Change Password'
                )}
              </button>
            </Form>
          )}
        </Formik>

        <div className="auth-footer">
          <div className="space-y-3">
            <div className="flex items-center justify-center">
              <Link to="/dashboard" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-800">
                <FaArrowLeft className="mr-2" size={14} />
                Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
