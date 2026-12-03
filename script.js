let apiKey = "rc_live_02456cb95264406988f08aefee97e720";
let weatherApiKey = "369554b4dba32184326baeb098b4edc7";
let countryData;

function quickSearch(countryName) {
    document.getElementById("countryInput").value = countryName;
    searchCountry();
}

function searchCountry() {
    let name = document.getElementById("countryInput").value;
    let url = "https://api.restcountries.com/countries/v5/names.common/" + name;

    document.getElementById("photoSection").innerHTML = "";

    fetch(url, {
        headers: { Authorization: "Bearer " + apiKey }
    })
        .then(response => response.json())
        .then(data => {
            if (data.data && data.data.objects.length > 0) {
                showCountry(data.data.objects[0]);
            } else {
                document.getElementById("countryDisplay").textContent = "Country not found.";
            }
        });
}

function showCountry(country) {
    countryData = country;

    let displayBox = document.getElementById("countryDisplay");
    displayBox.textContent = "";

    let capital = country.capitals[0].name;

    let card = document.createElement("div");
    card.classList.add("countryCard");

    card.innerHTML = `
        <div class="profile">
            <img class="flag" src="${country.flag.url_png}" alt="Flag">
            <div>
                <h2>${country.names.common}</h2>
                <p><b>Capital:</b> ${capital}</p>
                <p><b>Population:</b> ${country.population.toLocaleString()}</p>
            </div>
        </div>
        <button class="btn btn-success" type="button" onclick="showDetails()">More Details</button>
        <div id="detailsArea"></div>
    `;

    displayBox.appendChild(card);
}

function showDetails() {
    let country = countryData;
    let detailsBox = document.getElementById("detailsArea");

    let capital = country.capitals[0].name;
    let language = country.languages[0].name;
    let currency = country.currencies[0].name;
    let currencySymbol = country.currencies[0].symbol;
    let timezone = country.timezones[0];
    let callingCode = country.calling_codes[0];

    detailsBox.innerHTML = `
        <div class="detailsGrid">
            <div class="infoBox">
                <h3>Country Profile</h3>
                <p><b>Official name:</b> ${country.names.official}</p>
                <p><b>Region:</b> ${country.region}</p>
                <p><b>Subregion:</b> ${country.subregion}</p>
                <p><b>Area:</b> ${country.area.kilometers.toLocaleString()} km²</p>
            </div>

            <div class="infoBox">
                <h3>Language & Currency</h3>
                <p><b>Language:</b> ${language}</p>
                <p><b>Currency:</b> ${currency} (${currencySymbol})</p>
            </div>

            <div class="infoBox weatherBox">
                <h3>Capital Weather</h3>
                <div id="weatherArea">Loading weather...</div>
            </div>

            <div class="infoBox">
                <h3>Extra Info</h3>
                <p><b>Calling Code:</b> ${callingCode}</p>
                <p><b>Timezone:</b> ${timezone}</p>
                <p><b>Independent:</b> ${country.independent}</p>
            </div>
        </div>
    `;

    getWeather(capital);
    showPhotos(country.names.common);
}

function getWeather(cityName) {
    let weatherBox = document.getElementById("weatherArea");
    let url = "https://api.openweathermap.org/data/2.5/weather?q=" + cityName + "&appid=" + weatherApiKey + "&units=metric";

    fetch(url)
        .then(response => response.json())
        .then(data => {
            let iconCode = data.weather[0].icon;
            let iconUrl = "https://openweathermap.org/img/wn/" + iconCode + "@2x.png";
            let mainWeather = data.weather[0].main;

            let cardColor = "#fef3c7";
            if (mainWeather === "Rain") {
                cardColor = "#dbeafe";
            } else if (mainWeather === "Clouds") {
                cardColor = "#e7e5e4";
            } else if (mainWeather === "Clear") {
                cardColor = "#fde68a";
            }

            let humidityNote = "Normal";
            if (data.main.humidity >= 80) {
                humidityNote = "Humid";
            } else if (data.main.humidity <= 35) {
                humidityNote = "Dry";
            }

            let windNote = "Calm";
            if (data.wind.speed >= 8) {
                windNote = "Breezy";
            }

            weatherBox.style.backgroundColor = cardColor;
            weatherBox.style.borderRadius = "10px";
            weatherBox.style.padding = "12px";
            weatherBox.style.transition = "background-color 0.3s ease";

            weatherBox.innerHTML = `
                <div class="weatherTop">
                    <img class="weatherIcon" src="${iconUrl}" alt="${data.weather[0].description}">
                    <div>
                        <p><b>City:</b> ${data.name}</p>
                        <p><b>Temperature:</b> ${data.main.temp} °C</p>
                    </div>
                </div>
                <p><b>Condition:</b> ${data.weather[0].description}</p>
                <p><b>Humidity:</b> ${data.main.humidity}% (${humidityNote})</p>
                <p><b>Wind speed:</b> ${data.wind.speed} m/s (${windNote})</p>
            `;
        });
}

function showPhotos(countryName) {
    let photoSection = document.getElementById("photoSection");
    photoSection.innerHTML = `
        <div class="photoCard">
            <h3>Photos of ${countryName}</h3>
            <div id="photoGrid" class="photoGrid">Loading photos...</div>
        </div>
    `;

    let url = "https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srlimit=3&format=json&origin=*&srsearch=" + countryName + " landmark";

    fetch(url)
        .then(response => response.json())
        .then(data => {
            let grid = document.getElementById("photoGrid");
            grid.textContent = "";

            let results = data.query.search;

            for (let i = 0; i < results.length; i = i + 1) {
                let fileName = results[i].title.replace("File:", "");
                let imgUrl = "https://commons.wikimedia.org/wiki/Special:FilePath/" + fileName + "?width=450";

                let img = document.createElement("img");
                img.src = imgUrl;
                img.alt = countryName;
                grid.appendChild(img);
            }
        });
}