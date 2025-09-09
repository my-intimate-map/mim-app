<template>
  <div class="space-y-6">
    <!-- User Profile Section -->
    <div class="bg-slate-700/60 rounded-lg p-6">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-white text-xl font-semibold">Profile</h2>
        <!-- <button 
          @click="showEditProfile = true" 
          class="text-fuchsia-400 hover:text-fuchsia-300 text-sm"
        >
          Edit Profile
        </button> -->
      </div>
      
      <div v-if="isLoading" class="text-slate-400">Loading profile...</div>
      
      <div v-else-if="user" class="space-y-4">
        <div class="flex items-center space-x-4">
          <div class="w-16 h-16 bg-fuchsia-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
            {{ user.username.charAt(0).toUpperCase() }}
          </div>
          <div>
            <h3 class="text-white text-lg font-medium">{{ user.username }}</h3>
            <p class="text-slate-400">{{ user.email }}</p>
            <p class="text-slate-500 text-sm">Member since {{ formatDate(user.createdAt) }}</p>
          </div>
        </div>
        
        <!-- Stats -->
        <div class="grid grid-cols-2 gap-4 mt-6">
          <div class="text-center">
            <div class="text-2xl font-bold text-white">{{ stats.locationsCount }}</div>
            <div class="text-slate-400 text-sm">Locations</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-white">{{ stats.friendsCount }}</div>
            <div class="text-slate-400 text-sm">Friends</div>
          </div>
        </div>
      </div>
    </div>


    <!-- Map Section -->
    <div class="bg-slate-700/60 rounded-lg overflow-hidden">
      <div class="p-4 border-b border-slate-600">
        <h3 class="text-white text-lg font-medium">Your Map</h3>
      </div>
      <LocationMap />
    </div>

    <!-- Edit Profile Modal -->
    <div v-if="showEditProfile" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-slate-800 rounded-lg p-6 w-full max-w-sm mx-4">
        <h3 class="text-lg font-medium text-white mb-4">Edit Profile</h3>
        
        <div v-if="error" class="bg-red-500/20 border border-red-500 text-red-100 p-3 rounded mb-4">
          {{ error }}
        </div>
        
        <form @submit.prevent="handleUpdateProfile" class="space-y-4">
          <div>
            <label for="username" class="block text-white text-sm font-medium mb-1">Username</label>
            <input
              id="username"
              v-model="editForm.username"
              type="text"
              class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:border-fuchsia-500 focus:outline-none"
              required
            />
          </div>
          
          <div>
            <label for="email" class="block text-white text-sm font-medium mb-1">Email</label>
            <input
              id="email"
              v-model="editForm.email"
              type="email"
              class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:border-fuchsia-500 focus:outline-none"
              required
            />
          </div>
          
          <div class="flex justify-end space-x-2 pt-4">
            <button 
              type="button" 
              @click="cancelEditProfile"
              class="px-4 py-2 bg-slate-700 text-slate-300 rounded-md hover:bg-slate-600"
            >
              Cancel
            </button>
            <button 
              type="submit"
              class="px-4 py-2 bg-fuchsia-600 text-white rounded-md hover:bg-fuchsia-700"
              :disabled="isLoading"
            >
              {{ isLoading ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </form>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useCurrentUser } from '~/composables/useCurrentUser';

definePageMeta({
  layout: 'account'
});

const {
  user,
  stats,
  isLoading,
  error,
  updateProfile,
  initializeUser,
  formatDate
} = useCurrentUser();

// Modal states
const showEditProfile = ref(false);

// Form data
const editForm = ref({
  username: '',
  email: ''
});

onMounted(() => {
  initializeUser();
});

// Edit profile handlers
const openEditProfile = () => {
  if (user.value) {
    editForm.value = {
      username: user.value.username,
      email: user.value.email
    };
    showEditProfile.value = true;
  }
};

const cancelEditProfile = () => {
  showEditProfile.value = false;
  editForm.value = { username: '', email: '' };
};

const handleUpdateProfile = async () => {
  const success = await updateProfile(editForm.value);
  if (success) {
    showEditProfile.value = false;
  }
};
</script>

<style scoped>
:deep(.leaflet-container) {
  height: 50vh;
  width: 100%;
  border-radius: 0 0 0.5rem 0.5rem;
}
</style>