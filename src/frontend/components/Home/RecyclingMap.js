import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { WebView } from 'react-native-webview';
import { fetchRecyclingPoints } from '../../../api/Recycling/recyclingPointsService';
import styles from './Styles/RecyclingMapStyles';
import { SAMPLE_LOCATIONS } from './locations';

const DEFAULT_CENTER = { lat: 48.8566, lng: 2.3522 };
const DEFAULT_ZOOM = 15;
const USER_ZOOM = 15;
const MIN_ZOOM = 5;

const MATERIAL_FILTERS = [
  { id: 'glass',       label: 'Glass',       emoji: '🍶' },
  { id: 'plastic',     label: 'Plastic',     emoji: '♻️' },
  { id: 'metal',       label: 'Metal',       emoji: '🔩' },
  { id: 'paper',       label: 'Paper',       emoji: '📄' },
  { id: 'clothes',     label: 'Clothes',     emoji: '👕' },
  { id: 'electronics', label: 'Electronics', emoji: '💻' },
];

// Chip background colours (vivid but harmonious)
const MATERIAL_CHIP_COLORS = {
  glass:       '#22863a',
  metal:       '#57606a',
  plastic:     '#b45309',
  paper:       '#1d4ed8',
  clothes:     '#6d28d9',
  electronics: '#c2410c',
  default:     '#1E7A4A',
};

// Marker pin colours for the map
const MATERIAL_COLORS = {
  glass:       '#2e7d32',
  metal:       '#6b7280',
  plastic:     '#d97706',
  paper:       '#2563eb',
  clothes:     '#7c3aed',
  electronics: '#ea580c',
  default:     '#1E7A4A',
};

const MATERIAL_LABELS = MATERIAL_FILTERS.reduce((acc, f) => {
  acc[f.id] = f.label;
  return acc;
}, {});

const MATERIAL_PRIORITY = MATERIAL_FILTERS.map((f) => f.id);

