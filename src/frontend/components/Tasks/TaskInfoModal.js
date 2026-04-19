import React from 'react';
import { View, Text, Modal, Pressable, ScrollView } from 'react-native';
import { BlurView } from 'expo-blur';
import styles from './Styles/TaskInfoModalStyles';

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
