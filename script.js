const WEATHER_API_URL = `https://api.open-meteo.com/v1/forecast?`
const THE_FULL_URL = `https://api.open-meteo.com/v1/forecast?latitude=29.767944&longitude=-95.40476&daily=weather_code,sunrise,sunset,precipitation_probability_max,precipitation_hours,precipitation_sum,moon_phase&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,precipitation_probability,precipitation,rain,apparent_temperature,snowfall,weather_code,wind_speed_10m,uv_index,is_day&current=temperature_2m,precipitation,wind_speed_10m,wind_direction_10m,wind_gusts_10m,weather_code,is_day,apparent_temperature,relative_humidity_2m,rain,showers,snowfall&timeformat=unixtime&wind_speed_unit=mph&temperature_unit=fahrenheit&precipitation_unit=inch`

const extraStuff = `&daily=weather_code,sunrise,sunset,precipitation_probability_max,temperature_2m_min,temperature_2m_max,rain_sum,snowfall_sum,precipitation_hours,precipitation_sum,moon_phase&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,precipitation_probability,precipitation,rain,apparent_temperature,snowfall,weather_code,wind_speed_10m,uv_index,is_day&current=temperature_2m,precipitation,wind_speed_10m,wind_direction_10m,wind_gusts_10m,weather_code,is_day,apparent_temperature,relative_humidity_2m,rain,showers,snowfall&timeformat=unixtime&wind_speed_unit=mph&temperature_unit=fahrenheit&precipitation_unit=inch&timezone=auto`

let currentCityName = "Houston"

const addFavoriteButton = document.querySelector('#add-favorite')
// let currentLocName = ''
// let currentWeatherData = null

// let currentFavoriteLocation = null;

async function runProgram(){
    
    console.log("DOM Loaded; ready to go!")
    // const data = await fetchAllData("29.767944", "-95.40476")
    // const alertData = await fetchAlertData("29.767944", "-95.40476")
    // console.log(data);
    // console.log(data.daily)

    showFavoritePills();

    addFavoriteButton.addEventListener('click', function(){
        addFavorite(null, currentCityName);
    })
    
    const locSearchBox = document.querySelector('#user-loc')
    const goButton = document.querySelector('#go')
    
    goButton.addEventListener('click', function(){goUserLocation(locSearchBox.value)})

    async function success(position) {
        const gpsLat = position.coords.latitude;
        const gpsLon = position.coords.longitude;
        const data = await fetchAllData(gpsLat, gpsLon);
        updateAllCards(data, null);
        updateButtons();
        updateAddFavoriteButtonText(currentCityName);

        // const addFavoriteButton = document.querySelector('#add-favorite')
        // addFavoriteButton.addEventListener('click', function(){
        //     addFavorite(data, currentLocName)
        // });
        // add this everywhere else a location is being goed

        displayLocTitle(userGeocodeData);

        // const currentLocText = document.querySelector('#current-loc');

        // if (userGeocodeData.results[0].country_code === 'US') {
        //     currentLocText.textContent = `${userGeocodeData.results[0].name}, ${userGeocodeData.results[0].admin1}`
        // }
        // else {
        //     currentLocText.textContent = `${userGeocodeData.results[0].name}, ${userGeocodeData.results[0].country}`
        // }
    }

    const bigTitleSerif = document.querySelector("#current-loc")

    async function issue(e) {
        console.log("error: ", e)
        // const data = await fetchAllData(29.7604, -95.3698);
        // bigTitleSerif.textContent = "Houston, Texas"
        // updateAllCards(data, null);
        // updateButtons(data);
        // updateRadar(29.7604, -95.3698)

        // const addFavoriteButton = document.querySelector('#add-favorite');
        // addFavoriteButton.addEventListener('click', function() {
        //     addFavorite(data, 'Houston');
        // })
        let ipData={};
        try {
            // const fullURL = `
            const response = await fetch(`https://ipapi.co/json/`);
            console.log(response.ok)
            if (!response.ok) {
                throw new Error
                (`Request failed: ${response.status}`);
            }
            ipData = await response.json();
        }
        catch (error) {
            console.log('error', error);
            console.log("error in the ipapi")
        }

        const data = await fetchAllData(ipData.latitude, ipData.longitude)
        updateAllCards(data, null)
        updateButtons();
        updateRadar(ipData.lat, ipData.lon)
        const geocodeNameData = await fetchGeocodedData(ipData.city)
        displayLocTitle(geocodeNameData);
        updateAddFavoriteButtonText(currentCityName);

        currentCityName = geocodeNameData.results[0].name;

        // const addFavoriteButton = document.querySelector('#add-favorite');
        // addFavoriteButton.addEventListener('click', function(){
        //     addFavorite(data, geocodeNameData.results[0].name)
        // });
    }

    if (!navigator.geolocation) {
        bigTitleSerif.textContent = "Geolocation not supported by your browser."
    } else {
        bigTitleSerif.textContent = "Locating..."
        navigator.geolocation.getCurrentPosition(success, issue);
    }
}
async function updateButtons() {
   
    // locButtons.addEventListener('click', function(){
    //     goUserLocation(locButtons.textContent)
    // })
    
    // locButtons.addEventListener('click', function() {
    //     console.log(locButtons.textContent)
    // })

    const locButtons = document.querySelectorAll('.loc-btn');
    console.log(locButtons);

    for (let i = 0; i < locButtons.length; i++) {
        let buttonText = locButtons[i].textContent
        let city = buttonText.slice(0, -4)
        // console.log(locButtonContent);
        const geocodedData = await fetchGeocodedData(city);
        // console.log(geocodedData.results);
        const conditionsData = await fetchConditionsOnly(geocodedData.results[0].latitude, geocodedData.results[0].longitude)
        // fetchConditionsOnly(city)
        locButtons[i].textContent = `${geocodedData.results[0].name} ${conditionEmoji[conditionCodes[conditionsData.current.weather_code]]}`
        // console.log(conditionsData.current.weather_code)
        locButtons[i].addEventListener('click', function(){
            goUserLocation(geocodedData.results[0].name)
        })
    }
}
function addLocButton(location) {
    const locButton = document.createElement('button')
    locButton.classList.add('loc-btn')
    // locButton.id = location
}

