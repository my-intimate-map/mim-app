export default defineNuxtRouteMiddleware((to, from) => {
  // Only run on client-side
  if (process.server) return;
  
  const token = localStorage.getItem('token');
  
  // Routes that require authentication
  const authRequired = ['/account'];
  
  // Routes that are only for non-authenticated users
  const guestOnly = ['/login', '/register', '/'];
  
  // If trying to access auth-required route without being logged in
  if (authRequired.includes(to.path) && !token) {
    return navigateTo('/login');
  }
  
  // If trying to access guest-only routes while logged in
  if (guestOnly.includes(to.path) && token) {
    return navigateTo('/account');
  }
});