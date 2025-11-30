// DOM Elements
const themeToggle = document.getElementById('theme-toggle');
const citySearch = document.getElementById('city-search');
const locateBtn = document.getElementById('locate-btn');
const showFavoritesBtn = document.getElementById('show-favorites-btn');
const favoritesModal = document.getElementById('favorites-modal');
const closeFavoritesBtn = document.getElementById('close-favorites');
const favoritesListEl = document.getElementById('favorites-list');
const favoriteBtn = document.getElementById('favorite-btn');
const weatherBg = document.getElementById('weather-bg');

const cityNameEl = document.getElementById('city-name');
const locationDetailsEl = document.getElementById('location-details');
const currentDateEl = document.getElementById('current-date');
const currentTempEl = document.getElementById('current-temp');
const weatherDescEl = document.getElementById('weather-desc');
const windSpeedEl = document.getElementById('wind-speed');
const humidityEl = document.getElementById('humidity');
const visibilityEl = document.getElementById('visibility');
const uvIndexEl = document.getElementById('uv-index');
const aqiValueEl = document.getElementById('aqi-value');
const aqiStatusEl = document.getElementById('aqi-status');
const sunriseTimeEl = document.getElementById('sunrise-time');
const sunsetTimeEl = document.getElementById('sunset-time');
const alertsContainer = document.getElementById('alerts-container');

const hourlyForecastEl = document.getElementById('hourly-forecast');
const weeklyForecastEl = document.getElementById('weekly-forecast');

// State
let isDarkMode = localStorage.getItem('theme') === 'dark';
let currentPlace = null; // { name, lat, lon, admin1, admin2, country }
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

// Initialize Theme
if (isDarkMode) {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeToggle.innerHTML = '<i class="ph ph-sun"></i>';
}

// Theme Toggle
themeToggle.addEventListener('click', () => {
    isDarkMode = !isDarkMode;
    document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
    themeToggle.innerHTML = isDarkMode ? '<i class="ph ph-sun"></i>' : '<i class="ph ph-moon"></i>';
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
});

// Helper: Format Date
function formatDate(date) {
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// Helper: Format Time
function formatTime(isoString) {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

// Helper: Get Day Name
function getDayName(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'long' });
}

// Helper: AQI Status
function getAQIStatus(aqi) {
    if (aqi <= 50) return { text: 'Good', color: 'var(--aqi-good)' };
    if (aqi <= 100) return { text: 'Moderate', color: 'var(--aqi-moderate)' };
    if (aqi <= 150) return { text: 'Unhealthy for Sensitive', color: 'var(--aqi-unhealthy-sensitive)' };
    if (aqi <= 200) return { text: 'Unhealthy', color: 'var(--aqi-unhealthy)' };
    if (aqi <= 300) return { text: 'Very Unhealthy', color: 'var(--aqi-very-unhealthy)' };
    return { text: 'Hazardous', color: 'var(--aqi-hazardous)' };
}

// Helper: WMO Weather Code
function getWeatherInfo(code) {
    const codes = {
        0: { desc: 'Clear sky', icon: 'ph-sun' },
        1: { desc: 'Mainly clear', icon: 'ph-sun-dim' },
        2: { desc: 'Partly cloudy', icon: 'ph-cloud-sun' },
        3: { desc: 'Overcast', icon: 'ph-cloud' },
        45: { desc: 'Fog', icon: 'ph-cloud-fog' },
        48: { desc: 'Depositing rime fog', icon: 'ph-cloud-fog' },
        51: { desc: 'Light drizzle', icon: 'ph-cloud-rain' },
        53: { desc: 'Moderate drizzle', icon: 'ph-cloud-rain' },
        55: { desc: 'Dense drizzle', icon: 'ph-cloud-rain' },
        61: { desc: 'Slight rain', icon: 'ph-cloud-rain' },
        63: { desc: 'Moderate rain', icon: 'ph-cloud-rain' },
        65: { desc: 'Heavy rain', icon: 'ph-cloud-rain' },
        71: { desc: 'Slight snow', icon: 'ph-snowflake' },
        73: { desc: 'Moderate snow', icon: 'ph-snowflake' },
        75: { desc: 'Heavy snow', icon: 'ph-snowflake' },
        95: { desc: 'Thunderstorm', icon: 'ph-cloud-lightning' },
        96: { desc: 'Thunderstorm with hail', icon: 'ph-cloud-lightning' },
        99: { desc: 'Thunderstorm with hail', icon: 'ph-cloud-lightning' },
    };
    return codes[code] || { desc: 'Unknown', icon: 'ph-question' };
}

