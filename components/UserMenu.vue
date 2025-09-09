<template>
  <div class="bg-slate-700/60 rounded-lg p-6 mb-6">
    <div class="flex flex-col md:flex-row justify-between items-center gap-4">
      <div v-if="user" class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-full bg-fuchsia-600 flex items-center justify-center text-white font-bold">
          {{ user.username.charAt(0).toUpperCase() }}
        </div>
        <div>
          <div class="text-white font-medium">{{ user.username }}</div>
          <div class="text-slate-400 text-sm">{{ user.email }}</div>
        </div>
      </div>
      
      <div class="flex gap-2">
        <button 
          @click="setActiveTab('map')"
          class="px-4 py-2 rounded-lg transition-colors"
          :class="activeTab === 'map' ? 'bg-fuchsia-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'"
        >
          Map
        </button>
        <button 
          @click="setActiveTab('settings')"
          class="px-4 py-2 rounded-lg transition-colors"
          :class="activeTab === 'settings' ? 'bg-fuchsia-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'"
        >
          Settings
        </button>
        <button 
          @click="handleLogout"
          class="px-4 py-2 rounded-lg bg-slate-700 text-slate-300 hover:bg-red-600 hover:text-white transition-colors"
        >
          Logout
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue';

const props = defineProps({
  user: {
    type: [Object, null],
    required: true
  },
  activeTab: {
    type: String,
    required: true
  }
});

const emit = defineEmits(['update:activeTab', 'logout']);

function setActiveTab(tab) {
  emit('update:activeTab', tab);
}

function handleLogout() {
  emit('logout');
}
</script>