const conditionCodes = {
    "0": "Sunny",
    "1": "Sunny",
    "2": "Partly Cloudy",
    "3": "Cloudy",
    "45": "Foggy",
    "48": "Foggy",
    "51": "Light Rain",
    "53": "Moderate Rain",
    "55": "Heavy Rain",
    "56": "Light Freezing Rain",
    "57": "Heavy Freezing Rain",
    "61": "Light Rain",
    "63": "Moderate Rain",
    "65": "Heavy Rain",
    "66": "Light Freezing Rain",
    "67": "Heavy Freezing Rain",
    "71": "Light Snow",
    "73": "Moderate Snow",
    "75": "Heavy Snow",
    "77": "Moderate Snow",
    "80": "Light Rain",
    "81": "Moderate Rain",
    "82": "Heavy Rain",
    "85": "Light Snow",
    "86": "Heavy Snow",
    "95": "Thunderstorm",
    "96": "Thunderstorm",
    "97": "Thunderstorm",
    "99": "Thunderstorm"
}

const conditionIcons = {
    "Sunny":"sunny-icon.png",
    "Partly Cloudy":"partly-cloudy-icon.png",
    "Clear":"clear-icon.png",
    "Moderate Rain":"rain-icon.png",
    "Light Rain":"rain-icon.png",
    "Moderate Rain":"rain-icon.png",
    "Heavy Rain":"rain-icon.png",
    "Cloudy":"cloudy-icon.png",
    "Foggy":"cloudy-icon.png",
    "Thunderstorm":"thunderstorm-icon.png",
    "Light Freezing Rain":"snow-icon.png",
    "Heavy Freezing Rain":"snow-icon.png",
    "Light Snow":"snow-icon.png",
    "Moderate Snow":"snow-icon.png",
    "Heavy Snow":"snow-icon.png"
}

