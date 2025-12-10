// Debug Helper untuk Notix Frontend
// Paste di Browser Console untuk troubleshooting

console.log('🔍 Notix Debug Helper Loaded');

// Check localStorage
console.log('\n📦 LocalStorage Check:');
console.log('API Key:', localStorage.getItem('notix_api_key') || 'NOT FOUND');

// Function to manually set API key for testing
window.debugSetApiKey = (apiKey) => {
  localStorage.setItem('notix_api_key', apiKey);
  console.log('✅ API Key set manually:', apiKey.substring(0, 10) + '...');
  console.log('🔄 Please refresh the page');
};

// Function to test API call
window.debugTestApi = async () => {
  const apiKey = localStorage.getItem('notix_api_key');
  console.log('\n🧪 Testing API call...');
  console.log('API Key:', apiKey ? apiKey.substring(0, 10) + '...' : 'NOT FOUND');
  
  try {
    const response = await fetch('http://localhost:3000/api/v1/devices', {
      method: 'GET',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json'
      }
    });
    
    const data = await response.json();
    console.log('✅ Response:', response.status, data);
    return data;
  } catch (error) {
    console.error('❌ Error:', error);
    return error;
  }
};

// Usage instructions
console.log('\n📝 Available Commands:');
console.log('1. debugSetApiKey("ntx_your_key_here") - Manually set API key');
console.log('2. debugTestApi() - Test API connection');
console.log('3. localStorage.getItem("notix_api_key") - View current API key');
console.log('4. localStorage.clear() - Clear all localStorage');
