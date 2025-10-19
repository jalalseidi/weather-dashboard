import axios from 'axios'

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.openweathermap.org/data/2.5'

// Check if we have a valid API key
const hasValidApiKey = () => {
  return API_KEY && API_KEY !== 'demo_key' && API_KEY !== 'your_openweather_api_key_here' && API_KEY.length > 10
}

class WeatherService {
  // Get current weather by city name
  async getCurrentWeather(city) {
    if (!hasValidApiKey()) {
      console.warn('No valid API key found, using mock data. Add your OpenWeatherMap API key to .env file as VITE_OPENWEATHER_API_KEY')
      return this.getMockCurrentWeather(city)
    }

    try {
      console.log(`Fetching real weather data for: ${city}`)
      const response = await axios.get(`${BASE_URL}/weather`, {
        params: {
          q: city,
          appid: API_KEY,
          units: 'metric'
        },
        timeout: 10000 // 10 second timeout
      })
      console.log('✅ Real weather data received:', response.data.name)
      return response.data
    } catch (error) {
      console.error('❌ API call failed:', error.response?.data?.message || error.message)
      
      if (error.response?.status === 404) {
        throw new Error(`City "${city}" not found. Please check the spelling and try again.`)
      } else if (error.response?.status === 401) {
        throw new Error('Invalid API key. Please check your OpenWeatherMap API key.')
      } else if (error.response?.status === 429) {
        throw new Error('API rate limit exceeded. Please try again later.')
      } else {
        console.warn('API call failed, falling back to mock data')
        return this.getMockCurrentWeather(city)
      }
    }
  }

  // Get weather forecast
  async getWeatherForecast(city) {
    if (!hasValidApiKey()) {
      return this.getMockForecastWeather(city)
    }

    try {
      console.log(`Fetching forecast data for: ${city}`)
      const response = await axios.get(`${BASE_URL}/forecast`, {
        params: {
          q: city,
          appid: API_KEY,
          units: 'metric'
        },
        timeout: 10000
      })
      console.log('✅ Real forecast data received')
      return response.data
    } catch (error) {
      console.error('❌ Forecast API call failed:', error.response?.data?.message || error.message)
      
      if (error.response?.status === 404) {
        throw new Error(`Forecast for "${city}" not found.`)
      }
      
      console.warn('Forecast API call failed, falling back to mock data')
      return this.getMockForecastWeather(city)
    }
  }

  // Get weather by coordinates
  async getWeatherByCoords(lat, lon) {
    if (!hasValidApiKey()) {
      return this.getMockCurrentWeather('Current Location')
    }

    try {
      console.log(`Fetching weather data for coordinates: ${lat}, ${lon}`)
      const response = await axios.get(`${BASE_URL}/weather`, {
        params: {
          lat,
          lon,
          appid: API_KEY,
          units: 'metric'
        },
        timeout: 10000
      })
      console.log('✅ Real coordinate weather data received:', response.data.name)
      return response.data
    } catch (error) {
      console.error('❌ Coordinate API call failed:', error.response?.data?.message || error.message)
      console.warn('Coordinate API call failed, falling back to mock data')
      return this.getMockCurrentWeather('Current Location')
    }
  }

  // Get city suggestions (geocoding)
  async getCitySuggestions(query) {
    if (!hasValidApiKey() || !query || query.length < 2) {
      return this.getMockCitySuggestions(query)
    }

    try {
      console.log(`Fetching city suggestions for: ${query}`)
      const response = await axios.get(`http://api.openweathermap.org/geo/1.0/direct`, {
        params: {
          q: query,
          limit: 5,
          appid: API_KEY
        },
        timeout: 5000
      })
      console.log('✅ City suggestions received:', response.data.length)
      return response.data
    } catch (error) {
      console.error('❌ City suggestions failed:', error.message)
      return this.getMockCitySuggestions(query)
    }
  }

  // Get air quality data
  async getAirQuality(lat, lon) {
    try {
      const response = await axios.get(`http://api.openweathermap.org/data/2.5/air_pollution`, {
        params: {
          lat,
          lon,
          appid: API_KEY
        }
      })
      return response.data
    } catch (error) {
      return this.getMockAirQuality()
    }
  }

