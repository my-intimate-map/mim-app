<template>
  <div class="min-h-screen bg-slate-900 flex flex-col p-6">
    <div class="max-w-6xl mx-auto w-full flex-1">
      <div v-if="loading" class="text-white">Loading shared map...</div>
      
      <div v-else-if="error" class="text-red-500">{{ error }}</div>
      
      <div v-else class="flex flex-col gap-6">
        <div class="bg-slate-700/60 rounded-lg p-6">
          <h1 class="text-white text-2xl mb-2">{{ sharedMap.owner }}'s Map</h1>
          <p class="text-slate-400">{{ sharedMap.locations.length }} locations shared</p>
        </div>
        
        <!-- Map View -->
        <ClientOnly>
          <div class="bg-slate-700/60 rounded-lg p-4">
            <div id="shared-map" class="h-96 w-full rounded-lg"></div>
          </div>
        </ClientOnly>
        
        <!-- Locations List -->
        <div class="bg-slate-700/60 rounded-lg p-4">
          <div class="flex flex-col gap-3">
            <div 
              v-for="location in sharedMap.locations" 
              :key="location._id"
              class="bg-slate-700 p-3 rounded-lg cursor-pointer"
              @click="focusLocation(location)"
            >
              <div class="text-white">{{ formatDate(location.createdAt) }}</div>
              <p class="text-slate-300 text-sm mt-1">{{ location.description }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue';

const route = useRoute();
const loading = ref(true);
const error = ref(null);
const sharedMap = ref(null);
const map = ref(null);
const mapContainer = ref(null);
let L = null;

onMounted(async () => {
  // if (process.client) {
  //   await loadSharedMap();
  // }
  if (process.client) {
    // Import Leaflet dynamically only on client-side
    const leaflet = await import('leaflet');
    L = leaflet.default;
    // Import CSS
    import('leaflet/dist/leaflet.css');

    await loadSharedMap();

    // Initialize Leaflet after data is loaded
    await initializeLeaflet();

    await nextTick();
    displayLocations();

  }
});

async function loadSharedMap() {
  try {
    const response = await fetch(`http://localhost:8080/api/locations/shared/${route.params.id}`);
    
    if (!response.ok) {
      throw new Error('Map not found or no longer available');
    }
    
    sharedMap.value = await response.json();
    
    console.log('s-', sharedMap.value)
    
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

async function initializeLeaflet() {
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  });

  map.value = L.map('shared-map').setView([0, 0], 2);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map.value);
}

function displayLocations() {
  console.log('shared', sharedMap.value)
  
  // Create an array to store all marker positions
  const markers = [];
  const markerBounds = L.latLngBounds();
  
  sharedMap.value.locations.forEach(location => {
    const position = [location.coordinates[1], location.coordinates[0]];
    
    // Add marker to map
    const marker = L.marker(position)
      .addTo(map.value)
      .bindPopup(location.description || 'No description');
    
    // Add position to bounds
    markerBounds.extend(position);
    markers.push(marker);
  });
  
  // If we have locations, fit the map to show all markers
  if (sharedMap.value.locations.length > 0) {
    // Add some padding around the bounds
    map.value.fitBounds(markerBounds, {
      padding: [50, 50],
      maxZoom: 15
    });
  }
}

function focusLocation(location) {
  map.value.setView([location.coordinates[1], location.coordinates[0]], 15);
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString();
}
</script>