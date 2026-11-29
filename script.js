const API_KEY = "72f4c6ed54be499eb5c9cb84d559c5a9";

const currentTimezone = document.getElementById("currentTimezone");
const addressForm = document.getElementById("addressForm");
const addressInput = document.getElementById("addressInput");
const errorMessage = document.getElementById("errorMessage");
const resultSection = document.getElementById("resultSection");
const resultTimezone = document.getElementById("resultTimezone");

// Reusable function to fetch timezone using coordinates
async function getTimezone(lat, lon) {
  const params = new URLSearchParams({
    lat: lat,
    lon: lon,
    apiKey: API_KEY,
  });

  const response = await fetch(
    `https://api.geoapify.com/v1/timezone?${params}`,
  );

  if (!response.ok) {
    throw new Error("Failed to fetch timezone data.");
  }

  const data = await response.json();
  console.log(data);
  if (!data.timezones || data.timezones.length === 0) {
    throw new Error("No timezone found.");
  }

  return data.timezones[0];
}

// Reusable function to display timezone information
function displayTimezone(container, timezone, location = {}) {
  container.innerHTML = "";

  const details = [
    ["Name of Time Zone", timezone.name],
    ["Lat", timezone.lat ?? location.lat],
    ["Long", timezone.lon ?? location.lon],
    ["Offset", timezone.utc_offset],
    ["Offset Seconds", timezone.offset_seconds],
    ["Abbreviation", timezone.abbreviation],
    ["Local Time", timezone.local_time],
    ["Country", location.country],
    ["Postcode", location.postcode],
    ["City", location.city || location.name],
  ];

  details.forEach(([label, value]) => {
    const paragraph = document.createElement("p");

    paragraph.textContent = `${label}: ${value ?? "N/A"}`;

    container.appendChild(paragraph);
  });
}

// Fetch current timezone using Geolocation API
function getCurrentTimezone() {
  if (!navigator.geolocation) {
    currentTimezone.textContent =
      "Geolocation is not supported by your browser.";
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;

      try {
        const timezone = await getTimezone(latitude, longitude);

        displayTimezone(currentTimezone, timezone, {
          lat: latitude,
          lon: longitude,
        });
      } catch (error) {
        currentTimezone.textContent = error.message;
      }
    },

    (error) => {
      currentTimezone.textContent =
        "Unable to access your location. Please allow location permission.";
    },
  );
}

// Convert address into coordinates using Geocoding API
async function getCoordinates(address) {
  const params = new URLSearchParams({
    text: address,
    format: "json",
    limit: 1,
    apiKey: API_KEY,
  });
  console.log(params.toString());

  const response = await fetch(
    `https://api.geoapify.com/v1/geocode/search?${params}`,
  );

  if (!response.ok) {
    throw new Error("Failed to fetch address data.");
  }

  const data = await response.json();
  console.log(data);

  if (!data.results || data.results.length === 0) {
    throw new Error("Address not found.");
  }

  return data.results[0];
}

// Handle address form submission
addressForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const address = addressInput.value.trim();

  errorMessage.textContent = "";
  resultSection.hidden = true;
  resultTimezone.innerHTML = "";

  // Validate input
  if (!address) {
    errorMessage.textContent = "Please enter an address!";
    return;
  }

  try {
    // Step 1: Geocode address
    const location = await getCoordinates(address);

    // Step 2: Get timezone using coordinates
    const timezone = await getTimezone(location.lat, location.lon);

    // Step 3: Display result only if both APIs succeed
    displayTimezone(resultTimezone, timezone, location);

    resultSection.hidden = false;
  } catch (error) {
    errorMessage.textContent = error.message || "Timezone could not be found!";
  }
});

// Automatically fetch user's timezone on page load
getCurrentTimezone();