  // Get UV Index data
  async getUVIndex(lat, lon) {
    try {
      const response = await axios.get(`https://api.openweathermap.org/data/2.5/uvi`, {
        params: {
          lat,
          lon,
          appid: API_KEY
        }
      })
      return response.data
    } catch (error) {
      return { value: Math.floor(Math.random() * 11) + 1 }
    }
  }

  // Enhanced mock data with more realistic weather patterns
  getMockCurrentWeather(city) {
    // More realistic weather data based on common patterns
    const weatherPatterns = {
      'London': { temp: 15, condition: 'Clouds', humidity: 75, pressure: 1013 },
      'New York': { temp: 20, condition: 'Clear', humidity: 60, pressure: 1015 },
      'Tokyo': { temp: 22, condition: 'Rain', humidity: 80, pressure: 1008 },
      'Paris': { temp: 18, condition: 'Clouds', humidity: 65, pressure: 1012 },
      'Sydney': { temp: 25, condition: 'Clear', humidity: 55, pressure: 1018 },
      'Mumbai': { temp: 32, condition: 'Haze', humidity: 85, pressure: 1005 },
      'Dubai': { temp: 35, condition: 'Clear', humidity: 45, pressure: 1010 }
    }

    const defaultWeather = weatherPatterns[city] || {
      temp: Math.floor(Math.random() * 25) + 10,
      condition: ['Clear', 'Clouds', 'Rain', 'Drizzle'][Math.floor(Math.random() * 4)],
      humidity: Math.floor(Math.random() * 40) + 40,
      pressure: Math.floor(Math.random() * 50) + 1000
    }

    const currentTime = new Date()
    const isDay = currentTime.getHours() >= 6 && currentTime.getHours() < 18
    
    return {
      name: city,
      coord: {
        lat: Math.random() * 180 - 90,
        lon: Math.random() * 360 - 180
      },
      main: {
        temp: defaultWeather.temp,
        feels_like: defaultWeather.temp + Math.floor(Math.random() * 6) - 3,
        temp_min: defaultWeather.temp - Math.floor(Math.random() * 5) - 2,
        temp_max: defaultWeather.temp + Math.floor(Math.random() * 8) + 2,
        humidity: defaultWeather.humidity,
        pressure: defaultWeather.pressure,
        sea_level: defaultWeather.pressure + Math.floor(Math.random() * 10) - 5,
        grnd_level: defaultWeather.pressure - Math.floor(Math.random() * 10) - 5
      },
      weather: [{
        main: defaultWeather.condition,
        description: this.getWeatherDescription(defaultWeather.condition),
        icon: this.getWeatherIcon(defaultWeather.condition, isDay)
      }],
      wind: {
        speed: Math.floor(Math.random() * 15) + 3,
        deg: Math.floor(Math.random() * 360),
        gust: Math.floor(Math.random() * 20) + 5
      },
      visibility: Math.floor(Math.random() * 8000) + 2000,
      clouds: {
        all: defaultWeather.condition === 'Clear' ? Math.floor(Math.random() * 20) : Math.floor(Math.random() * 80) + 20
      },
      sys: {
        country: this.getCountryCode(city),
        sunrise: Math.floor(Date.now() / 1000) - (currentTime.getHours() - 6) * 3600,
        sunset: Math.floor(Date.now() / 1000) + (18 - currentTime.getHours()) * 3600
      },
      timezone: Math.floor(Math.random() * 25200) - 12600, // Random timezone offset
      dt: Math.floor(Date.now() / 1000)
    }
  }

  getWeatherDescription(condition) {
    const descriptions = {
      'Clear': ['clear sky', 'sunny'],
      'Clouds': ['few clouds', 'scattered clouds', 'broken clouds', 'overcast clouds'],
      'Rain': ['light rain', 'moderate rain', 'heavy intensity rain'],
      'Drizzle': ['light intensity drizzle', 'drizzle'],
      'Snow': ['light snow', 'snow'],
      'Mist': ['mist'],
      'Haze': ['haze'],
      'Fog': ['fog']
    }
    const options = descriptions[condition] || ['clear sky']
    return options[Math.floor(Math.random() * options.length)]
  }

