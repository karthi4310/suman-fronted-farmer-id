import React, { useState, useEffect } from 'react';
import { apiService } from '../api/apiService';
import '../styles/FarmerIdCard.css';

const FarmerIdCard = ({ farmerId, farmerData, isAdmin = false, onClose }) => {
  const [idCard, setIdCard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  useEffect(() => {
    if (farmerId) {
      loadFarmerIdCard();
    }
  }, [farmerId]);

  const loadFarmerIdCard = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await apiService.getFarmerIdCard(farmerId);
      console.log('Farmer ID Card data:', response);
      console.log('Photo filename:', response.farmerPhoto);
      setIdCard(response);
    } catch (err) {
      console.error('Error loading farmer ID card:', err);
      setError('Failed to load farmer ID card');
    } finally {
      setLoading(false);
    }
  };

  const generateIdCard = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await apiService.generateFarmerIdCard(farmerId);
      setIdCard(response);
    } catch (err) {
      console.error('Error generating farmer ID card:', err);
      setError('Failed to generate farmer ID card');
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf = async () => {
    try {
      const response = await apiService.downloadFarmerIdCardPdf(farmerId);
      
      // Create blob and download
      const blob = new Blob([response], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `farmer-id-card-${farmerId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading PDF:', err);
      setError('Failed to download PDF');
    }
  };

  const downloadPng = async () => {
    try {
      const response = await apiService.downloadFarmerIdCardPng(farmerId);
      
      // Create blob and download
      const blob = new Blob([response], { type: 'image/png' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `farmer-id-card-${farmerId}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading PNG:', err);
      setError('Failed to download PNG');
    }
  };

  const regenerateIdCard = async () => {
    if (window.confirm('Are you sure you want to regenerate the ID card? This will replace the existing one.')) {
      try {
        setLoading(true);
        setError('');
        
        const response = await apiService.regenerateFarmerIdCard(farmerId);
        setIdCard(response);
      } catch (err) {
        console.error('Error regenerating farmer ID card:', err);
        setError('Failed to regenerate farmer ID card');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.2, 3));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.2, 0.5));
  };

  const resetZoom = () => {
    setZoomLevel(1);
  };

  if (loading) {
    return (
      <div className="farmer-id-card-modal">
        <div className="modal-content">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="farmer-id-card-modal">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Farmer ID Card</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        {error && (
          <div className="error-message">
            <p>{error}</p>
            <button onClick={() => setError('')}>Dismiss</button>
          </div>
        )}

        {!idCard ? (
          <div className="no-id-card">
            <div className="no-card-icon">🆔</div>
            <h3>No ID Card Found</h3>
            <p>This farmer doesn't have an ID card yet. Generate one to get started.</p>
            <button 
              className="generate-btn primary-btn"
              onClick={generateIdCard}
              disabled={loading}
            >
              {loading ? 'Generating...' : 'Generate ID Card'}
            </button>
          </div>
        ) : (
          <div className="id-card-container">
            <div className="id-card-header">
              <div className="id-card-info">
                <h3>ID Card Details</h3>
                <p><strong>ID Code:</strong> {idCard.farmerIdCode}</p>
                <p><strong>Generated:</strong> {new Date(idCard.generatedAt).toLocaleDateString()}</p>
                <p><strong>Status:</strong> <span className={`status-${idCard.status.toLowerCase()}`}>{idCard.status}</span></p>
                {idCard.generatedBy && <p><strong>Generated By:</strong> {idCard.generatedBy}</p>}
              </div>
              
              <div className="id-card-actions">
                <button 
                  className="action-btn secondary-btn"
                  onClick={() => setShowPreview(!showPreview)}
                >
                  {showPreview ? 'Hide Preview' : 'Show Preview'}
                </button>
                <button 
                  className="action-btn primary-btn"
                  onClick={downloadPdf}
                >
                  📄 Download PDF
                </button>
                <button 
                  className="action-btn primary-btn"
                  onClick={downloadPng}
                >
                  🖼️ Download PNG
                </button>
                {isAdmin && (
                  <button 
                    className="action-btn warning-btn"
                    onClick={regenerateIdCard}
                  >
                    🔄 Regenerate
                  </button>
                )}
              </div>
            </div>

            {showPreview && (
              <div className="id-card-preview">
                <div className="preview-controls">
                  <button onClick={handleZoomOut} disabled={zoomLevel <= 0.5}>🔍-</button>
                  <span>{Math.round(zoomLevel * 100)}%</span>
                  <button onClick={handleZoomIn} disabled={zoomLevel >= 3}>🔍+</button>
                  <button onClick={resetZoom}>🔄 Reset</button>
                </div>
                
                <div className="preview-container" style={{ transform: `scale(${zoomLevel})` }}>
                  <div className="id-card-template">
                    <div className="card-header">
                      <div className="logo-section">
                        <h1>DATE</h1>
                        <p>Digital Agristack</p>
                      </div>
                      <div className="id-code">
                        <span>ID: {idCard.farmerIdCode}</span>
                      </div>
                    </div>
                    
                    <div className="card-body">
                      <div className="photo-section">
                        {idCard.farmerPhoto ? (
                          <img 
                            src={`http://localhost:8080/api/files/photos/${idCard.farmerPhoto}`} 
                            alt="Farmer Photo"
                            onError={(e) => {
                              console.error('Failed to load photo:', e.target.src);
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'block';
                            }}
                          />
                        ) : null}
                        <div className="photo-placeholder" style={{ display: idCard.farmerPhoto ? 'none' : 'block' }}>
                          <span>📷</span>
                          <p>Photo</p>
                        </div>
                      </div>
                      
                      <div className="details-section">
                        <div className="detail-row">
                          <label>Name:</label>
                          <span>{idCard.farmerName}</span>
                        </div>
                        <div className="detail-row">
                          <label>Age:</label>
                          <span>{idCard.farmerAge} years</span>
                        </div>
                        <div className="detail-row">
                          <label>Village:</label>
                          <span>{idCard.farmerVillage}</span>
                        </div>
                        <div className="detail-row">
                          <label>District:</label>
                          <span>{idCard.farmerDistrict}</span>
                        </div>
                        <div className="detail-row">
                          <label>State:</label>
                          <span>{idCard.farmerState}</span>
                        </div>
                        <div className="detail-row">
                          <label>Contact:</label>
                          <span>{idCard.farmerContact}</span>
                        </div>
                        <div className="detail-row">
                          <label>Email:</label>
                          <span>{idCard.farmerEmail}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="card-footer">
                      <p>This card is valid for identification purposes</p>
                      <p>Generated on: {new Date(idCard.generatedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FarmerIdCard;

