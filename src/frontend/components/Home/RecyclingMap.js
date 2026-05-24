import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import * as Location from 'expo-location';
import { WebView } from 'react-native-webview';
import { fetchRecyclingPoints } from '../../../api/Recycling/recyclingPointsService';
import styles from './Styles/RecyclingMapStyles';
import { SAMPLE_LOCATIONS } from './locations';

const DEFAULT_CENTER = { lat: 48.8566, lng: 2.3522 };
const DEFAULT_ZOOM = 13;
const USER_ZOOM = 13;
const MIN_ZOOM = 13;
const MATERIAL_FILTERS = [
  { id: 'glass', label: 'Glass' },
  { id: 'plastic', label: 'Plastic' },
  { id: 'metal', label: 'Metal' },
  { id: 'paper', label: 'Paper' },
  { id: 'clothes', label: 'Clothes' },
  { id: 'electronics', label: 'Electronics' },
];
const MATERIAL_COLORS = {
  glass: '#2e7d32',
  metal: '#6b7280',
  plastic: '#facc15',
  paper: '#2563eb',
  clothes: '#7c3aed',
  electronics: '#ea580c',
  default: '#255938'
};
const MATERIAL_LABELS = MATERIAL_FILTERS.reduce((acc, filter) => {
  acc[filter.id] = filter.label;
  return acc;
}, {});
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

  const leafletHTML = useMemo(() => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        body { margin: 0; padding: 0; }
        #map { height: 100vh; width: 100vw; }
        .custom-pin { background: transparent; border: none; }
        .pin-svg {
          width: 32px;
          height: 40px;
          display: block;
          filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.28));
        }
        .popup {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          min-width: 180px;
        }
        .popup-title {
          font-weight: 700;
          margin-bottom: 6px;
          color: #1f2937;
        }
        .popup-line {
          font-size: 12px;
          margin-bottom: 4px;
          color: #374151;
        }
        .popup-label {
          font-weight: 600;
          color: #111827;
        }
        .popup-action {
          margin-top: 8px;
        }
        .popup-link {
          display: inline-block;
          font-size: 12px;
          font-weight: 700;
          color: #2563eb;
          text-decoration: none;
        }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        var minZoom = ${MIN_ZOOM};
        var map = L.map('map', { minZoom: minZoom });
        var markersLayer = L.layerGroup().addTo(map);
        var currentCenter = [${DEFAULT_CENTER.lat}, ${DEFAULT_CENTER.lng}];
        var currentZoom = ${DEFAULT_ZOOM};
        var userMarker = null;
        var hasFitBounds = false;

        currentZoom = Math.max(minZoom, currentZoom);
        map.setView(currentCenter, currentZoom);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);

        var materialColors = ${JSON.stringify(MATERIAL_COLORS)};
        var materialLabels = ${JSON.stringify(MATERIAL_LABELS)};
        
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
          currentZoom = Math.max(minZoom, zoom || currentZoom || ${DEFAULT_ZOOM});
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

        function createPinHtml(color) {
          var safeColor = escapeHtml(color || '#255938');
          return '<svg class="pin-svg" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
            '<path d="M16 1C9.1 1 3.5 6.6 3.5 13.5C3.5 23.6 16 39 16 39C16 39 28.5 23.6 28.5 13.5C28.5 6.6 22.9 1 16 1Z" fill="' + safeColor + '" />' +
            '<circle cx="16" cy="13.5" r="5.6" fill="#ffffff" opacity="0.95" />' +
            '</svg>';
        }

        function formatMaterials(materials) {
          if (!Array.isArray(materials) || materials.length === 0) return '';
          var labels = materials.map(function(material) {
            return materialLabels[material] || material;
          });
          return labels.join(', ');
        }

        function setMarkers(points) {
          markersLayer.clearLayers();
          if (!Array.isArray(points)) return;
          points.forEach(function(point) {
            if (!point) return;
            var lat = Number(point.lat);
            var lng = Number(point.lng);
            if (Number.isNaN(lat) || Number.isNaN(lng)) return;
            var name = escapeHtml(point.name || 'Recycling point');
            var materialsText = formatMaterials(point.materials);
            var address = point.address ? escapeHtml(point.address) : '';
            var description = point.description ? escapeHtml(point.description) : '';
            var routeUrl = 'https://www.google.com/maps/dir/?api=1&destination=' + lat + ',' + lng;
            var materialsLine = materialsText
              ? '<div class="popup-line"><span class="popup-label">Accepts:</span> ' + escapeHtml(materialsText) + '</div>'
              : '';
            var addressLine = address
              ? '<div class="popup-line"><span class="popup-label">Address:</span> ' + address + '</div>'
              : '';
            var descriptionLine = description
              ? '<div class="popup-line">' + description + '</div>'
              : '';
            var color = resolveMarkerColor(point);
            var pinIcon = L.divIcon({
              className: 'custom-pin',
              html: createPinHtml(color),
              iconSize: [32, 40],
              iconAnchor: [16, 39],
              popupAnchor: [0, -34],
            });
            var popupHtml = '<div class="popup">' +
              '<div class="popup-title">' + name + '</div>' +
              materialsLine +
              addressLine +
              descriptionLine +
              '<div class="popup-action"><a class="popup-link" href="' + routeUrl + '" target="_blank" rel="noreferrer">Open in Google Maps</a></div>' +
              '</div>';
            L.marker([lat, lng], { icon: pinIcon })
              .addTo(markersLayer)
              .bindPopup(popupHtml);
          });
        }

        function fitToMarkers(points) {
          if (!Array.isArray(points) || points.length === 0) return;
          var bounds = [];
          points.forEach(function(point) {
            var lat = Number(point.lat);
            var lng = Number(point.lng);
            if (Number.isNaN(lat) || Number.isNaN(lng)) return;
            bounds.push([lat, lng]);
          });
          if (bounds.length === 0) return;
          map.fitBounds(bounds, { padding: [24, 24], maxZoom: ${DEFAULT_ZOOM} });
          map.setZoom(Math.max(minZoom, map.getZoom()));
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
            if (data.fitToMarkers && !hasFitBounds) {
              hasFitBounds = true;
              fitToMarkers(data.points);
            }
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
  `, []);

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
  const clampedMapZoom = Math.max(MIN_ZOOM, mapZoom);
  const shouldFitBounds = !loading && points.length === 0;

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
        zoom: clampedMapZoom,
        points: pointsWithMarkers,
        userLocation,
        fitToMarkers: shouldFitBounds,
      }),
    [center, clampedMapZoom, pointsWithMarkers, shouldFitBounds, userLocation]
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

  const handleShouldStartLoadWithRequest = (request) => {
    const url = request?.url || '';
    if (url.includes('google.com/maps/dir')) {
      Linking.openURL(url).catch(() => {});
      return false;
    }
    return true;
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
            onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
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
          <ScrollView
            horizontal
            style={styles.modalFiltersContainer}
            contentContainerStyle={styles.modalFilters}
            showsHorizontalScrollIndicator={false}
          >
            {MATERIAL_FILTERS.map((filter) => {
              const isActive = selectedMaterials.includes(filter.id);
              const chipColor = MATERIAL_COLORS[filter.id] || MATERIAL_COLORS.default;
              return (
                <TouchableOpacity
                  key={filter.id}
                  style={[
                    styles.filterChip,
                    { backgroundColor: chipColor },
                    isActive ? styles.filterChipActive : styles.filterChipInactive
                  ]}
                  onPress={() => toggleMaterial(filter.id)}
                >
                  <Text style={[
                    styles.filterText,
                    { color: '#111827' }
                  ]}>
                    {filter.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <WebView
            ref={fullWebViewRef}
            source={{ html: leafletHTML }}
            style={styles.fullMap}
            onLoadEnd={handleFullLoadEnd}
            onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
          />
        </View>
      </Modal>
    </View>
  );
};

export default RecyclingMap;