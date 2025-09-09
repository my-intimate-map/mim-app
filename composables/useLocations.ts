export const useLocations = (map?: Ref) => {
  type Location = {
    _id: string;
    userId: string;
    description: string;
    coordinates: [number, number];
    createdAt: Date;
    updatedAt: Date;
    // Fun new fields
    mood?: string;
    vibe?: string;
    spicyLevel?: number;
    duration?: string;
    season?: string;
    specialFeatures?: string[];
    rating?: number;
    wouldRepeat?: boolean;
    nickname?: string;
    memoryNote?: string;
    weatherMood?: string;
  };

  type NewLocation = {
    description: string;
    coordinates: [number, number];
    // Fun new fields
    mood?: string;
    vibe?: string;
    spicyLevel?: number;
    duration?: string;
    season?: string;
    specialFeatures?: string[];
    rating?: number;
    wouldRepeat?: boolean;
    nickname?: string;
    memoryNote?: string;
    weatherMood?: string;
  }

  const { token } = useAuth();
  const isSaving = ref<boolean>(false);
  const isLoading = ref<boolean>(false);
  const locations = ref<Location[]>([]);
  const showAddForm = ref<boolean>(false);
  const error = ref<string>('');
  const newLocation = ref<NewLocation>({
    description: '',
    coordinates: [0, 0],
    // Initialize with default values
    mood: '😊 Good',
    vibe: '🏠 Cozy Indoor',
    spicyLevel: 3,
    duration: '⏰ Perfect (15-30min)',
    season: '☀️ Summer Heat',
    specialFeatures: [],
    rating: 5,
    wouldRepeat: true,
    nickname: '',
    memoryNote: '',
    weatherMood: '☀️ Sunny & Hot',
  });

  const { public: { apiBase: API_BASE } } = useRuntimeConfig();

  const fetchMyLocations = async () => {
    if (!token.value) return;
    
    isLoading.value = true;
    error.value = '';
    
    try {
      const response = await $fetch<Location[]>(`${API_BASE}/locations/my-locations`, {
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        }
      });
      
      locations.value = response;
    } catch (err: any) {
      error.value = err.response?._data?.message || 'Failed to fetch locations';
      console.error('Fetch locations error:', err);
    } finally {
      isLoading.value = false;
    }
  };

  const addNewLocation = (coordinates?: [number, number]) => {
    if (coordinates) {
      newLocation.value.coordinates = coordinates;
    }
    showAddForm.value = true;
  };

  const cancelAddLocation = () => {
    showAddForm.value = false;
    newLocation.value = {
      description: '',
      coordinates: [0, 0],
      // Reset to default values
      mood: '😊 Good',
      vibe: '🏠 Cozy Indoor',
      spicyLevel: 3,
      duration: '⏰ Perfect (15-30min)',
      season: '☀️ Summer Heat',
      specialFeatures: [],
      rating: 5,
      wouldRepeat: true,
      nickname: '',
      memoryNote: '',
      weatherMood: '☀️ Sunny & Hot',
    };
    error.value = '';
  };

  const saveLocation = async () => {
    if (!token.value || !newLocation.value.description.trim()) {
      error.value = 'Description is required';
      return;
    }

    isSaving.value = true;
    error.value = '';

    try {
      const response = await $fetch<Location>(`${API_BASE}/locations`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coordinates: newLocation.value.coordinates,
          description: newLocation.value.description.trim(),
          // Include all the fun new fields
          mood: newLocation.value.mood,
          vibe: newLocation.value.vibe,
          spicyLevel: newLocation.value.spicyLevel,
          duration: newLocation.value.duration,
          season: newLocation.value.season,
          specialFeatures: newLocation.value.specialFeatures,
          rating: newLocation.value.rating,
          wouldRepeat: newLocation.value.wouldRepeat,
          nickname: newLocation.value.nickname?.trim() || undefined,
          memoryNote: newLocation.value.memoryNote?.trim() || undefined,
          weatherMood: newLocation.value.weatherMood,
        })
      });

      locations.value.push(response);
      cancelAddLocation();
    } catch (err: any) {
      error.value = err.response?._data?.message || 'Failed to save location';
      console.error('Save location error:', err);
    } finally {
      isSaving.value = false;
    }
  };

  const updateLocation = async (locationId: string, updates: Partial<NewLocation>) => {
    if (!token.value) return;

    try {
      const response = await $fetch<Location>(`${API_BASE}/locations/${locationId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updates)
      });

      const index = locations.value.findIndex(loc => loc._id === locationId);
      if (index !== -1) {
        locations.value[index] = response;
      }
    } catch (err: any) {
      error.value = err.response?._data?.message || 'Failed to update location';
      console.error('Update location error:', err);
    }
  };

  const deleteLocation = async (locationId: string) => {
    if (!token.value) return;

    try {
      await $fetch(`${API_BASE}/locations/${locationId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        }
      });

      locations.value = locations.value.filter(loc => loc._id !== locationId);
    } catch (err: any) {
      error.value = err.response?._data?.message || 'Failed to delete location';
      console.error('Delete location error:', err);
    }
  };

  return {
    locations,
    showAddForm,
    addNewLocation,
    cancelAddLocation,
    saveLocation,
    updateLocation,
    deleteLocation,
    fetchMyLocations,
    newLocation,
    isSaving,
    isLoading,
    error,
  };
}
