<template>
  <div class="bg-slate-700/60 rounded-lg p-6">
    <h2 class="text-white text-xl mb-6">Account Settings</h2>
    
    <form @submit.prevent="updateProfile" class="flex flex-col gap-6">
      <!-- Username Section -->
      <div class="flex flex-col gap-4">
        <h3 class="text-white text-lg">Update Username</h3>
        <div class="flex flex-col gap-2">
          <input
            v-model="username"
            type="text"
            placeholder="New username"
            class="bg-slate-700 text-white px-4 py-2 rounded-lg border border-slate-600 focus:border-fuchsia-500 focus:outline-none"
          />
          <button
            type="button"
            @click="updateUsername"
            :disabled="!username || isUpdating"
            class="bg-fuchsia-600 text-white px-4 py-2 rounded-lg hover:bg-fuchsia-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ isUpdating ? 'Updating...' : 'Update Username' }}
          </button>
        </div>
      </div>

      <!-- Password Section -->
      <div class="flex flex-col gap-4">
        <h3 class="text-white text-lg">Change Password</h3>
        <div class="flex flex-col gap-2">
          <input
            v-model="currentPassword"
            type="password"
            placeholder="Current password"
            class="bg-slate-700 text-white px-4 py-2 rounded-lg border border-slate-600 focus:border-fuchsia-500 focus:outline-none"
          />
          <input
            v-model="newPassword"
            type="password"
            placeholder="New password"
            class="bg-slate-700 text-white px-4 py-2 rounded-lg border border-slate-600 focus:border-fuchsia-500 focus:outline-none"
          />
          <input
            v-model="confirmPassword"
            type="password"
            placeholder="Confirm new password"
            class="bg-slate-700 text-white px-4 py-2 rounded-lg border border-slate-600 focus:border-fuchsia-500 focus:outline-none"
          />
          <button
            type="button"
            @click="updatePassword"
            :disabled="!canUpdatePassword || isUpdating"
            class="bg-fuchsia-600 text-white px-4 py-2 rounded-lg hover:bg-fuchsia-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ isUpdating ? 'Updating...' : 'Update Password' }}
          </button>
        </div>
      </div>
    </form>

    <!-- Status Messages -->
    <div v-if="statusMessage" :class="[
      'mt-4 p-3 rounded-lg',
      statusMessage.type === 'error' ? 'bg-red-500/20 text-red-300' : 'bg-green-500/20 text-green-300'
    ]">
      {{ statusMessage.text }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useAuth } from '~/composables/useAuth';
import { useCurrentUser } from '~/composables/useCurrentUser';

const { token } = useAuth();
const { currentUser, fetchCurrentUserData } = useCurrentUser();

const username = ref('');
const currentPassword = ref('');
const newPassword = ref('');
const confirmPassword = ref('');
const isUpdating = ref(false);
const statusMessage = ref(null);

const canUpdatePassword = computed(() => {
  return currentPassword.value && 
         newPassword.value && 
         confirmPassword.value && 
         newPassword.value === confirmPassword.value &&
         newPassword.value.length >= 6;
});

async function updateUsername() {
  if (!username.value) return;
  
  isUpdating.value = true;
  statusMessage.value = null;
  
  try {
    const response = await fetch('http://localhost:8080/api/auth/update-username', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token.value
      },
      body: JSON.stringify({ username: username.value })
    });

    const data = await response.json();
    
    if (response.ok) {
      statusMessage.value = { type: 'success', text: 'Username updated successfully!' };
      await fetchCurrentUserData(); // Refresh user data
      username.value = ''; // Clear input
    } else {
      statusMessage.value = { type: 'error', text: data.message || 'Failed to update username' };
    }
  } catch (error) {
    statusMessage.value = { type: 'error', text: 'An error occurred while updating username' };
  } finally {
    isUpdating.value = false;
  }
}

async function updatePassword() {
  if (!canUpdatePassword.value) return;
  
  isUpdating.value = true;
  statusMessage.value = null;
  
  try {
    const response = await fetch('http://localhost:8080/api/auth/update-password', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token.value
      },
      body: JSON.stringify({
        currentPassword: currentPassword.value,
        newPassword: newPassword.value
      })
    });

    const data = await response.json();
    
    if (response.ok) {
      statusMessage.value = { type: 'success', text: 'Password updated successfully!' };
      // Clear password inputs
      currentPassword.value = '';
      newPassword.value = '';
      confirmPassword.value = '';
    } else {
      statusMessage.value = { type: 'error', text: data.message || 'Failed to update password' };
    }
  } catch (error) {
    statusMessage.value = { type: 'error', text: 'An error occurred while updating password' };
  } finally {
    isUpdating.value = false;
  }
}
</script>