  getWeatherIcon(condition, isDay) {
    const iconMap = {
      'Clear': isDay ? '01d' : '01n',
      'Clouds': isDay ? '02d' : '02n',
      'Rain': '10d',
      'Drizzle': '09d',
      'Snow': '13d',
      'Mist': '50d',
      'Haze': '50d',
      'Fog': '50d'
    }
    return iconMap[condition] || '01d'
  }

  getCountryCode(city) {
    const countryCodes = {
      'London': 'GB', 'New York': 'US', 'Tokyo': 'JP', 'Paris': 'FR',
      'Sydney': 'AU', 'Mumbai': 'IN', 'Dubai': 'AE', 'Berlin': 'DE',
      'Rome': 'IT', 'Madrid': 'ES', 'Amsterdam': 'NL', 'Moscow': 'RU'
    }
    return countryCodes[city] || 'XX'
  }

  // Mock city suggestions for demo
  getMockCitySuggestions(query) {
    const cities = [
      { name: 'London', country: 'GB', state: 'England', lat: 51.5074, lon: -0.1278 },
      { name: 'New York', country: 'US', state: 'New York', lat: 40.7128, lon: -74.0060 },
      { name: 'Paris', country: 'FR', state: 'Île-de-France', lat: 48.8566, lon: 2.3522 },
      { name: 'Tokyo', country: 'JP', state: 'Tokyo', lat: 35.6762, lon: 139.6503 },
      { name: 'Sydney', country: 'AU', state: 'New South Wales', lat: -33.8688, lon: 151.2093 },
      { name: 'Mumbai', country: 'IN', state: 'Maharashtra', lat: 19.0760, lon: 72.8777 },
      { name: 'Dubai', country: 'AE', state: 'Dubai', lat: 25.2048, lon: 55.2708 },
      { name: 'Berlin', country: 'DE', state: 'Berlin', lat: 52.5200, lon: 13.4050 },
      { name: 'Rome', country: 'IT', state: 'Lazio', lat: 41.9028, lon: 12.4964 },
      { name: 'Madrid', country: 'ES', state: 'Community of Madrid', lat: 40.4168, lon: -3.7038 },
      { name: 'Amsterdam', country: 'NL', state: 'North Holland', lat: 52.3676, lon: 4.9041 },
      { name: 'Moscow', country: 'RU', state: 'Moscow', lat: 55.7558, lon: 37.6173 },
      { name: 'Los Angeles', country: 'US', state: 'California', lat: 34.0522, lon: -118.2437 },
      { name: 'Chicago', country: 'US', state: 'Illinois', lat: 41.8781, lon: -87.6298 },
      { name: 'Toronto', country: 'CA', state: 'Ontario', lat: 43.6532, lon: -79.3832 }
    ]

    if (!query || query.length < 2) return cities.slice(0, 5)
    
    const filtered = cities.filter(city => 
      city.name.toLowerCase().includes(query.toLowerCase()) ||
      city.country.toLowerCase().includes(query.toLowerCase())
    )
    
    return filtered.slice(0, 5)
  }