const cityCoords = {
    "houston-lat":"29.767944",
    "houston-lon":"-95.40476",
    "new-york-lat":"40.7128",
    "new-york-lon":"74.0060"
}

const conditionBackgrounds = {
    "Partly Cloudy":"partly-cloudy",
    "Sunny":"sunny",
    "Cloudy":"cloudy",
    "Thunderstorm":"thunderstorm",
    "Light Rain":"rain",
    "Moderate Rain":"rain",
    "Heavy Rain":"rain",
    "Foggy":"cloudy",
    "Light Snow":"snow",
    "Moderate Snow":"snow",
    "Heavy Snow":"snow",
    "Light Freezing Rain":"snow",
    "Heavy Freezing Rain":"snow"
}

const conditionEmoji = {
    "Sunny":"☀️",
    "Partly Cloudy":"🌤️",
    "Clear":"🌙",
    "Moderate Rain":"🌧️",
    "Light Rain":"🌧️",
    "Heavy Rain":"🌧️",
    "Cloudy":"☁️",
    "Thunderstorm":"⛈️",
    "Light Freezing Rain":"🌨️",
    "Heavy Freezing Rain":"🌨️",
    "Light Snow":"❄️",
    "Moderate Snow":"❄️",
    "Heavy Snow":"❄️",
    "Foggy":"😶‍🌫️"
}

async function fetchAllData(latitude, longitude){
    try {
        const fullURL = `${WEATHER_API_URL}latitude=${latitude}&longitude=${longitude}${extraStuff}`;
        // console.log(fullURL);
        // const fullURL = THE_FULL_URL
        // console.log(fullURL);
        const response = await fetch(fullURL);
        // console.log(response)
        if (!response.ok) {
            throw new Error
            (`Request failed: ${response.status}`);
        }
        const weatherData = await response.json();
        return weatherData;
    }
    catch (error) {
        console.log('error', error);
        return null;
    }
}

async function fetchGeocodedData(query) {
    try {
        const fullURL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`
        // console.log(fullURL)
        const response = await fetch(fullURL);
        if (!response.ok) {
            throw new Error
            (`Request failed: ${response.status}`);
        }
        const geocodeData = await response.json();
        return geocodeData;
    }
    catch (error) {
        console.log('error', error);
        return null;
    }
}

// Call when only the conditions are needed, like updating the button emojis. Cuts down on API calls versus getting every stat each time a button is updated.
async function fetchConditionsOnly(latitude, longitude) {
    try {
        const fullURL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=weather_code&temperature_unit=fahrenheit`
        const response = await fetch(fullURL);
        if (!response.ok) {
            throw new Error
            (`Request failed: ${response.status}`);
        }
        const geocodeData = await response.json();
        return geocodeData;
    }
    catch(error) {
        console.log('error', error);
        return null;
    }
}

async function fetchAlertData(latitude, longitude){
    try {
        const fullURL = `https://api.weather.gov/alerts/active?point=${latitude},${longitude}`
        console.log(fullURL);
        const response = await fetch(fullURL, { 
            headers: {
                "User-Agent":"(LluviaWeather, me@cartermeserve.com)",
                "Accept":"application/geo+json"

        }});
        if (!response.ok) {
            throw new Error
            (`Request failed: ${response.status}`);
        }
        const weatherData = await response.json();
        return weatherData;
    }
    catch (error) {
        console.log('error', error);
        return null;
    }
}
async function goUserLocation(query) {
    const userGeocodeData = await fetchGeocodedData(query);
    const userLat = Number(userGeocodeData.results[0].latitude);
    const userLon = Number(userGeocodeData.results[0].longitude);

    const data = await fetchAllData(userLat, userLon);
    // const alertData = await fetchAlertData(userLat, userLon);

    updateAllCards(data, null);
    updateRadar(userLat, userLon)

    displayLocTitle(userGeocodeData);
    console.log(userGeocodeData)
    
    // const addFavoriteButton = document.querySelector('#add-favorite');
    addFavoriteButton.textContent = `Add ${userGeocodeData.results[0].name}`

    const title = document.querySelector('#title')
    title.textContent = `${userGeocodeData.results[0].name} ${conditionEmoji[conditionCodes[data.current.weather_code]]}${Math.round(data.current.temperature_2m)}° | lluvia`

    // currentLocName = userGeocodeData.results[0].name;
    currentCityName = userGeocodeData.results[0].name;
    currentWeatherData = data;

    // console.log(userGeocodeData)

    // localStorage.setItem("recents", JSON.stringify(recents))
}

