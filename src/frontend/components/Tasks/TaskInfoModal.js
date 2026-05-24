import React from 'react';
import { View, Text, Modal, Pressable, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import styles from './Styles/TaskInfoModalStyles';

export default function TaskInfoModal({
  visible,
  onClose,
  title,
  description,
  category,
  points,
  co2,
  study,
  showPointsInDetails = true,
}) {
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
                {showPointsInDetails && (
                  <View style={styles.rewardItem}>
                    <Text style={styles.rewardLabel}>Points Reward</Text>
                    <Text style={styles.rewardValue}>{points} pts</Text>
                  </View>
                )}
                {co2 && (
                  <View style={styles.rewardItem}>
                    <Text style={styles.rewardLabel}>CO₂ Impact</Text>
                    <Text style={styles.rewardValue}>🌱 {co2} kg</Text>
                  </View>
                )}
              </View>

              {/* Description */}
              <ScrollView
                style={styles.descriptionContainer}
                contentContainerStyle={styles.descriptionContent}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.detailsCard}>
                  <View style={styles.detailsHeader}>
                    <View style={styles.detailsAccent} />
                    <Text style={styles.detailsTitle}>Task Details</Text>
                  </View>
                  <Text style={styles.detailsText}>{description}</Text>
                </View>

                <View style={styles.studySection}>
                  <View style={styles.studyIconBadge}>
                    <Ionicons name="flask-outline" size={16} color="#255938" />
                  </View>
                  <View style={styles.studyContent}>
                    <Text style={styles.studyLabel}>Science-backed</Text>
                    {study ? (
                      <Text style={styles.studyText}>
                        Based on{' '}
                        <Text style={styles.studyHighlight}>{study}</Text>
                      </Text>
                    ) : (
                      <Text style={styles.studyText}>
                        Impacts & rewards are calculated in real-time
                      </Text>
                    )}
                  </View>
                </View>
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