// Dynamic Background Logic
function updateBackground(code, isDay) {
    weatherBg.className = 'weather-bg'; // Reset
    weatherBg.innerHTML = ''; // Clear animations

    // Determine State
    let state = 'clear-day';
    if (!isDay) state = 'clear-night';

    // Map Codes
    if (code === 0 || code === 1) {
        state = isDay ? 'clear-day' : 'clear-night';
    } else if (code === 2 || code === 3) {
        state = 'cloudy';
    } else if ([45, 48].includes(code)) {
        state = 'fog';
    } else if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
        state = 'rain';
    } else if ([71, 73, 75, 77, 85, 86].includes(code)) {
        state = 'snow';
    } else if ([95, 96, 99].includes(code)) {
        state = 'storm';
    }

    weatherBg.classList.add(state);
    createAnimations(state);
}

// Expose for testing
window.updateBackground = updateBackground;

function createAnimations(state) {
    if (state === 'clear-day') {
        const sun = document.createElement('div');
        sun.className = 'sun';
        weatherBg.appendChild(sun);
    } else if (state === 'clear-night') {
        const moon = document.createElement('div');
        moon.className = 'moon';
        weatherBg.appendChild(moon);
        for (let i = 0; i < 50; i++) {
            const star = document.createElement('div');
            star.className = 'star';
            star.style.top = Math.random() * 100 + '%';
            star.style.left = Math.random() * 100 + '%';
            star.style.width = Math.random() * 3 + 'px';
            star.style.height = star.style.width;
            star.style.animationDelay = Math.random() * 2 + 's';
            weatherBg.appendChild(star);
        }
    } else if (state === 'cloudy') {
        for (let i = 0; i < 6; i++) {
            const cloud = document.createElement('div');
            cloud.className = 'cloud';
            cloud.style.top = Math.random() * 50 + '%';
            cloud.style.width = (100 + Math.random() * 200) + 'px';
            cloud.style.height = (40 + Math.random() * 60) + 'px';
            cloud.style.left = -300 + 'px';
            cloud.style.animationDuration = (20 + Math.random() * 40) + 's';
            cloud.style.animationDelay = -Math.random() * 20 + 's'; // Start immediately
            weatherBg.appendChild(cloud);
        }
    } else if (state === 'rain' || state === 'storm') {
        for (let i = 0; i < 100; i++) {
            const drop = document.createElement('div');
            drop.className = 'rain-drop';
            drop.style.left = Math.random() * 100 + '%';
            drop.style.animationDuration = (0.5 + Math.random() * 0.5) + 's';
            drop.style.animationDelay = Math.random() * 2 + 's';
            weatherBg.appendChild(drop);
        }
        if (state === 'storm') {
            const lightning = document.createElement('div');
            lightning.className = 'lightning';
            weatherBg.appendChild(lightning);
            // Add some dark clouds too
            for (let i = 0; i < 5; i++) {
                const cloud = document.createElement('div');
                cloud.className = 'cloud';
                cloud.style.background = 'rgba(50, 50, 50, 0.6)';
                cloud.style.top = Math.random() * 30 + '%';
                cloud.style.width = (150 + Math.random() * 200) + 'px';
                cloud.style.height = (60 + Math.random() * 60) + 'px';
                cloud.style.animationDuration = (15 + Math.random() * 20) + 's';
                weatherBg.appendChild(cloud);
            }
        }
    } else if (state === 'snow') {
        for (let i = 0; i < 50; i++) {
            const flake = document.createElement('div');
            flake.className = 'snowflake';
            flake.style.left = Math.random() * 100 + '%';
            flake.style.width = (5 + Math.random() * 5) + 'px';
            flake.style.height = flake.style.width;
            flake.style.animationDuration = (3 + Math.random() * 5) + 's';
            flake.style.animationDelay = Math.random() * 5 + 's';
            weatherBg.appendChild(flake);
        }
    } else if (state === 'fog') {
        const fog = document.createElement('div');
        fog.className = 'fog-layer';
        weatherBg.appendChild(fog);
    }
}

