import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { WebView } from 'react-native-webview';

const RecyclingMap = ({ mapImage = null }) => {
  const [isMapExpanded, setIsMapExpanded] = useState(false);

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
        var map = L.map('map').setView([48.8566, 2.3522], 12);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);

        var greenIcon = L.icon({
          iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCAzMiA0OCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTYgMEMxMC40ODYgMCA2IDQuNDg2IDYgMTBjMCAxMC40MTYgMTAgMjguNzUgMTAgMjguNzVzMTAtMTguMzM0IDEwLTI4Ljc1QzI2IDQuNDg2IDIxLjUxNCAwIDE2IDB6IiBmaWxsPSIjMjU1OTM4Ii8+PGNpcmNsZSBjeD0iMTYiIGN5PSIxMCIgcj0iNSIgZmlsbD0id2hpdGUiLz48L3N2Zz4=',
          iconSize: [32, 48],
          iconAnchor: [16, 48],
          popupAnchor: [0, -48]
        });
        
        // Recycling locations in Paris
        var locations = [
          {lat: 48.8584, lng: 2.2945, name: 'Tour Eiffel Eco Point', type: 'Glass, Plastic, Paper'},
          {lat: 48.8606, lng: 2.3376, name: 'Louvre Recycling Hub', type: 'Electronics, Metal'},
          {lat: 48.8530, lng: 2.3499, name: 'Notre-Dame Green Center', type: 'All Materials'},
          {lat: 48.8738, lng: 2.2950, name: 'Arc de Triomphe Depot', type: 'Paper, Cardboard'},
        ];
        
        locations.forEach(function(loc) {
          L.marker([loc.lat, loc.lng], {icon: greenIcon})
            .addTo(map)
            .bindPopup('<b>' + loc.name + '</b><br>' + loc.type);
        });
      </script>
    </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.card}
        onPress={() => setIsMapExpanded(true)}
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
            source={{ html: leafletHTML }}
            style={styles.webview}
            scrollEnabled={false}
            pointerEvents="none"
          />
          <View style={styles.overlay}>
            <View style={styles.expandButton}>
              <Text style={styles.expandIcon}>🔍</Text>
              <Text style={styles.expandText}>View Full Map</Text>
            </View>
          </View>
        </View>
        
        <View style={styles.locationCount}>
          <Text style={styles.countText}>4 locations nearby</Text>
        </View>
      </TouchableOpacity>

      <Modal
        visible={isMapExpanded}
        animationType="slide"
        onRequestClose={() => setIsMapExpanded(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Recycling Centers</Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setIsMapExpanded(false)}
            >
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>
          <WebView
            source={{ html: leafletHTML }}
            style={styles.fullMap}
          />
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#e9dcc3',
    borderRadius: 20,
    padding: 24,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#C5D9D0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 20,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#255938',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: '#b39283',
    fontWeight: '600',
  },
  mapPreview: {
    height: 340,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#DDE6DE',
  },
  webview: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(245, 239, 230, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#255938',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  expandIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  expandText: {
    color: '#F5EFE6',
    fontSize: 14,
    fontWeight: '700',
  },
  locationCount: {
    marginTop: 12,
    alignItems: 'center',
  },
  countText: {
    fontSize: 13,
    color: '#255938',
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F5EFE6',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#255938',
    paddingTop: 50,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F5EFE6',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(245, 239, 230, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    color: '#F5EFE6',
    fontSize: 18,
    fontWeight: '700',
  },
  fullMap: {
    flex: 1,
  },
});

export default RecyclingMap;