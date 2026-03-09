import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');

const AuthScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('login');
  
  // Login state
  const [loginEmail, setLoginEmail] = useState('jason@yopmail.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginErrors, setLoginErrors] = useState({});
  
  // Signup state
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [signupErrors, setSignupErrors] = useState({});
  
  const { login, signup, isLoading } = useAuth();

  const validateLoginForm = () => {
    const newErrors = {};
    
    if (!loginEmail.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(loginEmail)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!loginPassword.trim()) {
      newErrors.password = 'Password is required';
    } else if (loginPassword.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    setLoginErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateSignupForm = () => {
    const newErrors = {};
    
    if (!signupName.trim()) {
      newErrors.name = 'Name is required';
    } else if (signupName.length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }
    
    if (!signupEmail.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(signupEmail)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!signupPassword.trim()) {
      newErrors.password = 'Password is required';
    } else if (signupPassword.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (!signupConfirmPassword.trim()) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (signupPassword !== signupConfirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setSignupErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateLoginForm()) return;

    const result = await login(loginEmail, loginPassword);
    
    if (!result.success) {
      Alert.alert('Login Failed', result.error || 'Please check your credentials');
    }
  };

  const handleSignup = async () => {
    if (!validateSignupForm()) return;

    const result = await signup(signupName, signupEmail, signupPassword);
    
    if (!result.success) {
      Alert.alert('Signup Failed', result.error || 'Please try again');
    }
  };

  const renderLoginForm = () => (
    <View style={styles.form}>
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>EMAIL</Text>
        <TextInput
          style={[styles.input, loginErrors.email && styles.inputError]}
          value={loginEmail}
          onChangeText={setLoginEmail}
          placeholder="Enter your email"
          placeholderTextColor="#999"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        {loginErrors.email && <Text style={styles.errorText}>{loginErrors.email}</Text>}
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>PASSWORD</Text>
        <TextInput
          style={[styles.input, loginErrors.password && styles.inputError]}
          value={loginPassword}
          onChangeText={setLoginPassword}
          placeholder="Enter your password"
          placeholderTextColor="#999"
          secureTextEntry
          autoCapitalize="none"
        />
        {loginErrors.password && <Text style={styles.errorText}>{loginErrors.password}</Text>}
      </View>

      <TouchableOpacity 
        style={styles.loginButton} 
        onPress={handleLogin}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="white" size="small" />
        ) : (
          <Text style={styles.loginButtonText}>Sign In →</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderSignupForm = () => (
    <View style={styles.form}>
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>FULL NAME</Text>
        <TextInput
          style={[styles.input, signupErrors.name && styles.inputError]}
          value={signupName}
          onChangeText={setSignupName}
          placeholder="Enter your full name"
          placeholderTextColor="#999"
          autoCapitalize="words"
        />
        {signupErrors.name && <Text style={styles.errorText}>{signupErrors.name}</Text>}
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>EMAIL</Text>
        <TextInput
          style={[styles.input, signupErrors.email && styles.inputError]}
          value={signupEmail}
          onChangeText={setSignupEmail}
          placeholder="Enter your email"
          placeholderTextColor="#999"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        {signupErrors.email && <Text style={styles.errorText}>{signupErrors.email}</Text>}
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>PASSWORD</Text>
        <TextInput
          style={[styles.input, signupErrors.password && styles.inputError]}
          value={signupPassword}
          onChangeText={setSignupPassword}
          placeholder="Enter your password"
          placeholderTextColor="#999"
          secureTextEntry
          autoCapitalize="none"
        />
        {signupErrors.password && <Text style={styles.errorText}>{signupErrors.password}</Text>}
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>CONFIRM PASSWORD</Text>
        <TextInput
          style={[styles.input, signupErrors.confirmPassword && styles.inputError]}
          value={signupConfirmPassword}
          onChangeText={setSignupConfirmPassword}
          placeholder="Confirm your password"
          placeholderTextColor="#999"
          secureTextEntry
          autoCapitalize="none"
        />
        {signupErrors.confirmPassword && <Text style={styles.errorText}>{signupErrors.confirmPassword}</Text>}
      </View>

      <TouchableOpacity 
        style={styles.signupButton} 
        onPress={handleSignup}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="white" size="small" />
        ) : (
          <Text style={styles.signupButtonText}>Register →</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {activeTab === 'login' ? 'Welcome back' : 'Create Account'}
            </Text>
            <Text style={styles.subtitle}>
              {activeTab === 'login' 
                ? 'Sign in to manage your articles' 
                : 'Sign up to get started'
              }
            </Text>
          </View>

          <View style={styles.tabContainer}>
            <TouchableOpacity 
              style={[styles.tab, activeTab === 'login' && styles.activeTab]} 
              onPress={() => setActiveTab('login')}
            >
              <Text style={[styles.tabText, activeTab === 'login' && styles.activeTabText]}>
                Sign In
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tab, activeTab === 'register' && styles.activeTab]} 
              onPress={() => setActiveTab('register')}
            >
              <Text style={[styles.tabText, activeTab === 'register' && styles.activeTabText]}>
                Register
              </Text>
            </TouchableOpacity>
          </View>

          {activeTab === 'login' ? renderLoginForm() : renderSignupForm()}

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {activeTab === 'login' ? "Don't have an account? " : 'Already have an account? '}
            </Text>
            <TouchableOpacity onPress={() => setActiveTab(activeTab === 'login' ? 'register' : 'login')}>
              <Text style={styles.linkText}>
                {activeTab === 'login' ? 'Register here' : 'Sign In here'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>← Back to blog</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 32,
    paddingVertical: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#2a2a2a',
    borderRadius: 25,
    padding: 4,
    marginBottom: 40,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 20,
  },
  activeTab: {
    backgroundColor: '#007AFF',
  },
  tabText: {
    fontSize: 16,
    color: '#999',
    fontWeight: '500',
  },
  activeTabText: {
    color: 'white',
  },
  form: {
    marginBottom: 32,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
    letterSpacing: 1,
  },
  input: {
    backgroundColor: '#2a2a2a',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: 'white',
    placeholderTextColor: 'white',
  },
  inputError: {
    borderColor: '#FF3B30',
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 14,
    marginTop: 4,
  },
  loginButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 20,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  signupButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 20,
  },
  signupButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    fontSize: 14,
    color: '#999',
  },
  linkText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  backButton: {
    alignItems: 'center',
    marginTop: 30,
  },
  backButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
});

export default AuthScreen;
