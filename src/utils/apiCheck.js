// Simple API connectivity check
export const checkAPI = async () => {
  try {
    console.log('🔍 Checking API connectivity...');
    
    // Test basic connectivity to your API
    const response = await fetch('https://minimalblog-three.vercel.app/api/posts', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ API is working!');
      console.log('📊 Response:', data);
      return { success: true, message: 'API is accessible', data };
    } else {
      console.log('❌ API Error:', response.status, response.statusText);
      return { 
        success: false, 
        error: `HTTP ${response.status}: ${response.statusText}` 
      };
    }
    
  } catch (error) {
    console.error('❌ Network Error:', error);
    return { 
      success: false, 
      error: error.message || 'Network connection failed' 
    };
  }
};

// Test authentication endpoints
export const testAuth = async () => {
  try {
    console.log('🔐 Testing auth endpoints...');
    
    // Test login
    const loginResponse = await fetch('https://minimalblog-three.vercel.app/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123'
      }),
    });
    
    if (loginResponse.ok) {
      const loginData = await loginResponse.json();
      console.log('✅ Login API working:', loginData);
      return { success: true, message: 'Login API accessible', data: loginData };
    } else {
      const errorData = await loginResponse.json();
      console.log('❌ Login API Error:', loginResponse.status, errorData);
      return { 
        success: false, 
        error: errorData.message || `Login failed with status ${loginResponse.status}` 
      };
    }
    
  } catch (error) {
    console.error('❌ Auth Test Error:', error);
    return { 
      success: false, 
      error: error.message || 'Auth API test failed' 
    };
  }
};