// Fetch Weather Data
async function fetchWeather(lat, lon, placeDetails) {
    try {
        currentPlace = { lat, lon, ...placeDetails };
        updateLocationUI(placeDetails);
        checkFavoriteStatus();

        // Fetch Weather + Sun Times
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,visibility,is_day&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto`;

        // Fetch AQI
        const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi`;

        const [weatherRes, aqiRes] = await Promise.all([
            fetch(weatherUrl),
            fetch(aqiUrl)
        ]);

        const weatherData = await weatherRes.json();
        const aqiData = await aqiRes.json();

        updateCurrentWeather(weatherData.current, weatherData.daily);
        updateAQI(aqiData.current);
        updateHourlyForecast(weatherData.hourly);
        updateWeeklyForecast(weatherData.daily);
        generateAlerts(weatherData.current, aqiData.current, weatherData.daily);

        // Update Background
        updateBackground(weatherData.current.weather_code, weatherData.current.is_day);

    } catch (error) {
        console.error('Error fetching data:', error);
        alert('Failed to fetch weather data.');
    }
}

function updateLocationUI(details) {
    cityNameEl.textContent = details.name;

    // Construct hierarchy string: Village, District, State
    const parts = [];
    if (details.admin2) parts.push(details.admin2); // District
    if (details.admin1) parts.push(details.admin1); // State
    if (details.country) parts.push(details.country);

    locationDetailsEl.textContent = parts.join(', ');
    currentDateEl.textContent = formatDate(new Date());
}

function updateCurrentWeather(current, daily) {
    currentTempEl.textContent = Math.round(current.temperature_2m);
    windSpeedEl.textContent = `${current.wind_speed_10m} km/h`;
    humidityEl.textContent = `${current.relative_humidity_2m}%`;

    const visKm = (current.visibility / 1000).toFixed(1);
    visibilityEl.textContent = `${visKm} km`;

    // UV Index from daily max of today
    const uvMax = daily.uv_index_max[0];
    uvIndexEl.textContent = uvMax;

    const info = getWeatherInfo(current.weather_code);
    weatherDescEl.textContent = info.desc;

    // Sun Times
    sunriseTimeEl.textContent = formatTime(daily.sunrise[0]);
    sunsetTimeEl.textContent = formatTime(daily.sunset[0]);
}

function updateAQI(current) {
    if (!current) {
        aqiValueEl.textContent = 'N/A';
        aqiStatusEl.textContent = '--';
        return;
    }
    const aqi = current.us_aqi;
    const status = getAQIStatus(aqi);

    aqiValueEl.textContent = aqi;
    aqiStatusEl.textContent = status.text;
    aqiStatusEl.style.backgroundColor = status.color;
    aqiStatusEl.style.color = '#000'; // Ensure readability on colored badges
}

function updateHourlyForecast(hourly) {
    hourlyForecastEl.innerHTML = '';
    const currentHour = new Date().getHours();

    // Show next 24 hours
    for (let i = 0; i < 24; i++) {
        const index = currentHour + i;
        if (index >= hourly.time.length) break;

        const timeStr = hourly.time[index];
        const date = new Date(timeStr);
        const hour = date.getHours();
        const temp = Math.round(hourly.temperature_2m[index]);
        const code = hourly.weather_code[index];
        const info = getWeatherInfo(code);

        const card = document.createElement('div');
        card.className = 'hourly-card';
        card.innerHTML = `
            <span class="hourly-time">${hour}:00</span>
            <i class="ph ${info.icon} hourly-icon"></i>
            <span class="hourly-temp">${temp}°</span>
        `;
        hourlyForecastEl.appendChild(card);
    }
}

function updateWeeklyForecast(daily) {
    weeklyForecastEl.innerHTML = '';

    for (let i = 0; i < 7; i++) {
        const dateStr = daily.time[i];
        const maxTemp = Math.round(daily.temperature_2m_max[i]);
        const minTemp = Math.round(daily.temperature_2m_min[i]);
        const code = daily.weather_code[i];
        const info = getWeatherInfo(code);
        const dayName = i === 0 ? 'Today' : getDayName(dateStr);

        const item = document.createElement('div');
        item.className = 'weekly-item';
        item.innerHTML = `
            <span class="day-name">${dayName}</span>
            <div class="day-icon">
                <i class="ph ${info.icon}"></i>
            </div>
            <div class="day-temp">
                <span>${maxTemp}°</span>
                <span class="min-temp">${minTemp}°</span>
            </div>
        `;
        weeklyForecastEl.appendChild(item);
    }
}

