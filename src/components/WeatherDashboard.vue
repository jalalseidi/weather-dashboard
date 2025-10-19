<template>
  <div class="weather-dashboard">
    <header class="dashboard-header">
      <h1>Weather Dashboard</h1>
      <div class="api-status" :class="{ 'api-active': isUsingRealData, 'api-mock': !isUsingRealData }">
        <div class="status-indicator"></div>
        <span v-if="isUsingRealData">Live Weather Data</span>
        <span v-else>Demo Mode - Add API Key for Live Data</span>
      </div>
      <div class="search-container">
        <div class="search-wrapper">
          <input
            v-model="searchCity"
            @keyup.enter="searchWeather"
            @input="onSearchInput"
            @focus="showSuggestions = true"
            @blur="hideSuggestions"
            placeholder="Enter city name..."
            class="search-input"
          />
          <button @click="searchWeather" class="search-btn">
            <Search :size="20" />
          </button>
          <button @click="getCurrentLocation" class="location-btn">
            <MapPin :size="20" />
          </button>
          
          <!-- City Suggestions Dropdown -->
          <div v-if="showSuggestions && citySuggestions.length > 0" class="suggestions-dropdown">
            <div
              v-for="(suggestion, index) in citySuggestions"
              :key="index"
              @mousedown="selectCity(suggestion)"
              class="suggestion-item"
            >
              <div class="city-info">
                <span class="city-name">{{ suggestion.name }}</span>
                <span class="city-details">{{ suggestion.state ? suggestion.state + ', ' : '' }}{{ getCountryName(suggestion.country) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>

    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Loading weather data...</p>
    </div>

    <div v-else-if="error" class="error">
      <AlertCircle :size="48" />
      <p>{{ error }}</p>
      <button @click="retryLastSearch" class="retry-btn">Try Again</button>
    </div>

    <div v-else-if="currentWeather" class="weather-content">
      <!-- Current Weather Card -->
      <div class="current-weather-card">
        <div class="current-weather-header">
          <h2>{{ currentWeather.name }}, {{ currentWeather.sys?.country }}</h2>
          <p class="weather-date">{{ formatDate(new Date()) }}</p>
        </div>
        
        <div class="current-weather-main">
          <div class="temperature-section">
            <div class="main-temp">{{ currentWeather.main.temp.toFixed(1) }}°C</div>
            <div class="weather-description">
              <p class="condition">{{ currentWeather.weather[0]?.main }}</p>
              <p class="description">{{ currentWeather.weather[0]?.description }}</p>
              <p class="feels-like">Feels like {{ currentWeather.main.feels_like.toFixed(1) }}°C</p>
            </div>
          </div>
          
          <div class="weather-icon">
            <div class="icon-placeholder">
              <Cloud :size="80" v-if="currentWeather.weather[0]?.main.includes('Cloud')" />
              <Sun :size="80" v-else-if="currentWeather.weather[0]?.main.includes('Clear')" />
              <CloudRain :size="80" v-else-if="currentWeather.weather[0]?.main.includes('Rain')" />
              <CloudSnow :size="80" v-else-if="currentWeather.weather[0]?.main.includes('Snow')" />
              <CloudDrizzle :size="80" v-else />
            </div>
          </div>
        </div>

        <!-- Weather Details -->
        <div class="weather-details">
          <div class="detail-item">
            <Droplets :size="20" />
            <span>{{ currentWeather.main.humidity }}%</span>
            <label>Humidity</label>
          </div>
          <div class="detail-item">
            <Wind :size="20" />
            <span>{{ Math.round(currentWeather.wind.speed * 3.6) }} km/h</span>
            <label>Wind Speed</label>
          </div>
          <div class="detail-item">
            <Gauge :size="20" />
            <span>{{ currentWeather.main.pressure }} hPa</span>
            <label>Pressure</label>
          </div>
          <div class="detail-item">
            <Eye :size="20" />
            <span>{{ Math.round(currentWeather.visibility / 1000) }} km</span>
            <label>Visibility</label>
          </div>
          <div class="detail-item">
            <Sunrise :size="20" />
            <span>{{ formatTime(currentWeather.sys.sunrise) }}</span>
            <label>Sunrise</label>
          </div>
          <div class="detail-item">
            <Sunset :size="20" />
            <span>{{ formatTime(currentWeather.sys.sunset) }}</span>
            <label>Sunset</label>
          </div>
          <div class="detail-item" v-if="uvIndex">
            <Sun :size="20" />
            <span>{{ uvIndex.value }}</span>
            <label>UV Index</label>
          </div>
          <div class="detail-item" v-if="airQuality">
            <Wind :size="20" />
            <span>{{ getAirQualityText(airQuality.list[0].main.aqi) }}</span>
            <label>Air Quality</label>
          </div>
        </div>

        <!-- Additional Weather Info -->
        <div class="additional-info">
          <div class="info-row">
            <span class="info-label">Min/Max Temperature:</span>
            <span class="info-value">{{ Math.round(currentWeather.main.temp_min) }}° / {{ Math.round(currentWeather.main.temp_max) }}°</span>
          </div>
          <div class="info-row" v-if="currentWeather.clouds">
            <span class="info-label">Cloud Cover:</span>
            <span class="info-value">{{ currentWeather.clouds.all }}%</span>
          </div>
          <div class="info-row" v-if="currentWeather.wind.deg">
            <span class="info-label">Wind Direction:</span>
            <span class="info-value">{{ getWindDirection(currentWeather.wind.deg) }} ({{ currentWeather.wind.deg }}°)</span>
          </div>
          <div class="info-row" v-if="currentWeather.main.sea_level">
            <span class="info-label">Sea Level Pressure:</span>
            <span class="info-value">{{ currentWeather.main.sea_level }} hPa</span>
          </div>
        </div>
      </div>

      <!-- Forecast Chart -->
      <div class="forecast-section">
        <h3>5-Day Forecast</h3>
        <div class="chart-container">
          <WeatherChart :forecast-data="forecastData" />
        </div>
      </div>

      <!-- Hourly Forecast -->
      <div class="hourly-forecast">
        <h3>Today's Forecast</h3>
        <div class="hourly-scroll">
          <div
            v-for="(hour, index) in todayForecast"
            :key="index"
            class="hourly-item"
          >
            <p class="hour-time">{{ formatTime(hour.dt) }}</p>
            <div class="hour-icon">
              <Cloud :size="24" v-if="hour.weather[0]?.main.includes('Cloud')" />
              <Sun :size="24" v-else-if="hour.weather[0]?.main.includes('Clear')" />
              <CloudRain :size="24" v-else-if="hour.weather[0]?.main.includes('Rain')" />
              <CloudSnow :size="24" v-else-if="hour.weather[0]?.main.includes('Snow')" />
              <CloudDrizzle :size="24" v-else />
            </div>
            <p class="hour-temp">{{ Math.round(hour.main.temp) }}°</p>
            <p class="hour-humidity">{{ hour.main.humidity }}%</p>
            <p class="hour-pop" v-if="hour.pop && hour.pop > 0.1">{{ Math.round(hour.pop * 100) }}%</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import {
  Search,
  MapPin,
  AlertCircle,
  Cloud,
  Sun,
  CloudRain,
  CloudSnow,
  CloudDrizzle,
  Droplets,
  Wind,
  Gauge,
  Eye,
  Sunrise,
  Sunset
} from 'lucide-vue-next'
import weatherService from '../services/weatherService.js'
import WeatherChart from './WeatherChart.vue'

export default {
  name: 'WeatherDashboard',
  components: {
    Search,
    MapPin,
    AlertCircle,
    Cloud,
    Sun,
    CloudRain,
    CloudSnow,
    CloudDrizzle,
    Droplets,
    Wind,
    Gauge,
    Eye,
    Sunrise,
    Sunset,
    WeatherChart
  },
  setup() {
    const currentWeather = ref(null)
    const forecastData = ref(null)
    const searchCity = ref('')
    const loading = ref(false)
    const error = ref('')
    const lastSearchCity = ref('London')
    const uvIndex = ref(null)
    const airQuality = ref(null)
    const citySuggestions = ref([])
    const showSuggestions = ref(false)
    const isUsingRealData = ref(false)
    const searchTimeout = ref(null)

    const todayForecast = computed(() => {
      if (!forecastData.value) return []
      const today = new Date().toDateString()
      return forecastData.value.list.filter(item => {
        return new Date(item.dt * 1000).toDateString() === today
      }).slice(0, 8)
    })

    const searchWeather = async () => {
      if (!searchCity.value.trim()) return
      showSuggestions.value = false
      await loadWeatherData(searchCity.value.trim())
    }

    const onSearchInput = async () => {
      const query = searchCity.value.trim()
      
      // Clear previous timeout
      if (searchTimeout.value) {
        clearTimeout(searchTimeout.value)
      }
      
      // Debounce the search
      searchTimeout.value = setTimeout(async () => {
        if (query.length >= 2) {
          try {
            const suggestions = await weatherService.getCitySuggestions(query)
            citySuggestions.value = suggestions
            showSuggestions.value = true
          } catch (err) {
            console.error('Failed to get city suggestions:', err)
            citySuggestions.value = []
          }
        } else {
          citySuggestions.value = []
          showSuggestions.value = false
        }
      }, 300)
    }

    const selectCity = (suggestion) => {
      searchCity.value = suggestion.name
      showSuggestions.value = false
      loadWeatherData(suggestion.name)
    }

    const hideSuggestions = () => {
      setTimeout(() => {
        showSuggestions.value = false
      }, 150) // Delay to allow click events on suggestions
    }

    const getCurrentLocation = () => {
      if (navigator.geolocation) {
        loading.value = true
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords
            try {
              const weather = await weatherService.getWeatherByCoords(latitude, longitude)
              currentWeather.value = weather
              lastSearchCity.value = weather.name
              await loadForecast(weather.name)
              error.value = ''
            } catch (err) {
              error.value = 'Failed to get weather for your location'
            } finally {
              loading.value = false
            }
          },
          () => {
            error.value = 'Location access denied'
            loading.value = false
          }
        )
      } else {
        error.value = 'Geolocation is not supported by this browser'
      }
    }

    const loadWeatherData = async (city) => {
      loading.value = true
      error.value = ''
      
      try {
        const weather = await weatherService.getCurrentWeather(city)
        currentWeather.value = weather
        lastSearchCity.value = city
        
        // Check if we're using real data (real API responses have more fields)
        isUsingRealData.value = !!(weather.coord && weather.dt && weather.timezone !== undefined)
        
        // Load additional data
        await Promise.all([
          loadForecast(city),
          loadAdditionalWeatherData(weather.coord?.lat, weather.coord?.lon)
        ])
        
        searchCity.value = ''
      } catch (err) {
        if (err.message.includes('not found') || err.message.includes('Invalid API key')) {
          error.value = err.message
        } else {
          error.value = `Failed to get weather data for ${city}`
        }
        isUsingRealData.value = false
      } finally {
        loading.value = false
      }
    }

    const loadAdditionalWeatherData = async (lat, lon) => {
      if (!lat || !lon) return
      
      try {
        const [uvData, airData] = await Promise.all([
          weatherService.getUVIndex(lat, lon),
          weatherService.getAirQuality(lat, lon)
        ])
        
        uvIndex.value = uvData
        airQuality.value = airData
      } catch (err) {
        console.warn('Failed to load additional weather data:', err)
      }
    }

    const loadForecast = async (city) => {
      try {
        const forecast = await weatherService.getWeatherForecast(city)
        forecastData.value = forecast
      } catch (err) {
        console.error('Failed to load forecast:', err)
      }
    }

    const retryLastSearch = () => {
      if (lastSearchCity.value) {
        loadWeatherData(lastSearchCity.value)
      }
    }

    const formatDate = (date) => {
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    }

    const formatTime = (timestamp) => {
      const date = new Date(timestamp * 1000)
      return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      })
    }

    const getWindDirection = (degrees) => {
      const directions = [
        'N', 'NNE', 'NE', 'ENE',
        'E', 'ESE', 'SE', 'SSE',
        'S', 'SSW', 'SW', 'WSW',
        'W', 'WNW', 'NW', 'NNW'
      ]
      const index = Math.round(degrees / 22.5) % 16
      return directions[index]
    }

    const getAirQualityText = (aqi) => {
      const qualityLevels = {
        1: 'Good',
        2: 'Fair', 
        3: 'Moderate',
        4: 'Poor',
        5: 'Very Poor'
      }
      return qualityLevels[aqi] || 'Unknown'
    }

    const getCountryName = (countryCode) => {
      const countryNames = {
        'US': 'United States', 'GB': 'United Kingdom', 'CA': 'Canada', 'AU': 'Australia',
        'DE': 'Germany', 'FR': 'France', 'IT': 'Italy', 'ES': 'Spain', 'NL': 'Netherlands',
        'JP': 'Japan', 'CN': 'China', 'IN': 'India', 'BR': 'Brazil', 'RU': 'Russia',
        'MX': 'Mexico', 'AR': 'Argentina', 'ZA': 'South Africa', 'EG': 'Egypt',
        'TR': 'Turkey', 'SA': 'Saudi Arabia', 'AE': 'UAE', 'TH': 'Thailand',
        'SG': 'Singapore', 'MY': 'Malaysia', 'ID': 'Indonesia', 'PH': 'Philippines',
        'VN': 'Vietnam', 'KR': 'South Korea', 'TW': 'Taiwan', 'HK': 'Hong Kong'
      }
      return countryNames[countryCode] || countryCode
    }

    onMounted(() => {
      loadWeatherData('London')
    })

    return {
      currentWeather,
      forecastData,
      searchCity,
      loading,
      error,
      todayForecast,
      uvIndex,
      airQuality,
      citySuggestions,
      showSuggestions,
      isUsingRealData,
      searchWeather,
      onSearchInput,
      selectCity,
      hideSuggestions,
      getCurrentLocation,
      retryLastSearch,
      formatDate,
      formatTime,
      getWindDirection,
      getAirQualityText,
      getCountryName
    }
  }
}
</script>

