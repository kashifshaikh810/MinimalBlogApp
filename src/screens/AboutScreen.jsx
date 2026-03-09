import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  StatusBar,
  Linking,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { postsAPI, usersAPI } from '../services/apiService';
import { SafeAreaView } from 'react-native-safe-area-context';

const BG = '#07070A';
const CARD = '#121218';
const TEXT = '#EDEDF6';
const MUTED = '#A3A3B2';
const PURPLE = '#A855F7';
const BORDER = 'rgba(255,255,255,0.08)';

const AboutScreen = () => {
  const navigation = useNavigation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch users from API
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      console.log('🔍 Fetching users from /api/users...');
      const response = await usersAPI.getUsers();
      console.log('👥 Users response:', response);
      console.log('👥 Response type:', typeof response);

      let usersList = [];
      if (response?.users) {
        usersList = response.users;
        console.log('📊 Using response.users:', usersList.length, 'users');
      } else if (Array.isArray(response)) {
        usersList = response;
        console.log('📊 Using response as array:', usersList.length, 'users');
      } else if (response?.success && Array.isArray(response.users)) {
        usersList = response.users;
        console.log('📊 Using response.data as array:', usersList.length, 'users');
      } else {
        console.log('⚠️ No users found in response');
      }
      
      setUsers(usersList);
    } catch (error) {
      console.error('❌ Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleLink = (url) => {
    Linking.openURL(url);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* App Logo and Name */}
        <View style={styles.logoSection}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>MB</Text>
          </View>
          <Text style={styles.appName}>MinimalBlog</Text>
          <Text style={styles.appVersion}>Version 1.0.0</Text>
          <Text style={styles.appDescription}>
            A clean and minimal blogging platform for writers who want to focus on their content without distractions.
          </Text>
        </View>

        {/* Features Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Features</Text>
          <View style={styles.featureGrid}>
            <View style={styles.featureCard}>
              <View style={styles.featureIconContainer}>
                <Text style={styles.featureIcon}>✨</Text>
              </View>
              <Text style={styles.featureTitle}>Clean and minimal design</Text>
            </View>
            <View style={styles.featureCard}>
              <View style={styles.featureIconContainer}>
                <Text style={styles.featureIcon}>📝</Text>
              </View>
              <Text style={styles.featureTitle}>Rich text editor</Text>
            </View>
            <View style={styles.featureCard}>
              <View style={styles.featureIconContainer}>
                <Text style={styles.featureIcon}>🎨</Text>
              </View>
              <Text style={styles.featureTitle}>Dark theme support</Text>
            </View>
            <View style={styles.featureCard}>
              <View style={styles.featureIconContainer}>
                <Text style={styles.featureIcon}>📱</Text>
              </View>
              <Text style={styles.featureTitle}>Mobile optimized</Text>
            </View>
            <View style={styles.featureCard}>
              <View style={styles.featureIconContainer}>
                <Text style={styles.featureIcon}>⚡</Text>
              </View>
              <Text style={styles.featureTitle}>Fast and lightweight</Text>
            </View>
          </View>
        </View>

        {/* Meet Our Writers Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Our Writers</Text>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={PURPLE} />
              <Text style={styles.loadingText}>Loading writers...</Text>
            </View>
          ) : (
            <View style={styles.writersList}>
              {users.map((user) => (
                <View key={user._id} style={styles.writerCard}>
                  <View style={styles.writerAvatar}>
                    {user?.avatar || user?.profileImage || user?.image ? (
                      <Image 
                        source={{ uri: user?.avatar || user?.profileImage || user?.image }} 
                        style={styles.writerAvatarImage} 
                      />
                    ) : (
                      <Text style={styles.writerAvatarText}>
                        {(user?.name || 'U')[0]?.toUpperCase()}
                      </Text>
                    )}
                  </View>
                  <View style={styles.writerInfo}>
                    <Text style={styles.writerName}>{user?.name || 'Anonymous Writer'}</Text>
                    <Text style={styles.writerBio} numberOfLines={2}>
                      {user?.bio || 'Passionate writer and blogger.'}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: BG,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: CARD,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnText: {
    color: TEXT,
    fontSize: 18,
    fontWeight: '600',
  },
  headerTitle: {
    color: TEXT,
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: PURPLE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  logoText: {
    color: TEXT,
    fontSize: 24,
    fontWeight: '700',
  },
  appName: {
    color: TEXT,
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  appVersion: {
    color: MUTED,
    fontSize: 14,
    marginBottom: 12,
  },
  appDescription: {
    color: MUTED,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    color: TEXT,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  featureCard: {
    width: '48%',
    backgroundColor: CARD,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: 'center',
    marginBottom: 8,
  },
  featureIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(168, 85, 247, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureIcon: {
    fontSize: 20,
  },
  featureTitle: {
    color: TEXT,
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
  developerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: CARD,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
  },
  developerInfo: {
    flex: 1,
  },
  developerName: {
    color: TEXT,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  developerRole: {
    color: MUTED,
    fontSize: 14,
  },
  developerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: PURPLE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  developerAvatarText: {
    color: TEXT,
    fontSize: 16,
    fontWeight: '600',
  },
  contactList: {
    gap: 12,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CARD,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
  },
  contactIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  contactText: {
    color: TEXT,
    fontSize: 16,
  },
  legalList: {
    gap: 8,
  },
  legalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: CARD,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
  },
  legalText: {
    color: TEXT,
    fontSize: 16,
  },
  legalArrow: {
    color: MUTED,
    fontSize: 16,
  },
  footer: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 40,
  },
  footerText: {
    color: MUTED,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 8,
  },
  footerSubtext: {
    color: MUTED,
    fontSize: 12,
    textAlign: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    color: MUTED,
    fontSize: 14,
    marginTop: 8,
  },
  writersList: {
    gap: 12,
  },
  writerCard: {
    flexDirection: 'row',
    backgroundColor: CARD,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: 'center',
  },
  writerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: BORDER,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  writerAvatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 24,
  },
  writerAvatarText: {
    color: TEXT,
    fontSize: 16,
    fontWeight: '600',
  },
  writerInfo: {
    flex: 1,
  },
  writerName: {
    color: TEXT,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  writerBio: {
    color: MUTED,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  writerStats: {
    flexDirection: 'row',
    gap: 16,
  },
  writerStat: {
    color: PURPLE,
    fontSize: 12,
    fontWeight: '600',
  },
});

export default AboutScreen;
