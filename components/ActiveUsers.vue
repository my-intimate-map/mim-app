<template>
  <div class="bg-slate-700/60 rounded-lg p-4">
    <h2 class="text-white text-xl mb-4 flex items-center">
      Active Users 
      <span class="ml-2 bg-fuchsia-500 text-white text-sm px-2 py-1 rounded-full">{{ activeUsers.length }}</span>
    </h2>
    
    <div v-if="loading" class="text-white">Loading active users...</div>
    
    <div v-else-if="activeUsers.length === 0" class="text-slate-400">
      No users currently online
    </div>
    
    <div v-else class="flex flex-col gap-2">
      <div 
        v-for="user in activeUsers" 
        :key="user._id"
        :class="[
          'flex items-center p-2 rounded cursor-pointer transition-colors',
          selectedUser && selectedUser._id === user._id ? 'bg-fuchsia-700/50' : 'bg-slate-700 hover:bg-slate-600'
        ]"
        @click="$emit('view-locations', user)"
      >
        <div class="w-8 h-8 rounded-full bg-fuchsia-600 flex items-center justify-center text-white font-bold mr-3">
          {{ user.username.charAt(0).toUpperCase() }}
        </div>
        <div class="flex-1">
          <div class="text-white">{{ user.username }}</div>
          <div class="text-slate-400 text-xs">{{ formatLastActive(user.lastActive) }}</div>
        </div>
        <div v-if="selectedUser && selectedUser._id === user._id" class="text-xs text-fuchsia-400">
          Viewing
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useAuth } from '~/composables/useAuth';

const props = defineProps({
  selectedUser: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['view-locations']);

const { token } = useAuth();
const activeUsers = ref([]);
const loading = ref(true);
let refreshInterval = null;

onMounted(() => {
  fetchActiveUsers();
  // Refresh active users every 10 seconds
  refreshInterval = setInterval(fetchActiveUsers, 30000);
});

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval);
  }
});

const { public: { apiBase } } = useRuntimeConfig();

async function fetchActiveUsers() {
  loading.value = true;
  try {
    const response = await $fetch(`${apiBase}/auth/active-users`, {
      headers: {
        'Authorization': `Bearer ${token.value}`,
        'Content-Type': 'application/json'
      }
    });

    activeUsers.value = response.users || [];
  } catch (error) {
    console.error('Error fetching active users:', error);
  } finally {
    loading.value = false;
  }
}

function formatLastActive(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
}
</script>
