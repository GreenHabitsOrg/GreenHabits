import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Text, TouchableOpacity, View } from 'react-native';
import * as Location from 'expo-location';
import { WebView } from 'react-native-webview';
import { fetchRecyclingPoints } from '../../../api/Recycling/recyclingPointsService';
import styles from './Styles/RecyclingMapStyles';
import { SAMPLE_LOCATIONS } from './locations';

const DEFAULT_CENTER = { lat: 44.4268, lng: 26.1025 };
const DEFAULT_ZOOM = 11;
const USER_ZOOM = 13;
const MATERIAL_FILTERS = [
  { id: 'glass', label: 'Glass' },
  { id: 'plastic', label: 'Plastic' },
  { id: 'metal', label: 'Metal' },
  { id: 'paper', label: 'Paper' },
];
const MATERIAL_COLORS = {
  glass: '#2e7d32',
  metal: '#6b7280',
  plastic: '#facc15',
  paper: '#2563eb',
  default: '#255938'
};
const MATERIAL_PRIORITY = MATERIAL_FILTERS.map((filter) => filter.id);
const RecyclingMap = () => {
  const [isMapExpanded, setIsMapExpanded] = useState(false);
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [userLocation, setUserLocation] = useState(null);
  const [points, setPoints] = useState([]);
  const [selectedMaterials, setSelectedMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [offlineNotice, setOfflineNotice] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState(false);
  const [previewReady, setPreviewReady] = useState(false);
  const [fullReady, setFullReady] = useState(false);

  const previewWebViewRef = useRef(null);
  const fullWebViewRef = useRef(null);
  const locationWatchRef = useRef(null);

  const leafletHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        body { margin: 0; padding: 0; }
        #map { height: 100vh; width: 100vw; }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        var map = L.map('map');
        var markersLayer = L.layerGroup().addTo(map);
        var currentCenter = [44.4268, 26.1025];
        var currentZoom = 11;
        var userMarker = null;

        map.setView(currentCenter, currentZoom);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);

        var materialColors = {
          glass: '#2e7d32',
          metal: '#6b7280',
          plastic: '#facc15',
          paper: '#2563eb',
          default: '#255938'
        };
        
        function escapeHtml(value) {
          return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
        }

        function setCenter(center, zoom) {
          if (!center) return;
          var lat = Number(center.lat);
          var lng = Number(center.lng);
          if (Number.isNaN(lat) || Number.isNaN(lng)) return;
          currentCenter = [lat, lng];
          currentZoom = zoom || currentZoom || 11;
          map.setView(currentCenter, currentZoom);
        }

        function resolveMarkerColor(point) {
          if (!point) return materialColors.default;
          var markerMaterial = point.markerMaterial;
          if (markerMaterial && materialColors[markerMaterial]) {
            return materialColors[markerMaterial];
          }
          if (Array.isArray(point.materials) && point.materials.length > 0) {
            var fallback = point.materials.find(function(material) {
              return materialColors[material];
            });
            return fallback ? materialColors[fallback] : materialColors.default;
          }
          return materialColors.default;
        }

        function setMarkers(points) {
          markersLayer.clearLayers();
          if (!Array.isArray(points)) return;
          points.forEach(function(point) {
            if (!point) return;
            if (typeof point.lat !== 'number' || typeof point.lng !== 'number') return;
            var name = escapeHtml(point.name || 'Recycling point');
            var materials = Array.isArray(point.materials) ? point.materials.join(', ') : '';
            var address = point.address ? '<br>' + escapeHtml(point.address) : '';
            var details = materials ? '<br>' + escapeHtml(materials) : '';
            var color = resolveMarkerColor(point);
            L.circleMarker([point.lat, point.lng], {
              radius: 7,
              color: color,
              fillColor: color,
              fillOpacity: 0.9,
              weight: 2,
            })
              .addTo(markersLayer)
              .bindPopup('<b>' + name + '</b>' + details + address);
          });
        }

        function setUserLocation(location) {
          if (!location) return;
          var lat = Number(location.lat);
          var lng = Number(location.lng);
          if (Number.isNaN(lat) || Number.isNaN(lng)) return;
          if (!userMarker) {
            userMarker = L.circleMarker([lat, lng], {
              radius: 8,
              color: '#ffffff',
              fillColor: '#ef4444',
              fillOpacity: 1,
              weight: 2,
            }).addTo(map);
          } else {
            userMarker.setLatLng([lat, lng]);
          }
        }

        function handleMessage(event) {
          if (!event || !event.data) return;
          var data;
          try {
            data = JSON.parse(event.data);
          } catch (error) {
            return;
          }
          if (!data) return;
          if (data.center) {
            setCenter(data.center, data.zoom);
          }
          if (Array.isArray(data.points)) {
            setMarkers(data.points);
          }
          if (data.userLocation) {
            setUserLocation(data.userLocation);
          }
        }

        document.addEventListener('message', handleMessage);
        window.addEventListener('message', handleMessage);
      </script>
    </body>
    </html>
  `;

  const basePoints = useMemo(
    () => (points.length > 0 ? points : SAMPLE_LOCATIONS),
    [points]
  );

  const filteredPoints = useMemo(() => {
    if (selectedMaterials.length === 0) return basePoints;
    const selected = new Set(selectedMaterials);
    return basePoints.filter((point) =>
      Array.isArray(point.materials) &&
      point.materials.some((material) => selected.has(material))
    );
  }, [basePoints, selectedMaterials]);

  const mapZoom =
    center.lat === DEFAULT_CENTER.lat && center.lng === DEFAULT_CENTER.lng
      ? DEFAULT_ZOOM
      : USER_ZOOM;

  const pointsWithMarkers = useMemo(() => {
    const preferredOrder = selectedMaterials.length > 0 ? selectedMaterials : MATERIAL_PRIORITY;
    return filteredPoints.map((point) => {
      const pointMaterials = Array.isArray(point.materials) ? point.materials : [];
      const markerMaterial = preferredOrder.find((material) =>
        pointMaterials.includes(material)
      );
      return {
        ...point,
        markerMaterial: markerMaterial || pointMaterials[0] || null,
      };
    });
  }, [filteredPoints, selectedMaterials]);

  const mapPayload = useMemo(
    () =>
      JSON.stringify({
        type: 'update',
        center,
        zoom: mapZoom,
        points: pointsWithMarkers,
        userLocation,
      }),
    [center, mapZoom, pointsWithMarkers, userLocation]
  );

  const sendMapData = () => {
    if (previewReady && previewWebViewRef.current) {
      previewWebViewRef.current.postMessage(mapPayload);
    }
    if (fullReady && fullWebViewRef.current) {
      fullWebViewRef.current.postMessage(mapPayload);
    }
  };

  useEffect(() => {
    sendMapData();
  }, [mapPayload, previewReady, fullReady]);

  useEffect(() => {
    let isActive = true;

    const loadPoints = async () => {
      setLoading(true);
      setError(null);
      setOfflineNotice(false);
      setFallbackNotice(false);

      let nextCenter = DEFAULT_CENTER;

      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const currentLocation = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          nextCenter = {
            lat: currentLocation.coords.latitude,
            lng: currentLocation.coords.longitude,
          };
          setUserLocation(nextCenter);
          locationWatchRef.current = await Location.watchPositionAsync(
            {
              accuracy: Location.Accuracy.Balanced,
              distanceInterval: 25,
            },
            (position) => {
              if (!isActive) return;
              const nextLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
              };
              setUserLocation(nextLocation);
              setCenter(nextLocation);
            }
          );
        }
      } catch (locationError) {
        // Ignore location errors and fall back to the default center.
      }

      if (!isActive) return;
      setCenter(nextCenter);

      try {
        const result = await fetchRecyclingPoints({
          lat: nextCenter.lat,
          lng: nextCenter.lng,
        });

        if (!isActive) return;
        setPoints(result.points || []);
        setOfflineNotice(Boolean(result.fromCache && result.isStale));
        setFallbackNotice(Boolean(result.fallbackUsed));
      } catch (fetchError) {
        if (!isActive) return;
        setError('Unable to load recycling points right now.');
      } finally {
        if (isActive) setLoading(false);
      }
    };

    loadPoints();

    return () => {
      isActive = false;
      if (locationWatchRef.current) {
        locationWatchRef.current.remove();
        locationWatchRef.current = null;
      }
    };
  }, []);

  const toggleMaterial = (materialId) => {
    setSelectedMaterials((current) => {
      if (current.includes(materialId)) {
        return current.filter((id) => id !== materialId);
      }
      return [...current, materialId];
    });
  };

  const showingSamples = !loading && !error && points.length === 0;

  const openModal = () => {
    setFullReady(false);
    setIsMapExpanded(true);
  };

  const closeModal = () => {
    setIsMapExpanded(false);
    setFullReady(false);
  };

  const handlePreviewLoadEnd = () => {
    setPreviewReady(true);
    if (previewWebViewRef.current) {
      previewWebViewRef.current.postMessage(mapPayload);
    }
  };

  const handleFullLoadEnd = () => {
    setFullReady(true);
    if (fullWebViewRef.current) {
      fullWebViewRef.current.postMessage(mapPayload);
    }
  };

  const locationCountText = loading
    ? 'Loading locations...'
    : `${filteredPoints.length} locations nearby`;

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.card}
        onPress={openModal}
        activeOpacity={0.9}
      >
        <View style={styles.header}>
          <View style={styles.iconBadge}>
            <Text style={styles.icon}>🗺️</Text>
          </View>
          <View style={styles.headerText}>
            <Text style={styles.title}>Recycling Near You</Text>
            <Text style={styles.subtitle}>Tap to explore map</Text>
          </View>
        </View>
        
        <View style={styles.mapPreview}>
          <WebView
            ref={previewWebViewRef}
            source={{ html: leafletHTML }}
            style={styles.webview}
            scrollEnabled={false}
            pointerEvents="none"
            onLoadEnd={handlePreviewLoadEnd}
          />
          <View style={styles.overlay}>
            <View style={styles.expandButton}>
              <Text style={styles.expandIcon}>🔍</Text>
              <Text style={styles.expandText}>View Full Map</Text>
            </View>
          </View>
        </View>

        <View style={styles.statusRow}>
          {loading ? (
            <ActivityIndicator size="small" color="#255938" />
          ) : null}
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          {offlineNotice ? (
            <Text style={styles.noticeText}>Showing cached data</Text>
          ) : null}
          {fallbackNotice ? (
            <Text style={styles.noticeText}>Showing broader results</Text>
          ) : null}
          {showingSamples ? (
            <Text style={styles.noticeText}>Showing sample locations</Text>
          ) : null}
        </View>
        
        <View style={styles.locationCount}>
          <Text style={styles.countText}>{locationCountText}</Text>
        </View>
      </TouchableOpacity>

      <Modal
        visible={isMapExpanded}
        animationType="slide"
        onRequestClose={closeModal}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Recycling Centers</Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={closeModal}
            >
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.modalFilters}>
            {MATERIAL_FILTERS.map((filter) => {
              const isActive = selectedMaterials.includes(filter.id);
              const chipColor = MATERIAL_COLORS[filter.id] || MATERIAL_COLORS.default;
              return (
                <TouchableOpacity
                  key={filter.id}
                  style={[
                    styles.filterChip,
                    { borderColor: chipColor },
                    isActive && { backgroundColor: chipColor }
                  ]}
                  onPress={() => toggleMaterial(filter.id)}
                >
                  <Text style={[
                    styles.filterText,
                    { color: chipColor },
                    isActive && { color: filter.id === 'plastic' ? '#000000' : '#FFFFFF' }
                  ]}>
                    {filter.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <WebView
            ref={fullWebViewRef}
            source={{ html: leafletHTML }}
            style={styles.fullMap}
            onLoadEnd={handleFullLoadEnd}
          />
        </View>
      </Modal>
    </View>
  );
};

export default RecyclingMap;