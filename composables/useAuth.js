export const useAuth = () => {
  const token = ref(null);
  const user = ref(null);
  const isAuthenticated = computed(() => !!token.value);
  
  // Initialize on client side only
  onMounted(() => {
    token.value = localStorage.getItem('token');
  });
  
  const setToken = (newToken) => {
    token.value = newToken;
    if (newToken) {
      localStorage.setItem('token', newToken);
    } else {
      localStorage.removeItem('token');
    }
  };
  
  const logout = () => {
    token.value = null;
    user.value = null;
    localStorage.removeItem('token');
  };
  
  return {
    token,
    user,
    isAuthenticated,
    setToken,
    logout
  };
};