<style scoped>
.weather-dashboard {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: linear-gradient(135deg, #74b9ff 0%, #0984e3 100%);
  min-height: 100vh;
}

.dashboard-header {
  text-align: center;
  margin-bottom: 30px;
}

.api-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 15px;
  font-size: 0.9rem;
  font-weight: 500;
}

.api-status.api-active {
  color: #00b894;
}

.api-status.api-mock {
  color: #fdcb6e;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.api-active .status-indicator {
  background-color: #00b894;
}

.api-mock .status-indicator {
  background-color: #fdcb6e;
}

@keyframes pulse {
  0% { opacity: 1; }
  50% { opacity: 0.5; }
  100% { opacity: 1; }
}

.dashboard-header h1 {
  color: white;
  font-size: 2.5rem;
  margin-bottom: 20px;
  text-shadow: 0 2px 4px rgba(0,0,0,0.3);
}

.search-container {
  display: flex;
  justify-content: center;
  max-width: 500px;
  margin: 0 auto;
}

.search-wrapper {
  position: relative;
  display: flex;
  gap: 10px;
  flex: 1;
}

.search-input {
  flex: 1;
  padding: 12px 16px;
  border: none;
  border-radius: 25px;
  font-size: 1rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  outline: none;
}

.search-btn, .location-btn {
  padding: 12px;
  border: none;
  border-radius: 50%;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  transition: transform 0.2s;
}

