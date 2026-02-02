import React, { useState, useEffect } from 'react';

function BusinessResultsModal({ show, onClose, businesses, loading, query }) {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!show) return null;

  return (
    <div 
      className="modal fade show" 
      style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}
      tabIndex="-1"
      onClick={onClose}
    >
      <div 
        className="modal-dialog modal-dialog-scrollable modal-lg modal-xl"
        onClick={(e) => e.stopPropagation()}
        style={{ margin: isMobile ? '0.5rem' : '1.75rem auto' }}
      >
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Google My Business Results - {query}</h5>
            <button 
              type="button" 
              className="btn-close" 
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>
          <div className="modal-body">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3">Searching for businesses...</p>
              </div>
            ) : businesses.length === 0 ? (
              <div className="alert alert-info">
                No businesses found for this search query.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-striped table-hover">
                  <thead>
                    <tr>
                      <th scope="col">Business Name</th>
                      <th scope="col">Contact Number</th>
                      <th scope="col">Website</th>
                    </tr>
                  </thead>
                  <tbody>
                    {businesses.map((business, index) => (
                      <tr key={index}>
                        <td>
                          <strong>{business.name}</strong>
                        </td>
                        <td>
                          {business.phone !== 'N/A' ? (
                            <a href={`tel:${business.phone}`}>{business.phone}</a>
                          ) : (
                            <span className="text-muted">N/A</span>
                          )}
                        </td>
                        <td>
                          {business.website !== 'N/A' ? (
                            <a 
                              href={business.website} 
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              {business.website.length > 40 
                                ? `${business.website.substring(0, 40)}...` 
                                : business.website}
                            </a>
                          ) : (
                            <span className="text-muted">N/A</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BusinessResultsModal;

