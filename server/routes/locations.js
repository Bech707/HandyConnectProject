const express = require('express');
const Location = require('../models/LocationModel');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/locations/regions
// @desc    Get all Cameroon regions
// @access  Public
router.get('/regions', async (req, res) => {
  try {
    const regions = [
      "Adamawa", "Centre", "East", "Far North", "Littoral", 
      "North", "North West", "South", "South West", "West"
    ];

    res.json({
      success: true,
      regions
    });

  } catch (error) {
    console.error('Get regions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching regions'
    });
  }
});

// @route   GET /api/locations/cities/:region
// @desc    Get cities for a specific region
// @access  Public
router.get('/cities/:region', async (req, res) => {
  try {
    const { region } = req.params;

    // Validate region
    const validRegions = [
      "Adamawa", "Centre", "East", "Far North", "Littoral", 
      "North", "North West", "South", "South West", "West"
    ];

    if (!validRegions.includes(region)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid region'
      });
    }

    // Find location data for the region
    let locationData = await Location.findOne({ region, isActive: true });

    // If no data exists, create default cities for the region
    if (!locationData) {
      const defaultCities = getDefaultCitiesForRegion(region);
      locationData = new Location({
        region,
        cities: defaultCities.map(city => ({ name: city, isActive: true }))
      });
      await locationData.save();
    }

    const activeCities = locationData.cities
      .filter(city => city.isActive)
      .map(city => city.name)
      .sort();

    res.json({
      success: true,
      region,
      cities: activeCities
    });

  } catch (error) {
    console.error('Get cities error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching cities'
    });
  }
});

// @route   POST /api/locations/cities
// @desc    Add a city to a region (Admin only)
// @access  Private (Admin)
router.post('/cities', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { region, cityName } = req.body;

    if (!region || !cityName) {
      return res.status(400).json({
        success: false,
        message: 'Please provide region and city name'
      });
    }

    // Validate region
    const validRegions = [
      "Adamawa", "Centre", "East", "Far North", "Littoral", 
      "North", "North West", "South", "South West", "West"
    ];

    if (!validRegions.includes(region)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid region'
      });
    }

    // Find or create location data for the region
    let locationData = await Location.findOne({ region });
    
    if (!locationData) {
      locationData = new Location({
        region,
        cities: []
      });
    }

    // Check if city already exists
    const existingCity = locationData.cities.find(
      city => city.name.toLowerCase() === cityName.toLowerCase()
    );

    if (existingCity) {
      if (!existingCity.isActive) {
        existingCity.isActive = true;
        await locationData.save();
        return res.json({
          success: true,
          message: 'City reactivated successfully'
        });
      } else {
        return res.status(400).json({
          success: false,
          message: 'City already exists in this region'
        });
      }
    }

    // Add new city
    locationData.cities.push({
      name: cityName.trim(),
      isActive: true
    });

    await locationData.save();

    res.json({
      success: true,
      message: 'City added successfully',
      city: cityName
    });

  } catch (error) {
    console.error('Add city error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding city'
    });
  }
});

// Helper function to get default cities for each region
function getDefaultCitiesForRegion(region) {
  const defaultCities = {
    "Adamawa": ["Ngaoundéré", "Meiganga", "Tibati", "Tignère", "Banyo"],
    "Centre": ["Yaoundé", "Mbalmayo", "Obala", "Akonolinga", "Bafia"],
    "East": ["Bertoua", "Batouri", "Yokadouma", "Abong-Mbang", "Lomié"],
    "Far North": ["Maroua", "Garoua", "Mokolo", "Kousséri", "Yagoua"],
    "Littoral": ["Douala", "Nkongsamba", "Edéa", "Kribi", "Limbé"],
    "North": ["Garoua", "Ngaoundéré", "Poli", "Rey Bouba", "Tcholliré"],
    "North West": ["Bamenda", "Kumbo", "Wum", "Ndop", "Bafut"],
    "South": ["Ebolowa", "Sangmélima", "Kribi", "Campo", "Ambam"],
    "South West": ["Buea", "Limbé", "Kumba", "Mamfe", "Tiko"],
    "West": ["Bafoussam", "Dschang", "Mbouda", "Bandjoun", "Foumban"]
  };

  return defaultCities[region] || [];
}

module.exports = router;
