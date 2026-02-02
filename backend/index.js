// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const app = express();
const PORT = 5151;

// Verify environment variables are loaded
console.log('Environment check:');
console.log('SERPER_API_KEY:', process.env.SERPER_API_KEY ? '✓ Loaded' : '✗ Not found');
if (!process.env.SERPER_API_KEY) {
  console.error('ERROR: SERPER_API_KEY is missing! Make sure .env file exists in the backend directory.');
}

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
const findsFile = path.join(dataDir, 'finds.json');
const categoriesFile = path.join(dataDir, 'categories.json');
const leadsFile = path.join(dataDir, 'leads.json');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize finds.json if it doesn't exist
if (!fs.existsSync(findsFile)) {
  fs.writeFileSync(findsFile, JSON.stringify([], null, 2));
}

// Initialize categories.json if it doesn't exist
if (!fs.existsSync(categoriesFile)) {
  const defaultCategories = ['Salon', 'architectural', 'tours', 'garage'];
  fs.writeFileSync(categoriesFile, JSON.stringify(defaultCategories, null, 2));
}

// Initialize leads.json if it doesn't exist
if (!fs.existsSync(leadsFile)) {
  fs.writeFileSync(leadsFile, JSON.stringify([], null, 2));
}

// Helper function to read finds
function readFinds() {
  try {
    const data = fs.readFileSync(findsFile, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading finds.json:', error);
    return [];
  }
}

// Helper function to write finds
function writeFinds(finds) {
  try {
    fs.writeFileSync(findsFile, JSON.stringify(finds, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing finds.json:', error);
    return false;
  }
}

// Helper function to read categories
function readCategories() {
  try {
    const data = fs.readFileSync(categoriesFile, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading categories.json:', error);
    return [];
  }
}

// Helper function to write categories
function writeCategories(categories) {
  try {
    fs.writeFileSync(categoriesFile, JSON.stringify(categories, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing categories.json:', error);
    return false;
  }
}

// Helper function to read leads
function readLeads() {
  try {
    const data = fs.readFileSync(leadsFile, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading leads.json:', error);
    return [];
  }
}

// Helper function to write leads
function writeLeads(leads) {
  try {
    fs.writeFileSync(leadsFile, JSON.stringify(leads, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing leads.json:', error);
    return false;
  }
}

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'Backend server is running on port 5151' });
});

// Get all finds
app.get('/api/finds', (req, res) => {
  const finds = readFinds();
  res.json(finds);
});

// Get all leads
app.get('/api/leads', (req, res) => {
  const leads = readLeads();
  res.json(leads);
});

// Add a new find
app.post('/api/finds', (req, res) => {
  const { searchPhrase, category } = req.body;

  // Validation
  if (!searchPhrase || !category) {
    return res.status(400).json({ error: 'Search phrase and category are required' });
  }

  const validCategories = readCategories();
  if (!validCategories.includes(category)) {
    return res.status(400).json({ error: `Invalid category. Must be one of: ${validCategories.join(', ')}` });
  }

  const finds = readFinds();
  const newFind = {
    id: Date.now().toString(),
    searchPhrase: searchPhrase.trim(),
    category: category,
    date: new Date().toISOString()
  };

  finds.push(newFind);

  if (writeFinds(finds)) {
    res.status(201).json(newFind);
  } else {
    res.status(500).json({ error: 'Failed to save find' });
  }
});

// Get all categories
app.get('/api/categories', (req, res) => {
  const categories = readCategories();
  res.json(categories);
});

// Add a new category
app.post('/api/categories', (req, res) => {
  const { category } = req.body;

  if (!category || !category.trim()) {
    return res.status(400).json({ error: 'Category name is required' });
  }

  const categories = readCategories();
  const categoryName = category.trim();

  if (categories.includes(categoryName)) {
    return res.status(400).json({ error: 'Category already exists' });
  }

  categories.push(categoryName);

  if (writeCategories(categories)) {
    res.status(201).json(categories);
  } else {
    res.status(500).json({ error: 'Failed to save category' });
  }
});

// Delete a category
app.delete('/api/categories/:category', (req, res) => {
  const { category } = req.params;

  const categories = readCategories();
  const categoryIndex = categories.indexOf(category);

  if (categoryIndex === -1) {
    return res.status(404).json({ error: 'Category not found' });
  }

  categories.splice(categoryIndex, 1);

  if (writeCategories(categories)) {
    res.json(categories);
  } else {
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

// Search Google My Business / Places
app.post('/api/search-places', async (req, res) => {
  const { q, page = 1, category } = req.body;

  if (!q || !q.trim()) {
    return res.status(400).json({ error: 'Search query is required' });
  }

  try {
    const data = JSON.stringify({
      q: q.trim(),
      page: parseInt(page) || 1
    });

    const apiKey = process.env.SERPER_API_KEY;
    
    if (!apiKey) {
      return res.status(500).json({ error: 'SERPER_API_KEY is not configured in environment variables' });
    }

    const config = {
      method: 'post',
      maxBodyLength: Infinity,
      url: 'https://google.serper.dev/places',
      headers: {
        'X-API-KEY': apiKey,
        'Content-Type': 'application/json'
      },
      data: data
    };

    const response = await axios.request(config);
    
    // Parse the response to extract business information
    const businesses = [];
    
    // Check if response has places array
    if (response.data.places && Array.isArray(response.data.places)) {
      response.data.places.forEach((place) => {
        businesses.push({
          name: place.title || place.name || 'N/A',
          phone: place.phone || place.phoneNumber || 'N/A',
          website: place.website || place.link || 'N/A',
          address: place.address || place.addressLines || 'N/A',
          rating: place.rating || null,
          reviews: place.reviews || null
        });
      });
    }
    
    // If no places array, try to parse from organic results
    if (businesses.length === 0 && response.data.organic && Array.isArray(response.data.organic)) {
      response.data.organic.forEach((item) => {
        businesses.push({
          name: item.title || 'N/A',
          phone: item.phone || item.attributes?.Phone || 'N/A',
          website: item.link || item.website || 'N/A',
          address: item.address || item.attributes?.Address || 'N/A',
          rating: item.rating || null,
          reviews: item.reviews || null
        });
      });
    }

    // Save leads to leads.json
    if (businesses.length > 0) {
      const leads = readLeads();
      const currentTime = new Date().toISOString();
      const baseTime = Date.now();
      
      businesses.forEach((business, index) => {
        const lead = {
          id: `${baseTime}_${index}_${Math.random().toString(36).substr(2, 9)}`,
          businessName: business.name,
          contactNumber: business.phone,
          websiteLink: business.website,
          category: category || 'Uncategorized',
          searchPhrase: q.trim(),
          time: currentTime
        };
        leads.push(lead);
      });

      writeLeads(leads);
    }

    res.json({
      query: q.trim(),
      businesses: businesses,
      total: businesses.length
    });
  } catch (error) {
    console.error('Error searching places:', error);
    res.status(500).json({ 
      error: 'Failed to search places',
      message: error.response?.data?.message || error.message 
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

