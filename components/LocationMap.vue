<template>
  <div class="flex flex-col gap-4 bg-slate-700/60">

    <div id="map" class=" w-full"></div>

    <LocationMapAddButton />

    <!-- Stacked floating controls (bottom-right) -->
    <div class="fixed bottom-24 right-4 flex flex-col items-end gap-3 z-10" :style="{ zIndex: 2 }">
      <!-- Center to My Pins -->
      <button @click="centerToMyPins"
        class="rounded-full p-3 bg-slate-700/80 hover:bg-slate-600 text-white shadow-lg flex items-center justify-center"
        aria-label="Center to my pins">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="h-6 w-6">
          <path d="M7 3a1 1 0 0 0 0 2h2a1 1 0 1 1 0 2H7a3 3 0 0 1-3-3V3a1 1 0 1 1 2 0v1a1 1 0 0 0 1 1h1a1 1 0 1 1 0 2H7zm10 0a1 1 0 1 1 2 0v1a3 3 0 0 1-3 3h-2a1 1 0 1 1 0-2h2a1 1 0 0 0 1-1V3zM7 16a1 1 0 1 1 0 2H6a1 1 0 0 0-1 1v1a1 1 0 1 1-2 0v-1a3 3 0 0 1 3-3h1zm11 0a3 3 0 0 1 3 3v1a1 1 0 1 1-2 0v-1a1 1 0 0 0-1-1h-1a1 1 0 1 1 0-2h1z"/>
        </svg>
      </button>

      <!-- Set Current Location -->
      <button @click="setCurrentLocation"
        class="rounded-full p-3 bg-slate-700/80 hover:bg-slate-600 text-white shadow-lg flex items-center justify-center"
        aria-label="Set current location">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="h-6 w-6">
          <circle cx="12" cy="12" r="3" />
          <path stroke-linecap="round" d="M12 3v3M12 18v3M3 12h3M18 12h3M12 8v8M8 12h8" />
        </svg>
      </button>

      <!-- Share button -->
      <button @click="shareMap"
        class="rounded-full p-3 bg-slate-700/80 hover:bg-slate-600 text-fuchsia-500 shadow-lg flex items-center justify-center"
        aria-label="Share map">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
        </svg>
      </button>
    </div>

    <!-- Share Dialog - Mobile first slide-up panel -->
    <div v-if="showShareDialog" class="fixed inset-x-0 bottom-0 z-50 transition-transform duration-300 transform"
      :class="{ 'translate-y-0': showShareDialog, 'translate-y-full': !showShareDialog }">
      <div class="bg-slate-800 rounded-t-xl p-6 w-full max-h-[50vh] overflow-y-auto shadow-lg">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-white text-lg font-medium">Share Your Map</h3>
          <button @click="showShareDialog = false" class="text-slate-400 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24"
              stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p class="text-slate-300 text-sm mb-4">Share this map with your friends</p>

        <div class="flex flex-col gap-4">
          <div class="flex flex-col gap-2">
            <label for="shareLink" class="text-white">Share Link</label>
            <div class="flex items-center gap-2">
              <input id="shareLink" v-model="shareLink" type="text" readonly
                class="flex-1 bg-slate-700 text-white p-3 rounded border border-slate-600 focus:border-fuchsia-500 focus:outline-none" />
              <button @click="copyLink"
                class="bg-fuchsia-500 text-white p-3 rounded-lg hover:bg-fuchsia-700 active:bg-fuchsia-800 transition">
                Copy
              </button>
            </div>
          </div>

          <button @click="showShareDialog = false"
            class="w-full bg-slate-600 text-white py-3 rounded-lg mt-4 hover:bg-slate-700 active:bg-slate-800 transition">
            Close
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, provide } from 'vue';
import { useAuth } from '~/composables/useAuth';
import { useMap } from '~/composables/useMap';
import { useLocations } from '~/composables/useLocations';
import { useFriends } from '~/composables/useFriends';

const { token } = useAuth();
let clickListener = null;
let tempMarker = null;

const {
  L,
  map,
  initMap,
  requestUserLocation,
  displayLocationsOnMap,
} = useMap();

const {
  locations,
  fetchMyLocations,
  deleteLocation: apiDeleteLocation,
  error: locationError
} = useLocations();

const {
  friends,
  fetchMultipleFriendsLocations
} = useFriends();

// Provide map and L to child components
provide('map', map);
provide('L', L);

// Address search related variables
const searchError = ref('');

const newLocation = ref({
  description: '',
  coordinates: null,
});

const showShareDialog = ref(false);
const shareLink = ref('');

// Friend pins management
const friendMarkers = ref([]);
const friendLocations = ref({});

