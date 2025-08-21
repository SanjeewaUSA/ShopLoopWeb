import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { useAuth } from '../contexts/AuthContext';
import { registerSchema } from '../utils/validationSchemas';
import { FcGoogle } from 'react-icons/fc';
import { FaEye, FaEyeSlash, FaCheck, FaTimes } from 'react-icons/fa';
import toast from 'react-hot-toast';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleSubmit = async (values, { setSubmitting, setFieldError }) => {
    try {
      const result = await register(values);
      if (result.success) {
        navigate('/login');
      } else if (result.error) {
        if (result.error.includes('email')) {
          setFieldError('email', result.error);
        } else {
          setFieldError('password', result.error);
        }
      }
    } catch (error) {
      console.error('Registration error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    try {
      // Initialize Google Sign-In for registration
      if (window.google) {
        window.google.accounts.id.initialize({
          client_id: process.env.REACT_APP_GOOGLE_CLIENT_ID || 'your-google-client-id',
          callback: async (response) => {
            try {
              // Send the ID token to your backend for registration
              const result = await register({ googleToken: response.credential });
              if (result.success) {
                navigate('/login');
              }
            } catch (error) {
              console.error('Google registration error:', error);
            } finally {
              setIsGoogleLoading(false);
            }
          },
        });

        window.google.accounts.id.prompt();
      } else {
        toast.error('Google Sign-In is not available. Please try again.');
        setIsGoogleLoading(false);
      }
    } catch (error) {
      console.error('Google registration error:', error);
      setIsGoogleLoading(false);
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

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Join ShopLoop and start shopping smarter</p>
        </div>

        <Formik
          initialValues={{
            firstName: '',
            lastName: '',
            email: '',
            password: '',
            confirmPassword: '',
            phoneNumber: '',
            acceptTerms: false,
          }}
          validationSchema={registerSchema}
          onSubmit={handleSubmit}
        >
          {({ errors, touched, isSubmitting, isValid, dirty, values }) => (
            <Form>
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <label htmlFor="firstName" className="form-label">
                    First Name
                  </label>
                  <Field
                    type="text"
                    id="firstName"
                    name="firstName"
                    className={`form-input ${errors.firstName && touched.firstName ? 'error' : ''}`}
                    placeholder="First name"
                  />
                  <ErrorMessage name="firstName" component="div" className="form-error" />
                </div>

                <div className="form-group">
                  <label htmlFor="lastName" className="form-label">
                    Last Name
                  </label>
                  <Field
                    type="text"
                    id="lastName"
                    name="lastName"
                    className={`form-input ${errors.lastName && touched.lastName ? 'error' : ''}`}
                    placeholder="Last name"
                  />
                  <ErrorMessage name="lastName" component="div" className="form-error" />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email Address
                </label>
                <Field
                  type="email"
                  id="email"
                  name="email"
                  className={`form-input ${errors.email && touched.email ? 'error' : ''}`}
                  placeholder="Enter your email"
                />
                <ErrorMessage name="email" component="div" className="form-error" />
              </div>

              <div className="form-group">
                <label htmlFor="phoneNumber" className="form-label">
                  Phone Number
                </label>
                <Field
                  type="tel"
                  id="phoneNumber"
                  name="phoneNumber"
                  className={`form-input ${errors.phoneNumber && touched.phoneNumber ? 'error' : ''}`}
                  placeholder="(555) 123-4567"
                />
                <ErrorMessage name="phoneNumber" component="div" className="form-error" />
              </div>

              <div className="form-group">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <div className="relative">
                  <Field
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    className={`form-input pr-12 ${errors.password && touched.password ? 'error' : ''}`}
                    placeholder="Create a strong password"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                  </button>
                </div>
                <PasswordStrengthIndicator password={values.password} />
                <ErrorMessage name="password" component="div" className="form-error" />
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword" className="form-label">
                  Confirm Password
                </label>
                <div className="relative">
                  <Field
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    name="confirmPassword"
                    className={`form-input pr-12 ${errors.confirmPassword && touched.confirmPassword ? 'error' : ''}`}
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                  </button>
                </div>
                <ErrorMessage name="confirmPassword" component="div" className="form-error" />
              </div>

              <div className="form-group">
                <label className="flex items-start gap-3">
                  <Field
                    type="checkbox"
                    name="acceptTerms"
                    className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-700">
                    I agree to the{' '}
                    <a href="#" className="auth-link">Terms of Service</a> and{' '}
                    <a href="#" className="auth-link">Privacy Policy</a>
                  </span>
                </label>
                <ErrorMessage name="acceptTerms" component="div" className="form-error" />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !isValid || !dirty}
                className="btn btn-primary"
              >
                {isSubmitting ? (
                  <>
                    <div className="spinner mr-2"></div>
                    Creating account...
                  </>
                ) : (
                  'Create Account'
                )}
              </button>
            </Form>
          )}
        </Formik>

        <div className="divider">
          <span>or</span>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isGoogleLoading}
          className="btn btn-google"
        >
          {isGoogleLoading ? (
            <>
              <div className="spinner mr-2"></div>
              Creating account with Google...
            </>
          ) : (
            <>
              <FcGoogle size={20} className="mr-2" />
              Continue with Google
            </>
          )}
        </button>

        <div className="auth-footer">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="auth-link">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