.search-btn:hover, .location-btn:hover {
  transform: scale(1.05);
}

.suggestions-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 60px; /* Account for buttons */
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
  z-index: 1000;
  max-height: 300px;
  overflow-y: auto;
  margin-top: 5px;
}

.suggestion-item {
  padding: 12px 16px;
  cursor: pointer;
  border-bottom: 1px solid #f8f9fa;
  transition: background-color 0.2s;
}

.suggestion-item:last-child {
  border-bottom: none;
}

.suggestion-item:hover {
  background-color: #f8f9fa;
}

.city-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.city-name {
  font-weight: 600;
  color: #2d3436;
  font-size: 0.95rem;
}

.city-details {
  font-size: 0.8rem;
  color: #636e72;
}

.loading {
  text-align: center;
  padding: 50px 20px;
  color: white;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(255,255,255,0.3);
  border-top: 4px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error {
  text-align: center;
  padding: 50px 20px;
  color: white;
}

.retry-btn {
  margin-top: 15px;
  padding: 10px 20px;
  background: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-weight: bold;
}

.weather-content {
  display: grid;
  gap: 30px;
  grid-template-columns: 1fr;
}

.current-weather-card {
  background: rgba(255,255,255,0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.1);
}

.current-weather-header h2 {
  margin: 0 0 5px 0;
  font-size: 1.8rem;
  color: #2d3436;
}

.weather-date {
  color: #636e72;
  margin: 0;
}

.current-weather-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 30px 0;
}

