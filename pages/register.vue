<template>
  <main class="min-h-screen flex flex-col items-center px-6 py-12 bg-gradient-to-b from-slate-900 to-slate-800">
    <!-- Logo -->
    <div class="mb-12">
      <NuxtLink to="/" class="flex items-center justify-center">
        <div class="bg-fuchsia-600 rounded-full p-3 shadow-lg">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <span class="text-white text-3xl font-bold ml-3">My Intimate Map</span>
      </NuxtLink>
    </div>

    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <!-- Remove the duplicate title since we now have the logo -->
        <p class="text-slate-400">
          Create your account to start mapping your intimate adventures securely and privately
        </p>
      </div>
      <!-- Title -->
      <h1 class="text-white text-2xl mb-6 text-center">Create an account</h1>
      
      <!-- Registration form -->
      <form @submit.prevent="register" class="flex flex-col gap-4">
        <!-- Error message -->
        <div v-if="error" class="bg-red-500/20 border border-red-500 text-red-100 p-3 rounded">
          {{ error }}
        </div>
        
        <!-- Username field -->
        <div class="flex flex-col gap-1">
          <label for="username" class="text-white">Username</label>
          <input 
            id="username"
            v-model="username"
            type="text"
            class="bg-slate-800 text-white p-2 rounded border border-slate-700 focus:border-fuchsia-500 focus:outline-none"
            required
          />
        </div>
        
        <!-- Email field -->
        <div class="flex flex-col gap-1">
          <label for="email" class="text-white">Email</label>
          <input 
            id="email"
            v-model="email"
            type="email"
            class="bg-slate-800 text-white p-2 rounded border border-slate-700 focus:border-fuchsia-500 focus:outline-none"
            required
          />
        </div>
        
        <!-- Password field -->
        <div class="flex flex-col gap-1">
          <label for="password" class="text-white">Password</label>
          <input 
            id="password"
            v-model="password"
            type="password"
            class="bg-slate-800 text-white p-2 rounded border border-slate-700 focus:border-fuchsia-500 focus:outline-none"
            required
          />
        </div>
        
        <!-- Submit button -->
        <button 
          type="submit" 
          class="bg-fuchsia-500 text-white p-2 rounded hover:bg-fuchsia-700 active:bg-fuchsia-800 mt-2"
          :disabled="isLoading"
        >
          {{ isLoading ? 'Creating account...' : 'Create account' }}
        </button>
      </form>
      
      <!-- Login link -->
      <div class="text-center mt-4">
        <span class="text-slate-400">Already have an account?</span>
        <NuxtLink to="/login" class="text-fuchsia-400 hover:text-fuchsia-300 ml-1">
          Login
        </NuxtLink>
      </div>
    </div>
  </main>
</template>

<script setup>
const router = useRouter();
const { setToken } = useAuth();
const username = ref('');
const email = ref('');
const password = ref('');
const error = ref('');
const isLoading = ref(false);

async function register() {
  error.value = '';
  isLoading.value = true;
  
  try {
    const response = await fetch('http://localhost:8080/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: username.value,
        email: email.value,
        password: password.value,
      }),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Registration failed');
    }

    // Store token using auth composable
    // setToken(data.token);

    // Redirect to map or dashboard
    router.push('/login');
  } catch (err) {
    error.value = err.message;
  } finally {
    isLoading.value = false;
  }
}
</script>