// function getRecents() {
//     let recentStr = localStorage.getItem('recents')

//     return JSON.parse(recentStr);
// }
function getFavorites() {
    let favStr = localStorage.getItem('favorites');

    if (favStr === null) {
        return []
    }
    else {
        return JSON.parse(favStr);
    }
}

function displayLocTitle(geocodedData) {
    const currentLocText = document.querySelector('#current-loc')

    if (geocodedData.results[0].country_code === 'US') {
        currentLocText.textContent = `${geocodedData.results[0].name}, ${geocodedData.results[0].admin1}`
    }
    else {
        currentLocText.textContent = `${geocodedData.results[0].name}, ${geocodedData.results[0].country}`
    }
}

function addFavorite(data, currentLocName) {
    const favorites = getFavorites();

    if(favorites.includes(currentLocName)){
        //already a favorite, so remove it
        const updatedFavorites = favorites.filter(name => name !== currentLocName);
        saveFavorites(updatedFavorites);
    }
    else {
        favorites.push(currentLocName);
        saveFavorites(favorites);
        alert(`${currentLocName.toUpperCase()} was added to your favorites!`)
        const pill = document.createElement('button');
        pill.className = 'loc-btn';
        pill.textContent = `${currentCityName} 🤔`
        const favoriteLocDiv = document.querySelector('#favorite-locs')
        favoriteLocDiv.appendChild(pill);
    }
    
    
    // favoriteLocDiv.textContent = '';
    // showFavoritePills();
    updateAddFavoriteButtonText(currentCityName);
    updateButtons();
}

function saveFavorites(favorites) {
    localStorage.setItem('favorites', JSON.stringify(favorites));
}

function showFavoritePills() {
    const favoriteLocDiv = document.querySelector('#favorite-locs')

    const favorites = getFavorites();

    for(const favorite of favorites) {
        console.log("fetching favorite", favorite);
        const pill = document.createElement('button');
        pill.className = 'loc-btn';
        pill.textContent = `${favorite} 🤔`
        favoriteLocDiv.appendChild(pill);
    }

    updateButtons();
}

function updateAddFavoriteButtonText(cityName) {
    const favorites = getFavorites();
    if (favorites.includes(cityName)) {
        addFavoriteButton.textContent = `Remove ${cityName}`
    }
    else {
        addFavoriteButton.textContent = `Add ${cityName}`
    }
}

function updateAllCards(data, alertData) {
    // updateAlerts(alertData);
    updateConditionsCard(data);
    updateBackground(data);
    updateHourlyCard(data);
    updatePrecipCard(data);
    update4DayCard(data);
    updateUVCard(data);
}

function updateAlerts(alertData) {
    const alertDiv = document.querySelector('#alerts')
    const  alertP = document.createElement('p')
    const alertPStrong = document.createElement('strong')

    alertP.appendChild(alertPStrong);
    alertDiv.appendChild(alertP);

    // alertP.textContent = `${alertData.features[0].properties.event}`
}

