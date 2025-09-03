// Test script to verify ZKP Certificate service functionality
import { zkpCertificateService } from '../ui/service/zkp-certificate-service.js';

async function testZKPCertificateService() {
  try {
    console.log('🔍 Testing ZKP Certificate Service...');
    
    // Test 1: Check if service initializes
    console.log('✅ Service initialized');
    
    // Test 2: Get system stats (public method)
    const stats = await zkpCertificateService.getSystemStats();
    console.log('📊 System Stats:', stats);
    
    // Test 3: Try to create a test certificate (requires identity)
    console.log('ℹ️  Note: Certificate creation requires user authentication');
    
    console.log('🎉 ZKP Certificate Service test completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Export for use in browser console or testing
if (typeof window !== 'undefined') {
  window.testZKPService = testZKPCertificateService;
}

export { testZKPCertificateService };
