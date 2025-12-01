// ==========================================
// 1. SELECTING HTML ELEMENTS
// ==========================================
const cityInput = document.getElementById('city-input');
const suggestionBox = document.getElementById('list-suggestion');
const weatherCard = document.getElementById('weather-card');
const loadingSpinner = document.getElementById('loading-spinner'); // The new spinner

// YOUR API KEY
const apiKey = '045415de4a044440a6561309250112'; 

// ==========================================
// 2. THE MAIN FUNCTION: GET WEATHER
// ==========================================
async function getWeather(cityName) {
    try {
        // A. UI STATE: Show Spinner, Hide Card
        if (loadingSpinner) loadingSpinner.style.display = 'block';
        weatherCard.style.display = 'none';
        suggestionBox.style.display = 'none'; // Close suggestions if open

        // B. Fetch Data from API
        const url = `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${cityName}`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error("City not found");
        }
        
        const data = await response.json();

        // C. Update Text Elements
        document.getElementById('city-name').innerText = data.location.name;
        document.getElementById('temperature').innerText = data.current.temp_c + "°C";
        document.getElementById('condition').innerText = data.current.condition.text;
        document.getElementById('humidity').innerText = data.current.humidity + "%";
        document.getElementById('wind-speed').innerText = data.current.wind_kph + " km/h";

        // D. Update Icon
        document.getElementById('weather-icon').src = "https:" + data.current.condition.icon;

        // E. Format Date & Time
        const rawDate = data.current.last_updated;
        const dateObj = new Date(rawDate);
        const dateOptions = { 
            weekday: 'long', 
            hour: 'numeric', 
            minute: 'numeric',
            hour12: true 
        };
        // Check if date-time element exists before updating
        const dateElement = document.getElementById('date-time');
        if (dateElement) {
            dateElement.innerText = dateObj.toLocaleTimeString('en-US', dateOptions);
        }

        // F. Dynamic Background (Day vs Night)
        const isDay = data.current.is_day; // 1 = Day, 0 = Night
        let bgGradient = "";

        if (isDay === 0) {
            // Night: Dark Blue/Purple
            bgGradient = "linear-gradient(to right, #0f172a, #312e81)";
        } else {
            // Day: Bright Blue
            bgGradient = "linear-gradient(to right, #3b82f6, #2563eb)";
        }
        document.body.style.background = bgGradient;

        // G. UI STATE: Hide Spinner, Show Card
        if (loadingSpinner) loadingSpinner.style.display = 'none';
        weatherCard.style.display = 'block';

    } catch (error) {
        console.error("Error getting weather:", error);
        
        // Hide spinner if error
        if (loadingSpinner) loadingSpinner.style.display = 'none';
        
        alert("Could not find that city. Please try again.");
    }
}

// ==========================================
// 3. AUTOCOMPLETE LISTENER (Typing)
// ==========================================
cityInput.addEventListener('keyup', async function() {
    const query = cityInput.value.trim();

    // If user deleted text, hide list
    if (query.length < 3) {
        suggestionBox.style.display = 'none';
        return;
    }

    try {
        const url = `https://api.weatherapi.com/v1/search.json?key=${apiKey}&q=${query}`;
        const response = await fetch(url);
        const cities = await response.json();

        suggestionBox.innerHTML = ''; // Clear old suggestions

        if (cities.length > 0) {
            suggestionBox.style.display = 'block';

            cities.forEach(city => {
                const li = document.createElement('li');
                li.textContent = `${city.name}, ${city.country}`;
                
                // Click Listener for Suggestions
                li.addEventListener('click', function() {
                    cityInput.value = city.name;
                    suggestionBox.style.display = 'none';
                    getWeather(city.name); // Trigger the search
                });

                suggestionBox.appendChild(li);
            });
        } else {
            suggestionBox.style.display = 'none';
        }
    } catch (error) {
        console.error("Error fetching suggestions:", error);
    }
});

// ==========================================
// 4. ENTER KEY LISTENER
// ==========================================
cityInput.addEventListener('keydown', function(event) {
    if (event.key === 'Enter') {
        const query = cityInput.value.trim();
        if (query.length > 0) {
            getWeather(query);
            suggestionBox.style.display = 'none'; // Ensure list is closed
        }
    }
});

// ==========================================
// 5. CLICK OUTSIDE TO CLOSE LIST
// ==========================================
document.addEventListener('click', function(e) {
    if (!cityInput.contains(e.target) && !suggestionBox.contains(e.target)) {
        suggestionBox.style.display = 'none';
    }
});

// ==========================================
// 6. BUTTON CLICK LISTENER
// ==========================================
const searchBtn = document.getElementById('search-btn');
if (searchBtn) {
    searchBtn.addEventListener('click', function() {
        const query = cityInput.value.trim();
        if (query.length > 0) {
            getWeather(query);
        }
    });
}