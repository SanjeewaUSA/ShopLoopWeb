import React, { useState, useEffect } from 'react';
import { Formik, Form, Field, ErrorMessage, useFormikContext } from 'formik';
import * as Yup from 'yup';
import { FaArrowLeft, FaSave, FaMobile, FaLink, FaImage, FaCode, FaToggleOn, FaToggleOff } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import mobileAppsService from '../services/mobileAppsService';
import toast from 'react-hot-toast';
import './EditMobileApp.css';

// Custom hook to watch form values and detect changes
const useFormChangeDetection = (app, isActive, setHasChanges) => {
  const { values } = useFormikContext();
  
  useEffect(() => {
    const checkForChanges = () => {
      const originalValues = {
        appName: app?.appName || '',
        webSiteHomeUrl: app?.webSiteHomeUrl || '',
        backgroundColor: app?.backgroundColor || '',
        logoUrl: app?.logoUrl || '',
        appVersion: app?.appVersion || ''
      };

      const formFieldsChanged = Object.keys(values).some(key => {
        const currentValue = values[key] || '';
        const originalValue = originalValues[key] || '';
        return currentValue !== originalValue;
      });

      const statusChanged = isActive !== (app?.isActive || false);
      const hasChanges = formFieldsChanged || statusChanged;

      setHasChanges(hasChanges);
      
      console.log('Form values changed:', {
        formValues: values,
        originalValues,
        currentStatus: isActive,
        originalStatus: app?.isActive,
        formFieldsChanged,
        statusChanged,
        hasChanges
      });
    };

    checkForChanges();
  }, [values, isActive, app, setHasChanges]);
};

const EditMobileApp = ({ app, onClose, onSuccess, activeAppsCount = 0, canActivateApp = true }) => {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isActive, setIsActive] = useState(app?.isActive || false);
  const [hasChanges, setHasChanges] = useState(false);

  const validationSchema = Yup.object({
    appName: Yup.string()
      .required('App name is required')
      .max(255, 'App name must not exceed 255 characters'),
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
    appName: app?.appName || '',
    webSiteHomeUrl: app?.webSiteHomeUrl || '',
    backgroundColor: app?.backgroundColor || '',
    logoUrl: app?.logoUrl || '',
    appVersion: app?.appVersion || ''
  };

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      // Enhanced validation before submission
      // Check if activating this app would exceed the 6 active apps limit
      if (isActive && !app?.isActive) {
        // We're trying to activate an inactive app
        if (activeAppsCount >= 6) {
          toast.error('Cannot activate: Maximum 6 active apps limit reached. Deactivate another app first.');
          return;
        }
      }
      
      setIsSubmitting(true);
      
      // Prepare the payload for update
      const payload = {
        id: app.id,
        companyId: app.companyId,
        appName: values.appName,
        iosDeepLink: app.iosDeepLink, // Keep existing, non-editable
        androidDeepLink: app.androidDeepLink, // Keep existing, non-editable
        webSiteHomeUrl: values.webSiteHomeUrl || null,
        backgroundColor: values.backgroundColor || null,
        logoUrl: values.logoUrl || null,
        appVersion: values.appVersion || null,
        isActive: isActive
      };

      console.log('Sending update payload:', payload);
      console.log('Payload details:', {
        id: payload.id,
        appName: payload.appName,
        isActive: payload.isActive,
        originalIsActive: app?.isActive,
        statusChanged: payload.isActive !== app?.isActive
      });

      const response = await mobileAppsService.updateMobileApp(payload);
      
      toast.success('Mobile app updated successfully!');
      onSuccess(response);
      resetForm();
      setHasChanges(false);
    } catch (error) {
      console.error('Error updating mobile app:', error);
      toast.error(error.response?.data?.message || 'Failed to update mobile app');
    } finally {
      setIsSubmitting(false);
      setSubmitting(false);
    }
  };

  const handleToggleActive = () => {
    const newStatus = !isActive;
    
    // Enhanced validation: Prevent activation if it would exceed the limit
    if (newStatus && !app?.isActive) {
      // We're trying to activate an inactive app
      if (activeAppsCount >= 6) {
        toast.error('Cannot activate: Maximum 6 active apps limit reached. Deactivate another app first.');
        return;
      }
    }
    
    setIsActive(newStatus);
    
    // Check if any changes exist after status change
    const checkForChanges = () => {
      const originalValues = {
        appName: app?.appName || '',
        webSiteHomeUrl: app?.webSiteHomeUrl || '',
        backgroundColor: app?.backgroundColor || '',
        logoUrl: app?.logoUrl || '',
        appVersion: app?.appVersion || ''
      };

      const formFieldsChanged = Object.keys(initialValues).some(key => {
        const currentValue = initialValues[key] || '';
        const originalValue = originalValues[key] || '';
        return currentValue !== originalValue;
      });

      const statusChanged = newStatus !== (app?.isActive || false);
      return formFieldsChanged || statusChanged;
    };

    const newHasChanges = checkForChanges();
    setHasChanges(newHasChanges);
    
    console.log('Status changed to:', newStatus);
    console.log('Has changes after status change:', newHasChanges);
  };

  return (
    <div className="edit-mobile-app">
      <div className="edit-app-header">
        <button className="back-btn" onClick={onClose}>
          <FaArrowLeft />
          Back to Apps
        </button>
        <h2>Edit Mobile App</h2>
      </div>

      <div className="edit-app-content">
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
          enableReinitialize={false}
        >
          <FormWithChangeDetection 
            app={app} 
            isActive={isActive} 
            setHasChanges={setHasChanges}
            onToggleActive={handleToggleActive}
            isSubmitting={isSubmitting}
            onClose={onClose}
            hasChanges={hasChanges}
            activeAppsCount={activeAppsCount}
            canActivateApp={canActivateApp}
          />
        </Formik>
      </div>
    </div>
  );
};