.main-temp {
  font-size: 4rem;
  font-weight: bold;
  color: #2d3436;
  line-height: 1;
}

.weather-description .condition {
  font-size: 1.5rem;
  font-weight: 600;
  color: #2d3436;
  margin: 0 0 5px 0;
}

.weather-description .description {
  color: #636e72;
  margin: 0 0 10px 0;
  text-transform: capitalize;
}

.feels-like {
  color: #636e72;
  margin: 0;
}

.weather-icon {
  color: #74b9ff;
}

.weather-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 15px;
  padding-top: 30px;
  border-top: 1px solid #e9ecef;
}

.detail-item {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.detail-item span {
  font-weight: bold;
  font-size: 1.1rem;
  color: #2d3436;
}

.detail-item label {
  color: #636e72;
  font-size: 0.9rem;
}

.additional-info {
  margin-top: 25px;
  padding-top: 25px;
  border-top: 1px solid #e9ecef;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f8f9fa;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-weight: 500;
  color: #636e72;
  font-size: 0.95rem;
}

.info-value {
  font-weight: 600;
  color: #2d3436;
  font-size: 0.95rem;
}

.forecast-section, .hourly-forecast {
  background: rgba(255,255,255,0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.1);
}

.forecast-section h3, .hourly-forecast h3 {
  margin: 0 0 20px 0;
  color: #2d3436;
  font-size: 1.5rem;
}

.chart-container {
  height: 300px;
}

.hourly-scroll {
  display: flex;
  gap: 15px;
  overflow-x: auto;
  padding: 10px 0;
}

.hourly-item {
  text-align: center;
  padding: 15px 10px;
  background: #f8f9fa;
  border-radius: 15px;
  min-width: 80px;
  flex-shrink: 0;
}

.hour-time {
  font-size: 0.9rem;
  color: #636e72;
  margin: 0 0 10px 0;
}

.hour-icon {
  margin: 10px 0;
  color: #74b9ff;
}

.hour-temp {
  font-weight: bold;
  color: #2d3436;
  margin: 10px 0 5px 0;
  font-size: 1.1rem;
}

.hour-humidity {
  font-size: 0.8rem;
  color: #636e72;
  margin: 0;
}

.hour-pop {
  font-size: 0.75rem;
  color: #74b9ff;
  margin: 2px 0 0 0;
  font-weight: 500;
}

@media (max-width: 768px) {
  .weather-dashboard {
    padding: 15px;
  }
  
  .dashboard-header h1 {
    font-size: 2rem;
  }
  
  .current-weather-main {
    flex-direction: column;
    gap: 20px;
  }
  
  .main-temp {
    font-size: 3rem;
  }
  
  .weather-details {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
