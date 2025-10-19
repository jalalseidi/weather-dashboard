<template>
  <div class="chart-wrapper">
    <canvas ref="chartCanvas"></canvas>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

export default {
  name: 'WeatherChart',
  props: {
    forecastData: {
      type: Object,
      default: null
    }
  },
  setup(props) {
    const chartCanvas = ref(null)
    let chartInstance = null

    const createChart = () => {
      if (!props.forecastData || !chartCanvas.value) return

      // Destroy existing chart
      if (chartInstance) {
        chartInstance.destroy()
      }

      const ctx = chartCanvas.value.getContext('2d')
      
      // Process forecast data for chart
      const dailyData = processForecastData(props.forecastData)
      
      chartInstance = new ChartJS(ctx, {
        type: 'line',
        data: {
          labels: dailyData.labels,
          datasets: [
            {
              label: 'Temperature (°C)',
              data: dailyData.temperatures,
              borderColor: '#74b9ff',
              backgroundColor: 'rgba(116, 185, 255, 0.1)',
              borderWidth: 3,
              fill: true,
              tension: 0.4,
              pointBackgroundColor: '#74b9ff',
              pointBorderColor: '#ffffff',
              pointBorderWidth: 2,
              pointRadius: 6,
              pointHoverRadius: 8
            },
            {
              label: 'Humidity (%)',
              data: dailyData.humidity,
              borderColor: '#00b894',
              backgroundColor: 'rgba(0, 184, 148, 0.1)',
              borderWidth: 2,
              fill: false,
              tension: 0.4,
              pointBackgroundColor: '#00b894',
              pointBorderColor: '#ffffff',
              pointBorderWidth: 2,
              pointRadius: 4,
              pointHoverRadius: 6,
              yAxisID: 'y1'
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              labels: {
                usePointStyle: true,
                padding: 20,
                font: {
                  size: 12,
                  weight: '500'
                }
              }
            },
            tooltip: {
              mode: 'index',
              intersect: false,
              backgroundColor: 'rgba(45, 52, 54, 0.9)',
              titleColor: '#ffffff',
              bodyColor: '#ffffff',
              borderColor: '#74b9ff',
              borderWidth: 1,
              cornerRadius: 8,
              displayColors: true,
              callbacks: {
                label: function(context) {
                  const label = context.dataset.label || ''
                  const value = context.parsed.y
                  if (label.includes('Temperature')) {
                    return `${label}: ${value}°C`
                  } else if (label.includes('Humidity')) {
                    return `${label}: ${value}%`
                  }
                  return `${label}: ${value}`
                }
              }
            }
          },
          scales: {
            x: {
              grid: {
                display: false
              },
              ticks: {
                font: {
                  size: 11
                },
                color: '#636e72'
              }
            },
            y: {
              type: 'linear',
              display: true,
              position: 'left',
              grid: {
                color: 'rgba(99, 110, 114, 0.1)'
              },
              ticks: {
                font: {
                  size: 11
                },
                color: '#636e72',
                callback: function(value) {
                  return value + '°C'
                }
              },
              title: {
                display: true,
                text: 'Temperature (°C)',
                color: '#636e72',
                font: {
                  size: 12,
                  weight: '500'
                }
              }
            },
            y1: {
              type: 'linear',
              display: true,
              position: 'right',
              grid: {
                drawOnChartArea: false
              },
              ticks: {
                font: {
                  size: 11
                },
                color: '#636e72',
                callback: function(value) {
                  return value + '%'
                }
              },
              title: {
                display: true,
                text: 'Humidity (%)',
                color: '#636e72',
                font: {
                  size: 12,
                  weight: '500'
                }
              }
            }
          },
          interaction: {
            mode: 'nearest',
            axis: 'x',
            intersect: false
          },
          elements: {
            line: {
              capBezierPoints: false
            }
          }
        }
      })
    }

    const processForecastData = (forecastData) => {
      if (!forecastData || !forecastData.list) return { labels: [], temperatures: [], humidity: [] }

      // Group by day and get daily averages
      const dailyGroups = {}
      
      forecastData.list.forEach(item => {
        const date = new Date(item.dt * 1000)
        const dayKey = date.toDateString()
        
        if (!dailyGroups[dayKey]) {
          dailyGroups[dayKey] = {
            temps: [],
            humidity: [],
            date: date
          }
        }
        
        dailyGroups[dayKey].temps.push(item.main.temp)
        dailyGroups[dayKey].humidity.push(item.main.humidity)
      })

      // Calculate averages and create chart data
      const labels = []
      const temperatures = []
      const humidity = []

      Object.values(dailyGroups).slice(0, 5).forEach(group => {
        // Format date for label
        const label = group.date.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric'
        })
        labels.push(label)
        
        // Calculate averages
        const avgTemp = group.temps.reduce((sum, temp) => sum + temp, 0) / group.temps.length
        const avgHumidity = group.humidity.reduce((sum, hum) => sum + hum, 0) / group.humidity.length
        
        temperatures.push(Math.round(avgTemp))
        humidity.push(Math.round(avgHumidity))
      })

      return { labels, temperatures, humidity }
    }

    onMounted(() => {
      createChart()
    })

    watch(() => props.forecastData, () => {
      createChart()
    })

    return {
      chartCanvas
    }
  }
}
</script>

<style scoped>
.chart-wrapper {
  position: relative;
  height: 100%;
  width: 100%;
}

canvas {
  max-width: 100%;
  height: auto;
}
</style>
