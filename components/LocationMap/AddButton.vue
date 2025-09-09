<template>
  <!-- Add Button -->
  <button @click="handleAddButtonClick"
    class="fixed bottom-24 rounded-full p-4 bg-fuchsia-500 text-white shadow-lg hover:bg-fuchsia-700 active:bg-fuchsia-800 flex items-center justify-center z-10">
    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
    </svg>
  </button>

  <!-- Click instruction popup -->
  <div v-if="showClickInstruction" class="fixed inset-x-4 bottom-40 z-50">
    <div class="bg-slate-800 border border-fuchsia-500 rounded-lg p-4 shadow-lg max-w-sm mx-auto">
      <div class="flex items-center gap-3 mb-2">
        <div class="bg-fuchsia-500 rounded-full p-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <h3 class="text-white font-semibold">Choose Your Location</h3>
      </div>
      <p class="text-slate-300 text-sm mb-3">
        Tap anywhere on the map to select where this amazing moment happened!
      </p>
      <button @click="showClickInstruction = false" 
              class="w-full bg-slate-600 text-white py-2 rounded hover:bg-slate-700 transition text-sm">
        Got it!
      </button>
    </div>
  </div>

  <!-- Add location form - Mobile first slide-up panel -->
  <div v-if="showAddForm" class="fixed inset-x-0 bottom-0 z-50 transition-transform duration-300 transform"
    :class="{ 'translate-y-0': showAddForm, 'translate-y-full': !showAddForm }">
    <div class="bg-slate-800 rounded-t-xl p-6 w-full max-h-[60vh] overflow-y-auto shadow-lg">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-white text-lg font-medium">✨ Add New Location</h3>
        <button @click="cancelAddLocation" class="text-slate-400 hover:text-white">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24"
            stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Instruction Message -->
      <div v-if="!newLocation.coordinates || (newLocation.coordinates[0] === 0 && newLocation.coordinates[1] === 0)" 
           class="bg-fuchsia-500/20 border border-fuchsia-500 text-fuchsia-100 p-3 rounded mb-4 text-center">
        <div class="flex items-center justify-center gap-2 mb-1">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span class="font-semibold">📍 Select Location First</span>
        </div>
        <p class="text-sm">Please tap/click on the map to choose your location before filling out the form</p>
      </div>
      
      <div v-else class="bg-green-500/20 border border-green-500 text-green-100 p-3 rounded mb-4 text-center">
        <div class="flex items-center justify-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
          <span class="font-semibold">✅ Location Selected!</span>
        </div>
      </div>

      <!-- Error message -->
      <div v-if="error" class="bg-red-500/20 border border-red-500 text-red-100 p-3 rounded mb-4">
        {{ error }}
      </div>

      <form @submit.prevent="handleSave" class="flex flex-col gap-4">
        <!-- Basic Info -->
        <div class="flex flex-col gap-1">
          <label for="nickname" class="text-white font-medium">🏷️ Nickname (Optional)</label>
          <input id="nickname" v-model="newLocation.nickname" type="text"
            class="bg-slate-700 text-white p-3 rounded border border-slate-600 focus:border-fuchsia-500 focus:outline-none"
            placeholder="The Love Nest, Paradise Point..." maxlength="50">
        </div>

        <div class="flex flex-col gap-1">
          <label for="description" class="text-white font-medium">📝 Description</label>
          <textarea id="description" v-model="newLocation.description"
            class="bg-slate-700 text-white p-3 rounded border border-slate-600 focus:border-fuchsia-500 focus:outline-none"
            rows="3" placeholder="Describe this amazing experience..." required></textarea>
        </div>

        <!-- Fun Fields -->
        <div class="grid grid-cols-1 gap-4">
          <!-- Mood -->
          <div class="flex flex-col gap-1">
            <label for="mood" class="text-white font-medium">💭 How was the mood?</label>
            <select id="mood" v-model="newLocation.mood"
              class="bg-slate-700 text-white p-3 rounded border border-slate-600 focus:border-fuchsia-500 focus:outline-none">
              <option value="😊 Good">😊 Good</option>
              <option value="🔥 Fire">🔥 Fire</option>
              <option value="💦 Steamy">💦 Steamy</option>
              <option value="🌟 Amazing">🌟 Amazing</option>
              <option value="😍 Mind-blowing">😍 Mind-blowing</option>
              <option value="🥰 Sweet">🥰 Sweet</option>
              <option value="😈 Naughty">😈 Naughty</option>
              <option value="💕 Romantic">💕 Romantic</option>
              <option value="🎉 Wild">🎉 Wild</option>
              <option value="🤤 Delicious">🤤 Delicious</option>
            </select>
          </div>

          <!-- Vibe -->
          <div class="flex flex-col gap-1">
            <label for="vibe" class="text-white font-medium">🌈 What was the vibe?</label>
            <select id="vibe" v-model="newLocation.vibe"
              class="bg-slate-700 text-white p-3 rounded border border-slate-600 focus:border-fuchsia-500 focus:outline-none">
              <option value="🏠 Cozy Indoor">🏠 Cozy Indoor</option>
              <option value="🌳 Nature Adventure">🌳 Nature Adventure</option>
              <option value="🏖️ Beach Vibes">🏖️ Beach Vibes</option>
              <option value="🌃 City Night">🌃 City Night</option>
              <option value="🚗 Car Fun">🚗 Car Fun</option>
              <option value="🏨 Hotel Stay">🏨 Hotel Stay</option>
              <option value="🎪 Spontaneous">🎪 Spontaneous</option>
              <option value="💫 Under Stars">💫 Under Stars</option>
              <option value="🌅 Sunrise Special">🌅 Sunrise Special</option>
              <option value="🌙 Midnight Magic">🌙 Midnight Magic</option>
            </select>
          </div>

          <!-- Rating and Spicy Level -->
          <div class="grid grid-cols-2 gap-3">
            <div class="flex flex-col gap-1">
              <label for="spicyLevel" class="text-white font-medium">🌶️ Spicy Level</label>
              <select id="spicyLevel" v-model="newLocation.spicyLevel"
                class="bg-slate-700 text-white p-3 rounded border border-slate-600 focus:border-fuchsia-500 focus:outline-none">
                <option value="1">🌶️ Mild</option>
                <option value="2">🌶️🌶️ Medium</option>
                <option value="3">🌶️🌶️🌶️ Spicy</option>
                <option value="4">🌶️🌶️🌶️🌶️ Hot</option>
                <option value="5">🌶️🌶️🌶️🌶️🌶️ Fire!</option>
              </select>
            </div>

            <div class="flex flex-col gap-1">
              <label for="rating" class="text-white font-medium">⭐ Rating</label>
              <select id="rating" v-model="newLocation.rating"
                class="bg-slate-700 text-white p-3 rounded border border-slate-600 focus:border-fuchsia-500 focus:outline-none">
                <option value="1">⭐ Meh</option>
                <option value="2">⭐⭐ OK</option>
                <option value="3">⭐⭐⭐ Good</option>
                <option value="4">⭐⭐⭐⭐ Great</option>
                <option value="5">⭐⭐⭐⭐⭐ Perfect!</option>
              </select>
            </div>
          </div>

          <!-- Duration -->
          <div class="flex flex-col gap-1">
            <label for="duration" class="text-white font-medium">⏱️ How long?</label>
            <select id="duration" v-model="newLocation.duration"
              class="bg-slate-700 text-white p-3 rounded border border-slate-600 focus:border-fuchsia-500 focus:outline-none">
              <option value="⚡ Quick (< 15min)">⚡ Quick (< 15min)</option>
              <option value="⏰ Perfect (15-30min)">⏰ Perfect (15-30min)</option>
              <option value="⏳ Extended (30min-1hr)">⏳ Extended (30min-1hr)</option>
              <option value="🕐 Marathon (1hr+)">🕐 Marathon (1hr+)</option>
              <option value="🌅 All Night">🌅 All Night</option>
            </select>
          </div>

          <!-- Season and Weather -->
          <div class="grid grid-cols-2 gap-3">
            <div class="flex flex-col gap-1">
              <label for="season" class="text-white font-medium">🌞 Season</label>
              <select id="season" v-model="newLocation.season"
                class="bg-slate-700 text-white p-3 rounded border border-slate-600 focus:border-fuchsia-500 focus:outline-none">
                <option value="🌸 Spring Fling">🌸 Spring Fling</option>
                <option value="☀️ Summer Heat">☀️ Summer Heat</option>
                <option value="🍂 Autumn Passion">🍂 Autumn Passion</option>
                <option value="❄️ Winter Warmth">❄️ Winter Warmth</option>
              </select>
            </div>

            <div class="flex flex-col gap-1">
              <label for="weatherMood" class="text-white font-medium">🌤️ Weather</label>
              <select id="weatherMood" v-model="newLocation.weatherMood"
                class="bg-slate-700 text-white p-3 rounded border border-slate-600 focus:border-fuchsia-500 focus:outline-none">
                <option value="☀️ Sunny & Hot">☀️ Sunny & Hot</option>
                <option value="🌧️ Rainy & Cozy">🌧️ Rainy & Cozy</option>
                <option value="❄️ Snowy & Warm">❄️ Snowy & Warm</option>
                <option value="⛅ Cloudy & Calm">⛅ Cloudy & Calm</option>
                <option value="⛈️ Stormy & Wild">⛈️ Stormy & Wild</option>
                <option value="🌈 After the Rain">🌈 After the Rain</option>
              </select>
            </div>
          </div>

          <!-- Special Features -->
          <div class="flex flex-col gap-1">
            <label class="text-white font-medium">✨ Special Features</label>
            <div class="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
              <label v-for="feature in specialFeatureOptions" :key="feature" 
                class="flex items-center gap-2 text-sm text-white">
                <input type="checkbox" :value="feature" v-model="newLocation.specialFeatures"
                  class="rounded bg-slate-700 border-slate-600 text-fuchsia-500 focus:ring-fuchsia-500">
                <span>{{ feature }}</span>
              </label>
            </div>
          </div>

          <!-- Memory Note -->
          <div class="flex flex-col gap-1">
            <label for="memoryNote" class="text-white font-medium">💭 Special Memory (Optional)</label>
            <textarea id="memoryNote" v-model="newLocation.memoryNote"
              class="bg-slate-700 text-white p-3 rounded border border-slate-600 focus:border-fuchsia-500 focus:outline-none"
              rows="2" placeholder="Any special memory about this moment..." maxlength="200"></textarea>
          </div>

          <!-- Would Repeat -->
          <div class="flex items-center gap-3">
            <label class="text-white font-medium">🔄 Would you repeat this?</label>
            <label class="flex items-center gap-2 text-white">
              <input type="radio" :value="true" v-model="newLocation.wouldRepeat"
                class="text-fuchsia-500 focus:ring-fuchsia-500">
              <span>✅ Hell yes!</span>
            </label>
            <label class="flex items-center gap-2 text-white">
              <input type="radio" :value="false" v-model="newLocation.wouldRepeat"
                class="text-fuchsia-500 focus:ring-fuchsia-500">
              <span>❌ Nah</span>
            </label>
          </div>
        </div>

        <div class="flex gap-2 mt-6">
          <button type="submit"
            class="flex-1 bg-fuchsia-500 text-white py-3 rounded-lg font-medium hover:bg-fuchsia-700 active:bg-fuchsia-800 transition"
            :disabled="isSaving">
            {{ isSaving ? 'Saving...' : '🚀 Save This Amazing Location!' }}
          </button>

          <button type="button" @click="handleCancel"
            class="bg-slate-600 text-white px-4 py-3 rounded-lg hover:bg-slate-700 active:bg-slate-800 transition">
            Cancel
          </button>
        </div>
      </form>
    </div>
  </div>  
