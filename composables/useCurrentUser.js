export const useCurrentUser = () => {
  const { token, logout } = useAuth();
  const user = ref(null);
  const isLoading = ref(false);
  const error = ref('');
  const stats = ref({
    locationsCount: 0,
    friendsCount: 0,
    joinedDate: null
  });

  const { public: { apiBase: API_BASE } } = useRuntimeConfig();

  // Fetch current user profile
  const fetchUser = async () => {
    if (!token.value) return;

    isLoading.value = true;
    error.value = '';

    try {
      const response = await $fetch(`${API_BASE}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        }
      });

      user.value = response;
    } catch (err) {
      error.value = err.response?._data?.message || 'Failed to fetch user profile';
      console.error('Fetch user error:', err);
    } finally {
      isLoading.value = false;
    }
  };

  // Fetch user statistics
  const fetchStats = async () => {
    if (!token.value) return;

    try {
      const [locationsResponse, friendsResponse] = await Promise.all([
        $fetch(`${API_BASE}/locations/my-locations`, {
          headers: {
            'Authorization': `Bearer ${token.value}`,
            'Content-Type': 'application/json'
          }
        }),
        $fetch(`${API_BASE}/friends`, {
          headers: {
            'Authorization': `Bearer ${token.value}`,
            'Content-Type': 'application/json'
          }
        })
      ]);

      stats.value = {
        locationsCount: locationsResponse.length,
        friendsCount: friendsResponse.length,
        joinedDate: user.value?.createdAt
      };
    } catch (err) {
      console.error('Fetch stats error:', err);
    }
  };

  // Update user profile
  const updateProfile = async (updates) => {
    if (!token.value) return false;

    isLoading.value = true;
    error.value = '';

    try {
      const response = await $fetch(`${API_BASE}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updates)
      });

      user.value = { ...user.value, ...response };
      return true;
    } catch (err) {
      error.value = err.response?._data?.message || 'Failed to update profile';
      console.error('Update profile error:', err);
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  // Change password
  const changePassword = async (currentPassword, newPassword) => {
    if (!token.value) return false;

    isLoading.value = true;
    error.value = '';

    try {
      await $fetch(`${API_BASE}/auth/change-password`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      return true;
    } catch (err) {
      error.value = err.response?._data?.message || 'Failed to change password';
      console.error('Change password error:', err);
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  // Delete account
  const deleteAccount = async (password) => {
    if (!token.value) return false;

    try {
      await $fetch(`${API_BASE}/auth/delete-account`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ password })
      });

      // Logout user after account deletion
      logout();
      return true;
    } catch (err) {
      error.value = err.response?._data?.message || 'Failed to delete account';
      console.error('Delete account error:', err);
      return false;
    }
  };

  // Initialize user data
  const initializeUser = async () => {
    if (!token.value) return;

    await fetchUser();
    if (user.value) {
      await fetchStats();
    }
  };

  // Format date helper
  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return {
    user,
    stats,
    isLoading,
    error,
    fetchUser,
    fetchStats,
    updateProfile,
    changePassword,
    deleteAccount,
    initializeUser,
    formatDate
  };
};
