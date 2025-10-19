# Weather Dashboard

An interactive weather dashboard built with Vue.js that provides real-time weather data, forecasts, and beautiful data visualizations.

## Features

- **Real-time Weather Data**: Current weather conditions for any city
- **5-Day Forecast**: Detailed weather forecast with temperature and humidity charts
- **Hourly Forecast**: Today's weather broken down by hours
- **Location-based Weather**: Get weather for your current location
- **Interactive Charts**: Beautiful data visualization using Chart.js
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **Modern UI**: Clean, glassmorphism design with smooth animations

## Technologies Used

- **Vue.js 3**: Progressive JavaScript framework
- **Chart.js**: Data visualization library
- **Axios**: HTTP client for API requests
- **Lucide Vue**: Beautiful icons
- **OpenWeather API**: Weather data provider
- **CSS3**: Modern styling with gradients and glassmorphism

## Demo

The app includes mock data for demonstration purposes, so it works even without an API key.

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd weather-dashboard
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Set up environment variables:
```bash
cp .env.example .env
```
Add your OpenWeather API key to the `.env` file:
```
VITE_OPENWEATHER_API_KEY=your_api_key_here
```

4. Start the development server:
```bash
npm run dev
```

5. Open your browser and visit `http://localhost:5173`

### Getting an API Key

To use real weather data:

1. Visit [OpenWeatherMap](https://openweathermap.org/api)
2. Sign up for a free account
3. Generate an API key
4. Add it to your `.env` file

## Usage

1. **Search for Weather**: Type a city name in the search box and press Enter or click the search button
2. **Use Current Location**: Click the location pin button to get weather for your current location
3. **View Forecast**: Scroll down to see the 5-day forecast chart and today's hourly forecast
4. **Interactive Charts**: Hover over chart points to see detailed information

## Build Commands

```sh
# Install dependencies
npm install

# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```