</template>

<script setup>
import { inject, onMounted, onUnmounted, watchEffect } from 'vue';
import { useLocations } from '~/composables/useLocations';

const map = inject('map');
const L = inject('L');

const {
  addNewLocation,
  cancelAddLocation,
  showAddForm,
  saveLocation,
  newLocation,
  isSaving,
  error,
} = useLocations();

// Special features options
const specialFeatureOptions = [
  '🕯️ Candles', '🎵 Music', '🌹 Flowers', '🥂 Champagne', '🛁 Hot Bath', 
  '🌊 Water Feature', '🔥 Fireplace', '🌟 Great View', '🏔️ Mountain View', 
  '🌊 Ocean View', '🎭 Role Play', '💎 Luxury', '🎪 Adventure', '💕 Romantic Setup'
];

let clickListener = null;
let tempMarker = null;
const showClickInstruction = ref(false);

const handleAddButtonClick = () => {
  // If we already have a location selected or if form is already open, just open the form
  if (newLocation.value.coordinates && 
      newLocation.value.coordinates[0] !== 0 && 
      newLocation.value.coordinates[1] !== 0) {
    addNewLocation();
  } else {
    // Show instruction and enable map clicking
    showClickInstruction.value = true;
    enableMapClicking();
  }
};

const enableMapClicking = () => {
  if (map?.value && L?.value && !clickListener) {
    clickListener = (e) => {
      if (tempMarker) {
        tempMarker.remove();
      }
      newLocation.value.coordinates = [e.latlng.lng, e.latlng.lat];
      tempMarker = L.value.marker([e.latlng.lat, e.latlng.lng]).addTo(map.value);
      
      // Hide instruction and show form
      showClickInstruction.value = false;
      addNewLocation();
    };
    map.value.on('click', clickListener);
  }
};

const disableMapClicking = () => {
  if (map?.value && clickListener) {
    map.value.off('click', clickListener);
    clickListener = null;
  }
};

// Handle map clicking when add form is open
onMounted(() => {
  watchEffect(() => {
    if (showAddForm.value && map?.value && L?.value) {
      // Enable map clicking if not already enabled
      if (!clickListener) {
        enableMapClicking();
      }
    } else if (!showClickInstruction.value) {
      // Disable map clicking only if instruction is not showing
      disableMapClicking();
      if (tempMarker) {
        tempMarker.remove();
        tempMarker = null;
      }
    }
  });
});

onUnmounted(() => {
  disableMapClicking();
  if (tempMarker) {
    tempMarker.remove();
  }
});

const handleCancel = () => {
  if (tempMarker) {
    tempMarker.remove();
    tempMarker = null;
  }
  disableMapClicking();
  showClickInstruction.value = false;
  cancelAddLocation();
};

const handleSave = async () => {
  if (!newLocation.value.coordinates) {
    alert('Please select a location on the map');
    return;
  }
  
  await saveLocation();
  
  if (tempMarker) {
    tempMarker.remove();
    tempMarker = null;
  }
};
</script>