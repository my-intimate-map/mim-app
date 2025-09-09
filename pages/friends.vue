<template>
  <div class="pb-20">
    <!-- Header -->
    <!-- <header class="fixed top-0 left-0 right-0 bg-slate-800/80 backdrop-blur-sm border-b border-slate-700 h-16 flex items-center px-4 z-10">
      <h1 class="text-white text-xl font-semibold">Friends</h1>
    </header> -->

    <!-- Friends List -->
    <div class="max-w-md mx-auto px-4">
      <!-- Friend Requests Section -->
      <div class="mb-6" v-if="friendRequests.length > 0">
        <h2 class="text-lg font-medium text-white mb-3">Friend Requests</h2>
        <div class="space-y-3">
          <div v-for="request in friendRequests" :key="request._id" class="bg-slate-700/60 rounded-lg shadow p-4 flex items-center justify-between">
            <div class="flex items-center">
              <div>
                <p class="text-sm font-medium text-slate-300">{{ request.requester.username }}</p>
                <p class="text-xs text-slate-400">{{ request.requester.email }}</p>
              </div>
            </div>
            <div class="flex space-x-2">
              <button @click="handleAcceptRequest(request._id)" class="px-3 py-1 bg-fuchsia-600 text-white text-sm rounded-md hover:bg-fuchsia-700">
                Accept
              </button>
              <button @click="handleRejectRequest(request._id)" class="px-3 py-1 bg-slate-700 text-slate-300 text-sm rounded-md hover:bg-slate-600">
                Reject
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Friends List Section -->
      <div>
        <div class="flex justify-between items-center mb-3">
          <h2 class="text-lg font-medium text-white">My Friends</h2>
          <button @click="showAddFriend = true" class="px-3 py-1 bg-fuchsia-600 text-white text-sm rounded-md hover:bg-fuchsia-700">
            Add Friend
          </button>
        </div>
        <div class="space-y-3" v-if="friends.length > 0">
          <div v-for="friend in friends" :key="friend.id" class="bg-slate-700/60 rounded-lg shadow p-4">
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center">
                <div>
                  <p class="text-sm font-medium text-slate-300">{{ friend.username }}</p>
                  <p class="text-xs text-slate-400">Last active: {{ formatLastActive(friend.lastActive) }}</p>
                  <span v-if="friend.isOnline" class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-1">
                    Online
                  </span>
                </div>
              </div>
              <button @click="viewFriendMap(friend.id)" class="px-3 py-1 bg-fuchsia-600 text-white text-sm rounded-md hover:bg-fuchsia-700">
                View Map
              </button>
            </div>
            
            <!-- Add pins to map toggle -->
            <div class="flex items-center justify-between pt-2 border-t border-slate-600">
              <span class="text-sm text-slate-300">Add pins to map</span>
              <label class="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  :checked="friend.showPinsOnMap" 
                  @change="toggleFriendPins(friend.id)"
                  class="sr-only peer"
                >
                <div class="w-11 h-6 bg-slate-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-fuchsia-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-fuchsia-600"></div>
              </label>
            </div>
          </div>
        </div>
        <div v-else-if="!isLoading" class="text-center py-8">
          <p class="text-slate-400">No friends yet. Add some friends to get started!</p>
        </div>
      </div>
    </div>

    <!-- Add Friend Modal -->
    <div v-if="showAddFriend" class="fixed inset-0 bg-black/50 flex items-center justify-center z-20">
      <div class="bg-slate-800 rounded-lg p-6 w-full max-w-sm mx-4 max-h-[80vh] overflow-y-auto">
        <h3 class="text-lg font-medium text-white mb-4">Add Friend</h3>
        
        <!-- Error message -->
        <div v-if="error" class="bg-red-500/20 border border-red-500 text-red-100 p-3 rounded mb-4">
          {{ error }}
        </div>
        
        <!-- Search input -->
        <div class="mb-4">
          <input
            v-model="searchQuery"
            @input="handleSearch"
            type="text"
            placeholder="Search by username"
            class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:border-fuchsia-500 focus:outline-none"
          />
        </div>

        <!-- Search results -->
        <div v-if="searchResults.length > 0" class="mb-4 max-h-48 overflow-y-auto">
          <h4 class="text-sm font-medium text-white mb-2">Search Results</h4>
          <div class="space-y-2">
            <div v-for="user in searchResults" :key="user.id" class="flex items-center justify-between p-2 bg-slate-700 rounded">
              <div>
                <p class="text-sm text-white">{{ user.username }}</p>
                <p class="text-xs text-slate-400">{{ user.email }}</p>
              </div>
              <button 
                v-if="user.friendshipStatus === 'none'"
                @click="sendRequestFromSearch(user.username)"
                class="px-2 py-1 bg-fuchsia-600 text-white text-xs rounded hover:bg-fuchsia-700"
                :disabled="isLoading"
              >
                Add
              </button>
              <span v-else-if="user.friendshipStatus === 'friends'" class="text-xs text-green-400">Friends</span>
              <span v-else-if="user.friendshipStatus === 'sent'" class="text-xs text-yellow-400">Sent</span>
              <span v-else-if="user.friendshipStatus === 'received'" class="text-xs text-blue-400">Received</span>
            </div>
          </div>
        </div>

        <div class=" pt-4">
          <div class="flex justify-end space-x-2">
            <button @click="showAddFriend = false; closeSearch()" class="px-4 py-2 bg-slate-700 text-slate-300 rounded-md hover:bg-slate-600">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Navigation -->
    <BottomNavigation />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useFriends } from '~/composables/useFriends';

