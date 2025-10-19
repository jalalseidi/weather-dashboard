<template>
  <div class="api-instructions" v-if="!isUsingRealData">
    <div class="instructions-card">
      <h3>🌍 Get Live Weather Data</h3>
      <p>Currently using demo data. To get real-time weather information:</p>
      
      <ol class="steps-list">
        <li>
          <strong>Get a free API key</strong> from 
          <a href="https://openweathermap.org/api" target="_blank" rel="noopener">OpenWeatherMap</a>
        </li>
        <li>
          <strong>Create an account</strong> (it's free and takes 30 seconds)
        </li>
        <li>
          <strong>Copy your API key</strong> from the dashboard
        </li>
        <li>
          <strong>Add it to your .env file:</strong>
          <div class="code-block">
            <code>VITE_OPENWEATHER_API_KEY=your_api_key_here</code>
          </div>
        </li>
        <li>
          <strong>Restart the development server</strong> and enjoy live data! 🎉
        </li>
      </ol>
      
      <div class="note">
        <p><strong>Note:</strong> The free tier includes 60 calls/minute and 1,000,000 calls/month - more than enough for development!</p>
      </div>
      
      <button @click="$emit('close')" class="close-btn">Got it!</button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ApiInstructions',
  props: {
    isUsingRealData: {
      type: Boolean,
      required: true
    }
  },
  emits: ['close']
}
</script>

<style scoped>
.api-instructions {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
}

.instructions-card {
  background: white;
  border-radius: 20px;
  padding: 30px;
  max-width: 600px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  position: relative;
}

.instructions-card h3 {
  margin: 0 0 15px 0;
  color: #2d3436;
  font-size: 1.5rem;
  text-align: center;
}

.instructions-card p {
  color: #636e72;
  margin-bottom: 20px;
  line-height: 1.6;
}

.steps-list {
  color: #2d3436;
  margin: 20px 0;
  padding-left: 0;
}

.steps-list li {
  margin: 15px 0;
  padding-left: 0;
  list-style: none;
  position: relative;
  line-height: 1.6;
  counter-increment: step-counter;
}

.steps-list {
  counter-reset: step-counter;
}

.steps-list li::before {
  content: counter(step-counter);
  position: absolute;
  left: -35px;
  top: 0;
  background: #74b9ff;
  color: white;
  width: 25px;
  height: 25px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 0.8rem;
}

.steps-list li {
  margin-left: 35px;
}

.steps-list a {
  color: #74b9ff;
  text-decoration: none;
  font-weight: 600;
}

.steps-list a:hover {
  text-decoration: underline;
}

.code-block {
  background: #f8f9fa;
  padding: 12px 16px;
  border-radius: 8px;
  margin: 10px 0;
  border-left: 4px solid #74b9ff;
}

.code-block code {
  font-family: 'Courier New', monospace;
  color: #2d3436;
  font-size: 0.9rem;
}

.note {
  background: #e8f4fd;
  padding: 15px;
  border-radius: 10px;
  border-left: 4px solid #74b9ff;
  margin: 20px 0;
}

.note p {
  margin: 0;
  color: #2d3436;
}

.close-btn {
  background: #74b9ff;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 25px;
  cursor: pointer;
  font-weight: 600;
  font-size: 1rem;
  display: block;
  margin: 20px auto 0;
  transition: transform 0.2s;
}

.close-btn:hover {
  transform: scale(1.05);
  background: #0984e3;
}

@media (max-width: 768px) {
  .instructions-card {
    padding: 20px;
    margin: 10px;
  }
  
  .instructions-card h3 {
    font-size: 1.3rem;
  }
  
  .steps-list li {
    margin-left: 30px;
  }
  
  .steps-list li::before {
    left: -30px;
    width: 22px;
    height: 22px;
  }
}
</style>
