import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { useAuth } from '../contexts/AuthContext';
import { forgotPasswordSchema } from '../utils/validationSchemas';
import { FaArrowLeft, FaEnvelope, FaCheckCircle } from 'react-icons/fa';

const ForgotPassword = () => {
  const { forgotPassword } = useAuth();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');

  const handleSubmit = async (values, { setSubmitting, setFieldError }) => {
    try {
      const result = await forgotPassword(values.email);
      if (result.success) {
        setSubmittedEmail(values.email);
        setIsSubmitted(true);
      } else if (result.error) {
        setFieldError('email', result.error);
      }
    } catch (error) {
      console.error('Forgot password error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <FaCheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h1 className="auth-title">Check Your Email</h1>
            <p className="auth-subtitle">
              We've sent password reset instructions to:
            </p>
            <p className="font-medium text-gray-900 mt-2">{submittedEmail}</p>
          </div>

          <div className="text-center space-y-4">
            <p className="text-gray-600">
              Didn't receive the email? Check your spam folder or try again with a different email address.
            </p>
            
            <div className="space-y-3">
              <button
                onClick={() => setIsSubmitted(false)}
                className="btn btn-secondary"
              >
                Try another email
              </button>
              
              <Link to="/login" className="btn btn-primary">
                Back to Login
              </Link>
            </div>
          </div>

          <div className="auth-footer">
            <p>
              Remember your password?{' '}
              <Link to="/login" className="auth-link">
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">Forgot Password?</h1>
          <p className="auth-subtitle">
            No worries! Enter your email and we'll send you reset instructions.
          </p>
        </div>

        <Formik
          initialValues={{
            email: '',
          }}
          validationSchema={forgotPasswordSchema}
          onSubmit={handleSubmit}
        >
          {({ errors, touched, isSubmitting, isValid, dirty }) => (
            <Form>
              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email Address
                </label>
                <div className="relative">
                  <Field
                    type="email"
                    id="email"
                    name="email"
                    className={`form-input pl-12 ${errors.email && touched.email ? 'error' : ''}`}
                    placeholder="Enter your email address"
                  />
                  <FaEnvelope className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                </div>
                <ErrorMessage name="email" component="div" className="form-error" />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !isValid || !dirty}
                className="btn btn-primary"
              >
                {isSubmitting ? (
                  <>
                    <div className="spinner mr-2"></div>
                    Sending instructions...
                  </>
                ) : (
                  'Send Reset Instructions'
                )}
              </button>
            </Form>
          )}
        </Formik>

        <div className="auth-footer">
          <div className="space-y-3">
            <p>
              Remember your password?{' '}
              <Link to="/login" className="auth-link">
                Sign in here
              </Link>
            </p>
            
            <div className="flex items-center justify-center">
              <Link to="/login" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-800">
                <FaArrowLeft className="mr-2" size={14} />
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
