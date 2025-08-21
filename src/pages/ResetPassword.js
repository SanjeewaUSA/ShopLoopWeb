import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { authService } from '../services/authService';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { FaEye, FaEyeSlash, FaLock, FaCheckCircle } from 'react-icons/fa';
import { resetPasswordSchema } from '../utils/validationSchemas';
import './ResetPassword.css';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [token, setToken] = useState('');

  useEffect(() => {
    // Redirect if already authenticated
    if (isAuthenticated) {
      navigate('/dashboard');
      return;
    }

    // Get token from URL parameters
    const resetToken = searchParams.get('token');
    if (!resetToken) {
      toast.error('Invalid reset link. Please request a new password reset.');
      navigate('/forgot-password');
      return;
    }
    setToken(resetToken);
  }, [isAuthenticated, navigate, searchParams]);

  const handleSubmit = async (values, { setSubmitting, setFieldError }) => {
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);
      
      // Call the reset password API
      const response = await authService.resetPassword({
        token: token,
        newPassword: values.newPassword
      });

      if (response.success) {
        setIsSuccess(true);
        toast.success('Password reset successfully! You can now login with your new password.');
        
        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        toast.error(response.message || 'Password reset failed. Please try again.');
      }
    } catch (error) {
      console.error('Password reset error:', error);
      const errorMessage = error.response?.data?.message || 'Password reset failed. Please try again.';
      
      if (error.response?.status === 400) {
        setFieldError('newPassword', errorMessage);
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
      setSubmitting(false);
    }
  };

  const getPasswordStrength = (password) => {
    if (!password) return { score: 0, label: '', color: '' };
    
    let score = 0;
    if (password.length >= 8) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) return { score, label: 'Weak', color: '#ff4444' };
    if (score <= 3) return { score, label: 'Fair', color: '#ffaa00' };
    if (score <= 4) return { score, label: 'Good', color: '#00aa00' };
    return { score, label: 'Strong', color: '#008800' };
  };

  if (isSuccess) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <FaCheckCircle className="success-icon" />
            <h2>Password Reset Successful!</h2>
            <p>Your password has been reset successfully. You will be redirected to the login page shortly.</p>
          </div>
          <div className="auth-footer">
            <button 
              className="btn btn-primary" 
              onClick={() => navigate('/login')}
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <FaLock className="auth-icon" />
          <h2>Reset Your Password</h2>
          <p>Enter your new password below</p>
        </div>

        <Formik
          initialValues={{
            newPassword: '',
            confirmPassword: ''
          }}
          validationSchema={resetPasswordSchema}
          onSubmit={handleSubmit}
        >
          {({ values, errors, touched, handleChange, handleBlur }) => {
            const passwordStrength = getPasswordStrength(values.newPassword);
            
            return (
              <Form className="auth-form">
                <div className="form-group">
                  <label htmlFor="newPassword" className="form-label">
                    New Password
                  </label>
                  <div className="password-input-container">
                    <Field
                      type={showPassword ? 'text' : 'password'}
                      id="newPassword"
                      name="newPassword"
                      className={`form-input ${errors.newPassword && touched.newPassword ? 'error' : ''}`}
                      placeholder="Enter new password"
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  {values.newPassword && (
                    <div className="password-strength">
                      <div className="strength-bars">
                        {[1, 2, 3, 4, 5].map((bar) => (
                          <div
                            key={bar}
                            className={`strength-bar ${bar <= passwordStrength.score ? 'filled' : ''}`}
                            style={{ backgroundColor: bar <= passwordStrength.score ? passwordStrength.color : '#e0e0e0' }}
                          />
                        ))}
                      </div>
                      <span className="strength-label" style={{ color: passwordStrength.color }}>
                        {passwordStrength.label}
                      </span>
                    </div>
                  )}
                  <ErrorMessage name="newPassword" component="div" className="form-error" />
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword" className="form-label">
                    Confirm New Password
                  </label>
                  <div className="password-input-container">
                    <Field
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirmPassword"
                      name="confirmPassword"
                      className={`form-input ${errors.confirmPassword && touched.confirmPassword ? 'error' : ''}`}
                      placeholder="Confirm new password"
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  <ErrorMessage name="confirmPassword" component="div" className="form-error" />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <div className="spinner"></div>
                      Resetting Password...
                    </>
                  ) : (
                    'Reset Password'
                  )}
                </button>
              </Form>
            );
          }}
        </Formik>

        <div className="auth-footer">
          <p>
            Remember your password?{' '}
            <a href="/login" className="auth-link">
              Sign in here
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};



export default ResetPassword;
