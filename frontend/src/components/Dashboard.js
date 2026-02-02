import React, { useState } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import LeadFind from './LeadFind';
import Settings from './Settings';

function Links() {
  return (
    <div className="container-fluid p-4">
      <h2>Links</h2>
      <p>Links management will be implemented here.</p>
    </div>
  );
}

function AutomationSetup() {
  return (
    <div className="container-fluid p-4">
      <h2>Automation Setup</h2>
      <p>Automation setup will be implemented here.</p>
    </div>
  );
}

function Leads() {
  const [leads, setLeads] = useState([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const LEADS_API_URL = 'http://localhost:5151/api/leads';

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

  const fetchLeads = async () => {
    setLeadsLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch(LEADS_API_URL);
      if (response.ok) {
        const data = await response.json();
        setLeads(data);
      } else {
        const error = await response.json();
        setMessage({ type: 'danger', text: error.error || 'Failed to load leads' });
        setLeads([]);
      }
    } catch (error) {
      console.error('Error fetching leads:', error);
      setMessage({ type: 'danger', text: 'Failed to connect to server' });
      setLeads([]);
    } finally {
      setLeadsLoading(false);
    }
  };

  // Fetch leads when component mounts
  React.useEffect(() => {
    fetchLeads();
  }, []);

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-2">Leads</h2>
          <p className="text-muted mb-0">View all saved leads</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={fetchLeads}
          disabled={leadsLoading}
        >
          {leadsLoading ? 'Refreshing...' : '🔄 Refresh'}
        </button>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type} alert-dismissible fade show`} role="alert">
          {message.text}
          <button
            type="button"
            className="btn-close"
            onClick={() => setMessage({ type: '', text: '' })}
            aria-label="Close"
          ></button>
        </div>
      )}

      {leadsLoading ? (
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
        <div className="card shadow-sm">
          <div className="card-body p-0">
            <div className="table-responsive" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
              <table className="table table-striped table-hover mb-0">
                <thead className="table-dark sticky-top">
                  <tr>
                    <th scope="col" style={{ minWidth: '120px' }}>Business Name</th>
                    <th scope="col" style={{ minWidth: '120px' }}>Contact Number</th>
                    <th scope="col" style={{ minWidth: '150px' }}>Website</th>
                    <th scope="col" style={{ minWidth: '100px' }}>Category</th>
                    <th scope="col" style={{ minWidth: '120px' }}>Search Phrase</th>
                    <th scope="col" style={{ minWidth: '140px' }}>Time</th>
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
          </div>
          <div className="card-footer bg-light">
            <strong>Total Leads: {leads.length}</strong>
          </div>
        </div>
      )}
    </div>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 992);
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 992);
  const prevIsMobileRef = React.useRef(window.innerWidth < 992);

  React.useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 992;
      const wasMobile = prevIsMobileRef.current;
      setIsMobile(mobile);
      
      // Only auto-set sidebar state when actually switching between mobile/desktop
      if (mobile !== wasMobile) {
        if (mobile) {
          // Switching to mobile - close sidebar
          setSidebarOpen(false);
        } else {
          // Switching to desktop - open sidebar
          setSidebarOpen(true);
        }
        prevIsMobileRef.current = mobile;
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const menuItems = [
    { path: '/dashboard/find-leads', label: 'Find Leads', icon: '🔍' },
    { path: '/dashboard/leads', label: 'Leads', icon: '📋' },
    { path: '/dashboard/links', label: 'Links', icon: '🔗' },
    { path: '/dashboard/automation', label: 'Automation Setup', icon: '⚙️' },
    { path: '/dashboard/settings', label: 'Settings', icon: '⚙️' },
  ];

  const isActive = (path) => {
    return location.pathname === path;
  };

  const handleMenuClick = (path) => {
    navigate(path);
    // Close sidebar on mobile after navigation
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  return (
    <div className="d-flex" style={{ minHeight: '100vh' }}>
      {/* Mobile Overlay */}
      {sidebarOpen && isMobile && (
        <div
          className="d-md-none"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 1040
          }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div 
        className={`bg-dark text-white sidebar-mobile ${sidebarOpen ? 'sidebar-open-mobile' : ''}`}
        style={{
          width: isMobile ? '280px' : '250px',
          transition: 'transform 0.3s',
          position: 'fixed',
          height: '100vh',
          overflowY: 'auto',
          zIndex: 1050,
          transform: isMobile 
            ? (sidebarOpen ? 'translateX(0)' : 'translateX(-100%)')
            : 'translateX(0)'
        }}
      >
        <div className="p-3">
          <div className="mb-4">
            <h4 className="mb-0">Dashboard</h4>
          </div>
          
          <nav className="nav flex-column">
            {menuItems.map((item) => (
              <button
                key={item.path}
                className={`nav-link text-white text-start border-0 bg-transparent mb-2 ${
                  isActive(item.path) ? 'bg-primary' : ''
                }`}
                onClick={() => handleMenuClick(item.path)}
                style={{
                  borderRadius: '8px',
                  padding: '12px 16px',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  minHeight: '48px',
                  fontSize: '16px'
                }}
                onMouseEnter={(e) => {
                  if (!isActive(item.path)) {
                    e.target.style.backgroundColor = 'rgba(255,255,255,0.1)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive(item.path)) {
                    e.target.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <span className="me-2" style={{ fontSize: '20px' }}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div 
        className="flex-grow-1 dashboard-content"
        style={{
          marginLeft: isMobile ? '0' : '250px',
          transition: 'margin-left 0.3s',
          backgroundColor: '#f8f9fa',
          minHeight: '100vh',
          width: '100%'
        }}
      >
        {/* Mobile Menu Button */}
        {isMobile && (
          <div className="d-md-none p-3 bg-white border-bottom sticky-top" style={{ zIndex: 1030 }}>
            <button
              className="btn btn-outline-dark"
              onClick={() => setSidebarOpen(true)}
              style={{ minHeight: '44px', fontSize: '16px' }}
            >
              ☰ Menu
            </button>
          </div>
        )}
        <Routes>
          <Route path="find-leads" element={<LeadFind />} />
          <Route path="leads" element={<Leads />} />
          <Route path="links" element={<Links />} />
          <Route path="automation" element={<AutomationSetup />} />
          <Route path="settings" element={<Settings />} />
          <Route path="" element={<Navigate to="find-leads" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default Dashboard;

