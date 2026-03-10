import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { postsAPI } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils';
import { COLORS } from '../constants';

const { width, height } = Dimensions.get('window');
const CARD_GAP = 12;
const H_PADDING = 16;
const CARD_W = (width - (H_PADDING * 2) - CARD_GAP) / 2;

// Mobile-responsive dimensions
const isSmallScreen = width < 375;
const isMediumScreen = width >= 375 && width < 414;
const isLargeScreen = width >= 414;

const HomeScreen = () => {
  const navigation = useNavigation();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const scrollViewRef = useRef(null);
  const { user } = useAuth();
  const [activeCategory, setActiveCategory] = useState('All');

  // Get current user ID (you may need to adjust this based on your auth system)
  const getCurrentUserId = () => {
    // This should come from your auth context/user state
    // For now, using a placeholder - replace with actual user ID
    return user?._id || user?.id; // Replace with actual user ID from auth
  };

  // Handle like functionality
  const handleLike = async (postId, currentLikes) => {
    try {
      console.log('👍 Liking post:', postId);
      const response = await postsAPI.likePost(postId);
      console.log('👍 Like response:', response);

      // Update posts state immediately with optimistic update
      setPosts(prevPosts =>
        prevPosts.map(post => {
          if (post._id === postId) {
            const currentUserId = getCurrentUserId();
            const likesArray = Array.isArray(post?.likes) ? post.likes : [];

            // Check if current user already liked this post
            const isLiked = likesArray.includes(currentUserId);

            // Create new likes array (add or remove current user ID)
            const newLikesArray = isLiked
              ? likesArray.filter(id => id !== currentUserId) // Remove user ID (unlike)
              : [...likesArray, currentUserId]; // Add user ID (like)

            console.log('📊 Like update:', {
              currentUserId,
              isLiked: !isLiked,
              oldLikes: likesArray,
              newLikes: newLikesArray,
              oldCount: likesArray.length,
              newCount: newLikesArray.length
            });

            return {
              ...post,
              likes: newLikesArray
            };
          }
          return post;
        })
      );
    } catch (error) {
      console.error('❌ Error liking post:', error);
    }
  };


  useEffect(() => {
    fetchPosts();
  }, []);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchPosts();
    }, [])
  );

  const fetchPosts = async (forceRefresh = false) => {
    try {
      setLoading(true);
      setError(null);
      const response = await postsAPI.getAll();
      console.log('📝 Posts response:', response);

      let allPosts = [];
      if (response?.success && response?.posts) {
        allPosts = response.posts;
      } else if (Array.isArray(response)) {
        allPosts = response;
      } else if (response?.data) {
        allPosts = Array.isArray(response.data) ? response.data : [];
      }

      console.log('📝 Posts fetched:', allPosts.length, 'posts');
      setPosts(allPosts);
    } catch (err) {
      console.error('❌ Error fetching posts:', err);
      setError('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => fetchPosts(true);

  // ✅ category list from posts (fallback safe)
  const categories = useMemo(() => {
    const set = new Set();
    posts.forEach(p => {
      const c =
        p?.category?.name ||
        p?.category ||
        (Array.isArray(p?.categories) ? p.categories?.[0]?.name : null) ||
        (Array.isArray(p?.tags) ? p.tags?.[0] : null);

      if (c) set.add(String(c));
    });
    return ['All', ...Array.from(set).slice(0, 8)]; // limit for nice UI
  }, [posts]);

  const filteredPosts = useMemo(() => {
    if (activeCategory === 'All') return posts;

    return posts.filter(p => {
      const c =
        p?.category?.name ||
        p?.category ||
        (Array.isArray(p?.categories) ? p.categories?.[0]?.name : null) ||
        (Array.isArray(p?.tags) ? p.tags?.[0] : null);

      return String(c || '').toLowerCase() === activeCategory.toLowerCase();
    });
  }, [posts, activeCategory]);

  const stats = useMemo(() => {
    const articles = posts.length;
    const cats = Math.max(categories.length - 1, 0);
    // readers dummy (if you have from API replace)
    const readers = 23;
    return { articles, cats, readers };
  }, [posts, categories]);

  const getPostImage = (item) => {
    // ✅ Map your API image fields here
    return (
      item?.coverImage ||
      item?.thumbnail ||
      item?.image ||
      item?.banner ||
      item?.media?.[0]?.url ||
      null
    );
  };

  const getCategoryName = (item) => {
    return (
      item?.category?.name ||
      item?.category ||
      (Array.isArray(item?.categories) ? item.categories?.[0]?.name : null) ||
      (Array.isArray(item?.tags) ? item.tags?.[0] : null) ||
      'General'
    );
  };

  const onOpenPost = (postId) => {
    navigation.navigate('BlogDetail', { postId });
  };

  const Header = () => (
    <View style={{ paddingHorizontal: H_PADDING }}>
      {/* Top Bar */}
      <View style={styles.topbar}>
        <View style={styles.brand}>
          <View style={styles.brandDot} >
            <Text style={styles.brandText}>M</Text>
          </View>
          <Text style={styles.brandText}>MinimalBlog</Text>
        </View>

        <View style={styles.topbarRight}>
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.writeBtn}
            onPress={() => navigation.navigate('Write')}
          >
            <Text style={styles.writeBtnText}>+ Write</Text>
          </TouchableOpacity>

          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(user?.name || 'A')[0]?.toUpperCase()}</Text>
          </View>
        </View>
      </View>

      {/* Hero */}
      <View style={styles.heroWrap}>
        <View style={styles.heroGlow} />
        <Text style={styles.heroKicker}>WELCOME TO MINIMALBLOG</Text>

        <Text style={styles.heroTitle}>
          Stories that <Text style={{ color: COLORS.textMuted, }}>inspire</Text>{'\n'}
          and inform.
        </Text>

        <Text style={styles.heroSub}>
          Thoughtful writing on technology, design, travel, and the art of living well.
          No noise — just signal.
        </Text>

        <View style={styles.heroBtns}>
          <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.9} onPress={() => scrollViewRef.current?.scrollToOffset({ animated: true, offset: 380 })}>
            <Text style={styles.primaryBtnText}>Explore Stories</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryBtn} activeOpacity={0.9} onPress={() => navigation.navigate('About')}>
            <Text style={styles.secondaryBtnText}>About Us</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatBox value={`${stats.articles}+`} label="ARTICLES" />
          <StatBox value={`${stats.cats}`} label="CATEGORIES" />
          <StatBox value={`${stats.readers}`} label="READERS" />
        </View>
      </View>

      {/* Latest + Categories */}
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>LATEST STORIES</Text>
      </View>

      <View style={styles.chipsRow}>
        {categories.map((c) => {
          const active = c === activeCategory;
          return (
            <TouchableOpacity
              key={c}
              activeOpacity={0.9}
              onPress={() => setActiveCategory(c)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {c.toUpperCase()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  const StatBox = ({ value, label }) => (
    <View style={styles.statBox}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  const renderPostItem = useCallback(({ item, index }) => {
    const img = getPostImage(item);
    const category = getCategoryName(item);
    const postId = item?._id;
    const authorName = item?.author?.name || item?.author || 'Anonymous';

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        style={[styles.card, { width: CARD_W }]}
        onPress={() => postId && onOpenPost(postId)}
      >
        {/* Image */}
        <View style={styles.cardImageWrap}>
          {img ? (
            <Image source={{ uri: img }} style={styles.cardImage} resizeMode="cover" />
          ) : (
            <View style={[styles.cardImage, styles.cardImagePlaceholder]}>
              <Text style={{ color: COLORS.textMuted, fontSize: 12 }}>No Image</Text>
            </View>
          )}

          <View style={styles.badge}>
            <Text style={styles.badgeText}>{String(category).toUpperCase()}</Text>
          </View>
        </View>

        {/* Content */}
        <View style={styles.cardBody}>
          <Text style={styles.cardMeta}>
            {formatDate(item?.createdAt)}  •  1 min read
          </Text>

          <Text style={styles.cardTitle} numberOfLines={2}>
            {item?.title || 'Untitled'}
          </Text>

          <Text style={styles.cardExcerpt} numberOfLines={1}>
            {item?.content || item?.excerpt || '—'}
          </Text>

          <View style={styles.cardFooter}>
            <View style={styles.authorRow}>
              <View style={styles.smallAvatar}>
                {item?.authorAvatar ? (
                  <Image
                    source={{ uri: item?.authorAvatar }}
                    style={styles.authorAvatarImage}
                    resizeMode="cover"
                  />
                ) : (
                  <Text style={styles.smallAvatarText}>
                    {authorName?.[0]?.toUpperCase() || 'A'}
                  </Text>
                )}
              </View>
              <Text style={styles.authorName} numberOfLines={1}>
                {authorName}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.likeButton}
              onPress={() => handleLike(item?._id, item?.likes)}
            >
              <Text style={[
                styles.heartIcon,
                { color: Array.isArray(item?.likes) && item.likes.includes(getCurrentUserId()) ? '#FF0000' : '#FFFFFF' }
              ]}>
                {Array.isArray(item?.likes) && item.likes.includes(getCurrentUserId()) ? '❤️' : '🤍'}
              </Text>
              <Text style={styles.likeCount}>
                {Array.isArray(item?.likes) ? item.likes.length : 0}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  }, [CARD_W, onOpenPost, handleLike, getCurrentUserId]);

  if (loading && posts.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={{ color: COLORS.textMuted, marginTop: 12 }}>Loading posts...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" />
        <View style={styles.center}>
          <Text style={{ color: '#ff6b6b', textAlign: 'center', marginBottom: 12 }}>
            {error}
          </Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => fetchPosts(true)}>
            <Text style={styles.primaryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.bg}>
        {/* subtle background glow */}
        <View style={styles.bgGlow1} />
        <View style={styles.bgGlow2} />

        <FlatList
          data={filteredPosts}
          ref={scrollViewRef}
          renderItem={renderPostItem}
          numColumns={2}
          columnWrapperStyle={{ gap: CARD_GAP }}
          keyExtractor={(item, index) =>
            item?._id ? item._id.toString() : `fallback-${index}`
          }
          contentContainerStyle={{ paddingBottom: 28, paddingTop: 6, alignItems: 'center' }}
          ListHeaderComponent={<Header />}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{ padding: 24 }}>
              <Text style={{ color: COLORS.textMuted, textAlign: 'center' }}>
                No posts found in this category.
              </Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  bg: { flex: 1, backgroundColor: COLORS.background },

  bgGlow1: {
    position: 'absolute',
    top: -120,
    left: -120,
    width: 320,
    height: 320,
    borderRadius: 320,
    backgroundColor: COLORS.primary,
    opacity: 0.12,
  },
  bgGlow2: {
    position: 'absolute',
    top: 120,
    right: -160,
    width: 360,
    height: 360,
    borderRadius: 360,
    backgroundColor: COLORS.primary,
    opacity: 0.08,
  },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },

  topbar: {
    marginTop: 6,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandDot: {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    opacity: 0.95,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandText: { color: COLORS.text, fontSize: 16, fontWeight: '700' },

  topbarRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  writeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(168,85,247,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(168,85,247,0.28)',
  },  
  writeBtnText: { color: COLORS.text, fontWeight: '700', fontSize: 12 },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: COLORS.text, fontWeight: '800' },

  heroWrap: {
    marginTop: 8,
    borderRadius: 18,
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    top: -80,
    right: -80,
    width: 220,
    height: 220,
    borderRadius: 220,
    backgroundColor: COLORS.primary,
    opacity: 0.12,
  },
  heroKicker: {
    color: 'rgba(168,85,247,0.95)',
    fontSize: isSmallScreen ? 10 : 11,
    letterSpacing: 1.4,
    fontWeight: '700',
    marginBottom: 8,
  },
  heroTitle: {
    color: COLORS.text,
    fontSize: isSmallScreen ? 24 : isMediumScreen ? 28 : 30,
    lineHeight: isSmallScreen ? 28 : 34,
    fontWeight: '800',
  },
  heroSub: {
    marginTop: 10,
    color: COLORS.textMuted,
    fontSize: isSmallScreen ? 12 : 13,
    lineHeight: isSmallScreen ? 17 : 19,
  },
  heroBtns: { flexDirection: 'row', gap: 10, marginTop: 14 },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  primaryBtnText: { color: '#0B0B10', fontWeight: '900', fontSize: 12 },
  secondaryBtn: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  secondaryBtnText: { color: COLORS.text, fontWeight: '800', fontSize: 12 },

  statsRow: {
    marginTop: 14,
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  statValue: { color: COLORS.text, fontSize: 18, fontWeight: '900' },
  statLabel: { marginTop: 2, color: COLORS.textMuted, fontSize: 10, letterSpacing: 1 },

  sectionHead: { marginTop: 16, marginBottom: 10 },
  sectionTitle: { color: COLORS.textMuted, fontSize: 11, letterSpacing: 1.4, fontWeight: '800' },

  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: 'rgba(168,85,247,0.18)',
    borderColor: 'rgba(168,85,247,0.35)',
  },
  chipText: { color: COLORS.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  chipTextActive: { color: COLORS.text },

  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: CARD_GAP,
    alignSelf: 'center',
  },
  cardImageWrap: { position: 'relative' },
  cardImage: {
    width: '100%',
    height: isSmallScreen ? 90 : 110,
    backgroundColor: COLORS.card2
  },
  cardImagePlaceholder: { justifyContent: 'center', alignItems: 'center' },

  badge: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(168,85,247,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(168,85,247,0.30)',
  },
  badgeText: { color: COLORS.text, fontSize: 9, fontWeight: '900', letterSpacing: 0.6 },

  cardBody: {
    padding: isSmallScreen ? 10 : 12
  },
  cardMeta: {
    color: 'rgba(255,255,255,0.42)',
    fontSize: isSmallScreen ? 9 : 10,
    marginBottom: 6
  },
  cardTitle: {
    color: COLORS.text,
    fontSize: isSmallScreen ? 12 : 13,
    fontWeight: '900',
    marginBottom: 6
  },
  cardExcerpt: {
    color: COLORS.textMuted,
    fontSize: isSmallScreen ? 10 : 11,
    lineHeight: isSmallScreen ? 14 : 16
  },

  cardFooter: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  smallAvatar: {
    width: 22,
    height: 22,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  authorAvatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  smallAvatarText: { color: COLORS.text, fontWeight: '900', fontSize: 11 },
  authorName: { color: COLORS.textMuted, fontSize: 11, flex: 1 },

  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  heartIcon: {
    fontSize: 14,
  },
  likeCount: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },

  readLink: { color: COLORS.purple, fontWeight: '900', fontSize: 11 },

  footerSection: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
    marginTop: 20,
  },
  aboutUsButton: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },
  aboutUsText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  footerCopyright: {
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: 'center',
  },
});

export default HomeScreen;