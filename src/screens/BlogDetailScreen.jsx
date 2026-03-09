import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  StatusBar,
  Dimensions,
  TextInput,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { postsAPI } from '../services/apiService';
import { formatDate } from '../utils';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');
const PURPLE = '#A855F7';
const BG = '#07070A';
const CARD = '#121218';
const TEXT = '#EDEDF6';
const MUTED = '#A3A3B2';
const BORDER = 'rgba(255,255,255,0.08)';

const BlogDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { postId } = route.params;

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();
  const [commentText, setCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [selectedRating, setSelectedRating] = useState(0);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const scrollViewRef = useRef(null);

  // Get current user ID (same as HomeScreen)
  const getCurrentUserId = () => {
    return user?._id || user?.id; // Replace with actual user ID from auth
  };

  // Handle like functionality (same as HomeScreen)
  const handleLike = async (postId, currentLikes) => {
    try {
      console.log('👍 Liking post:', postId);
      const response = await postsAPI.likePost(postId);
      console.log('👍 Like response:', response);
      
      // Update post state immediately with optimistic update
      setPost(prevPost => {
        if (!prevPost) return prevPost;
        
        const currentUserId = getCurrentUserId();
        const likesArray = Array.isArray(prevPost?.likes) ? prevPost.likes : [];
        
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
          ...prevPost,
          likes: newLikesArray
        };
      });
    } catch (error) {
      console.error('❌ Error liking post:', error);
    }
  };

  // Handle comment functionality
  const handleComment = async () => {
    if (!commentText.trim()) {
      console.log('⚠️ Empty comment');
      return;
    }

    try {
      setIsSubmittingComment(true);
      console.log('💬 Adding comment to post:', postId);
      
      const response = await postsAPI.addComment(postId, commentText.trim());
      console.log('💬 Comment response:', response);

      // Update post state with new comment
      setPost(prevPost => {
        if (!prevPost) return prevPost;
        
        const commentsArray = Array.isArray(prevPost?.comments) ? prevPost.comments : [];
        const newComment = {
          _id: response?.data?._id || response?.data?.id || Date.now().toString(),
          text: commentText.trim(), // Use text field
          userId: getCurrentUserId(),
          userName: user?.name || 'Anonymous',
          userAvatar: user?.avatar || user?.profileImage,
          createdAt: new Date().toISOString(),
          ...response?.data
        };

        console.log('📊 Comment added:', {
          newComment,
          oldComments: commentsArray,
          newComments: [newComment, ...commentsArray]
        });

        return {
          ...prevPost,
          comments: [newComment, ...commentsArray]
        };
      });

      // Clear comment input
      setCommentText('');
      console.log('✅ Comment added successfully');

    } catch (error) {
      console.error('❌ Error adding comment:', error);
      Alert.alert('Error', error?.message || error?.response?.data?.message || 'Failed to add comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // Handle rating functionality
  const handleRating = async (rating) => {
    if (rating < 1 || rating > 5) {
      console.log('⚠️ Invalid rating:', rating);
      return;
    }

    try {
      setIsSubmittingRating(true);
      console.log('⭐ Rating post:', postId, 'with rating:', rating);
      
      const response = await postsAPI.addRating(postId, rating);
      console.log('⭐ Rating response:', response);

      // Update post state with new rating
      setPost(prevPost => {
        if (!prevPost) return prevPost;
        
        const ratingsArray = Array.isArray(prevPost?.ratings) ? prevPost.ratings : [];
        const newRating = {
          _id: response?.data?._id || response?.data?.id || Date.now().toString(),
          rating: rating,
          userId: getCurrentUserId(),
          userName: user?.name || 'Anonymous',
          userAvatar: user?.avatar || user?.profileImage,
          createdAt: new Date().toISOString(),
          ...response?.data
        };

        console.log('📊 Rating added:', {
          newRating,
          oldRatings: ratingsArray,
          newRatings: [newRating, ...ratingsArray]
        });

        return {
          ...prevPost,
          ratings: [newRating, ...ratingsArray]
        };
      });

      // Update selected rating
      setSelectedRating(rating);
      console.log('✅ Rating added successfully');

    } catch (error) {
      console.error('❌ Error adding rating:', error);
      Alert.alert('Error', error?.message || error?.response?.data?.message || 'Failed to add rating');
    } finally {
      setIsSubmittingRating(false);
    }
  };

  useEffect(() => {
    fetchPost();
  }, [postId]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await postsAPI.getById(postId);
      console.log('📊 Blog Detail Response:', response);

      // Handle the exact API response structure
      let postData = null;
      if (response?.success && response?.data) {
        postData = response.data;
      } else if (response && !response.success) {
        postData = response;
      }

      // Ensure post has comments and ratings arrays
      if (postData && !postData.comments) {
        postData.comments = [];
      }
      if (postData && !postData.ratings) {
        postData.ratings = [];
      }

      setPost(postData);

    } catch (err) {
      console.error('❌ Error fetching post:', err);
      setError(err?.message || 'Failed to load blog post');
    } finally {
      setLoading(false);
    }
  };

  const getPostImage = (item) => {
    return (
      item?.image ||
      item?.coverImage ||
      item?.thumbnail ||
      item?.banner ||
      item?.media?.[0]?.url ||
      null
    );
  };

  const getCategoryName = (item) => {
    return (
      item?.category ||
      'General'
    );
  };

  const getAuthorName = (item) => {
    return (
      item?.author ||
      'Anonymous'
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={PURPLE} />
          <Text style={{ color: MUTED, marginTop: 12 }}>Loading post...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !post) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" />
        <View style={styles.center}>
          <Text style={{ color: '#ff6b6b', textAlign: 'center', marginBottom: 12 }}>
            {error || 'Post not found'}
          </Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.primaryBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const img = getPostImage(post);
  const category = getCategoryName(post);
  const authorName = getAuthorName(post);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.shareBtn}>
          <Text style={styles.shareBtnText}>Share</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Hero Image */}
        {img && (
          <View style={styles.heroImageWrap}>
            <Image source={{ uri: img }} style={styles.heroImage} resizeMode="cover" />
            <View style={styles.heroOverlay} />
          </View>
        )}

        {/* Content */}
        <View style={styles.content}>
          {/* Category Badge */}
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{String(category).toUpperCase()}</Text>
          </View>

          {/* Title */}
          <Text style={styles.title}>{post?.title || 'Untitled'}</Text>

          {/* Meta Info */}
          <View style={styles.metaRow}>
            <View style={styles.authorInfo}>
              <View style={styles.avatar}>
                {post?.authorAvatar ? (
                  <Image
                    source={{ uri: post?.authorAvatar }}
                    style={styles.authorAvatarImage}
                    resizeMode="cover"
                  />
                ) : (
                  <Text style={styles.avatarText}>
                    {authorName?.[0]?.toUpperCase() || 'A'}
                  </Text>
                )}
              </View>
              <View>
                <Text style={styles.authorName}>{authorName}</Text>
                <Text style={styles.dateText}>
                  {post?.createdAt ? formatDate(post.createdAt) : 'No date'}
                </Text>
              </View>
            </View>

            <Text style={styles.readTime}>5 min read</Text>
          </View>

          {/* Content */}
          <Text style={styles.contentText}>
            {post?.content || post?.description || 'No content available.'}
          </Text>

          {/* Tags */}
          {post?.category && (
            <View style={styles.tagsSection}>
              <Text style={styles.sectionTitle}>Category</Text>
              <View style={styles.tagsRow}>
                <View style={styles.tag}>
                  <Text style={styles.tagText}>#{String(post.category).toLowerCase()}</Text>
                </View>
              </View>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.actionBtn}
              onPress={() => handleLike(post?._id, post?.likes)}
            >
              <Text style={[
                styles.actionBtnText,
                { color: Array.isArray(post?.likes) && post.likes.includes(getCurrentUserId()) ? '#FF0000' : TEXT }
              ]}>
                {Array.isArray(post?.likes) && post.likes.includes(getCurrentUserId()) ? '❤️' : '🤍'}
              </Text>
              <Text style={styles.likeCount}>
                {Array.isArray(post?.likes) ? post.likes.length : 0}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionBtn}
              onPress={() => {
                // Scroll to comments section
                scrollViewRef.current?.scrollTo({ y: 500, animated: true });
              }}
            >
              <Text style={styles.actionBtnText}>💬 {Array.isArray(post?.comments) ? post.comments.length : 0}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionBtn}
              onPress={() => {
                // Scroll to rating section
                scrollViewRef.current?.scrollTo({ y: 800, animated: true });
              }}
            >
              <Text style={styles.actionBtnText}>⭐ {Array.isArray(post?.ratings) ? post.ratings.length : 0}</Text>
            </TouchableOpacity>
          </View>

          {/* Rating Section */}
          <View style={styles.ratingSection}>
            <Text style={styles.sectionTitle}>Rate this Post ({Array.isArray(post?.ratings) ? post.ratings.length : 0})</Text>
            
            {/* Rating Stars */}
            <View style={styles.ratingStarsContainer}>
              <Text style={styles.ratingLabel}>Your Rating:</Text>
              <View style={styles.starsContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    style={styles.starButton}
                    onPress={() => handleRating(star)}
                    disabled={isSubmittingRating}
                  >
                    <Text style={[
                      styles.star,
                      star <= selectedRating ? styles.starSelected : styles.starUnselected
                    ]}>
                      {star <= selectedRating ? '⭐' : '☆'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              {isSubmittingRating && (
                <ActivityIndicator size="small" color={PURPLE} style={styles.ratingLoader} />
              )}
            </View>

            {/* Average Rating Display */}
            {Array.isArray(post?.ratings) && post.ratings.length > 0 && (
              <View style={styles.averageRatingContainer}>
                <Text style={styles.averageRatingLabel}>Average Rating:</Text>
                <View style={styles.averageRatingStars}>
                  {[1, 2, 3, 4, 5].map((star) => {
                    const average = post.ratings.reduce((sum, r) => sum + (r.rating || r.value || 0), 0) / post.ratings.length;
                    return (
                      <Text key={star} style={[
                        styles.averageStar,
                        star <= Math.round(average) ? styles.starSelected : styles.starUnselected
                      ]}>
                        {star <= Math.round(average) ? '⭐' : '☆'}
                      </Text>
                    );
                  })}
                </View>
                <Text style={styles.averageRatingText}>
                  {post.ratings.reduce((sum, r) => sum + (r.rating || r.value || 0), 0) / post.ratings.length} / 5.0
                </Text>
              </View>
            )}

            {/* Ratings List */}
            {Array.isArray(post?.ratings) && post.ratings.length > 0 ? (
              <View style={styles.ratingsList}>
                {post.ratings.map((rating, index) => (
                  <View key={rating._id || index} style={styles.ratingItem}>
                    <View style={styles.ratingHeader}>
                      <View style={styles.ratingAuthor}>
                        {rating.userAvatar ? (
                          <Image 
                            source={{ uri: rating.userAvatar }} 
                            style={styles.ratingAvatar} 
                          />
                        ) : (
                          <View style={styles.ratingAvatarPlaceholder}>
                            <Text style={styles.ratingAvatarText}>
                              {(rating.userName || 'A')[0]?.toUpperCase()}
                            </Text>
                          </View>
                        )}
                        <View style={styles.ratingAuthorInfo}>
                          <Text style={styles.ratingAuthorName}>{rating.userName || 'Anonymous'}</Text>
                          <Text style={styles.ratingDate}>
                            {rating.createdAt ? formatDate(rating.createdAt) : 'Just now'}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.ratingStars}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Text key={star} style={[
                            styles.ratingStar,
                            star <= (rating.rating || rating.value || 0) ? styles.starSelected : styles.starUnselected
                          ]}>
                            {star <= (rating.rating || rating.value || 0) ? '⭐' : '☆'}
                          </Text>
                        ))}
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.noRatings}>
                <Text style={styles.noRatingsText}>No ratings yet. Be the first to rate this post!</Text>
              </View>
            )}
          </View>

          {/* Comments Section */}
          <View style={styles.commentsSection}>
            <Text style={styles.sectionTitle}>Comments ({Array.isArray(post?.comments) ? post.comments.length : 0})</Text>
            
            {/* Comment Input */}
            <View style={styles.commentInputContainer}>
              <View style={styles.commentInputWrapper}>
                <TextInput
                  style={styles.commentInput}
                  placeholder="Add a comment..."
                  placeholderTextColor={MUTED}
                  value={commentText}
                  onChangeText={setCommentText}
                  multiline
                  maxLength={500}
                  editable={!isSubmittingComment}
                />
                <TouchableOpacity 
                  style={[styles.sendButton, (!commentText.trim() || isSubmittingComment) && styles.sendButtonDisabled]}
                  onPress={handleComment}
                  disabled={!commentText.trim() || isSubmittingComment}
                >
                  {isSubmittingComment ? (
                    <ActivityIndicator size="small" color={PURPLE} />
                  ) : (
                    <Text style={styles.sendButtonText}>Send</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Comments List */}
            {Array.isArray(post?.comments) && post.comments.length > 0 ? (
              <View style={styles.commentsList}>
                {post.comments.map((comment, index) => (
                  <View key={comment._id || index} style={styles.commentItem}>
                    <View style={styles.commentHeader}>
                      <View style={styles.commentAuthor}>
                        {comment.userAvatar ? (
                          <Image 
                            source={{ uri: comment.userAvatar }} 
                            style={styles.commentAvatar} 
                          />
                        ) : (
                          <View style={styles.commentAvatarPlaceholder}>
                            <Text style={styles.commentAvatarText}>
                              {(comment.userName || 'A')[0]?.toUpperCase()}
                            </Text>
                          </View>
                        )}
                        <View style={styles.commentAuthorInfo}>
                          <Text style={styles.commentAuthorName}>{comment.userName || 'Anonymous'}</Text>
                          <Text style={styles.commentDate}>
                            {comment.createdAt ? formatDate(comment.createdAt) : 'Just now'}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <Text style={styles.commentText}>{comment.text || comment.content || comment.comment || 'No comment text'}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.noComments}>
                <Text style={styles.noCommentsText}>No comments yet. Be the first to comment!</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtnText: { color: TEXT, fontSize: 20, fontWeight: '700' },
  shareBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(168,85,247,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(168,85,247,0.28)',
  },
  shareBtnText: { color: TEXT, fontWeight: '700', fontSize: 12 },

  container: { flex: 1, backgroundColor: BG },

  heroImageWrap: {
    position: 'relative',
    width: '100%',
    height: 250
  },
  heroImage: {
    width: '100%',
    height: '100%'
  },
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
    backgroundColor: 'linear-gradient(to top, #07070A, transparent)',
  },

  content: { padding: 20 },

  badge: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(168,85,247,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(168,85,247,0.30)',
    marginBottom: 16,
  },
  badgeText: { color: TEXT, fontSize: 10, fontWeight: '900', letterSpacing: 0.6 },

  title: {
    color: TEXT,
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 34,
    marginBottom: 20,
  },

  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  authorInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: BORDER,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  authorAvatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  avatarText: { color: TEXT, fontWeight: '800', fontSize: 16 },
  authorName: { color: TEXT, fontSize: 14, fontWeight: '700' },
  dateText: { color: MUTED, fontSize: 12, marginTop: 2 },
  readTime: { color: MUTED, fontSize: 12 },

  contentText: {
    color: TEXT,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 32,
  },

  tagsSection: { marginBottom: 32 },
  sectionTitle: {
    color: MUTED,
    fontSize: 12,
    letterSpacing: 1.4,
    fontWeight: '800',
    marginBottom: 12
  },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: BORDER,
  },
  tagText: { color: MUTED, fontSize: 10, fontWeight: '800' },

  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: BORDER,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  actionBtnText: { color: TEXT, fontSize: 12, fontWeight: '800' },
  likeCount: {
    color: MUTED,
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },

  // Rating Styles
  ratingSection: {
    marginTop: 32,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },
  ratingStarsContainer: {
    marginBottom: 20,
    alignItems: 'center',
  },
  ratingLabel: {
    color: TEXT,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  starButton: {
    padding: 8,
  },
  star: {
    fontSize: 32,
    textAlign: 'center',
  },
  starSelected: {
    color: '#FFD700', // Gold color for filled stars
  },
  starUnselected: {
    color: MUTED, // Gray color for empty stars
  },
  ratingLoader: {
    marginTop: 8,
  },
  averageRatingContainer: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  averageRatingLabel: {
    color: TEXT,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  averageRatingStars: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 8,
  },
  averageStar: {
    fontSize: 20,
  },
  averageRatingText: {
    color: TEXT,
    fontSize: 16,
    fontWeight: '800',
  },
  ratingsList: {
    gap: 5,
  },
  ratingItem: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  ratingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ratingAvatar: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
  ratingAvatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ratingAvatarText: {
    color: TEXT,
    fontSize: 12,
    fontWeight: '700',
  },
  ratingAuthorInfo: {
    justifyContent: 'space-between',
    width: '50%',
  },
  ratingAuthorName: {
    color: TEXT,
    fontSize: 14,
    fontWeight: '700',
  },
  ratingDate: {
    color: MUTED,
    fontSize: 12,
    marginTop: 2,
  },
  ratingStars: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingStar: {
    fontSize: 16,
  },
  noRatings: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noRatingsText: {
    color: MUTED,
    fontSize: 14,
    textAlign: 'center',
  },

  // Comments Styles
  commentsSection: {
    marginTop: 32,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },
  commentInputContainer: {
    marginBottom: 20,
  },
  commentInputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 12,
    padding: 12,
  },
  commentInput: {
    flex: 1,
    color: TEXT,
    fontSize: 14,
    maxHeight: 80,
    minHeight: 40,
  },
  sendButton: {
    backgroundColor: PURPLE,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 60,
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: 'rgba(168, 85, 247, 0.3)',
  },
  sendButtonText: {
    color: '#0B0B10',
    fontSize: 12,
    fontWeight: '700',
  },
  commentsList: {
    gap: 16,
  },
  commentItem: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  commentHeader: {
    marginBottom: 4,
  },
  commentAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
  commentAvatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  commentAvatarText: {
    color: TEXT,
    fontSize: 12,
    fontWeight: '700',
  },
  commentAuthorInfo: {
    flex: 1,
  },
  commentAuthorName: {
    color: TEXT,
    fontSize: 14,
    fontWeight: '700',
  },
  commentDate: {
    color: MUTED,
    fontSize: 12,
    marginTop: 2,
  },
  commentText: {
    color: TEXT,
    fontSize: 14,
    lineHeight: 20,
  },
  noComments: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noCommentsText: {
    color: MUTED,
    fontSize: 14,
    textAlign: 'center',
  },

  primaryBtn: {
    backgroundColor: PURPLE,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  primaryBtnText: { color: '#0B0B10', fontWeight: '900', fontSize: 12 },
});

export default BlogDetailScreen;
