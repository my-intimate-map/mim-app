export const useMap = () => {
  const L = ref(null);
  const map = ref(null);
  const markers = ref([]);

  const setupMap = async () => {
    const leaflet = await import('leaflet');
    console.log('leaflet', leaflet)
    L.value = leaflet.default;
    console.log('L', L.value.map)
    import('leaflet/dist/leaflet.css');
  }


  const initMap = async () => {
    await setupMap()

    delete L.value.Icon.Default.prototype._getIconUrl;
 
    L.value.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
    });

    map.value = L.value.map('map').setView([0, 0], 2);
    L.value.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map.value);
  }


  const displayLocationsOnMap = (locations) => {
    locations.value.forEach(location => {
      const marker = L.value.marker([
        location.coordinates[1],
        location.coordinates[0],
      ]).addTo(map.value)

      // Create rich popup content with all the fun fields
      const popupContent = createRichPopupContent(location);
      marker.bindPopup(popupContent, {
        maxWidth: 300,
        className: 'custom-popup'
      });
      markers.value.push(marker)
    })

    _fitTheMapToShowAllMarkers(locations)
  }

  const createRichPopupContent = (location) => {
    const getSpicyLevel = (level) => {
      return '🌶️'.repeat(level || 3);
    };

    const getRating = (rating) => {
      return '⭐'.repeat(rating || 5);
    };

    return `
      <div class="location-popup">
        ${location.nickname ? `<h3 style="margin: 0 0 10px 0; color: #ec4899; font-weight: bold; font-size: 16px;">${location.nickname}</h3>` : ''}
        
        <div style="margin-bottom: 8px;">
          <strong style="color: #333;">Description:</strong><br>
          <span style="color: #666;">${location.description || 'No description'}</span>
        </div>

        ${location.mood ? `
        <div style="margin-bottom: 6px;">
          <strong style="color: #333;">Mood:</strong> <span style="font-size: 14px;">${location.mood}</span>
        </div>` : ''}

        ${location.vibe ? `
        <div style="margin-bottom: 6px;">
          <strong style="color: #333;">Vibe:</strong> <span style="font-size: 14px;">${location.vibe}</span>
        </div>` : ''}

        <div style="display: flex; gap: 15px; margin-bottom: 8px;">
          <div>
            <strong style="color: #333;">Spicy:</strong> <span style="font-size: 16px;">${getSpicyLevel(location.spicyLevel)}</span>
          </div>
          <div>
            <strong style="color: #333;">Rating:</strong> <span style="font-size: 14px;">${getRating(location.rating)}</span>
          </div>
        </div>

        ${location.duration ? `
        <div style="margin-bottom: 6px;">
          <strong style="color: #333;">Duration:</strong> <span style="font-size: 14px;">${location.duration}</span>
        </div>` : ''}

        ${location.season ? `
        <div style="margin-bottom: 6px;">
          <strong style="color: #333;">Season:</strong> <span style="font-size: 14px;">${location.season}</span>
        </div>` : ''}

        ${location.weatherMood ? `
        <div style="margin-bottom: 6px;">
          <strong style="color: #333;">Weather:</strong> <span style="font-size: 14px;">${location.weatherMood}</span>
        </div>` : ''}

        ${location.specialFeatures && location.specialFeatures.length > 0 ? `
        <div style="margin-bottom: 8px;">
          <strong style="color: #333;">Special Features:</strong><br>
          <div style="display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px;">
            ${location.specialFeatures.map(feature => `<span style="background: #f3f4f6; padding: 2px 6px; border-radius: 12px; font-size: 12px;">${feature}</span>`).join('')}
          </div>
        </div>` : ''}

        ${location.memoryNote ? `
        <div style="margin-bottom: 8px;">
          <strong style="color: #333;">Memory:</strong><br>
          <span style="font-style: italic; color: #666; font-size: 13px;">"${location.memoryNote}"</span>
        </div>` : ''}

        <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #9ca3af;">
          ${location.wouldRepeat !== undefined ? 
            `<div>Would repeat: ${location.wouldRepeat ? '✅ Yes!' : '❌ Nah'}</div>` : ''}
          <div>Added: ${new Date(location.createdAt).toLocaleDateString()}</div>
        </div>
      </div>
    `;
  }

  const _fitTheMapToShowAllMarkers = (locations) => {
    if (!locations.value.length) return;

    const bounds = L.value.latLngBounds(
      locations.value.map(loc => [loc.coordinates[1], loc.coordinates[0]])
    );
    map.value.fitBounds(bounds, { padding: [50, 50] });
  }

  const requestUserLocation = () => {
    if (navigator.geolocation && process.client) {
      navigator.geolocation.getCurrentPosition(
        // Success callback
        (position) => {
          const { latitude, longitude } = position.coords;
          // Center map on user's location with higher zoom level
          map.value.setView([latitude, longitude], 13);
        },
        // Error callback
        (error) => {
          console.error('Error getting user location:', error);
        },
        // Options
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0
        }
      );
    }
  }

  return {
    L,
    map,
    markers,
    initMap,
    requestUserLocation,
    displayLocationsOnMap,
  };
}