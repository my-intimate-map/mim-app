<template>
  <div class="pb-20">
    <!-- Settings Content -->
    <div class="max-w-md mx-auto px-4">
      <!-- Profile Section -->
      <div class="bg-slate-700/60 rounded-lg shadow mb-6">
        <div class="p-4 border-b border-slate-600">
          <h2 class="text-lg font-medium text-white">Profile</h2>
        </div>
        <div class="p-4 space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-300 mb-1">Username</label>
            <input
              type="text"
              v-model="profile.username"
              disabled
              class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:border-fuchsia-500 focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-300 mb-1">Email</label>
            <input
              type="email"
              v-model="profile.email"
              disabled
              class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:border-fuchsia-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <!-- Privacy Section -->
      <div class="bg-slate-700/60 rounded-lg shadow mb-6">
        <div class="p-4 border-b border-slate-600">
          <h2 class="text-lg font-medium text-white">Privacy</h2>
        </div>
        <div class="p-4 space-y-4">
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-400">Share location with friends</span>
            <label class="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" v-model="privacy.shareLocation" class="sr-only peer" disabled>
              <div class="disabled w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-400">Show online status</span>
            <label class="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" v-model="privacy.showOnlineStatus" class="sr-only peer" disabled>
              <div class="disabled w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>
      </div>

      <!-- Account Settings Section -->
      <div class="bg-slate-700/60 rounded-lg shadow mb-6">
        <div class="p-4 border-b border-slate-600">
          <h2 class="text-lg font-medium text-white">Account Settings</h2>
        </div>
        <div class="p-4 space-y-3">
          <button 
            @click="showChangePassword = true"
            class="w-full text-left px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg text-white transition-colors"
          >
            Change Password
          </button>
          <button 
            @click="handleLogout"
            class="w-full text-left px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg text-white transition-colors"
          >
            Logout
          </button>
          <button 
            @click="showDeleteAccount = true"
            class="w-full text-left px-4 py-3 bg-red-600 hover:bg-red-700 rounded-lg text-white transition-colors"
          >
            Delete Account
          </button>
        </div>
      </div>

      <!-- Actions -->
      <div class="space-y-4">
        <button
          @click="saveSettings"
          class="w-full bg-fuchsia-600 text-white py-2 px-4 rounded-md hover:bg-fuchsia-700 transition-colors"
        >
          Save Changes
        </button>
      </div>
    </div>

    <!-- Change Password Modal -->
    <div v-if="showChangePassword" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-slate-800 rounded-lg p-6 w-full max-w-sm mx-4">
        <h3 class="text-lg font-medium text-white mb-4">Change Password</h3>
        
        <div v-if="error" class="bg-red-500/20 border border-red-500 text-red-100 p-3 rounded mb-4">
          {{ error }}
        </div>
        
        <form @submit.prevent="handleChangePassword" class="space-y-4">
          <div>
            <label for="currentPassword" class="block text-white text-sm font-medium mb-1">Current Password</label>
            <input
              id="currentPassword"
              v-model="passwordForm.currentPassword"
              type="password"
              class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:border-fuchsia-500 focus:outline-none"
              required
            />
          </div>
          
          <div>
            <label for="newPassword" class="block text-white text-sm font-medium mb-1">New Password</label>
            <input
              id="newPassword"
              v-model="passwordForm.newPassword"
              type="password"
              class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:border-fuchsia-500 focus:outline-none"
              required
            />
          </div>
          
          <div>
            <label for="confirmPassword" class="block text-white text-sm font-medium mb-1">Confirm New Password</label>
            <input
              id="confirmPassword"
              v-model="passwordForm.confirmPassword"
              type="password"
              class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:border-fuchsia-500 focus:outline-none"
              required
            />
          </div>
          
          <div class="flex justify-end space-x-2 pt-4">
            <button 
              type="button" 
              @click="cancelChangePassword"
              class="px-4 py-2 bg-slate-700 text-slate-300 rounded-md hover:bg-slate-600"
            >
              Cancel
            </button>
            <button 
              type="submit"
              class="px-4 py-2 bg-fuchsia-600 text-white rounded-md hover:bg-fuchsia-700"
              :disabled="isLoading"
            >
              {{ isLoading ? 'Changing...' : 'Change Password' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Account Modal -->
    <div v-if="showDeleteAccount" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-slate-800 rounded-lg p-6 w-full max-w-sm mx-4">
        <h3 class="text-lg font-medium text-white mb-4">Delete Account</h3>
        <p class="text-slate-300 text-sm mb-4">
          This action is permanent and cannot be undone. All your data will be deleted.
        </p>
        
        <div v-if="error" class="bg-red-500/20 border border-red-500 text-red-100 p-3 rounded mb-4">
          {{ error }}
        </div>
        
        <form @submit.prevent="handleDeleteAccount" class="space-y-4">
          <div>
            <label for="deletePassword" class="block text-white text-sm font-medium mb-1">Confirm your password</label>
            <input
              id="deletePassword"
              v-model="deleteForm.password"
              type="password"
              class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:border-fuchsia-500 focus:outline-none"
              required
            />
          </div>
          
          <div class="flex justify-end space-x-2 pt-4">
            <button 
              type="button" 
              @click="showDeleteAccount = false; deleteForm.password = ''"
              class="px-4 py-2 bg-slate-700 text-slate-300 rounded-md hover:bg-slate-600"
            >
              Cancel
            </button>
            <button 
              type="submit"
              class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              :disabled="isLoading"
            >
              {{ isLoading ? 'Deleting...' : 'Delete Account' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useCurrentUser } from '~/composables/useCurrentUser';
import { useAuth } from '~/composables/useAuth';

definePageMeta({
  layout: 'account'
})

const router = useRouter();
const { logout } = useAuth();

const {
  user,
  isLoading,
  error,
  changePassword,
  deleteAccount
} = useCurrentUser();

// User profile data
const profile = ref({
  username: '',
  email: ''
});

// Privacy settings
const privacy = ref({
  shareLocation: true,
  showOnlineStatus: true
});

// Modal states
const showChangePassword = ref(false);
const showDeleteAccount = ref(false);

// Form data
const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
});

const deleteForm = ref({
  password: ''
});

// Load user settings
const loadSettings = async () => {
  try {
    // Replace with actual API call
    const response = await fetch('/api/user/settings');
    const data = await response.json();
    profile.value = {
      username: data.username,
      email: data.email
    };
    privacy.value = {
      shareLocation: data.privacy.shareLocation,
      showOnlineStatus: data.privacy.showOnlineStatus
    };
  } catch (error) {
    console.error('Error loading settings:', error);
  }
};

// Save user settings
const saveSettings = async () => {
  try {
    // Replace with actual API call
    await fetch('/api/user/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        profile: profile.value,
        privacy: privacy.value
      })
    });
    // Show success message
  } catch (error) {
    console.error('Error saving settings:', error);
    // Show error message
  }
};

// Change password handlers
const cancelChangePassword = () => {
  showChangePassword.value = false;
  passwordForm.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };
};

const handleChangePassword = async () => {
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    // Handle password mismatch
    return;
  }
  
  const success = await changePassword(
    passwordForm.value.currentPassword,
    passwordForm.value.newPassword
  );
  
  if (success) {
    showChangePassword.value = false;
    cancelChangePassword();
  }
};

// Delete account handler
const handleDeleteAccount = async () => {
  const success = await deleteAccount(deleteForm.value.password);
  if (success) {
    router.push('/');
  }
};

// Logout handler
const handleLogout = () => {
  logout();
  router.push('/');
};

// Load settings on component mount
loadSettings();
</script>