// Center to user's pins (ignore friends)
function centerToMyPins() {
  try {
    if (!locations.value || locations.value.length === 0 || !map.value || !L.value) return;
    const bounds = L.value.latLngBounds(
      locations.value.map(loc => [loc.coordinates[1], loc.coordinates[0]])
    );
    map.value.fitBounds(bounds, { padding: [50, 50] });
  } catch (e) {
    console.error('Error centering map to pins:', e);
  }
}

// Request and center on current device location
function setCurrentLocation() {
  try {
    requestUserLocation();
  } catch (e) {
    console.error('Error setting current location:', e);
  }
}

async function shareMap() {
  try {
    const response = await fetch('http://localhost:8080/api/locations/share', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token.value}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      const { shareId } = await response.json();
      shareLink.value = `${window.location.origin}/shared-map/${shareId}`;
      showShareDialog.value = true;
    }
  } catch (error) {
    console.error('Error sharing map:', error);
    alert('Failed to generate share link');
  }
}

function copyLink() {
  navigator.clipboard.writeText(shareLink.value);
  alert('Link copied to clipboard!');
}

// Function to display friend locations on map
const displayFriendLocations = async (enabledFriendIds) => {
  // Clear previous friend markers
  friendMarkers.value.forEach(marker => marker.remove());
  friendMarkers.value = [];

  if (!enabledFriendIds.length) return;

  // Fetch locations for enabled friends
  const locations = await fetchMultipleFriendsLocations(enabledFriendIds);
  friendLocations.value = locations;

  // Create a custom friend icon (different color)
  const friendIcon = L.value.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  // Add markers for each friend's locations
  Object.entries(locations).forEach(([friendId, friendLocs]) => {
    const friend = friends.value.find(f => f.id === friendId);
    const friendName = friend ? friend.username : 'Friend';

    friendLocs.forEach(location => {
      const marker = L.value.marker([location.coordinates[1], location.coordinates[0]], {
        icon: friendIcon
      }).addTo(map.value);

      // Create rich popup content with friend info and all location details
      const popupContent = createFriendPopupContent(location, friendName);
      marker.bindPopup(popupContent, {
        maxWidth: 300,
        className: 'custom-popup friend-popup'
      });
      friendMarkers.value.push(marker);
    });
  });

  // Fit map to show all markers if there are any
  const allMarkerCoords = [
    ...locations.value.map(loc => [loc.coordinates[1], loc.coordinates[0]]),
    ...Object.values(locations).flat().map(loc => [loc.coordinates[1], loc.coordinates[0]])
  ];

  if (allMarkerCoords.length > 0) {
    const bounds = L.value.latLngBounds(allMarkerCoords);
    map.value.fitBounds(bounds, { padding: [50, 50] });
  }
};

// Listen for friend pins toggle events
const handleFriendPinsToggle = (event) => {
  const { enabledFriendIds } = event.detail;
  displayFriendLocations(enabledFriendIds);
};

// Load initial friend pins state
const loadInitialFriendPins = () => {
  try {
    const savedEnabledIds = localStorage.getItem('enabledFriendPins');
    if (savedEnabledIds) {
      const enabledFriendIds = JSON.parse(savedEnabledIds);
      displayFriendLocations(enabledFriendIds);
    }
  } catch (error) {
    console.error('Error loading initial friend pins:', error);
  }
};

// Create rich popup content for friend locations
const createFriendPopupContent = (location, friendName) => {
  const getSpicyLevel = (level) => {
    return '🌶️'.repeat(level || 3);
  };

  const getRating = (rating) => {
    return '⭐'.repeat(rating || 5);
  };

  return `
    <div class="location-popup friend-location">
      <h3 style="margin: 0 0 10px 0; color: #dc2626; font-weight: bold; font-size: 16px;">
        ${friendName}'s ${location.nickname || 'Location'}
      </h3>
      
      <div style="margin-bottom: 8px;">
        <strong style="color: #333;">Description:</strong><br>
        <span style="color: #666;">${location.description || 'No description'}</span>
      </div>

      ${location.mood ? `
      <div style="margin-bottom: 6px;">
        <strong style="color: #333;">Mood:</strong> <span style="font-size: 14px;">${location.mood}</span>
      </div>` : ''}

      ${location.vibe ? `
      <div style="margin-bottom: 6px;">
        <strong style="color: #333;">Vibe:</strong> <span style="font-size: 14px;">${location.vibe}</span>
      </div>` : ''}

      <div style="display: flex; gap: 15px; margin-bottom: 8px;">
        <div>
          <strong style="color: #333;">Spicy:</strong> <span style="font-size: 16px;">${getSpicyLevel(location.spicyLevel)}</span>
        </div>
        <div>
          <strong style="color: #333;">Rating:</strong> <span style="font-size: 14px;">${getRating(location.rating)}</span>
        </div>
      </div>

      ${location.duration ? `
      <div style="margin-bottom: 6px;">
        <strong style="color: #333;">Duration:</strong> <span style="font-size: 14px;">${location.duration}</span>
      </div>` : ''}

      ${location.season ? `
      <div style="margin-bottom: 6px;">
        <strong style="color: #333;">Season:</strong> <span style="font-size: 14px;">${location.season}</span>
      </div>` : ''}

      ${location.weatherMood ? `
      <div style="margin-bottom: 6px;">
        <strong style="color: #333;">Weather:</strong> <span style="font-size: 14px;">${location.weatherMood}</span>
      </div>` : ''}

      ${location.specialFeatures && location.specialFeatures.length > 0 ? `
      <div style="margin-bottom: 8px;">
        <strong style="color: #333;">Special Features:</strong><br>
        <div style="display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px;">
          ${location.specialFeatures.map(feature => `<span style="background: #fee2e2; color: #dc2626; padding: 2px 6px; border-radius: 12px; font-size: 12px;">${feature}</span>`).join('')}
        </div>
      </div>` : ''}

      ${location.memoryNote ? `
      <div style="margin-bottom: 8px;">
        <strong style="color: #333;">Memory:</strong><br>
        <span style="font-style: italic; color: #666; font-size: 13px;">"${location.memoryNote}"</span>
      </div>` : ''}

      <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #9ca3af;">
        ${location.wouldRepeat !== undefined ? 
          `<div>Would repeat: ${location.wouldRepeat ? '✅ Yes!' : '❌ Nah'}</div>` : ''}
        <div>Added: ${new Date(location.createdAt).toLocaleDateString()}</div>
      </div>
    </div>
  `;
};


