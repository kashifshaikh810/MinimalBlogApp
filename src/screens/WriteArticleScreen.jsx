import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  Modal,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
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

// Utility function to format date
const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

const WriteArticleScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [authorName, setAuthorName] = useState(user?.name || '');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [postId, setPostId] = useState(null);

  // Check if we're in edit mode and populate form
  useEffect(() => {
    if (route.params?.editMode && route.params?.post) {
      const post = route.params.post;
      setEditMode(true);
      setPostId(post._id);
      setTitle(post.title || '');
      setContent(post.content || '');
      setCategory(post.category || '');
      setExcerpt(post.description || '');
      setImageUrl(post.image || '');
      setAuthorName(post.author || user?.name || '');
    }
  }, [route.params, user?.name]);

  const handlePublish = async () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Error', 'Please fill in both title and content');
      return;
    }

    try {
      setLoading(true);
      
      // Prepare article data
      const currentTime = new Date().toISOString();
      const articleData = {
        title: title.trim(),
        content: content.trim(),
        description: excerpt.trim() || '',
        category: category.trim() || 'General',
        author: authorName.trim() || user?.name || 'Anonymous',
        authorAvatar: user?.avatar || user?.profileImage || user?.image || '',
        image: imageUrl.trim() || '',
        featured: false,
        readTime: Math.ceil(content.trim().length / 200) + ' min read',
        date: currentTime, // Current date
        createdAt: currentTime, // Current date
        updatedAt: currentTime, // Current date
      };

      console.log('📝 Sending article data:', articleData);

      if (editMode && postId) {
        // Update existing post
        const response = await postsAPI.update(postId, articleData);
        console.log('📝 Article update response:', response);
        Alert.alert('Success', 'Article updated successfully!', [
          {
            text: 'OK',
            onPress: () => {
              navigation.navigate('Home');
            }
          }
        ]);
      } else {
        // Create new post
        const response = await postsAPI.create(articleData);
        console.log('📝 Article creation response:', response);
        Alert.alert('Success', 'Article published successfully!', [
          {
            text: 'OK',
            onPress: () => {
              navigation.navigate('Home');
            }
          }
        ]);
      }
    } catch (error) {
      console.error('❌ Error publishing article:', error);
      console.error('❌ Error status:', error.status);
      console.error('❌ Error data:', error.data);
      
      let errorMessage = 'Failed to publish article';
      
      if (error.status === 401) {
        errorMessage = 'Please login to publish articles';
      } else if (error.status === 400) {
        errorMessage = error.data?.message || 'Invalid article data';
      } else if (error.status === 500) {
        errorMessage = 'Server error. Please try again later';
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Error', 'Please fill in both title and content before preview');
      return;
    }
    setShowPreview(true);
  };

  const handleSaveDraft = () => {
    // TODO: Save to local storage or API
    Alert.alert('Draft Saved', 'Your article has been saved as a draft');
  };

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
        <Text style={styles.headerTitle}>
          {editMode ? 'Edit Article' : 'Write Article'}
        </Text>
        <TouchableOpacity 
          style={styles.publishBtn}
          onPress={handlePublish}
          disabled={loading}
        >
          <Text style={styles.publishBtnText}>
            {loading ? 'Publishing...' : (editMode ? 'Update' : 'Publish')}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Title Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Title</Text>
          <TextInput
            style={styles.titleInput}
            placeholder="Enter your article title..."
            placeholderTextColor={MUTED}
            value={title}
            onChangeText={setTitle}
            multiline={false}
          />
        </View>

        {/* Category Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Category</Text>
          <TextInput
            style={styles.categoryInput}
            placeholder="e.g., Technology, Lifestyle, Travel..."
            placeholderTextColor={MUTED}
            value={category}
            onChangeText={setCategory}
            multiline={false}
          />
        </View>

        {/* Author Name Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Author Name</Text>
          <TextInput
            style={styles.authorInput}
            placeholder="Your name..."
            placeholderTextColor={MUTED}
            value={authorName}
            onChangeText={setAuthorName}
            multiline={false}
          />
        </View>

        {/* Image URL Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Featured Image URL</Text>
          <TextInput
            style={styles.imageInput}
            placeholder="https://example.com/image.jpg"
            placeholderTextColor={MUTED}
            value={imageUrl}
            onChangeText={(text) => setImageUrl(text)}
            multiline={false}
          />
          
          {/* Image Preview */}
          {imageUrl && (
            <View style={styles.imagePreviewContainer}>
              <Image 
                source={{ uri: imageUrl }} 
                style={styles.imagePreview}
                resizeMode="cover"
              />
              <TouchableOpacity 
                style={styles.removeImageBtn}
                onPress={() => setImageUrl('')}
              >
                <Text style={styles.removeImageText}>✕</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Excerpt Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Excerpt</Text>
          <TextInput
            style={styles.excerptInput}
            placeholder="Brief description of your article..."
            placeholderTextColor={MUTED}
            value={excerpt}
            onChangeText={setExcerpt}
            multiline={true}
            numberOfLines={3}
          />
        </View>

        {/* Content Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Content</Text>
          <TextInput
            style={styles.contentInput}
            placeholder="Start writing your article..."
            placeholderTextColor={MUTED}
            value={content}
            onChangeText={setContent}
            multiline={true}
            textAlignVertical="top"
          />
        </View>
      </ScrollView>

      {/* Preview Modal */}
      {showPreview && (
        <View style={styles.previewOverlay}>
          <View style={styles.previewModal}>
            <View style={styles.previewHeader}>
              <Text style={styles.previewTitle}>Article Preview</Text>
              <TouchableOpacity 
                style={styles.closePreviewBtn}
                onPress={() => setShowPreview(false)}
              >
                <Text style={styles.closePreviewText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.previewContent}>
              {/* Preview Image */}
              {imageUrl && (
                <Image 
                  source={{ uri: imageUrl }} 
                  style={styles.previewImage}
                  resizeMode="cover"
                />
              )}
              
              {/* Preview Category */}
              {category && (
                <View style={styles.previewCategory}>
                  <Text style={styles.previewCategoryText}>{category.toUpperCase()}</Text>
                </View>
              )}
              
              {/* Preview Title */}
              <Text style={styles.previewArticleTitle}>{title}</Text>
              
              {/* Preview Author */}
              <View style={styles.previewAuthor}>
                <View style={styles.previewAvatar}>
                  {user?.avatar || user?.profileImage || user?.image ? (
                    <Image
                      source={{ uri: user?.avatar || user?.profileImage || user?.image }}
                      style={styles.previewAvatarImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <Text style={styles.previewAvatarText}>
                      {(authorName || user?.name || 'A')[0]?.toUpperCase()}
                    </Text>
                  )}
                </View>
                <View>
                  <Text style={styles.previewAuthorName}>{authorName || user?.name || 'Anonymous'}</Text>
                  <Text style={styles.previewDate}>{formatDate(new Date().toISOString())}</Text>
                </View>
              </View>
              
              {/* Preview Excerpt */}
              {excerpt && (
                <Text style={styles.previewExcerpt}>{excerpt}</Text>
              )}
              
              {/* Preview Content */}
              <Text style={styles.previewContentText}>{content}</Text>
            </ScrollView>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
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
  headerTitle: { color: TEXT, fontSize: 18, fontWeight: '700' },
  publishBtn: {
    backgroundColor: PURPLE,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
  },
  publishBtnText: { color: '#0B0B10', fontWeight: '900', fontSize: 14 },

  container: { flex: 1, backgroundColor: BG },
  
  inputGroup: { marginBottom: 24 },
  label: {
    color: TEXT,
    fontSize: 12,
    letterSpacing: 1.4,
    fontWeight: '800',
    marginBottom: 8,
  },
  
  titleInput: {
    backgroundColor: CARD,
    color: TEXT,
    fontSize: 18,
    fontWeight: '600',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    height: 50,
  },
  
  categoryInput: {
    backgroundColor: CARD,
    color: TEXT,
    fontSize: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    height: 50,
  },

  authorInput: {
    backgroundColor: CARD,
    color: TEXT,
    fontSize: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    height: 50,
  },

  imageInput: {
    backgroundColor: CARD,
    color: TEXT,
    fontSize: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    height: 50,
  },

  imagePreviewContainer: {
    marginTop: 12,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: BORDER,
    position: 'relative',
  },
  imagePreview: {
    width: '100%',
    height: 150,
    borderRadius: 12,
  },
  removeImageBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeImageText: { color: TEXT, fontSize: 14, fontWeight: '700' },

  // Preview Modal Styles
  previewOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewModal: {
    backgroundColor: CARD,
    margin: 20,
    borderRadius: 16,
    maxHeight: '80%',
    width: '90%',
    overflow: 'hidden',
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  previewTitle: {
    color: TEXT,
    fontSize: 18,
    fontWeight: '700',
  },
  closePreviewBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closePreviewText: { color: TEXT, fontSize: 16 },
  previewContent: {
    padding: 16,
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 16,
  },
  previewCategory: {
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  previewCategoryText: {
    color: PURPLE,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(168,85,247,0.15)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  previewArticleTitle: {
    color: TEXT,
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
    lineHeight: 32,
  },
  previewAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  previewAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(168,85,247,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'rgba(168,85,247,0.3)',
    overflow: 'hidden',
  },
  previewAvatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
  },
  previewAvatarText: {
    color: TEXT,
    fontSize: 16,
    fontWeight: '700',
  },
  previewAuthorName: {
    color: TEXT,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  previewDate: {
    color: MUTED,
    fontSize: 14,
  },
  previewExcerpt: {
    color: TEXT,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
    fontStyle: 'italic',
  },
  previewContentText: {
    color: TEXT,
    fontSize: 16,
    lineHeight: 24,
  },
  
  excerptInput: {
    backgroundColor: CARD,
    color: TEXT,
    fontSize: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    height: 80,
    textAlignVertical: 'top',
  },
  
  contentInput: {
    backgroundColor: CARD,
    color: TEXT,
    fontSize: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    height: 200,
    textAlignVertical: 'top',
    lineHeight: 24,
  },

  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 32,
  },
  draftBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: 'center',
  },
  draftBtnText: { color: TEXT, fontSize: 14, fontWeight: '700' },
  previewBtn: {
    flex: 1,
    backgroundColor: 'rgba(168,85,247,0.18)',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(168,85,247,0.28)',
    alignItems: 'center',
  },
  previewBtnText: { color: TEXT, fontSize: 14, fontWeight: '700' },
});

export default WriteArticleScreen;
