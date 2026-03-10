import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  StatusBar,
  Dimensions,
  Alert,
  FlatList,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { postsAPI } from '../services/apiService';

const { width } = Dimensions.get('window');
const PURPLE = '#A855F7';
const BG = '#07070A';
const CARD = '#121218';
const TEXT = '#EDEDF6';
const MUTED = '#A3A3B2';
const BORDER = 'rgba(255,255,255,0.08)';

const DashboardScreen = () => {
  const navigation = useNavigation();
  const { user, signout } = useAuth();
  const [activeTab, setActiveTab] = useState('Overview');
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch user's posts using /api/posts/mine
  useEffect(() => {
    fetchUserPosts();
  }, []);

  // Handle logout
  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: async () => {
          try {
            await signout();
            navigation.reset({
              index: 0,
              routes: [{ name: 'Auth' }],
            });
          } catch (error) {
            console.error('Logout error:', error);
            Alert.alert('Error', 'Failed to logout. Please try again.');
          }
        }}
      ]
    );
  };

  // Refresh posts when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchUserPosts();
    }, [])
  );

  const fetchUserPosts = async () => {
    try {
      setLoading(true);
      const response = await postsAPI.getMyPosts(1, 1000);
      
      console.log('📊 User posts response:', response);
      
      let posts = [];
      if (response?.success && response?.data) {
        posts = response.data;
      } else if (Array.isArray(response)) {
        posts = response;
      }
      
      setUserPosts(posts);
    } catch (error) {
      console.error('Error fetching user posts:', error);
      Alert.alert('Error', 'Failed to fetch your posts');
    } finally {
      setLoading(false);
    }
  };

  const handleEditPost = (post) => {
    // Navigate to WriteArticleScreen with post data for editing
    navigation.navigate('Write', { 
      editMode: true,
      post: post 
    });
  };

  const handleDeletePost = (post) => {
    Alert.alert(
      'Delete Post',
      `Are you sure you want to delete "${post.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await postsAPI.delete(post._id);
              Alert.alert('Success', 'Post deleted successfully');
              fetchUserPosts(); // Refresh posts
            } catch (error) {
              Alert.alert('Error', 'Failed to delete post');
            }
          },
        },
      ]
    );
  };

  const renderPostCard = ({ item }) => {
    const getPostImage = (post) => {
      return post?.image || post?.coverImage || post?.thumbnail || null;
    };

    return (
      <View style={styles.postCard}>
        <TouchableOpacity 
          style={styles.postContent}
          onPress={() => navigation.navigate('BlogDetail', { postId: item._id })}
        >
          {getPostImage(item) && (
            <Image source={{ uri: getPostImage(item) }} style={styles.postImage} />
          )}
          <View style={styles.postInfo}>
            <Text style={styles.postTitle}>{item.title}</Text>
            <Text style={styles.postExcerpt} numberOfLines={2}>
              {item.description || item.content || 'No content available'}
            </Text>
            <View style={styles.postMeta}>
              <Text style={styles.postDate}>
                {new Date(item.createdAt || item.date).toLocaleDateString()}
              </Text>
              <Text style={styles.postCategory}>{item.category || 'General'}</Text>
            </View>
          </View>
        </TouchableOpacity>
        
        {/* Action Buttons */}
        <View style={styles.postActions}>
          <TouchableOpacity 
            style={styles.editBtn}
            onPress={() => handleEditPost(item)}
          >
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.deleteBtn}
            onPress={() => handleDeletePost(item)}
          >
            <Text style={styles.deleteBtnText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // Calculate stats from user's posts
  const calculateStats = () => {
    const posts = Array.isArray(userPosts) ? userPosts : [];
    
    // Calculate total likes from all user posts
    let totalLikes = 0;
    let totalComments = 0;
    let totalRatings = 0;
    
    posts.forEach(post => {
      // Count likes from likes array
      if (Array.isArray(post?.likes)) {
        totalLikes += post.likes.length;
      } else if (typeof post?.likes === 'number') {
        totalLikes += post.likes;
      }
      
      // Count comments (assuming comments array)
      if (Array.isArray(post?.comments)) {
        totalComments += post.comments.length;
      } else if (typeof post?.comments === 'number') {
        totalComments += post.comments;
      }
      
      // Count ratings
      if (Array.isArray(post?.ratings)) {
        totalRatings += post.ratings.length;
      } else if (typeof post?.ratings === 'number') {
        totalRatings += post.ratings;
      }
    });
    
    return {
      totalPosts: posts.length,
      totalLikes,
      totalComments,
      totalRatings
    };
  };

  const stats = calculateStats();

  // Calculate additional stats
  const latestPost = userPosts.length > 0 ? userPosts[0] : null;
  const totalReadTime = userPosts.reduce((sum, post) => {
    const readTime = parseInt(post.readTime?.split(' ')[0] || 0);
    return sum + readTime;
  }, 0);
  const totalWords = userPosts.reduce((sum, post) => sum + (post.content?.split(' ').length || 0), 0);
  const categories = [...new Set(userPosts.map(post => post.category).filter(Boolean))];
  const categoriesUsed = categories.length;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Dashboard</Text>
        </View>
        
        {/* User Info */}
        <View style={styles.userInfo}>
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
          <View style={styles.userDetails}>
            <Text style={styles.userName}>{user?.name || 'Guest User'}</Text>
            <Text style={styles.userRole}>{user?.email || 'No email'}</Text>
          </View>
          <TouchableOpacity 
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {['Overview', 'Content', 'Settings'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'Overview' && (
          <View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Overview</Text>
              
              {/* Stats Cards */}
              <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>{stats.totalPosts}</Text>
                  <Text style={styles.statLabel}>Total Articles</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>{stats.totalLikes}</Text>
                  <Text style={styles.statLabel}>Total Likes</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>{stats.totalComments}</Text>
                  <Text style={styles.statLabel}>Total Comments</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>{stats.totalRatings}</Text>
                  <Text style={styles.statLabel}>Total Ratings</Text>
                </View>
              </View>

              {/* Latest Post Info */}
              {latestPost && (
                <View style={styles.latestPostInfo}>
                  <Text style={styles.latestPostTitle}>Latest: {latestPost.createdAt}</Text>
                  <Text style={styles.latestPostMeta}>{latestPost.readTime}</Text>
                </View>
              )}

              {/* Additional Stats */}
              <View style={styles.additionalStats}>
                <View style={styles.additionalStatItem}>
                  <Text style={styles.additionalStatNumber}>{totalReadTime}</Text>
                  <Text style={styles.additionalStatLabel}>Total Read Time</Text>
                  <Text style={styles.additionalStatSubtext}>Across {totalWords} words written</Text>
                </View>
                <View style={styles.additionalStatItem}>
                  <Text style={styles.additionalStatNumber}>{categoriesUsed}</Text>
                  <Text style={styles.additionalStatLabel}>Categories Used</Text>
                  <Text style={styles.additionalStatSubtext}>Out of {categories.length} available</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Quick Actions */}
        {activeTab === 'Overview' && <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity 
              style={styles.quickActionBtn}
              onPress={() => navigation.navigate('Write')}
            >
              <Text style={styles.quickActionIcon}>✏️</Text>
              <Text style={styles.quickActionText}>Write Article</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickActionBtn} onPress={() => setActiveTab('Content')}>
              <Text style={styles.quickActionIcon}>📊</Text>
              <Text style={styles.quickActionText}>View Content</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickActionBtn} onPress={() => setActiveTab('Settings')}>
              <Text style={styles.quickActionIcon}>⚙️</Text>
              <Text style={styles.quickActionText}>Settings</Text>
            </TouchableOpacity>
          </View>
        </View>}

        {/* {activeTab === 'Analytics' && (
          <View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Weekly Analytics</Text>
              <View style={styles.chartContainer}>
                {analyticsData.map((data, index) => (
                  <View key={index} style={styles.chartBar}>
                    <View style={styles.barWrapper}>
                      <View 
                        style={[
                          styles.bar, 
                          { height: (data.views / 345) * 150 }
                        ]} 
                      />
                    </View>
                    <Text style={styles.barLabel}>{data.label}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Engagement Metrics</Text>
              <View style={styles.metricsGrid}>
                <View style={styles.metricCard}>
                  <Text style={styles.metricValue}>{stats.followers}</Text>
                  <Text style={styles.metricLabel}>Followers</Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricValue}>{stats.following}</Text>
                  <Text style={styles.metricLabel}>Following</Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricValue}>4.8</Text>
                  <Text style={styles.metricLabel}>Avg Rating</Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricValue}>92%</Text>
                  <Text style={styles.metricLabel}>Growth Rate</Text>
                </View>
              </View>
            </View>
          </View>
        )} */}

        {activeTab === 'Content' && (
          <View>
            <View style={styles.section}>
              <View style={styles.contentHeader}>
                <Text style={styles.sectionTitle}>My Articles</Text>
                <TouchableOpacity 
                  style={styles.createBtn}
                  onPress={() => navigation.navigate('Write')}
                >
                  <Text style={styles.createBtnText}>+ Create New</Text>
                </TouchableOpacity>
              </View>
              
              {loading ? (
                <View style={styles.loadingContainer}>
                  <Text style={styles.loadingText}>Loading your articles...</Text>
                </View>
              ) : userPosts.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No articles yet</Text>
                  <TouchableOpacity 
                    style={styles.createBtn}
                    onPress={() => navigation.navigate('Write')}
                  >
                    <Text style={styles.createBtnText}>Write Your First Article</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <FlatList
                  data={userPosts}
                  renderItem={renderPostCard}
                  keyExtractor={(item) => item._id}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ paddingBottom: 20 }}
                />
              )}
            </View>
          </View>
        )}

        {activeTab === 'Settings' && (
          <View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Account Settings</Text>
              <View style={styles.settingsList}>
                <TouchableOpacity 
                  style={styles.settingItem}
                  onPress={() => navigation.navigate('EditProfile')}
                >
                  <Text style={styles.settingText}>Edit Profile</Text>
                  <Text style={styles.settingArrow}>›</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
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
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    color: TEXT,
    fontSize: 24,
    fontWeight: '700',
  },
  notificationBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationIcon: {
    fontSize: 18,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(168,85,247,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(168,85,247,0.3)',
    marginRight: 12,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 23,
  },
  avatarText: {
    color: TEXT,
    fontSize: 20,
    fontWeight: '700',
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    color: TEXT,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  userRole: {
    color: MUTED,
    fontSize: 14,
  },
  logoutButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.3)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#FF3B30',
    fontSize: 12,
    fontWeight: '600',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: PURPLE,
  },
  tabText: {
    color: MUTED,
    fontSize: 14,
    fontWeight: '600',
  },
  activeTabText: {
    color: TEXT,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: CARD,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
  },
  statNumber: {
    color: TEXT,
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  statLabel: {
    color: MUTED,
    fontSize: 14,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: TEXT,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  postCard: {
    backgroundColor: CARD,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 12,
  },
  postHeader: {
    marginBottom: 12,
  },
  postTitle: {
    color: TEXT,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  postDate: {
    color: MUTED,
    fontSize: 14,
  },
  postStats: {
    flexDirection: 'row',
    gap: 16,
  },
  postStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  postStatIcon: {
    fontSize: 14,
  },
  postStatText: {
    color: MUTED,
    fontSize: 14,
  },
  quickActions: {
    gap: 12,
  },
  quickActionBtn: {
    backgroundColor: CARD,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  quickActionIcon: {
    fontSize: 20,
  },
  quickActionText: {
    color: TEXT,
    fontSize: 16,
    fontWeight: '600',
  },
  chartContainer: {
    backgroundColor: CARD,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 200,
  },
  chartBar: {
    alignItems: 'center',
    flex: 1,
  },
  barWrapper: {
    height: 150,
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 8,
  },
  bar: {
    width: 20,
    backgroundColor: PURPLE,
    borderRadius: 10,
  },
  barLabel: {
    color: MUTED,
    fontSize: 12,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: CARD,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: 'center',
  },
  metricValue: {
    color: TEXT,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  metricLabel: {
    color: MUTED,
    fontSize: 14,
    textAlign: 'center',
  },
  latestPostInfo: {
    backgroundColor: CARD,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  latestPostTitle: {
    color: TEXT,
    fontSize: 14,
    fontWeight: '600',
  },
  latestPostMeta: {
    color: MUTED,
    fontSize: 12,
  },
  additionalStats: {
    gap: 12,
  },
  additionalStatItem: {
    backgroundColor: CARD,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
  },
  additionalStatNumber: {
    color: TEXT,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  additionalStatLabel: {
    color: MUTED,
    fontSize: 12,
    marginBottom: 2,
  },
  additionalStatSubtext: {
    color: MUTED,
    fontSize: 11,
  },
  contentList: {
    gap: 8,
  },
  contentCategory: {
    color: MUTED,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  contentItem: {
    backgroundColor: CARD,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
  },
  contentItemTitle: {
    color: TEXT,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  contentItemMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  contentItemDate: {
    color: MUTED,
    fontSize: 14,
  },
  contentItemStatus: {
    color: PURPLE,
    fontSize: 14,
    fontWeight: '600',
  },
  settingsList: {
    gap: 4,
  },
  settingItem: {
    backgroundColor: CARD,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingText: {
    color: TEXT,
    fontSize: 16,
    fontWeight: '600',
  },
  settingArrow: {
    color: MUTED,
    fontSize: 20,
  },

  // Post Card Styles (same as HomeScreen)
  postCard: {
    backgroundColor: CARD,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 16,
    overflow: 'hidden',
  },
  postContent: {
    padding: 16,
  },
  postImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginBottom: 12,
  },
  postInfo: {
    flex: 1,
  },
  postTitle: {
    color: TEXT,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  postExcerpt: {
    color: MUTED,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  postMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  postDate: {
    color: MUTED,
    fontSize: 12,
  },
  postCategory: {
    color: PURPLE,
    fontSize: 12,
    fontWeight: '600',
  },
  postActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },
  editBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(168,85,247,0.1)',
  },
  editBtnText: {
    color: PURPLE,
    fontSize: 14,
    fontWeight: '600',
  },
  deleteBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(255,59,48,0.1)',
    borderLeftWidth: 1,
    borderLeftColor: BORDER,
  },
  deleteBtnText: {
    color: '#FF3B30',
    fontSize: 14,
    fontWeight: '600',
  },
  contentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    color: MUTED,
    fontSize: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: MUTED,
    fontSize: 16,
    marginBottom: 20,
  },
});

export default DashboardScreen;