// Function to display other user's locations
function displayOtherUserLocations(userLocations) {
  // Clear previous other user markers
  otherUserMarkers.value.forEach(marker => marker.remove());
  otherUserMarkers.value = [];

  // Create a custom red icon
  const redIcon = L.value.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  // Add markers for the other user's locations
  userLocations.forEach(location => {
    const marker = L.value.marker([location.coordinates[1], location.coordinates[0]], {
      icon: redIcon
    }).addTo(map.value);

    marker.bindPopup(`<b>${selectedUser.value.username}'s location</b><br>${location.description || 'No description'}`);
    otherUserMarkers.value.push(marker);
  });

  // Fit map to show all markers (both own and other user's)
  if (userLocations.length > 0) {
    const allMarkerCoords = [
      ...locations.value.map(loc => [loc.coordinates[1], loc.coordinates[0]]),
      ...userLocations.map(loc => [loc.coordinates[1], loc.coordinates[0]])
    ];

    if (allMarkerCoords.length > 0) {
      const bounds = L.value.latLngBounds(allMarkerCoords);
      map.value.fitBounds(bounds, { padding: [50, 50] });
    }
  }
}

// Initialize map and fetch locations
onMounted(async () => {
    await initMap();

    await fetchMyLocations();

    // Request user location
    requestUserLocation();

    // Add event listener for friend pins toggle
    if (process.client) {
      window.addEventListener('friendPinsToggled', handleFriendPinsToggle);
      // Load initial friend pins after map is ready
      setTimeout(loadInitialFriendPins, 1000);
    }
});

onUnmounted(() => {
  if (map.value && clickListener) {
    map.value.off('click', clickListener);
  }
  
  // Clean up friend pins event listener
  if (process.client) {
    window.removeEventListener('friendPinsToggled', handleFriendPinsToggle);
  }
  
  // Clean up friend markers
  friendMarkers.value.forEach(marker => marker.remove());
});


// Watch for location changes and update map
watch(locations, (newLocations) => {
  if (newLocations && map.value) {
    displayLocationsOnMap(locations);
  }
}, { deep: true });



function selectLocation(location) {
  map.value.setView([location.coordinates[1], location.coordinates[0]], 15);
}

async function deleteLocation(locationId) {
  if (!confirm('Are you sure you want to delete this location?')) {
    return;
  }

  await apiDeleteLocation(locationId);
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString();
}
</script>

<style scoped>
/* Add this new style for the address search button in popup */
:deep(.add-here-btn) {
  background-color: rgb(217, 70, 239);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  margin-top: 8px;
  cursor: pointer;
}

:deep(.add-here-btn:hover) {
  background-color: rgb(192, 38, 211);
}

/* Add these new styles for the slide-up panel */
.translate-y-full {
  transform: translateY(100%);
}

/* Existing styles */
.user-location-marker {
  display: flex;
  justify-content: center;
  align-items: center;
}

.user-location-marker::before {
  content: '';
  position: absolute;
  width: 30px;
  height: 30px;
  background-color: rgba(59, 130, 246, 0.3);
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    transform: scale(0.5);
    opacity: 1;
  }

  100% {
    transform: scale(1.5);
    opacity: 0;
  }
}
</style>