function updateConditionsCard(data) {
    const currentTempText = document.querySelector('#temp')
    const currentConditionIcon = document.querySelector('#condition-icon')
    const currentConditionText = document.querySelector('#condition')
    const currentFeelsLikeText = document.querySelector('#feels-like');
    const currentJacketText = document.querySelector('#jacket-index');
    const currentHumidityText = document.querySelector('#humidity')
    const highLowText = document.querySelector('#high-low')

    // console.log("daata:")
    // console.log(data)

    currentTempText.textContent = `${Math.round(data.current.temperature_2m)}°`

    let conditionCode = data.current.weather_code

    let theConditionWords = conditionCodes[conditionCode]

    // let highTemp = data.current.

    currentConditionText.textContent = `${theConditionWords}`

    currentConditionIcon.src = conditionIcons[theConditionWords]

    currentFeelsLikeText.textContent = `Feels Like: ${Math.round(data.current.apparent_temperature)}°`

    if (data.current.apparent_temperature < 60) {
        currentJacketText.textContent = `Jacket Reccomended`
    }
    else {
        currentJacketText.textContent = `No jacket needed!`
    }

    currentHumidityText.textContent = `Humidity: ${data.current.relative_humidity_2m}%`

    let dayHigh = data.daily.temperature_2m_max[0]
    let dayLow = data.daily.temperature_2m_min[0]

    highLowText.textContent = `Low ${Math.round(dayLow)}° / High ${Math.round(dayHigh)}°`
}

function updateHourlyCard(data) {
    const sunriseTimeText = document.querySelector('#sunrise-time-text')
    const sunsetTimeText = document.querySelector('#sunset-time-text')
    
    const sevenAmTempText = document.querySelector('#seven-am-temp');
    const nineAmTempText = document.querySelector('#nine-am-temp');
    const elevenAmTempText = document.querySelector('#eleven-am-temp');
    const onePmTempText = document.querySelector('#one-pm-temp')
    const threePmTempText = document.querySelector('#three-pm-temp')
    const fivePmTempText = document.querySelector('#five-pm-temp')
    const sevenPmTempText = document.querySelector('#seven-pm-temp')
    const ninePmTempText = document.querySelector('#nine-pm-temp')

    const sevenAmImg = document.querySelector('#seven-am-img')
    const nineAmImg = document.querySelector('#nine-am-img')
    const elevenAmImg = document.querySelector('#eleven-am-img')
    const onePmImg = document.querySelector('#one-pm-img')
    const threePmImg = document.querySelector('#three-pm-img')
    const fivePmImg = document.querySelector('#five-pm-img')
    const sevenPmImg = document.querySelector('#seven-pm-img')
    const ninePmImg = document.querySelector('#nine-pm-img')

    let sevenAmTemp = data.hourly.temperature_2m[7];
    let nineAmTemp = data.hourly.temperature_2m[9];
    let elevenAmTemp = data.hourly.temperature_2m[11];
    let onePmTemp = data.hourly.temperature_2m[13];
    let threePmTemp = data.hourly.temperature_2m[15];
    let fivePmTemp = data.hourly.temperature_2m[17];
    let sevenPmTemp = data.hourly.temperature_2m[19];
    let ninePmTemp = data.hourly.temperature_2m[21];

    let sevenAmCode = data.hourly.weather_code[7];
    let nineAmCode = data.hourly.weather_code[9];
    let elevenAmCode = data.hourly.weather_code[11]
    let onePmCode = data.hourly.weather_code[13];
    let threePmCode = data.hourly.weather_code[15];
    let fivePmCode = data.hourly.weather_code[17];
    let sevenPmCode = data.hourly.weather_code[19];
    let ninePmCode = data.hourly.weather_code[21];

    sevenAmTempText.textContent = `${Math.round(sevenAmTemp)}°`
    nineAmTempText.textContent = `${Math.round(nineAmTemp)}°`
    elevenAmTempText.textContent = `${Math.round(elevenAmTemp)}°`
    onePmTempText.textContent = `${Math.round(onePmTemp)}°`
    threePmTempText.textContent = `${Math.round(threePmTemp)}°`
    fivePmTempText.textContent = `${Math.round(fivePmTemp)}°`
    sevenPmTempText.textContent = `${Math.round(sevenPmTemp)}°`
    ninePmTempText.textContent = `${Math.round(ninePmTemp)}°`

    nineAmImg.src = conditionIcons[(conditionCodes[nineAmCode])]
    elevenAmImg.src = conditionIcons[(conditionCodes[elevenAmCode])]
    onePmImg.src = conditionIcons[(conditionCodes[onePmCode])]
    threePmImg.src = conditionIcons[(conditionCodes[threePmCode])]
    fivePmImg.src = conditionIcons[(conditionCodes[fivePmCode])]
    sevenPmImg.src = conditionIcons[(conditionCodes[sevenPmCode])]

    // if(conditionCodes[sevenAmCode] == 'Sunny') {
    // sevenAmImg.src = 'clear-icon.png'
    // }
    // else {
    //     sevenAmImg.src = conditionIcons[(conditionCodes[sevenAmCode])];
    // }

    if(conditionCodes[ninePmCode] == 'Sunny') {
    ninePmImg.src = 'clear-icon.png'
    }
    else {
        ninePmImg.src = conditionIcons[(conditionCodes[ninePmCode])];
    }

    console.log(sevenAmTemp);
    console.log(ninePmCode);

    const sunrise = data.daily.sunrise[0];
    const multipliedSunrise = sunrise * 1000;
    const sunriseDate = new Date(multipliedSunrise);
    const sunriseString = sunriseDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "numeric" });
    sunriseTimeText.textContent = `${sunriseString}`

    const sunset = data.daily.sunset[0];
    const multipliedSunset = sunset * 1000;
    const sunsetDate = new Date(multipliedSunset);
    const  sunsetString = sunsetDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "numeric" });
    sunsetTimeText.textContent = `${sunsetString}`
}

