import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';

const PURPLE = '#A855F7';
const BG = '#07070A';
const CARD = '#121218';
const TEXT = '#EDEDF6';
const MUTED = '#A3A3B2';
const BORDER = 'rgba(255,255,255,0.08)';

const ProfileScreen = () => {
  const navigation = useNavigation();
  const { user, signout } = useAuth();

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signout();
            // Navigation will be handled by RootNavigator
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header with Avatar */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.avatarContainer}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <View style={styles.avatar}>
              {user?.avatar || user?.profileImage || user?.image ? (
                <Image
                  source={{ uri: user?.avatar || user?.profileImage || user?.image }}
                  style={styles.avatarImage}
                  resizeMode="cover"
                />
              ) : (
                <Text style={styles.avatarText}>
                  {(user?.name || 'User')[0]?.toUpperCase() || 'U'}
                </Text>
              )}
            </View>
            <View style={styles.editAvatarOverlay}>
              <Text style={styles.editAvatarText}>✏️</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.nameContainer}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <Text style={styles.name}>{user?.name || 'Guest User'}</Text>
            <Text style={styles.email}>{user?.email || 'user@example.com'}</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>42</Text>
            <Text style={styles.statLabel}>POSTS</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>128</Text>
            <Text style={styles.statLabel}>FOLLOWERS</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>89</Text>
            <Text style={styles.statLabel}>FOLLOWING</Text>
          </View>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ABOUT</Text>
          <Text style={styles.aboutText}>
            Passionate writer and blogger. Love to share thoughts on technology, 
            lifestyle, and personal development. Always eager to learn and grow.
          </Text>
        </View>

        {/* Sign Out Button */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
            <Text style={styles.signOutButtonText}>Sign Out</Text>
          </TouchableOpacity>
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
  container: {
    flex: 1,
    backgroundColor: BG,
  },
  header: {
    backgroundColor: CARD,
    padding: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(168,85,247,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(168,85,247,0.3)',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 38,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: TEXT,
  },
  editAvatarOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: PURPLE,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: CARD,
  },
  editAvatarText: {
    fontSize: 12,
  },
  nameContainer: {
    alignItems: 'center',
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: TEXT,
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: MUTED,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: CARD,
    padding: 20,
    justifyContent: 'space-around',
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: TEXT,
  },
  statLabel: {
    fontSize: 12,
    color: MUTED,
    marginTop: 4,
    letterSpacing: 1.2,
  },
  section: {
    backgroundColor: CARD,
    marginTop: 16,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: MUTED,
    marginBottom: 16,
    letterSpacing: 1.4,
  },
  aboutText: {
    fontSize: 16,
    lineHeight: 24,
    color: TEXT,
  },
  settingItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  settingText: {
    fontSize: 16,
    color: TEXT,
  },
  signOutButton: {
    backgroundColor: BORDER,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  signOutButtonText: {
    color: TEXT,
    fontSize: 16,
    fontWeight: '700',
  },
});

export default ProfileScreen;
