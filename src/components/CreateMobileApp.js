import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { FaArrowLeft, FaPlus, FaMobile, FaLink, FaImage, FaCode } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import mobileAppsService from '../services/mobileAppsService';
import toast from 'react-hot-toast';
import './CreateMobileApp.css';

const CreateMobileApp = ({ onClose, onSuccess, activeAppsCount = 0, canCreateMoreActiveApps = true }) => {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validationSchema = Yup.object({
    appName: Yup.string()
      .required('App name is required')
      .max(255, 'App name must not exceed 255 characters'),
    iosDeepLink: Yup.string()
      .max(500, 'iOS deep link must not exceed 500 characters'),
    androidDeepLink: Yup.string()
      .max(500, 'Android deep link must not exceed 500 characters'),
    webSiteHomeUrl: Yup.string()
      .max(500, 'Website home URL must not exceed 500 characters')
      .url('Please enter a valid URL'),
    backgroundColor: Yup.string()
      .max(50, 'Background color must not exceed 50 characters'),
    logoUrl: Yup.string()
      .max(500, 'Logo URL must not exceed 500 characters')
      .url('Please enter a valid URL'),
    appVersion: Yup.string()
      .max(20, 'App version must not exceed 20 characters')
  });

  const initialValues = {
    appName: '',
    iosDeepLink: '',
    androidDeepLink: '',
    webSiteHomeUrl: '',
    backgroundColor: '',
    logoUrl: '',
    appVersion: ''
  };

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      setIsSubmitting(true);
      
      // Prepare the payload according to the DTO
      const payload = {
        companyId: user?.companyId || 1, // Default to 1 if not available
        appName: values.appName,
        iosDeepLink: values.iosDeepLink || null,
        androidDeepLink: values.androidDeepLink || null,
        webSiteHomeUrl: values.webSiteHomeUrl || null,
        backgroundColor: values.backgroundColor || null,
        logoUrl: values.logoUrl || null,
        appVersion: values.appVersion || null
      };

      const response = await mobileAppsService.createMobileApp(payload);
      
      onSuccess(response);
      resetForm();
    } catch (error) {
      console.error('Error creating mobile app:', error);
      toast.error(error.response?.data?.message || 'Failed to create mobile app');
    } finally {
      setIsSubmitting(false);
      setSubmitting(false);
    }
  };

  return (
    <div className="create-mobile-app">
      <div className="create-app-header">
        <button className="back-btn" onClick={onClose}>
          <FaArrowLeft />
          Back to Apps
        </button>
        <h2>Create New Mobile App</h2>
      </div>

      {/* Warning message when limit is reached */}
      {!canCreateMoreActiveApps && (
        <div className="limit-warning-container">
          <div className="warning-icon">⚠️</div>
          <div className="warning-content">
            <h4>Maximum Active Apps Limit Reached</h4>
            <p>You currently have {activeAppsCount}/6 active mobile apps. To create a new app, you must first deactivate an existing app.</p>
            <p className="warning-note">Note: New apps are created as active by default. Consider setting some existing apps to inactive status.</p>
          </div>
        </div>
      )}

      <div className="create-app-content">
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting: formikSubmitting, dirty, isValid }) => (
            <Form className="create-app-form">
              <div className="form-section">
                <h3>Basic Information</h3>
                
                <div className="form-group">
                  <label htmlFor="appName">
                    <FaMobile className="field-icon" />
                    App Name *
                  </label>
                  <Field
                    type="text"
                    id="appName"
                    name="appName"
                    placeholder="Enter your app name"
                    className="form-input"
                  />
                  <ErrorMessage name="appName" component="div" className="error-message" />
                </div>
              </div>

              <div className="form-section">
                <h3>App Details</h3>
                
                <div className="form-group">
                  <label htmlFor="webSiteHomeUrl">
                    <FaLink className="field-icon" />
                    Web Site URL
                  </label>
                  <Field
                    type="url"
                    id="webSiteHomeUrl"
                    name="webSiteHomeUrl"
                    placeholder="https://example.com"
                    className="form-input"
                  />
                  <ErrorMessage name="webSiteHomeUrl" component="div" className="error-message" />
                </div>

                <div className="form-group">
                  <label htmlFor="iosDeepLink">
                    <FaLink className="field-icon" />
                    iOS App URL
                  </label>
                  <Field
                    type="text"
                    id="iosDeepLink"
                    name="iosDeepLink"
                    placeholder="e.g., myapp://dashboard"
                    className="form-input"
                  />
                  <ErrorMessage name="iosDeepLink" component="div" className="error-message" />
                </div>

                <div className="form-group">
                  <label htmlFor="androidDeepLink">
                    <FaLink className="field-icon" />
                    Android URL
                  </label>
                  <Field
                    type="text"
                    id="androidDeepLink"
                    name="androidDeepLink"
                    placeholder="e.g., myapp://dashboard"
                    className="form-input"
                  />
                  <ErrorMessage name="androidDeepLink" component="div" className="error-message" />
                </div>

                <div className="form-group">
                  <label htmlFor="backgroundColor">
                    <FaImage className="field-icon" />
                    Background Color
                  </label>
                  <Field
                    type="text"
                    id="backgroundColor"
                    name="backgroundColor"
                    placeholder="e.g., #FFFFFF or white"
                    className="form-input"
                  />
                  <ErrorMessage name="backgroundColor" component="div" className="error-message" />
                </div>

                <div className="form-group">
                  <label htmlFor="appVersion">
                    <FaCode className="field-icon" />
                    App Version
                  </label>
                  <Field
                    type="text"
                    id="appVersion"
                    name="appVersion"
                    placeholder="e.g., 1.0.0"
                    className="form-input"
                  />
                  <ErrorMessage name="appVersion" component="div" className="error-message" />
                </div>

                <div className="form-group">
                  <label htmlFor="logoUrl">
                    <FaImage className="field-icon" />
                    Logo URL
                  </label>
                  <Field
                    type="url"
                    id="logoUrl"
                    name="logoUrl"
                    placeholder="https://example.com/logo.png"
                    className="form-input"
                  />
                  <ErrorMessage name="logoUrl" component="div" className="error-message" />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  onClick={onClose}
                  className="cancel-btn"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="submit-btn"
                  disabled={isSubmitting || !dirty || !isValid}
                >
                  <FaPlus />
                  {isSubmitting ? 'Creating...' : 'Create App'}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default CreateMobileApp;