function updatePrecipCard(data) {
    const precipTotalText = document.querySelector('#precip-amount')

    let totalPrecip = data.daily.precipitation_sum[0]
    let roundedTotalPrecip = totalPrecip.toFixed(2);

    precipTotalText.textContent = `${roundedTotalPrecip}"`

    let chancePrecip = data.daily.precipitation_probability_max[0]
    let roundedChancePrecip = chancePrecip

    const precipChanceText = document.querySelector('#precip-chance')
    precipChanceText.textContent = `${roundedChancePrecip}%`

    // const rainPillStrong = document.querySelector('#rain-amt');
    // const snowPillStrong = document.querySelector('#snow-amt');

    const precipCard = document.querySelector('#precipitation')
    const precipPillDiv = document.querySelector('#precip-pills')
    // precipPillDiv.id = "precip-pills"

    while(precipPillDiv.firstChild){
        precipPillDiv.removeChild(precipPillDiv.firstChild);
    }

    if (data.daily.rain_sum[0] > 0) {
        const rainPill = document.createElement('p')
        rainPill.id = "rain"
        rainPill.classList.add('info-pill')
        rainPill.textContent = `Rain `
        const rainPillStrong = document.createElement('strong');
        rainPillStrong.textContent = `${data.daily.rain_sum[0].toFixed(2)}"`
        rainPill.appendChild(rainPillStrong);
        precipPillDiv.appendChild(rainPill);
        // precipCard.appendChild(precipPillDiv);
        rainPill.id = "rain"
    }
    else {
    }

    if (data.daily.snowfall_sum[0] > 0) {
        const snowPill = document.createElement('p');
        snowPill.id = "snow"
        snowPill.classList.add('info-pill')
        snowPill.textContent = `Rain `
        const snowPillStrong = document.createElement('strong');
        snowPillStrong.textContent = `${data.daily.snowfall_sum[0].toFixed(2)}"`
        snowPill.appendChild(snowPillStrong);
        precipPillDiv.appendChild(snowPill);
    }
    else {
    }
}

