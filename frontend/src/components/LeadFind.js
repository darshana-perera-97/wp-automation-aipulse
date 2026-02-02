import React, { useState, useEffect } from 'react';
import BusinessResultsModal from './BusinessResultsModal';

function LeadFind() {
  const [searchPhrase, setSearchPhrase] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [finds, setFinds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showModal, setShowModal] = useState(false);
  const [businessResults, setBusinessResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [currentSearchQuery, setCurrentSearchQuery] = useState('');

  const API_URL = 'http://localhost:5151/api/finds';
  const CATEGORIES_API_URL = 'http://localhost:5151/api/categories';
  const SEARCH_PLACES_URL = 'http://localhost:5151/api/search-places';

  // Fetch all finds and categories on component mount
  useEffect(() => {
    fetchFinds();
    fetchCategories();
  }, []);

  const fetchFinds = async () => {
    try {
      const response = await fetch(API_URL);
      if (response.ok) {
        const data = await response.json();
        setFinds(data);
      }
    } catch (error) {
      console.error('Error fetching finds:', error);
      setMessage({ type: 'danger', text: 'Failed to load finds' });
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(CATEGORIES_API_URL);
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!searchPhrase.trim() || !category) {
      setMessage({ type: 'warning', text: 'Please fill in both search phrase and category' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Save the search first
      const saveResponse = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          searchPhrase: searchPhrase.trim(),
          category: category
        }),
      });

      if (saveResponse.ok) {
        const newFind = await saveResponse.json();
        setFinds([...finds, newFind]);
        
        // Immediately search for businesses
        await handleSearchBusinesses(searchPhrase.trim(), category);
        
        // Clear form after search starts
        setSearchPhrase('');
        setCategory('');
      } else {
        const error = await saveResponse.json();
        setMessage({ type: 'danger', text: error.error || 'Failed to save search phrase' });
      }
    } catch (error) {
      console.error('Error saving find:', error);
      setMessage({ type: 'danger', text: 'Failed to connect to server' });
    } finally {
      setLoading(false);
    }
  };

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

  const handleSearchBusinesses = async (searchQuery, category) => {
    setCurrentSearchQuery(searchQuery);
    setShowModal(true);
    setSearchLoading(true);
    setBusinessResults([]);

    try {
      const response = await fetch(SEARCH_PLACES_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          q: searchQuery,
          page: 1,
          category: category || 'Uncategorized'
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setBusinessResults(data.businesses || []);
      } else {
        const error = await response.json();
        setMessage({ type: 'danger', text: error.error || 'Failed to search businesses' });
        setBusinessResults([]);
      }
    } catch (error) {
      console.error('Error searching businesses:', error);
      setMessage({ type: 'danger', text: 'Failed to connect to server' });
      setBusinessResults([]);
    } finally {
      setSearchLoading(false);
    }
  };


  return (
    <div className="container-fluid p-4">
      <div className="mb-4">
        <h2 className="mb-2">Find Leads</h2>
        <p className="text-muted">Search and find new leads here.</p>
      </div>
      
      <div className="row mt-3 mt-md-4">
        <div className="col-12 col-md-6 mb-4 mb-md-0">
          <div className="card shadow-sm">
            <div className="card-body p-3 p-md-4">
              <h5 className="card-title mb-3">Add Lead Search</h5>
              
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

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="searchPhrase" className="form-label">Search Phrase</label>
                  <input
                    type="text"
                    className="form-control"
                    id="searchPhrase"
                    value={searchPhrase}
                    onChange={(e) => setSearchPhrase(e.target.value)}
                    placeholder="Enter search phrase"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="category" className="form-label">Category</label>
                  <select
                    className="form-select"
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat, index) => (
                      <option key={index} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <button 
                  type="submit" 
                  className="btn btn-primary w-100"
                  disabled={loading || searchLoading}
                >
                  {loading || searchLoading ? 'Searching...' : '🔍 Search Now'}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="card shadow-sm">
            <div className="card-body p-3 p-md-4">
              <h5 className="card-title mb-3">Saved Searches</h5>
              {finds.length === 0 ? (
                <p className="text-muted">No searches saved yet.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-striped table-hover">
                    <thead>
                      <tr>
                        <th scope="col">Search Phrase</th>
                        <th scope="col">Category</th>
                        <th scope="col">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {finds.map((find) => (
                        <tr key={find.id}>
                          <td>{find.searchPhrase}</td>
                          <td>
                            <span className="badge bg-secondary">{find.category}</span>
                          </td>
                          <td>
                            <small className="text-muted">{formatDate(find.date)}</small>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <BusinessResultsModal
        show={showModal}
        onClose={() => setShowModal(false)}
        businesses={businessResults}
        loading={searchLoading}
        query={currentSearchQuery}
      />
    </div>
  );
}

export default LeadFind;