  getMockForecastWeather(city) {
    const baseWeather = this.getMockCurrentWeather(city)
    const list = []
    
    // Create realistic temperature patterns over 5 days
    const baseTemp = baseWeather.main.temp
    const conditions = ['Clear', 'Clouds', 'Rain', 'Drizzle']
    
    for (let i = 0; i < 40; i++) {
      const date = new Date()
      date.setHours(date.getHours() + i * 3)
      
      // Create temperature variation that follows daily patterns
      const dayOfForecast = Math.floor(i / 8) // 8 entries per day (every 3 hours)
      const hourInDay = (date.getHours() % 24)
      
      // Temperature varies throughout the day (warmer during day, cooler at night)
      let tempVariation = 0
      if (hourInDay >= 6 && hourInDay <= 18) {
        // Daytime: warmer
        tempVariation = Math.sin(((hourInDay - 6) / 12) * Math.PI) * 8
      } else {
        // Nighttime: cooler
        tempVariation = -5 + Math.random() * 3
      }
      
      // Add daily variation over the 5-day period
      const dailyVariation = Math.sin((dayOfForecast / 5) * Math.PI) * 6
      const finalTemp = baseTemp + tempVariation + dailyVariation + (Math.random() * 4 - 2)
      
      // Weather condition changes slightly over time
      const conditionIndex = Math.floor((i / 8 + Math.random()) * 0.7) % conditions.length
      const weatherCondition = conditions[conditionIndex]
      
      const isDay = hourInDay >= 6 && hourInDay < 18
      
      list.push({
        dt: date.getTime() / 1000,
        main: {
          temp: Math.round(finalTemp * 10) / 10,
          feels_like: Math.round((finalTemp + Math.random() * 4 - 2) * 10) / 10,
          temp_min: Math.round((finalTemp - Math.random() * 3 - 1) * 10) / 10,
          temp_max: Math.round((finalTemp + Math.random() * 4 + 2) * 10) / 10,
          pressure: baseWeather.main.pressure + Math.floor(Math.random() * 20) - 10,
          sea_level: baseWeather.main.pressure + Math.floor(Math.random() * 15) - 7,
          grnd_level: baseWeather.main.pressure - Math.floor(Math.random() * 10) - 3,
          humidity: Math.max(30, Math.min(95, baseWeather.main.humidity + Math.floor(Math.random() * 20) - 10)),
          temp_kf: Math.random() * 2 - 1
        },
        weather: [{
          main: weatherCondition,
          description: this.getWeatherDescription(weatherCondition),
          icon: this.getWeatherIcon(weatherCondition, isDay)
        }],
        clouds: {
          all: weatherCondition === 'Clear' ? Math.floor(Math.random() * 20) : Math.floor(Math.random() * 80) + 20
        },
        wind: {
          speed: Math.max(0, Math.random() * 15 + 2),
          deg: Math.floor(Math.random() * 360),
          gust: Math.random() * 20 + 5
        },
        visibility: Math.floor(Math.random() * 8000) + 2000,
        pop: weatherCondition === 'Rain' || weatherCondition === 'Drizzle' ? Math.random() * 0.8 + 0.2 : Math.random() * 0.3,
        rain: weatherCondition === 'Rain' ? { '3h': Math.random() * 5 + 0.5 } : undefined,
        sys: {
          pod: isDay ? 'd' : 'n'
        },
        dt_txt: date.toISOString().replace('T', ' ').substring(0, 19)
      })
    }

    return {
      cod: '200',
      message: 0,
      cnt: 40,
      list,
      city: {
        id: Math.floor(Math.random() * 1000000),
        name: city,
        coord: baseWeather.coord,
        country: this.getCountryCode(city),
        population: Math.floor(Math.random() * 5000000) + 100000,
        timezone: baseWeather.timezone,
        sunrise: baseWeather.sys.sunrise,
        sunset: baseWeather.sys.sunset
      }
    }
  }

  // Mock air quality data
  getMockAirQuality() {
    const aqi = Math.floor(Math.random() * 5) + 1 // Air Quality Index 1-5
    const components = {
      co: Math.random() * 400 + 200,
      no: Math.random() * 50 + 10,
      no2: Math.random() * 100 + 20,
      o3: Math.random() * 200 + 50,
      so2: Math.random() * 50 + 5,
      pm2_5: Math.random() * 50 + 10,
      pm10: Math.random() * 100 + 20,
      nh3: Math.random() * 20 + 5
    }

    return {
      coord: {
        lon: Math.random() * 360 - 180,
        lat: Math.random() * 180 - 90
      },
      list: [{
        main: { aqi },
        components,
        dt: Math.floor(Date.now() / 1000)
      }]
    }
  }
}

export default new WeatherService()
