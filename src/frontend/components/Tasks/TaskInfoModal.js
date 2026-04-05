import React from 'react';
import { View, Text, StyleSheet, Modal, Pressable, ScrollView } from 'react-native';
import { BlurView } from 'expo-blur';

export default function TaskInfoModal({ visible, onClose, title, description, category, points, co2, study }) {
  console.log('Modal opened with study:', study);
  console.log('Study type:', typeof study);
  console.log('Study exists?', !!study);
  
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <BlurView intensity={20} style={styles.blurView}>
          <Pressable style={styles.modalContainer} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalContent}>
              {/* Header with close button */}
              <View style={styles.header}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>{category}</Text>
                </View>
                <Pressable onPress={onClose} style={styles.closeIcon} hitSlop={10}>
                  <Text style={styles.closeIconText}>✕</Text>
                </Pressable>
              </View>

              {/* Title */}
              <Text style={styles.modalTitle}>{title}</Text>

              {/* Rewards Section */}
              <View style={styles.rewardsSection}>
                <View style={styles.rewardItem}>
                  <Text style={styles.rewardLabel}>Points Reward</Text>
                  <Text style={styles.rewardValue}>{points} pts</Text>
                </View>
                {co2 && (
                  <View style={styles.rewardItem}>
                    <Text style={styles.rewardLabel}>CO₂ Impact</Text>
                    <Text style={styles.rewardValue}>🌱 {co2} kg</Text>
                  </View>
                )}
              </View>

              {/* Description */}
              <ScrollView style={styles.descriptionContainer} showsVerticalScrollIndicator={false}>
                <Text style={styles.sectionTitle}>Task Details</Text>
                <Text style={styles.modalText}>{description}</Text>
                
                <Text style={styles.sectionTitle}>CO₂ Source</Text>
                <Text style={styles.modalText}>{study || 'No study data available'}</Text>
              </ScrollView>

              {/* Close Button */}
              <Pressable style={styles.closeButton} onPress={onClose}>
                <Text style={styles.closeButtonText}>Got it!</Text>
              </Pressable>
            </View>
          </Pressable>
        </BlurView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  blurView: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    marginHorizontal: 30,
    maxWidth: 420,
    width: '85%',
  },
  modalContent: {
    backgroundColor: 'rgba(245, 239, 230, 0.98)',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(37, 89, 56, 0.25)',
    padding: 20,
    maxHeight: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  categoryBadge: {
    backgroundColor: '#255938',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F5EFE6',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  closeIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(179, 146, 131, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeIconText: {
    fontSize: 18,
    color: '#B39283',
    fontWeight: '600',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#255938',
    marginBottom: 20,
    lineHeight: 30,
  },
  rewardsSection: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  rewardItem: {
    flex: 1,
    backgroundColor: 'rgba(197, 217, 208, 0.4)',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(37, 89, 56, 0.2)',
  },
  rewardLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#B39283',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  rewardValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#255938',
  },
  descriptionContainer: {
    maxHeight: 300,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#255938',
    marginTop: 12,
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  modalText: {
    fontSize: 14,
    color: '#5c7a65',
    lineHeight: 22,
    marginBottom: 4,
  },
  closeButton: {
    backgroundColor: '#255938',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#255938',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  closeButtonText: {
    color: '#F5EFE6',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
