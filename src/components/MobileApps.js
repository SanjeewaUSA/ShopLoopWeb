import React, { useState, useEffect, useCallback } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import QRCode from 'qrcode';
import { FaCopy, FaEdit, FaQrcode, FaExternalLinkAlt, FaPrint, FaPlus } from 'react-icons/fa';
import mobileAppsService from '../services/mobileAppsService';
import CreateMobileApp from './CreateMobileApp';
import EditMobileApp from './EditMobileApp';
import toast from 'react-hot-toast';
import './MobileApps.css';

const MobileApps = () => {
  const [mobileApps, setMobileApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [selectedAppForEdit, setSelectedAppForEdit] = useState(null);
  const [showPrintPopup, setShowPrintPopup] = useState(false);
  const [selectedAppForPrint, setSelectedAppForPrint] = useState(null);
  const [posterTitle, setPosterTitle] = useState('');
  const [posterDescription, setPosterDescription] = useState('');
  const [posterThankYou, setPosterThankYou] = useState('');

  // Helper functions for active apps limit
  const getActiveAppsCount = () => {
    return mobileApps.filter(app => app.isActive).length;
  };

  const canCreateMoreActiveApps = () => {
    return getActiveAppsCount() < 6;
  };

  const fetchMobileApps = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await mobileAppsService.getCurrentUserMobileApps();
      setMobileApps(data || []);
    } catch (error) {
      console.error('Error fetching mobile apps:', error);
      setError(error.message || 'Failed to fetch mobile apps');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMobileApps();
  }, [fetchMobileApps]);

  const copyAppUrl = (url, type) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        toast.success(`${type} copied to clipboard!`);
      }).catch(() => {
        toast.error('Failed to copy to clipboard');
      });
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = url;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      toast.success(`${type} copied to clipboard!`);
    }
  };

  const handleEditApp = (app) => {
    setSelectedAppForEdit(app);
    setShowEditForm(true);
  };

  const handlePrintApp = (app) => {
    setSelectedAppForPrint(app);
    setPosterTitle(app.appName || 'Download Our App Today!');
    setPosterDescription('Dear valued Customer, download our app today to enjoy exclusive offers and start collecting privilege points!');
    setPosterThankYou('Thank You');
    setShowPrintPopup(true);
  };

  const handleCreateSuccess = (response) => {
    console.log('CreateMobileApp onSuccess response:', response);
    
    // Extract the actual mobile app data from the response
    let newApp;
    if (response && response.data) {
      // If response has a data wrapper (ApiResponse structure)
      newApp = response.data;
    } else if (response) {
      // If response is the direct data
      newApp = response;
    } else {
      console.error('Invalid response structure:', response);
      return;
    }
    
    console.log('Extracted new app data:', newApp);
    
    // Add the new app to the existing list
    setMobileApps(prevApps => [...prevApps, newApp]);
    setShowCreateForm(false);
    
    // Show success message
    toast.success('Mobile app created successfully!');
  };

  const handleEditSuccess = (response) => {
    console.log('EditMobileApp onSuccess response:', response);
    
    // Extract the actual mobile app data from the response
    let updatedApp;
    if (response && response.data) {
      // If response has a data wrapper (ApiResponse structure)
      updatedApp = response.data;
    } else if (response) {
      // If response is the direct data
      updatedApp = response;
    } else {
      console.error('Invalid response structure:', response);
      return;
    }
    
    console.log('Extracted updated app data:', updatedApp);
    
    // Validation: Check if activating this app would exceed the 6 active apps limit
    const currentActiveCount = getActiveAppsCount();
    const wasActive = selectedAppForEdit?.isActive || false;
    const willBeActive = updatedApp.isActive;
    
    // If we're activating an inactive app and it would exceed the limit
    if (!wasActive && willBeActive && currentActiveCount >= 6) {
      toast.error('Cannot activate: Maximum 6 active apps limit reached. Deactivate another app first.');
      return;
    }
    
    // Update the app in the existing list
    setMobileApps(prevApps => 
      prevApps.map(app => 
        app.id === updatedApp.id ? updatedApp : app
      )
    );
    
    setShowEditForm(false);
    setSelectedAppForEdit(null);
    
    // Show success message
    toast.success('Mobile app updated successfully!');
  };

  const generateQRCodeDataURL = async (text, size = 150) => {
    try {
      const dataURL = await QRCode.toDataURL(text, {
        width: size,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      return dataURL;
    } catch (error) {
      console.error('Error generating QR code:', error);
      // Fallback to a simple placeholder
      return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDE1MCAxNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxNTAiIGhlaWdodD0iMTUwIiBmaWxsPSJ3aGl0ZSIvPgo8dGV4dCB4PSI3NSIgeT0iNzUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iYmxhY2siIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5RUiBDb2RlPC90ZXh0Pgo8L3N2Zz4K';
    }
  };

  const handlePrintPoster = async () => {
    try {
      // Generate real QR codes using qrcode library
      const iosQRCode = await generateQRCodeDataURL(selectedAppForPrint.iosDeepLink || 'No iOS URL', 150);
      const androidQRCode = await generateQRCodeDataURL(selectedAppForPrint.androidDeepLink || 'No Android URL', 150);
      
      const printWindow = window.open('', '_blank');
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Shop Poster - ${selectedAppForPrint.appName || 'Your App'}</title>
            <style>
              @media print {
                body { margin: 0; }
                .poster { page-break-inside: avoid; }
              }
              body {
                font-family: Arial, sans-serif;
                margin: 20px;
                background: white;
              }
              .poster {
                max-width: 8.5in;
                margin: 0 auto;
                text-align: center;
                padding: 20px;
                border: 2px solid #333;
                background: white;
              }
              .title {
                font-size: 24px;
                font-weight: bold;
                color: #333;
                margin-bottom: 20px;
                text-transform: uppercase;
                letter-spacing: 2px;
              }
              .message {
                font-size: 16px;
                color: #666;
                margin-bottom: 30px;
                line-height: 1.5;
                font-style: italic;
              }
              .qr-section {
                display: flex;
                justify-content: space-around;
                margin: 30px 0;
                flex-wrap: wrap;
              }
              .qr-item {
                text-align: center;
                margin: 10px;
              }
              .qr-code {
                border: 1px solid #ccc;
                padding: 10px;
                background: white;
                margin-bottom: 10px;
              }
              .qr-code img {
                display: block;
                max-width: 150px;
                height: auto;
              }
              .qr-label {
                font-size: 14px;
                font-weight: bold;
                color: #333;
                text-transform: uppercase;
                margin-bottom: 5px;
              }
              .qr-url {
                font-size: 10px;
                color: #666;
                margin-top: 5px;
                max-width: 150px;
                word-break: break-all;
              }
              .thankyou {
                font-size: 18px;
                font-weight: bold;
                color: #667eea;
                text-transform: uppercase;
                letter-spacing: 1px;
                margin-top: 30px;
              }
            </style>
          </head>
          <body>
            <div class="poster">
              <div class="title">${posterTitle || 'Download Our App Today!'}</div>
              <div class="message">${posterDescription || 'Dear valued Customer, download our app today to enjoy exclusive offers and start collecting privilege points!'}</div>
              
              <div class="qr-section">
                <div class="qr-item">
                  <div class="qr-code">
                    <img src="${iosQRCode}" alt="iOS QR Code" />
                  </div>
                  <div class="qr-label">iOS</div>
                  <div class="qr-url" style="font-size: 10px; color: #666; margin-top: 5px; max-width: 150px; word-break: break-all;">
                    ${selectedAppForPrint.iosDeepLink ? selectedAppForPrint.iosDeepLink : 'No iOS URL available'}
                  </div>
                </div>
                
                <div class="qr-item">
                  <div class="qr-code">
                    <img src="${androidQRCode}" alt="Android QR Code" />
                  </div>
                  <div class="qr-label">ANDROID</div>
                  <div class="qr-url" style="font-size: 10px; color: #666; margin-top: 5px; max-width: 150px; word-break: break-all;">
                    ${selectedAppForPrint.androidDeepLink ? selectedAppForPrint.androidDeepLink : 'No Android URL available'}
                  </div>
                </div>
              </div>
              
              <div class="thankyou">${posterThankYou || 'Thank You'}</div>
            </div>
          </body>
        </html>
      `);
      
      printWindow.document.close();
      printWindow.focus();
      
      // Wait for images to load before printing
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
      
    } catch (error) {
      console.error('Error printing poster:', error);
      toast.error('Failed to generate print preview');
    }
  };



  if (loading) {
    return (
      <div className="mobile-apps-container">
        <div className="mobile-apps-header">
          <h2>My Mobile Apps</h2>
        </div>
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading mobile apps...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mobile-apps-container">
        <div className="mobile-apps-header">
          <h2>My Mobile Apps</h2>
        </div>
        <div className="error-container">
          <p className="error-message">{error}</p>
          <button className="retry-btn" onClick={fetchMobileApps}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mobile-apps-container">
      {/* Header - only show when not in create or edit mode */}
      {!showCreateForm && !showEditForm && (
        <div className="mobile-apps-header">
          <h2>My Mobile Apps</h2>
          <div className="header-actions">
            <div className="apps-info">
              <p className="active-apps-count">
                Active: <span className={!canCreateMoreActiveApps() ? 'limit-warning' : ''}>
                  {getActiveAppsCount()}/6
                </span>
              </p>
            </div>
            <button
              className={`create-app-btn ${!canCreateMoreActiveApps() ? 'disabled' : ''}`}
              onClick={() => setShowCreateForm(true)}
              disabled={!canCreateMoreActiveApps()}
              title={!canCreateMoreActiveApps() ? 'Maximum active apps limit reached. Deactivate some apps first.' : 'Create a new mobile app'}
            >
              <FaPlus />
              Create New App
            </button>
          </div>
        </div>
      )}

      {/* Create Form */}
      {showCreateForm && (
        <CreateMobileApp
          onClose={() => setShowCreateForm(false)}
          onSuccess={handleCreateSuccess}
          activeAppsCount={getActiveAppsCount()}
          canCreateMoreActiveApps={canCreateMoreActiveApps()}
        />
      )}

      {/* Edit Form */}
      {showEditForm && selectedAppForEdit && (
        <EditMobileApp
          app={selectedAppForEdit}
          onClose={() => {
            setShowEditForm(false);
            setSelectedAppForEdit(null);
          }}
          onSuccess={handleEditSuccess}
          activeAppsCount={getActiveAppsCount()}
          canActivateApp={canCreateMoreActiveApps() || !selectedAppForEdit.isActive}
        />
      )}

      {/* Main Content - only show when not in create or edit mode */}
      {!showCreateForm && !showEditForm && (
        <>
          {loading ? (
            <div className="loading-container">
              <div className="spinner"></div>
              <p>Loading mobile apps...</p>
            </div>
          ) : error ? (
            <div className="error-container">
              <p className="error-message">{error}</p>
              <button className="retry-btn" onClick={fetchMobileApps}>
                Try Again
              </button>
            </div>
          ) : mobileApps.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📱</div>
              <h3>No Mobile Apps Yet</h3>
              <p>Create your first mobile app to get started!</p>
            </div>
          ) : (
            <div className="mobile-apps-grid">
              {mobileApps.map((app) => (
                <div key={app.id} className="mobile-app-card">
                  {/* App Header */}
                  <div className="app-header">
                    <div className="app-info">
                      <h3 className="app-name">{app.appName}</h3>
                      <div className="app-meta">
                        <span className="platform-icon web">🌐</span>
                        <span className="platform-text">Web App</span>
                      </div>
                    </div>
                    <div className={`status-badge ${app.isActive ? 'active' : 'inactive'}`}>
                      {app.isActive ? 'Active' : 'Inactive'}
                    </div>
                  </div>

                  {/* App Details */}
                  <div className="app-details">
                    <div className="detail-item">
                      <label>Web Site URL</label>
                      <div className="detail-value">
                        {app.webSiteHomeUrl ? (
                          <a
                            href={app.webSiteHomeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="platform-link"
                          >
                            {app.webSiteHomeUrl}
                            <FaExternalLinkAlt className="external-link-icon" />
                          </a>
                        ) : (
                          <span className="deeplink-text">Not specified</span>
                        )}
                      </div>
                    </div>

                    <div className="detail-item">
                      <label>iOS App URL</label>
                      <div className="detail-value">
                        <span className="deeplink-text">
                          {app.iosDeepLink || 'Not specified'}
                        </span>
                        {app.iosDeepLink && (
                          <button
                            className="copy-deeplink-btn"
                            onClick={() => copyAppUrl(app.iosDeepLink, 'iOS App URL')}
                            title="Copy iOS App URL"
                          >
                            <FaCopy />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="detail-item">
                      <label>Android URL</label>
                      <div className="detail-value">
                        <span className="deeplink-text">
                          {app.androidDeepLink || 'Not specified'}
                        </span>
                        {app.androidDeepLink && (
                          <button
                            className="copy-deeplink-btn"
                            onClick={() => copyAppUrl(app.androidDeepLink, 'Android URL')}
                            title="Copy Android URL"
                          >
                            <FaCopy />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* QR Code Section */}
                  <div className="qr-section">
                    <label>QR Codes</label>
                    <div className="qr-container">
                      {app.iosDeepLink ? (
                        <div className="qr-item">
                          <div className="qr-code">
                            <QRCodeSVG 
                              value={app.iosDeepLink} 
                              size={60} 
                              level="M"
                              className="qr-code"
                            />
                          </div>
                          <span className="qr-label">iOS</span>
                        </div>
                      ) : (
                        <div className="qr-item">
                          <div className="qr-placeholder">
                            <FaQrcode />
                            <span>No iOS URL</span>
                          </div>
                        </div>
                      )}
                      
                      {app.androidDeepLink ? (
                        <div className="qr-item">
                          <div className="qr-code">
                            <QRCodeSVG 
                              value={app.androidDeepLink} 
                              size={60} 
                              level="M"
                              className="qr-code"
                            />
                          </div>
                          <span className="qr-label">Android</span>
                        </div>
                      ) : (
                        <div className="qr-item">
                          <div className="qr-placeholder">
                            <FaQrcode />
                            <span>No Android URL</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="app-actions">
                    <button
                      className="action-btn print-btn"
                      onClick={() => handlePrintApp(app)}
                      disabled={!app.iosDeepLink && !app.androidDeepLink}
                      title={!app.iosDeepLink && !app.androidDeepLink ? 'No URLs available for printing' : 'Print shop poster'}
                    >
                      <FaPrint />
                      Print
                    </button>
                    <button
                      className="action-btn edit-btn"
                      onClick={() => handleEditApp(app)}
                      title="Edit App"
                    >
                      <FaEdit />
                      Edit App
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Print Popup */}
      {showPrintPopup && selectedAppForPrint && (
        <div className="print-popup-overlay" onClick={() => setShowPrintPopup(false)}>
          <div className="print-popup" onClick={(e) => e.stopPropagation()}>
            <div className="print-popup-header">
              <h3>Print Shop Poster</h3>
              <button className="close-btn" onClick={() => setShowPrintPopup(false)}>
                ×
              </button>
            </div>
            
            <div className="print-popup-content">
              <div className="print-description">
                <h4>Customize Your Shop Poster</h4>
                <p>Edit the text below to personalize your poster. The poster will include QR codes for both iOS and Android apps that customers can scan to download your app.</p>
                <p>Click "Print Poster" when you're ready to print.</p>
              </div>

              <div className="print-preview">
                <h5>Poster Preview</h5>
                <div className="preview-item">
                  <strong>Title:</strong> 
                  <span
                    className="editable-text"
                    contentEditable
                    data-placeholder="Enter poster title..."
                    onInput={(e) => setPosterTitle(e.currentTarget.textContent)}
                    suppressContentEditableWarning={true}
                  >
                    {posterTitle || 'Download Our App Today!'}
                  </span>
                </div>
                <div className="preview-item">
                  <strong>Message:</strong> 
                  <span
                    className="editable-text"
                    contentEditable
                    data-placeholder="Enter customer message..."
                    onInput={(e) => setPosterDescription(e.currentTarget.textContent)}
                    suppressContentEditableWarning={true}
                  >
                    {posterDescription || 'Dear valued Customer, download our app today to enjoy exclusive offers and start collecting privilege points!'}
                  </span>
                </div>
                <div className="preview-item">
                  <strong>Thank You:</strong> 
                  <span
                    className="editable-text"
                    contentEditable
                    data-placeholder="Enter thank you message..."
                    onInput={(e) => setPosterThankYou(e.currentTarget.textContent)}
                    suppressContentEditableWarning={true}
                  >
                    {posterThankYou || 'Thank You'}
                  </span>
                </div>
              </div>

              <div className="poster-preview">
                <h5>Poster Layout</h5>
                <div className="preview-poster">
                  <div className="preview-title">
                    {posterTitle || 'Download Our App Today!'}
                  </div>
                  <div className="preview-message">
                    {posterDescription || 'Dear valued Customer, download our app today to enjoy exclusive offers and start collecting privilege points!'}
                  </div>
                  <div className="preview-qr-codes">
                    {selectedAppForPrint.iosDeepLink && (
                      <div className="preview-qr-item">
                        <div className="preview-qr-code">
                          <QRCodeSVG 
                            value={selectedAppForPrint.iosDeepLink} 
                            size={60} 
                            level="M"
                          />
                        </div>
                        <span className="preview-qr-label">iOS</span>
                      </div>
                    )}
                    {selectedAppForPrint.androidDeepLink && (
                      <div className="preview-qr-item">
                        <div className="preview-qr-code">
                          <QRCodeSVG 
                            value={selectedAppForPrint.androidDeepLink} 
                            size={60} 
                            level="M"
                          />
                        </div>
                        <span className="preview-qr-label">Android</span>
                      </div>
                    )}
                  </div>
                  <div className="preview-thankyou">
                    {posterThankYou || 'Thank You'}
                  </div>
                </div>
              </div>
            </div>

            <div className="print-popup-actions">
              <button className="cancel-btn" onClick={() => setShowPrintPopup(false)}>
                Cancel
              </button>
              <button 
                className="print-btn" 
                onClick={() => handlePrintPoster(selectedAppForPrint)}
                disabled={!selectedAppForPrint.iosDeepLink && !selectedAppForPrint.androidDeepLink}
              >
                Print Poster
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MobileApps;