definePageMeta({
  layout: 'account'
})

const router = useRouter();
const showAddFriend = ref(false);
const friendUsername = ref('');
const showSearch = ref(false);
const searchQuery = ref('');

const {
  friends,
  friendRequests,
  searchResults,
  isLoading,
  error,
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  removeFriend,
  searchUsers,
  clearSearch,
  initializeFriends
} = useFriends();

// State to track which friends' pins should be shown on the map
const friendPinStates = ref(new Map());

// Toggle friend pins on map
const toggleFriendPins = (friendId) => {
  const currentState = friendPinStates.value.get(friendId) || false;
  friendPinStates.value.set(friendId, !currentState);
  
  // Update the friend object to reflect the new state
  const friendIndex = friends.value.findIndex(f => f.id === friendId);
  if (friendIndex !== -1) {
    friends.value[friendIndex].showPinsOnMap = !currentState;
  }
  
  // Save to localStorage for persistence
  const friendPinStatesArray = Array.from(friendPinStates.value.entries());
  localStorage.setItem('friendPinStates', JSON.stringify(friendPinStatesArray));
  
  // Emit event or call a method to update the main map
  updateMainMapWithFriendPins();
};

// Load friend pin states from localStorage
const loadFriendPinStates = () => {
  try {
    const saved = localStorage.getItem('friendPinStates');
    if (saved) {
      const statesArray = JSON.parse(saved);
      friendPinStates.value = new Map(statesArray);
      
      // Update friends data with saved states
      friends.value.forEach(friend => {
        friend.showPinsOnMap = friendPinStates.value.get(friend.id) || false;
      });
    }
  } catch (error) {
    console.error('Error loading friend pin states:', error);
  }
};

// Update main map with friend pins - this will communicate with the map component
const updateMainMapWithFriendPins = () => {
  // Get all friends that should show pins
  const friendsToShow = friends.value.filter(friend => friend.showPinsOnMap);
  
  // Store in global state or emit event that the map component can listen to
  const enabledFriendIds = friendsToShow.map(friend => friend.id);
  localStorage.setItem('enabledFriendPins', JSON.stringify(enabledFriendIds));
  
  // Trigger a custom event that the map component can listen to
  if (process.client) {
    window.dispatchEvent(new CustomEvent('friendPinsToggled', { 
      detail: { enabledFriendIds } 
    }));
  }
};

// Initialize friends data when component mounts
onMounted(async () => {
  await initializeFriends();
  loadFriendPinStates();
});

// Handle accepting friend request
const handleAcceptRequest = async (requestId) => {
  const success = await acceptFriendRequest(requestId);
  if (success) {
    console.log('Friend request accepted');
  }
};

// Handle rejecting friend request
const handleRejectRequest = async (requestId) => {
  const success = await rejectFriendRequest(requestId);
  if (success) {
    console.log('Friend request rejected');
  }
};


// Handle search input
const handleSearch = async () => {
  if (searchQuery.value.trim().length >= 2) {
    await searchUsers(searchQuery.value);
    showSearch.value = true;
  } else {
    clearSearch();
    showSearch.value = false;
  }
};

// Close search
const closeSearch = () => {
  showSearch.value = false;
  searchQuery.value = '';
  clearSearch();
};

// Send friend request from search results
const sendRequestFromSearch = async (username) => {
  const success = await sendFriendRequest(username);
  if (success) {
    // Refresh search to update status
    await searchUsers(searchQuery.value);
  }
};

const viewFriendMap = (friendId) => {
  router.push(`/shared-map/${friendId}`);
};

// Format last active time
const formatLastActive = (lastActive) => {
  if (!lastActive) return 'Never';
  const date = new Date(lastActive);
  const now = new Date();
  const diff = now - date;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};
</script>