import React, { useState, useEffect } from 'react';

function Settings() {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const API_URL = 'http://localhost:5151/api/categories';

  // Fetch all categories on component mount
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch(API_URL);
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setMessage({ type: 'danger', text: 'Failed to load categories' });
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();

    if (!newCategory.trim()) {
      setMessage({ type: 'warning', text: 'Please enter a category name' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          category: newCategory.trim()
        }),
      });

      if (response.ok) {
        const updatedCategories = await response.json();
        setCategories(updatedCategories);
        setNewCategory('');
        setMessage({ type: 'success', text: 'Category added successfully!' });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } else {
        const error = await response.json();
        setMessage({ type: 'danger', text: error.error || 'Failed to add category' });
      }
    } catch (error) {
      console.error('Error adding category:', error);
      setMessage({ type: 'danger', text: 'Failed to connect to server' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (category) => {
    if (!window.confirm(`Are you sure you want to delete the category "${category}"?`)) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${encodeURIComponent(category)}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        const updatedCategories = await response.json();
        setCategories(updatedCategories);
        setMessage({ type: 'success', text: 'Category deleted successfully!' });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } else {
        const error = await response.json();
        setMessage({ type: 'danger', text: error.error || 'Failed to delete category' });
      }
    } catch (error) {
      console.error('Error deleting category:', error);
      setMessage({ type: 'danger', text: 'Failed to connect to server' });
    }
  };

  return (
    <div className="container-fluid p-4">
      <div className="mb-4">
        <h2 className="mb-2">Settings</h2>
        <p className="text-muted">Manage your categories here.</p>
      </div>

      <div className="row mt-3 mt-md-4">
        <div className="col-12 col-md-6 mb-4 mb-md-0">
          <div className="card shadow-sm">
            <div className="card-body p-3 p-md-4">
              <h5 className="card-title mb-3">Add New Category</h5>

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

              <form onSubmit={handleAddCategory}>
                <div className="mb-3">
                  <label htmlFor="newCategory" className="form-label">Category Name</label>
                  <input
                    type="text"
                    className="form-control"
                    id="newCategory"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="Enter category name"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={loading}
                >
                  {loading ? 'Adding...' : 'Add Category'}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="card shadow-sm">
            <div className="card-body p-3 p-md-4">
              <h5 className="card-title mb-3">Current Categories</h5>
              {categories.length === 0 ? (
                <p className="text-muted">No categories found.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-striped table-hover">
                    <thead>
                      <tr>
                        <th scope="col">Category</th>
                        <th scope="col" className="text-end">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((category, index) => (
                        <tr key={index}>
                          <td>
                            <span className="badge bg-secondary">{category}</span>
                          </td>
                          <td className="text-end">
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => handleDeleteCategory(category)}
                            >
                              Delete
                            </button>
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
    </div>
  );
}

export default Settings;

