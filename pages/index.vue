<template>
  <main class="min-h-screen flex flex-col items-center px-6 py-12 bg-gradient-to-b from-slate-900 to-slate-800">
    <!-- Logo -->
    <div class="mb-12">
      <div class="flex items-center justify-center">
        <div class="bg-fuchsia-600 rounded-full p-3 shadow-lg">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <span class="text-white text-3xl font-bold ml-3">My Intimate Map</span>
      </div>
    </div>

    <!-- Hero Section -->
    <div class="max-w-4xl text-center mb-16 pt-12">
      <h1 class="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6">
        Map Your Intimate Adventures
      </h1>
      <p class="text-lg md:text-xl text-slate-300 mb-10 leading-relaxed">
        Create a personal map of memorable locations, share experiences with trusted friends,
        and track your intimate journey in a secure and private space.
      </p>
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <NuxtLink 
          to="/register" 
          class="bg-fuchsia-500 text-white px-10 py-4 rounded-xl text-lg font-semibold shadow-lg hover:bg-fuchsia-600 transition-all"
        >
          Get Started Free
        </NuxtLink>
        <NuxtLink 
          to="/login" 
          class="bg-slate-700 text-white px-10 py-4 rounded-xl text-lg font-semibold shadow-lg hover:bg-slate-600 transition-all"
        >
          Sign In
        </NuxtLink>
      </div>
    </div>

    <!-- Feature Grid -->
    <div class="grid md:grid-cols-3 gap-8 w-full max-w-5xl">
      <div class="bg-slate-700/60 p-8 rounded-xl shadow-lg text-center">
        <div class="text-fuchsia-500 text-4xl mb-4">🗺️</div>
        <h3 class="text-white text-xl font-semibold mb-3">Private Mapping</h3>
        <p class="text-slate-400 text-lg">Create your own collection of special locations with complete privacy.</p>
      </div>
      
      <div class="bg-slate-700/60 p-8 rounded-xl shadow-lg text-center">
        <div class="text-fuchsia-500 text-4xl mb-4">🔒</div>
        <h3 class="text-white text-xl font-semibold mb-3">Secure Sharing</h3>
        <p class="text-slate-400 text-lg">Share your map securely with trusted friends using temporary links.</p>
      </div>
      
      <div class="bg-slate-700/60 p-8 rounded-xl shadow-lg text-center">
        <div class="text-fuchsia-500 text-4xl mb-4">📍</div>
        <h3 class="text-white text-xl font-semibold mb-3">Easy Location Adding</h3>
        <p class="text-slate-400 text-lg">Search addresses or click on the map to add your special places.</p>
      </div>
    </div>
    
    <!-- Footer -->
    <footer class="text-slate-400 text-sm text-center mt-auto pt-12">
      <p>Your data is encrypted and stored securely. We respect your privacy.</p>
    </footer>
  </main>
</template>
