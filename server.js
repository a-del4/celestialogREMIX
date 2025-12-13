const express = require('express');
const path = require('path');
const https = require('https');
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

// Timezone abbreviation mapping
const TIMEZONE_ABBR = {
  'America/Los_Angeles': 'PST',
  'America/Chicago': 'CST',
  'America/New_York': 'EST',
  'America/Sao_Paulo': 'BRT',
  'Europe/London': 'GMT',
  'Europe/Berlin': 'CET',
  'Asia/Tokyo': 'JST',
  'Asia/Shanghai': 'CST',
  'Asia/Kolkata': 'IST',
  'Australia/Sydney': 'AEST',
  'Australia/Perth': 'AWST',
  'Africa/Johannesburg': 'SAST'
};

// Function to convert local time to UTC using WorldTimeAPI
async function convertToUTC(date, time, timezone) {
  return new Promise((resolve, reject) => {
    const url = `https://worldtimeapi.org/api/timezone/${timezone}`;
    
    https.get(url, (response) => {
      let data = '';
      
      response.on('data', (chunk) => {
        data += chunk;
      });
      
      response.on('end', () => {
        try {
          const apiData = JSON.parse(data);
          
          // Parse the time components
          const [hours, minutes] = time.split(':').map(Number);
          
          // Get the UTC offset from the API (in seconds)
          const utcOffsetSeconds = apiData.raw_offset + (apiData.dst ? apiData.dst_offset : 0);
          
          // Create a date object in UTC and adjust by the timezone offset
          // The user's time is in their local timezone, so we subtract the offset to get UTC
          const localDate = new Date(`${date}T${time}:00Z`); // Parse as UTC first
          
          // Subtract the timezone offset (convert from seconds to milliseconds)
          const utcDateTime = new Date(localDate.getTime() - (utcOffsetSeconds * 1000));
          
          // Format as HH:MM in 24-hour format
          const utcHours = String(utcDateTime.getUTCHours()).padStart(2, '0');
          const utcMinutes = String(utcDateTime.getUTCMinutes()).padStart(2, '0');
          
          resolve(`${utcHours}:${utcMinutes}`);
        } catch (error) {
          console.error('Error parsing WorldTimeAPI response:', error);
          resolve(time); // Fallback to original time
        }
      });
    }).on('error', (error) => {
      console.error('Error fetching from WorldTimeAPI:', error);
      resolve(time); // Fallback to original time
    });
  });
}

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Get all observations
app.get('/api/observations', async (req, res) => {
  try {
    const observations = await prisma.observation.findMany();
    // Sort by date in descending order (most recent first)
    observations.sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return dateB - dateA;
    });
    
    // Add timezone abbreviations to each observation
    const observationsWithAbbr = observations.map(obs => ({
      ...obs,
      timezoneAbbr: obs.timezone ? (TIMEZONE_ABBR[obs.timezone] || obs.timezone) : null,
      utcTime: obs.utcTime || null
    }));
    
    res.json(observationsWithAbbr);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch observations' });
  }
});

// Get single observation
app.get('/api/observations/:id', async (req, res) => {
  try {
    const observation = await prisma.observation.findUnique({
      where: { id: req.params.id }
    });
    if (!observation) {
      return res.status(404).json({ error: 'Observation not found' });
    }
    
    // Add timezone abbreviation
    const observationWithAbbr = {
      ...observation,
      timezoneAbbr: observation.timezone ? (TIMEZONE_ABBR[observation.timezone] || observation.timezone) : null,
      utcTime: observation.utcTime || null
    };
    
    res.json(observationWithAbbr);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch observation' });
  }
});

// Create observation
app.post('/api/observations', async (req, res) => {
  try {
    const { astronomicalObject, objectType, notes, location, date, time, timezone } = req.body;
    
    // Convert to UTC using WorldTimeAPI
    const utcTime = await convertToUTC(date, time, timezone);
    
    const observation = await prisma.observation.create({
      data: {
        astronomicalObject,
        objectType,
        notes,
        location,
        date,
        time,
        timezone,
        utcTime
      }
    });
    res.status(201).json(observation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create observation' });
  }
});

// Update observation
app.put('/api/observations/:id', async (req, res) => {
  try {
    const { astronomicalObject, objectType, notes, location, date, time, timezone } = req.body;
    
    // Convert to UTC using WorldTimeAPI
    const utcTime = await convertToUTC(date, time, timezone);
    
    const observation = await prisma.observation.update({
      where: { id: req.params.id },
      data: {
        astronomicalObject,
        objectType,
        notes,
        location,
        date,
        time,
        timezone,
        utcTime
      }
    });
    res.json(observation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update observation' });
  }
});

// Delete observation
app.delete('/api/observations/:id', async (req, res) => {
  try {
    await prisma.observation.delete({
      where: { id: req.params.id }
    });
    res.json({ message: 'Observation deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete observation' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:3000`);
});