function update4DayCard(data) {
    let days = [];
    
    for (let i = 0; i < 4; i++) {
        let date = new Date();
        date.setDate(date.getDate() + i);

        days.push(date.toLocaleDateString('en-US', { weekday: 'long'}))
    }

    const tomorrowLabel = document.querySelector('#tomorrow');
    const twoDaysLabel = document.querySelector('#two-days');
    const threeDaysLabel = document.querySelector('#three-days');
    const fourDaysLabel = document.querySelector('#four-days');

    tomorrowLabel.textContent = `Tomorrow`
    twoDaysLabel.textContent = `${days[1]}`
    threeDaysLabel.textContent = `${days[2]}`
    fourDaysLabel.textContent = `${days[3]}`

    const tomorrowTemps = document.querySelector('#tomorrow-temps');
    const twoDaysTemps = document.querySelector('#two-days-temps');
    const threeDaysTemps = document.querySelector('#three-days-temps');
    const fourDaysTemps = document.querySelector('#four-days-temps')

    tomorrowTemps.textContent = `${Math.round(data.daily.temperature_2m_min[1])}° / ${Math.round(data.daily.temperature_2m_max[1])}°`
    twoDaysTemps.textContent = `${Math.round(data.daily.temperature_2m_min[2])}° / ${Math.round(data.daily.temperature_2m_max[2])}°`
    threeDaysTemps.textContent = `${Math.round(data.daily.temperature_2m_min[3])}° / ${Math.round(data.daily.temperature_2m_max[3])}°`
    fourDaysTemps.textContent = `${Math.round(data.daily.temperature_2m_min[4])}° / ${Math.round(data.daily.temperature_2m_max[4])}°`

    const tomorrowImg = document.querySelector('#tomorrow-img');
    const twoDaysImg = document.querySelector('#two-days-img');
    const threeDaysImg = document.querySelector('#three-days-img');
    const fourDaysImg = document.querySelector('#four-days-img');

    tomorrowImg.src = conditionIcons[conditionCodes[data.daily.weather_code[1]]]
    twoDaysImg.src = conditionIcons[conditionCodes[data.daily.weather_code[2]]]
    // console.log(data.daily.weather_code[3])
    threeDaysImg.src = conditionIcons[conditionCodes[data.daily.weather_code[3]]]
    fourDaysImg.src = conditionIcons[conditionCodes[data.daily.weather_code[4]]]
}

function updateAirQualityCard(data) {
    const airQualityText = document.querySelector('#aq')
}

function updateUVCard(data) {
   const now = new Date();
   let hours = now.getHours();

   const uvPill = document.querySelector('#uv-pill')
   const uvDesc = document.querySelector('#uv-desc')

   let uv = data.hourly.uv_index[hours]

   const uvDescriptions = {
        "Low":"No protection needed.",
        "Moderate":"Prefer shade when possible.",
        "High":"Wear sunscreen or a hat, or stay in the shade.",
        "Extreme":"Minimize sun, stay indoors when possible."
   }

   uvPill.className = "stat-pill"

   if (uv < 3) {
        uvCategory = 'Low'
        uvPill.classList.add('uv-low')
   }

   else if (uv < 6) {
        uvCategory = 'Moderate'
        uvPill.classList.add('uv-moderate')
   }

   else if (uv < 8) {
        uvCategory = 'High'
        uvPill.classList.add('uv-high')
   }

   else {
        uvCategory = 'Extreme'
        uvPill.classList.add('uv-extreme')
   }
   
   const uvText = document.querySelector('#uv-index');
    uvText.textContent = `${uv.toFixed(0)}`
    uvPill.textContent = `${uvCategory}`
    uvDesc.textContent = `${uvDescriptions[uvCategory]}`
}

function updateBackground(data) {
    let conditionCode = data.current.weather_code
    let theConditionWords = conditionCodes[conditionCode]
    let backgroundImage = conditionBackgrounds[theConditionWords]
    document.body.className = "";
    document.body.classList.add(`${backgroundImage}`)
}


function updateRadar(latitude, longitude) {
    const radar = document.querySelector('#radar-iframe')

    radar.src = `https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=in&metricTemp=°F&metricWind=mph&zoom=5&overlay=radar&product=ecmwf&level=surface&lat=${latitude}&lon=${longitude}&message=true`
}

// const newYorkButton = document.querySelector('#new-york');
// newYorkButton.addEventListener('click', function() {
//     fetchAllData(cityCoords['new-york-lat']), (cityCoords['new-york-lon'])})

document.addEventListener("DOMContentLoaded", runProgram);