function generateAlerts(current, aqi, daily) {
    alertsContainer.innerHTML = '';
    alertsContainer.style.display = 'none';
    const alerts = [];

    // Weather Code Alerts (Storms, Snow)
    if (current.weather_code >= 95) alerts.push({ text: 'Thunderstorm Alert', icon: 'ph-lightning' });
    else if (current.weather_code >= 61 && current.weather_code <= 65) alerts.push({ text: 'Rain Alert', icon: 'ph-umbrella' });

    // AQI Alert
    if (aqi && aqi.us_aqi > 150) alerts.push({ text: 'Poor Air Quality', icon: 'ph-mask-happy' });

    // UV Alert
    if (daily.uv_index_max[0] >= 8) alerts.push({ text: 'High UV Index', icon: 'ph-sun' });

    if (alerts.length > 0) {
        alertsContainer.style.display = 'flex';
        alerts.forEach(alert => {
            const badge = document.createElement('div');
            badge.className = 'alert-badge';
            badge.innerHTML = `<i class="ph ${alert.icon}"></i> ${alert.text}`;
            alertsContainer.appendChild(badge);
        });
    }
}

// Search Logic
citySearch.addEventListener('keypress', async (e) => {
    if (e.key === 'Enter') {
        const query = citySearch.value.trim();
        if (!query) return;

        try {
            // Search with count=10 to get better matches
            const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=1&language=en&format=json`);
            const data = await response.json();

            if (data.results && data.results.length > 0) {
                const result = data.results[0];
                const details = {
                    name: result.name,
                    admin1: result.admin1, // State
                    admin2: result.admin2, // District
                    country: result.country
                };
                fetchWeather(result.latitude, result.longitude, details);
                citySearch.value = ''; // Clear input
            } else {
                alert('Location not found.');
            }
        } catch (error) {
            console.error('Error searching:', error);
        }
    }
});

// Geolocation
locateBtn.addEventListener('click', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async position => {
            const { latitude, longitude } = position.coords;
            try {
                const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
                const data = await res.json();
                const details = {
                    name: data.city || data.locality || "My Location",
                    admin1: data.principalSubdivision,
                    admin2: data.locality, // Approximate
                    country: data.countryName
                };
                fetchWeather(latitude, longitude, details);
            } catch (e) {
                fetchWeather(latitude, longitude, { name: "My Location", country: "" });
            }
        }, () => {
            alert('Location access denied.');
        });
    }
});

// Favorites Logic
function checkFavoriteStatus() {
    if (!currentPlace) return;
    const isFav = favorites.some(f => f.name === currentPlace.name && f.admin1 === currentPlace.admin1);
    favoriteBtn.classList.toggle('active', isFav);
    favoriteBtn.innerHTML = isFav ? '<i class="ph-fill ph-star"></i>' : '<i class="ph ph-star"></i>';
}

favoriteBtn.addEventListener('click', () => {
    if (!currentPlace) return;

    const index = favorites.findIndex(f => f.name === currentPlace.name && f.admin1 === currentPlace.admin1);
    if (index === -1) {
        favorites.push(currentPlace);
    } else {
        favorites.splice(index, 1);
    }
    localStorage.setItem('favorites', JSON.stringify(favorites));
    checkFavoriteStatus();
    renderFavorites();
});

function renderFavorites() {
    favoritesListEl.innerHTML = '';
    if (favorites.length === 0) {
        favoritesListEl.innerHTML = '<p class="empty-msg">No favorites saved yet.</p>';
        return;
    }

    favorites.forEach((fav, idx) => {
        const item = document.createElement('div');
        item.className = 'favorite-item';
        item.innerHTML = `
            <div class="fav-info">
                <h3>${fav.name}</h3>
                <p>${fav.admin1 || ''}, ${fav.country || ''}</p>
            </div>
            <button class="delete-fav" data-index="${idx}"><i class="ph ph-trash"></i></button>
        `;

        item.querySelector('.fav-info').addEventListener('click', () => {
            fetchWeather(fav.lat, fav.lon, fav);
            favoritesModal.classList.add('hidden');
        });

        item.querySelector('.delete-fav').addEventListener('click', (e) => {
            e.stopPropagation();
            favorites.splice(idx, 1);
            localStorage.setItem('favorites', JSON.stringify(favorites));
            renderFavorites();
            checkFavoriteStatus();
        });

        favoritesListEl.appendChild(item);
    });
}

// Modal Logic
showFavoritesBtn.addEventListener('click', () => {
    renderFavorites();
    favoritesModal.classList.remove('hidden');
});

closeFavoritesBtn.addEventListener('click', () => {
    favoritesModal.classList.add('hidden');
});

favoritesModal.addEventListener('click', (e) => {
    if (e.target === favoritesModal) {
        favoritesModal.classList.add('hidden');
    }
});

// Initial Load
fetchWeather(28.6139, 77.2090, { name: "New Delhi", admin1: "Delhi", country: "India" });
