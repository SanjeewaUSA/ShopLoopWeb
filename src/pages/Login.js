import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { useAuth } from '../contexts/AuthContext';
import { loginSchema } from '../utils/validationSchemas';
import { FcGoogle } from 'react-icons/fc';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import toast from 'react-hot-toast';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleSubmit = async (values, { setSubmitting, setFieldError }) => {
    try {
      const result = await login(values);
      if (result.success) {
        navigate('/dashboard');
      } else if (result.error) {
        setFieldError('password', result.error);
      }
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    try {
      // Check if Google OAuth client ID is configured
      const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
      if (!clientId || clientId === 'your-google-client-id') {
        toast.error('Google OAuth is not configured. Please contact administrator.');
        setIsGoogleLoading(false);
        return;
      }

      console.log('Google OAuth Client ID:', clientId);
      console.log('Google OAuth available:', !!window.google);

      // Initialize Google Sign-In
      if (window.google) {
        // Try to use the newer Google Identity Services first
        if (window.google.accounts && window.google.accounts.id) {
          console.log('Using Google Identity Services (newer API)');
          
          // Configure Google OAuth with fallback options
          const config = {
            client_id: clientId,
            auto_select: false,
            cancel_on_tap_outside: true,
            callback: async (response) => {
              try {
                console.log('Google OAuth response received:', response);
                console.log('Google credential token:', response.credential);
               
                // Send the ID token to your backend
                console.log('Attempting to send token to backend...');
                const result = await login({ googleToken: response.credential });
                console.log('Backend response:', result);
               
                if (result.success) {
                  navigate('/dashboard');
                } else if (result.error) {
                  toast.error(result.error);
                }
              } catch (error) {
                console.error('Google login error:', error);
                console.error('Error details:', {
                  message: error.message,
                  response: error.response?.data,
                  status: error.response?.status
                });
                toast.error('Google login failed. Please try again.');
              } finally {
                setIsGoogleLoading(false);
              }
            },
            onError: (error) => {
              console.error('Google OAuth error:', error);
              console.error('Google OAuth error details:', {
                type: error.type,
                message: error.message,
                stack: error.stack
              });
              toast.error('Google authentication failed. Please try again.');
              setIsGoogleLoading(false);
            }
          };

          // Initialize Google OAuth
          window.google.accounts.id.initialize(config);

          console.log('Google OAuth initialized, prompting user...');
          
          // Handle Google OAuth prompt
          try {
            const promptResult = window.google.accounts.id.prompt();
            console.log('Google OAuth prompt result:', promptResult);
            
            // Check if prompt returned a Promise
            if (promptResult && typeof promptResult.then === 'function') {
              promptResult.then(
                (result) => {
                  console.log('Google OAuth prompt Promise resolved:', result);
                },
                (error) => {
                  console.error('Google OAuth prompt Promise rejected:', error);
                  toast.error('Google authentication prompt failed. Please try again.');
                  setIsGoogleLoading(false);
                }
              );
            } else {
              console.log('Google OAuth prompt called (no Promise returned)');
            }
          } catch (promptError) {
            console.error('Google OAuth prompt error:', promptError);
            toast.error('Google authentication prompt failed. Please try again.');
            setIsGoogleLoading(false);
          }
        } else {
          // Fallback for when Google API is not loaded
          toast.error('Google Sign-In is not available. Please try again.');
          setIsGoogleLoading(false);
        }
      } else {
        // Fallback for when Google API is not loaded
        toast.error('Google Sign-In is not available. Please try again.');
        setIsGoogleLoading(false);
      }
    } catch (error) {
      console.error('Google login error:', error);
      toast.error('Google login failed. Please try again.');
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Sign in to your ShopLoop account</p>
        </div>

        <Formik
          initialValues={{
            email: '',
            password: '',
          }}
          validationSchema={loginSchema}
          onSubmit={handleSubmit}
        >
          {({ errors, touched, isSubmitting, isValid, dirty }) => (
            <Form>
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
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <div className="relative">
                  <Field
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    className={`form-input pr-12 ${errors.password && touched.password ? 'error' : ''}`}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                  </button>
                </div>
                <ErrorMessage name="password" component="div" className="form-error" />
              </div>

              <div className="form-group">
                <div className="flex items-center justify-between">
                  <Link to="/forgot-password" className="auth-link text-sm">
                    Forgot your password?
                  </Link>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !isValid || !dirty}
                className="btn btn-primary"
              >
                {isSubmitting ? (
                  <>
                    <div className="spinner mr-2"></div>
                    Signing in...
                  </>
                ) : (
                  'Sign In'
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
              Signing in with Google...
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
            Don't have an account?{' '}
            <Link to="/register" className="auth-link">
              Sign up here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
