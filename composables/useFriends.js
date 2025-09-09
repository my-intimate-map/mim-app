export const useFriends = () => {
  const { token } = useAuth();
  const friends = ref([]);
  const friendRequests = ref([]);
  const sentRequests = ref([]);
  const searchResults = ref([]);
  const isLoading = ref(false);
  const error = ref('');

  const { public: { apiBase: API_BASE } } = useRuntimeConfig();

  // Fetch friends list
  const fetchFriends = async () => {
    if (!token.value) return;

    isLoading.value = true;
    error.value = '';

    try {
      const response = await $fetch(`${API_BASE}/friends`, {
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        }
      });

      friends.value = response;
    } catch (err) {
      error.value = err.response?._data?.message || 'Failed to fetch friends';
      console.error('Fetch friends error:', err);
    } finally {
      isLoading.value = false;
    }
  };

  // Fetch friend requests (received)
  const fetchFriendRequests = async () => {
    if (!token.value) return;

    try {
      const response = await $fetch(`${API_BASE}/friends/requests`, {
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        }
      });

      friendRequests.value = response;
    } catch (err) {
      error.value = err.response?._data?.message || 'Failed to fetch friend requests';
      console.error('Fetch friend requests error:', err);
    }
  };

  // Fetch sent requests
  const fetchSentRequests = async () => {
    if (!token.value) return;

    try {
      const response = await $fetch(`${API_BASE}/friends/requests/sent`, {
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        }
      });

      sentRequests.value = response;
    } catch (err) {
      error.value = err.response?._data?.message || 'Failed to fetch sent requests';
      console.error('Fetch sent requests error:', err);
    }
  };

  // Send friend request
  const sendFriendRequest = async (username) => {
    if (!token.value || !username.trim()) return;

    isLoading.value = true;
    error.value = '';

    try {
      await $fetch(`${API_BASE}/friends/request`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username: username.trim() })
      });

      // Refresh the sent requests
      await fetchSentRequests();
      return true;
    } catch (err) {
      error.value = err.response?._data?.message || 'Failed to send friend request';
      console.error('Send friend request error:', err);
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  // Accept friend request
  const acceptFriendRequest = async (requestId) => {
    if (!token.value) return;

    try {
      await $fetch(`${API_BASE}/friends/request/${requestId}/accept`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        }
      });

      // Remove from requests and refresh friends
      friendRequests.value = friendRequests.value.filter(req => req._id !== requestId);
      await fetchFriends();
      return true;
    } catch (err) {
      error.value = err.response?._data?.message || 'Failed to accept friend request';
      console.error('Accept friend request error:', err);
      return false;
    }
  };

  // Reject friend request
  const rejectFriendRequest = async (requestId) => {
    if (!token.value) return;

    try {
      await $fetch(`${API_BASE}/friends/request/${requestId}/reject`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        }
      });

      // Remove from requests
      friendRequests.value = friendRequests.value.filter(req => req._id !== requestId);
      return true;
    } catch (err) {
      error.value = err.response?._data?.message || 'Failed to reject friend request';
      console.error('Reject friend request error:', err);
      return false;
    }
  };

  // Remove friend
  const removeFriend = async (friendshipId) => {
    if (!token.value) return;

    try {
      await $fetch(`${API_BASE}/friends/${friendshipId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        }
      });

      // Remove from friends list
      friends.value = friends.value.filter(friend => friend.friendshipId !== friendshipId);
      return true;
    } catch (err) {
      error.value = err.response?._data?.message || 'Failed to remove friend';
      console.error('Remove friend error:', err);
      return false;
    }
  };

  // Search users
  const searchUsers = async (query) => {
    if (!token.value || !query.trim() || query.trim().length < 2) {
      searchResults.value = [];
      return;
    }

    isLoading.value = true;
    error.value = '';

    try {
      const response = await $fetch(`${API_BASE}/friends/search/${encodeURIComponent(query.trim())}`, {
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        }
      });

      searchResults.value = response;
    } catch (err) {
      error.value = err.response?._data?.message || 'Failed to search users';
      console.error('Search users error:', err);
      searchResults.value = [];
    } finally {
      isLoading.value = false;
    }
  };

  // Clear search results
  const clearSearch = () => {
    searchResults.value = [];
    error.value = '';
  };

  // Fetch friend locations
  const fetchFriendLocations = async (friendId) => {
    if (!token.value || !friendId) return [];

    try {
      const response = await $fetch(`${API_BASE}/friends/${friendId}/locations`, {
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        }
      });

      return response;
    } catch (err) {
      error.value = err.response?._data?.message || 'Failed to fetch friend locations';
      console.error('Fetch friend locations error:', err);
      return [];
    }
  };

  // Fetch locations for multiple friends
  const fetchMultipleFriendsLocations = async (friendIds) => {
    if (!token.value || !friendIds.length) return {};

    const friendLocations = {};
    
    try {
      // Fetch locations for each friend
      const promises = friendIds.map(async (friendId) => {
        const locations = await fetchFriendLocations(friendId);
        return { friendId, locations };
      });

      const results = await Promise.all(promises);
      
      // Convert to object with friendId as key
      results.forEach(({ friendId, locations }) => {
        friendLocations[friendId] = locations;
      });

      return friendLocations;
    } catch (err) {
      console.error('Error fetching multiple friends locations:', err);
      return {};
    }
  };

  // Initialize - fetch all friend-related data
  const initializeFriends = async () => {
    if (!token.value) return;

    await Promise.all([
      fetchFriends(),
      fetchFriendRequests(),
      fetchSentRequests()
    ]);
  };

  return {
    friends,
    friendRequests,
    sentRequests,
    searchResults,
    isLoading,
    error,
    fetchFriends,
    fetchFriendRequests,
    fetchSentRequests,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
    searchUsers,
    clearSearch,
    initializeFriends,
    fetchFriendLocations,
    fetchMultipleFriendsLocations
  };
};
