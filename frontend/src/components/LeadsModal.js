import React from 'react';

function LeadsModal({ show, onClose, leads, loading }) {
  if (!show) return null;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div 
      className="modal fade show" 
      style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}
      tabIndex="-1"
      onClick={onClose}
    >
      <div 
        className="modal-dialog modal-dialog-scrollable modal-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">All Saved Leads</h5>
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
                <p className="mt-3">Loading leads...</p>
              </div>
            ) : leads.length === 0 ? (
              <div className="alert alert-info">
                No leads found.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-striped table-hover">
                  <thead>
                    <tr>
                      <th scope="col">Business Name</th>
                      <th scope="col">Contact Number</th>
                      <th scope="col">Website</th>
                      <th scope="col">Category</th>
                      <th scope="col">Search Phrase</th>
                      <th scope="col">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((lead) => (
                      <tr key={lead.id}>
                        <td>
                          <strong>{lead.businessName}</strong>
                        </td>
                        <td>
                          {lead.contactNumber !== 'N/A' ? (
                            <a href={`tel:${lead.contactNumber}`}>{lead.contactNumber}</a>
                          ) : (
                            <span className="text-muted">N/A</span>
                          )}
                        </td>
                        <td>
                          {lead.websiteLink !== 'N/A' ? (
                            <a 
                              href={lead.websiteLink} 
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              {lead.websiteLink.length > 40 
                                ? `${lead.websiteLink.substring(0, 40)}...` 
                                : lead.websiteLink}
                            </a>
                          ) : (
                            <span className="text-muted">N/A</span>
                          )}
                        </td>
                        <td>
                          <span className="badge bg-secondary">{lead.category}</span>
                        </td>
                        <td>{lead.searchPhrase}</td>
                        <td>
                          <small className="text-muted">{formatDate(lead.time)}</small>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <div className="me-auto">
              <strong>Total Leads: {leads.length}</strong>
            </div>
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

export default LeadsModal;

