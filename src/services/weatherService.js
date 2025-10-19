import axios from 'axios'

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY || 'demo_key'
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.openweathermap.org/data/2.5'

class WeatherService {
  // Get current weather by city name
  async getCurrentWeather(city) {
    try {
      const response = await axios.get(`${BASE_URL}/weather`, {
        params: {
          q: city,
          appid: API_KEY,
          units: 'metric'
        }
      })
      return response.data
    } catch (error) {
      // Return mock data for demo purposes
      return this.getMockCurrentWeather(city)
    }
  }

  // Get weather forecast
  async getWeatherForecast(city) {
    try {
      const response = await axios.get(`${BASE_URL}/forecast`, {
        params: {
          q: city,
          appid: API_KEY,
          units: 'metric'
        }
      })
      return response.data
    } catch (error) {
      // Return mock data for demo purposes
      return this.getMockForecastWeather(city)
    }
  }

  // Get weather by coordinates
  async getWeatherByCoords(lat, lon) {
    try {
      const response = await axios.get(`${BASE_URL}/weather`, {
        params: {
          lat,
          lon,
          appid: API_KEY,
          units: 'metric'
        }
      })
      return response.data
    } catch (error) {
      return this.getMockCurrentWeather('Current Location')
    }
  }

  // Mock data for demo purposes
  getMockCurrentWeather(city) {
    const temps = [22, 25, 18, 28, 15, 20, 24]
    const conditions = ['sunny', 'cloudy', 'rainy', 'partly-cloudy', 'snowy']
    const randomTemp = temps[Math.floor(Math.random() * temps.length)]
    const randomCondition = conditions[Math.floor(Math.random() * conditions.length)]

    return {
      name: city,
      main: {
        temp: randomTemp,
        feels_like: randomTemp + Math.floor(Math.random() * 5) - 2,
        humidity: Math.floor(Math.random() * 40) + 40,
        pressure: Math.floor(Math.random() * 50) + 1000
      },
      weather: [{
        main: randomCondition.charAt(0).toUpperCase() + randomCondition.slice(1),
        description: randomCondition.replace('-', ' '),
        icon: '01d'
      }],
      wind: {
        speed: Math.floor(Math.random() * 15) + 5
      },
      sys: {
        country: 'XX',
        sunrise: Date.now() / 1000 - 3600,
        sunset: Date.now() / 1000 + 3600
      }
    }
  }

  getMockForecastWeather(city) {
    const list = []
    for (let i = 0; i < 40; i++) {
      const date = new Date()
      date.setHours(date.getHours() + i * 3)
      
      list.push({
        dt: date.getTime() / 1000,
        main: {
          temp: Math.floor(Math.random() * 20) + 10,
          humidity: Math.floor(Math.random() * 40) + 40
        },
        weather: [{
          main: 'Clear',
          description: 'clear sky',
          icon: '01d'
        }],
        wind: {
          speed: Math.floor(Math.random() * 10) + 3
        }
      })
    }

    return {
      city: { name: city, country: 'XX' },
      list
    }
  }
}

export default new WeatherService()
