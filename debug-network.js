// Debug script to test IC network connection
export async function debugNetworkConnection() {
  console.log('🔍 Debugging IC Network Connection...');
  
  try {
    // Test 1: Basic fetch to IC network
    console.log('Testing basic network connectivity...');
    const response = await fetch('http://localhost:4943/api/v2/status');
    console.log('Network status:', response.status);
    
    // Test 2: Check environment
    console.log('Environment check:');
    console.log('NODE_ENV:', process.env.NODE_ENV);
    console.log('IC_HOST:', process.env.NEXT_PUBLIC_IC_HOST || 'http://localhost:4943');
    console.log('ZKP_CANISTER_ID:', process.env.NEXT_PUBLIC_ZKP_CERTIFICATE_CANISTER_ID || 'b77ix-eeaaa-aaaaa-qaada-cai');
    
    // Test 3: Import and check declarations
    console.log('Testing declarations import...');
    const { idlFactory } = await import('../src/declarations/zkp_certificate/zkp_certificate.did.js');
    console.log('IDL Factory loaded:', !!idlFactory);
    
    return { success: true, message: 'Network connection test completed' };
    
  } catch (error) {
    console.error('❌ Network test failed:', error);
    return { success: false, error: error.message };
  }
}

// Make available in browser console
if (typeof window !== 'undefined') {
  window.debugNetworkConnection = debugNetworkConnection;
}