// Separate component to use Formik context
const FormWithChangeDetection = ({ app, isActive, setHasChanges, onToggleActive, isSubmitting, onClose, hasChanges, activeAppsCount, canActivateApp }) => {
  // Use the custom hook to detect form changes
  useFormChangeDetection(app, isActive, setHasChanges);

  return (
    <Form className="edit-app-form">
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

        <div className="form-group">
          <label>
            <FaToggleOn className="field-icon" />
            App Status
          </label>
          <div className="toggle-container">
            <button
              type="button"
              className={`toggle-btn ${isActive ? 'active' : 'inactive'} ${activeAppsCount >= 6 && !app?.isActive ? 'disabled' : ''}`}
              onClick={onToggleActive}
              disabled={activeAppsCount >= 6 && !app?.isActive}
              title={activeAppsCount >= 6 && !app?.isActive ? 'Cannot activate: Maximum 6 active apps limit reached' : ''}
            >
              {isActive ? <FaToggleOn /> : <FaToggleOff />}
              <span>{isActive ? 'Active' : 'Inactive'}</span>
            </button>
            <span className="toggle-description">
              {isActive ? 'App is currently active and visible to users' : 'App is currently inactive and hidden from users'}
            </span>
            
            {/* Warning message when trying to activate beyond limit */}
            {activeAppsCount >= 6 && !app?.isActive && (
              <div className="activation-warning">
                <span className="warning-icon">⚠️</span>
                <span className="warning-text">
                  Cannot activate: You currently have {activeAppsCount}/6 active apps. 
                  Deactivate another app first to activate this one.
                </span>
              </div>
            )}
            
            <div className="debug-info">
              <small>Original: {app?.isActive ? 'Active' : 'Inactive'} | Current: {isActive ? 'Active' : 'Inactive'} | Has Changes: {hasChanges ? 'Yes' : 'No'}</small>
            </div>
          </div>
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
          <label>iOS App URL (Read-only)</label>
          <div className="readonly-field">
            <span className="readonly-text">
              {app?.iosDeepLink || 'Not available'}
            </span>
          </div>
        </div>

        <div className="form-group">
          <label>Android URL (Read-only)</label>
          <div className="readonly-field">
            <span className="readonly-text">
              {app?.androidDeepLink || 'Not available'}
            </span>
          </div>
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
          disabled={isSubmitting || !hasChanges}
        >
          <FaSave />
          {isSubmitting ? 'Updating...' : 'Update App'}
        </button>
      </div>
    </Form>
  );
};

export default EditMobileApp;
