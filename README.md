# CelestiaLog Remix 🌌

A celestial observation logging application that allows users to track and document their astronomical observations with precise timezone-aware timestamps.

## Features

- **Observation Logging**: Record celestial observations including location, date, time, and celestial objects
- **Timezone Support**: Select from 12 global timezones with automatic UTC conversion
- **WorldTimeAPI Integration**: Accurate timezone conversion using WorldTimeAPI
- **Celestial Object Classification**: Categorize observations by type (Asteroid, Comet, Constellation, etc.)
- **Weather Tracking**: Document weather conditions during observations
- **Timeline View**: Visualize observations in chronological order with timezone information
- **CRUD Operations**: Create, read, update, and delete observations
- **Responsive UI**: Clean, astronomical-themed interface

## Supported Timezones

CelestiaLog supports observations from 12 major timezones worldwide:

| Timezone | Abbreviation | Region |
|----------|-------------|---------|
| Africa/Johannesburg | SAST | South Africa |
| America/Chicago | CST | Central US |
| America/Los_Angeles | PST | Pacific US |
| America/New_York | EST | Eastern US |
| America/Sao_Paulo | BRT | Brazil |
| Asia/Kolkata | IST | India |
| Asia/Shanghai | CST | China |
| Asia/Tokyo | JST | Japan |
| Australia/Perth | AWST | Western Australia |
| Australia/Sydney | AEST | Eastern Australia |
| Europe/Berlin | CET | Central Europe |
| Europe/London | GMT | United Kingdom |

## How Timezone Conversion Works

1. **User Input**: Select your local timezone from the dropdown menu and enter the observation time
2. **WorldTimeAPI**: The system queries WorldTimeAPI to get accurate timezone offset information
3. **UTC Conversion**: Your local time is converted to UTC (Coordinated Universal Time)
4. **Display**: Observations show both local time with timezone abbreviation and UTC time
   - Example: `🕐 3:15 PM PST | 15:15 UTC`

This ensures astronomical observations can be accurately compared and shared across different locations worldwide.

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (via Prisma ORM)
- **External API**: WorldTimeAPI for timezone conversion
- **Database Cluster**: SystemDesignCluster
- **Database Name**: CelestiaLogRemix

## Project Structure

```
P3_CelestialogRemix_V1/
├── prisma/
│   └── schema.prisma          # Database schema with timezone fields
├── public/
│   ├── index.html             # Main HTML with timezone dropdown
│   ├── styles.css             # Styling
│   └── script.js              # Frontend logic for timezone handling
├── server.js                  # Express server with WorldTimeAPI integration
├── .env                       # Environment variables (DATABASE_URL)
├── package.json               # Dependencies
└── README.md                  # This file
```

## Installation

1. Clone the repository:
```bash
git clone https://github.com/a-del4/celestialogREMIX.git
cd celestialogREMIX
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables in `.env`:
```
PORT=3000
DATABASE_URL=mongodb+srv://<username>:<password>@systemdesigncluster.h3xiafx.mongodb.net/CelestiaLogRemix
```

4. Generate Prisma client:
```bash
npx prisma generate
```

5. Start the server:
```bash
npm start
```

6. Open your browser and navigate to:
```
http://localhost:3000
```

## Usage

### Creating an Observation

1. Fill in the observation form:
   - **Location**: Where you observed (e.g., "Tokyo, Japan")
   - **Date**: When you observed
   - **Time**: What time you observed (12-hour format)
   - **Timezone**: Select your timezone from the dropdown
   - **Celestial Object Type**: Choose from Asteroid, Comet, Constellation, Galaxy, Meteor, Moon, Planet, or Star
   - **Celestial Object Name**: Name of the object (e.g., "Ceres")
   - **Notes**: Additional observations (optional)
   - **Weather**: Weather conditions during observation (optional)

2. Click **Save Observation**

3. Your observation appears in the timeline with:
   - Local time with timezone abbreviation
   - UTC conversion
   - All observation details

### Editing an Observation

1. Click the ✏️ (pencil) icon on any observation
2. Update the fields in the form
3. Click **Save Observation**

### Deleting an Observation

1. Click the 🗑️ (trash) icon on any observation
2. Confirm deletion

## API Endpoints

- `GET /api/observations` - Retrieve all observations with timezone data
- `POST /api/observations` - Create a new observation (includes UTC conversion)
- `PUT /api/observations/:id` - Update an existing observation
- `DELETE /api/observations/:id` - Delete an observation

## Database Schema

```prisma
model Observation {
  id                  String    @id @default(auto()) @map("_id") @db.ObjectId
  location            String
  date                String
  timeSeen            String
  timezone            String?   // IANA timezone string
  utcTime             String?   // Converted UTC time
  celestialObjectType String
  celestialObjectName String
  notes               String?
  weatherConditions   String?
  createdAt           DateTime  @default(now())
}
```

## Data Flow

1. **User submits observation** → Form data with timezone selection
2. **Server receives data** → Validates and processes
3. **WorldTimeAPI call** → Converts local time to UTC using timezone
4. **MongoDB storage** → Saves observation with both local and UTC times
5. **Client display** → Shows timeline with formatted timestamps

## Future Enhancements

- Image upload for observations
- Star chart integration
- Observation sharing between users
- Export observations to CSV/PDF
- Mobile app version
- Additional timezone support
- Dark sky quality ratings

## Contributing

This is a student project for DESN 31927 – System Design at Sheridan College.

## License

Educational use only.

## Acknowledgments

- WorldTimeAPI for timezone conversion services
- MongoDB for database hosting
- Sheridan College System Design course

---

**Version**: 1.0  
**Last Updated**: December 12, 2025  
**Author**: Abigael D.