// Chips whose label is dark-on-light need a dark text override
const DARK_TEXT_CHIPS = new Set();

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
  const [isFollowingUser, setIsFollowingUser] = useState(true);
  const [mapResetToken, setMapResetToken] = useState(0);

  const previewWebViewRef = useRef(null);
  const fullWebViewRef = useRef(null);
  const locationWatchRef = useRef(null);
  const followUserRef = useRef(true);

  // ── Leaflet map HTML ───────────────────────────────────────────────────────
  const leafletHTML = useMemo(() => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        * { box-sizing: border-box; }
        body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif; }
        #map { height: 100vh; width: 100vw; }

        /* ── Custom pins ── */
        .custom-pin { background: transparent; border: none; }
        .pin-svg { width: 34px; height: 42px; display: block; filter: drop-shadow(0 4px 8px rgba(0,0,0,0.32)); }

        /* ── Leaflet popup reset ── */
        .leaflet-popup-content-wrapper {
          border-radius: 16px !important;
          padding: 0 !important;
          overflow: hidden;
          box-shadow: 0 8px 32px rgba(0,0,0,0.18) !important;
          border: none !important;
          min-width: 220px;
        }
        .leaflet-popup-content { margin: 0 !important; width: auto !important; }
        .leaflet-popup-tip-container { display: none; }
        .leaflet-popup-close-button {
          top: 10px !important; right: 10px !important;
          color: rgba(255,255,255,0.85) !important;
          font-size: 18px !important;
          font-weight: 700 !important;
          z-index: 10;
        }

        /* ── Popup card ── */
        .popup { font-size: 13px; }
        .popup-header {
          padding: 14px 16px 12px;
          background: linear-gradient(135deg, #1E7A4A 0%, #155c37 100%);
        }
        .popup-title {
          font-weight: 800;
          font-size: 14px;
          color: #ffffff;
          margin: 0 24px 0 0;
          line-height: 1.3;
        }
        .popup-body { padding: 12px 16px 14px; background: #ffffff; }
        .popup-row {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          margin-bottom: 8px;
          color: #374151;
          font-size: 12px;
          line-height: 1.45;
        }
        .popup-row:last-child { margin-bottom: 0; }
        .popup-row-icon { font-size: 14px; flex-shrink: 0; margin-top: 1px; }
        .popup-label { font-weight: 600; color: #111827; }
        .material-chips { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 2px; }
        .material-chip {
          font-size: 10px;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 10px;
          color: #fff;
          letter-spacing: 0.3px;
        }
        .popup-footer { padding: 0 16px 14px; background: #ffffff; }
        .popup-divider { height: 1px; background: #f3f4f6; margin-bottom: 12px; }
        .popup-link {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 700;
          color: #ffffff;
          text-decoration: none;
          background: linear-gradient(135deg, #1E7A4A 0%, #155c37 100%);
          padding: 9px 16px;
          border-radius: 10px;
          letter-spacing: 0.2px;
        }

        /* ── User location pulse ── */
        .user-pulse {
          width: 18px; height: 18px;
          border-radius: 50%;
          background: rgba(59,130,246,0.25);
          border: 2.5px solid #3b82f6;
          position: relative;
        }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        var minZoom = ${MIN_ZOOM};
        var map = L.map('map', { minZoom: minZoom, zoomControl: true });
        var markersLayer = L.layerGroup().addTo(map);
        var currentCenter = [${DEFAULT_CENTER.lat}, ${DEFAULT_CENTER.lng}];
        var currentZoom = ${DEFAULT_ZOOM};
        var userMarker = null;
        var hasFitBounds = false;

        currentZoom = Math.max(minZoom, currentZoom);
        map.setView(currentCenter, currentZoom);

        // ── Tile layer (CartoDB Positron – cleaner look) ──────────────────────
        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
          subdomains: 'abcd',
          maxZoom: 19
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
            var fallback = point.materials.find(function(m) { return materialColors[m]; });
            return fallback ? materialColors[fallback] : materialColors.default;
          }
          return materialColors.default;
        }

        function createPinHtml(color) {
          var c = escapeHtml(color || '#1E7A4A');
          return '<svg class="pin-svg" viewBox="0 0 34 42" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
            '<path d="M17 1C9.8 1 4 6.8 4 14C4 25 17 41 17 41C17 41 30 25 30 14C30 6.8 24.2 1 17 1Z" fill="' + c + '"/>' +
            '<circle cx="17" cy="14" r="6" fill="#ffffff" opacity="0.95"/>' +
            '<circle cx="17" cy="14" r="3.2" fill="' + c + '" opacity="0.7"/>' +
            '</svg>';
        }

        function buildMaterialChips(materials) {
          if (!Array.isArray(materials) || materials.length === 0) return '';
          return materials.map(function(m) {
            var color = materialColors[m] || materialColors.default;
            var label = materialLabels[m] || m;
            return '<span class="material-chip" style="background:' + color + '">' + escapeHtml(label) + '</span>';
          }).join('');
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
            var address = point.address ? escapeHtml(point.address) : '';
            var description = point.description ? escapeHtml(point.description) : '';
            var routeUrl = 'https://www.google.com/maps/dir/?api=1&destination=' + lat + ',' + lng;
            var chips = buildMaterialChips(point.materials);
            var color = resolveMarkerColor(point);

            var pinIcon = L.divIcon({
              className: 'custom-pin',
              html: createPinHtml(color),
              iconSize: [34, 42],
              iconAnchor: [17, 41],
              popupAnchor: [0, -36],
            });

            var addressRow = address
              ? '<div class="popup-row"><span class="popup-row-icon">📍</span><span>' + address + '</span></div>'
              : '';
            var descRow = description
              ? '<div class="popup-row"><span class="popup-row-icon">ℹ️</span><span>' + description + '</span></div>'
              : '';
            var chipsRow = chips
              ? '<div class="popup-row"><span class="popup-row-icon">♻️</span><div class="material-chips">' + chips + '</div></div>'
              : '';

            var popupHtml =
              '<div class="popup">' +
                '<div class="popup-header"><div class="popup-title">' + name + '</div></div>' +
                '<div class="popup-body">' +
                  addressRow +
                  descRow +
                  chipsRow +
                '</div>' +
                '<div class="popup-footer">' +
                  '<div class="popup-divider"></div>' +
                  '<a class="popup-link" href="' + routeUrl + '" target="_blank" rel="noreferrer">🗺️ &nbsp;Get Directions</a>' +
                '</div>' +
              '</div>';

            L.marker([lat, lng], { icon: pinIcon })
              .addTo(markersLayer)
              .bindPopup(popupHtml, { maxWidth: 280 });
          });
        }

        function fitToMarkers(points) {
          if (!Array.isArray(points) || points.length === 0) return;
          var bounds = [];
          points.forEach(function(point) {
            var lat = Number(point.lat);
            var lng = Number(point.lng);
            if (!Number.isNaN(lat) && !Number.isNaN(lng)) bounds.push([lat, lng]);
          });
          if (bounds.length === 0) return;
          map.fitBounds(bounds, { padding: [28, 28], maxZoom: ${DEFAULT_ZOOM} });
          map.setZoom(Math.max(minZoom, map.getZoom()));
        }

        function setUserLocation(location) {
          if (!location) return;
          var lat = Number(location.lat);
          var lng = Number(location.lng);
          if (Number.isNaN(lat) || Number.isNaN(lng)) return;
          if (!userMarker) {
            userMarker = L.circleMarker([lat, lng], {
              radius: 9,
              color: '#ffffff',
              fillColor: '#3b82f6',
              fillOpacity: 1,
              weight: 2.5,
            }).addTo(map);
          } else {
            userMarker.setLatLng([lat, lng]);
          }
        }

        function handleMessage(event) {
          if (!event || !event.data) return;
          var data;
          try { data = JSON.parse(event.data); } catch (e) { return; }
          if (!data) return;
          if (data.moveMap && data.center) setCenter(data.center, data.zoom);
          if (Array.isArray(data.points)) {
            setMarkers(data.points);
            if (data.fitToMarkers && !hasFitBounds) {
              hasFitBounds = true;
              fitToMarkers(data.points);
            }
          }
          if (data.userLocation) setUserLocation(data.userLocation);
        }

        function notifyUserInteraction() {
          if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
            window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'user-interaction' }));
          }
        }

        map.on('dragstart', notifyUserInteraction);
        map.on('zoomstart', function(e) {
          if (e && e.originalEvent) notifyUserInteraction();
        });

        document.addEventListener('message', handleMessage);
        window.addEventListener('message', handleMessage);
      </script>
    </body>
    </html>
  `, []);

  // ── Derived data ───────────────────────────────────────────────────────────
  const basePoints = useMemo(
    () => (points.length > 0 ? points : SAMPLE_LOCATIONS),
    [points]
  );

  const filteredPoints = useMemo(() => {
    if (selectedMaterials.length === 0) return basePoints;
    const selected = new Set(selectedMaterials);
    return basePoints.filter(
      (point) =>
        Array.isArray(point.materials) &&
        point.materials.some((m) => selected.has(m))
    );
  }, [basePoints, selectedMaterials]);

  const mapZoom =
    center.lat === DEFAULT_CENTER.lat && center.lng === DEFAULT_CENTER.lng
      ? DEFAULT_ZOOM
      : USER_ZOOM;
  const clampedMapZoom = Math.max(MIN_ZOOM, mapZoom);
  const shouldFitBounds = !loading && points.length === 0 && !userLocation;

  const pointsWithMarkers = useMemo(() => {
    const preferredOrder =
      selectedMaterials.length > 0 ? selectedMaterials : MATERIAL_PRIORITY;
    return filteredPoints.map((point) => {
      const mats = Array.isArray(point.materials) ? point.materials : [];
      const markerMaterial = preferredOrder.find((m) => mats.includes(m));
      return { ...point, markerMaterial: markerMaterial || mats[0] || null };
    });
  }, [filteredPoints, selectedMaterials]);

  // Track the last center+zoom we sent so filter changes don't reset the viewport.
  const prevCenterKeyRef = useRef('');

  const mapData = useMemo(() => {
    const centerKey = `${center.lat},${center.lng},${clampedMapZoom},${mapResetToken}`;
    const moveMap = centerKey !== prevCenterKeyRef.current;
    // Update the ref synchronously – safe inside useMemo for tracking purposes.
    prevCenterKeyRef.current = centerKey;
    return {
      type: 'update',
      moveMap,
      center,
      zoom: clampedMapZoom,
      points: pointsWithMarkers,
      userLocation,
      fitToMarkers: shouldFitBounds,
    };
  }, [center, clampedMapZoom, mapResetToken, pointsWithMarkers, shouldFitBounds, userLocation]);

  const mapPayload = useMemo(() => JSON.stringify(mapData), [mapData]);

  const postUserLocation = (location) => {
    if (!location) return;
    const payload = JSON.stringify({ userLocation: location });
    if (previewWebViewRef.current) {
      previewWebViewRef.current.postMessage(payload);
    }
    if (fullWebViewRef.current) {
      fullWebViewRef.current.postMessage(payload);
    }
  };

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
    followUserRef.current = isFollowingUser;
  }, [isFollowingUser]);

  // ── Location + data fetch ──────────────────────────────────────────────────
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
            accuracy: Location.Accuracy.High,
          });
          nextCenter = {
            lat: currentLocation.coords.latitude,
            lng: currentLocation.coords.longitude,
          };
          setUserLocation(nextCenter);
          postUserLocation(nextCenter);
          locationWatchRef.current = await Location.watchPositionAsync(
            {
              accuracy: Location.Accuracy.High,
              distanceInterval: 5,
              timeInterval: 3000,
            },
            (position) => {
              if (!isActive) return;
              const loc = {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
              };
              setUserLocation(loc);
              postUserLocation(loc);
              if (followUserRef.current) setCenter(loc);
            }
          );
        }
      } catch (_) {
        // Ignore location errors – fall back to default centre.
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
      } catch (_) {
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

  // ── Handlers ───────────────────────────────────────────────────────────────
  const toggleMaterial = (materialId) => {
    setSelectedMaterials((current) =>
      current.includes(materialId)
        ? current.filter((id) => id !== materialId)
        : [...current, materialId]
    );
  };

  const resetMap = () => {
    const nextCenter = userLocation || DEFAULT_CENTER;
    followUserRef.current = true;
    setIsFollowingUser(true);
    setMapResetToken((value) => value + 1);
    setCenter(nextCenter);
    if (fullReady && fullWebViewRef.current) {
      const resetPayload = JSON.stringify({
        ...mapData,
        moveMap: true,
        center: nextCenter,
        zoom: clampedMapZoom,
      });
      fullWebViewRef.current.postMessage(resetPayload);
    }
  };

  const handleWebViewMessage = (event) => {
    const raw = event?.nativeEvent?.data;
    if (!raw) return;
    let data;
    try {
      data = JSON.parse(raw);
    } catch (_) {
      return;
    }
    if (data?.type === 'user-interaction') {
      followUserRef.current = false;
      setIsFollowingUser(false);
    }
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
    if (previewWebViewRef.current) previewWebViewRef.current.postMessage(mapPayload);
  };
  const handleFullLoadEnd = () => {
    setFullReady(true);
    if (fullWebViewRef.current) {
      const forcedPayload = JSON.stringify({ ...mapData, moveMap: true });
      fullWebViewRef.current.postMessage(forcedPayload);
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
    ? 'Loading locations…'
    : `${filteredPoints.length} location${filteredPoints.length !== 1 ? 's' : ''} nearby`;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      {/* ── Preview card ── */}
      <TouchableOpacity style={styles.card} onPress={openModal} activeOpacity={0.92}>

        {/* Gradient header strip */}
        <LinearGradient
          colors={['#1E7A4A', '#155c37']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cardGradientHeader}
        >
          <View style={styles.header}>
            <View style={styles.iconBadge}>
              <Text style={styles.icon}>🗺️</Text>
            </View>
            <View style={styles.headerText}>
              <Text style={styles.title}>Recycling Near You</Text>
              <Text style={styles.subtitle}>Tap to explore the full map</Text>
            </View>
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Map preview */}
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
          {/* Expand button – bottom-right corner */}
          <View style={styles.overlay}>
            <View style={styles.expandButton}>
              <Text style={styles.expandIcon}>⤢</Text>
              <Text style={styles.expandText}>View Full Map</Text>
            </View>
          </View>
        </View>

        {/* Status row */}
        {(loading || error || offlineNotice || fallbackNotice || showingSamples) ? (
          <View style={styles.statusRow}>
            {loading && <ActivityIndicator size="small" color="#1E7A4A" />}
            {error       && <Text style={styles.errorText}>{error}</Text>}
            {offlineNotice  && <Text style={styles.noticeText}>📶 Showing cached data</Text>}
            {fallbackNotice && <Text style={styles.noticeText}>🌍 Showing broader results</Text>}
            {showingSamples && <Text style={styles.noticeText}>📍 Showing sample locations</Text>}
          </View>
        ) : null}

        {/* Card footer with count */}
        <View style={styles.cardFooter}>
          <View style={styles.footerLeft}>
            <View style={styles.countPill}>
              <View style={styles.countDot} />
              <Text style={styles.countText}>{locationCountText}</Text>
            </View>
          </View>
          <Text style={styles.footerArrow}>›</Text>
        </View>
      </TouchableOpacity>

      {/* ── Full-screen Modal ── */}
      <Modal visible={isMapExpanded} animationType="slide" onRequestClose={closeModal}>
        <View style={styles.modalContainer}>

          {/* Gradient modal header */}
          <LinearGradient
            colors={['#1E7A4A', '#155c37']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.modalGradientHeader}
          >
            <View style={styles.modalHeaderContent}>
              <View style={styles.modalTitleRow}>
                <Text style={styles.modalLabel}>Map View</Text>
                <Text style={styles.modalTitle}>Recycling Centers</Text>
              </View>
              <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>

          {/* Material filter chips */}
          <ScrollView
            horizontal
            style={styles.modalFiltersContainer}
            contentContainerStyle={styles.modalFilters}
            showsHorizontalScrollIndicator={false}
          >
            {MATERIAL_FILTERS.map((filter) => {
              const isActive = selectedMaterials.includes(filter.id);
              const chipColor = MATERIAL_CHIP_COLORS[filter.id] || MATERIAL_CHIP_COLORS.default;
              const useDarkText = DARK_TEXT_CHIPS.has(filter.id);
              return (
                <TouchableOpacity
                  key={filter.id}
                  style={[
                    styles.filterChip,
                    { backgroundColor: isActive ? chipColor : `${chipColor}55` },
                    isActive ? styles.filterChipActive : styles.filterChipInactive,
                  ]}
                  onPress={() => toggleMaterial(filter.id)}
                >
                  <Text
                    style={[
                      styles.filterText,
                      useDarkText ? styles.filterTextDark : null,
                    ]}
                  >
                    {filter.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Full map */}
          <View style={styles.fullMapWrapper}>
            <WebView
              ref={fullWebViewRef}
              source={{ html: leafletHTML }}
              style={styles.fullMap}
              onLoadEnd={handleFullLoadEnd}
              onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
              onMessage={handleWebViewMessage}
            />
            <TouchableOpacity style={styles.resetButton} onPress={resetMap}>
              <Text style={styles.resetButtonText}>Reset</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default RecyclingMap;