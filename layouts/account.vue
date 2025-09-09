<template>
  <div class="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800">
    <!-- Fixed Header -->
    <header class="fixed top-0 left-0 right-0 bg-slate-800/80 backdrop-blur-sm border-b border-slate-700 h-16 flex items-center px-4 z-10">
      <h1 class="text-white text-xl font-semibold">MSM</h1>
    </header>

    <!-- Main Content -->
    <main class="pt-20 pb-24 px-4">
      <div class="max-w-4xl mx-auto w-full">
        <slot />
      </div>
    </main>

    <!-- Bottom Navigation -->
    <BottomNavigation />
  </div>
</template>
  