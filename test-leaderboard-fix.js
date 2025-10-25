const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testLeaderboard() {
  console.log('🏆 TESTING LEADERBOARD FUNCTIONALITY');
  console.log('=' .repeat(40));
  
  try {
    // Test practice leaderboard
    console.log('1. Testing practice leaderboard...');
    const practiceResponse = await axios.get(`${BASE_URL}/leaderboard/practice`);
    
    if (practiceResponse.data.success) {
      console.log('✅ Practice leaderboard working');
      console.log(`   Practice users: ${practiceResponse.data.leaderboard.length}`);
    } else {
      console.log('❌ Practice leaderboard failed:', practiceResponse.data.error);
    }
    
    // Test combined leaderboard
    console.log('\n2. Testing combined leaderboard...');
    const combinedResponse = await axios.get(`${BASE_URL}/leaderboard/combined`);
    
    if (combinedResponse.data.success) {
      console.log('✅ Combined leaderboard working');
      console.log(`   Total users: ${combinedResponse.data.leaderboard.length}`);
      console.log(`   Licensed users: ${combinedResponse.data.stats.licensedUsers}`);
      console.log(`   Practice users: ${combinedResponse.data.stats.practiceUsers}`);
    } else {
      console.log('❌ Combined leaderboard failed:', combinedResponse.data.error);
    }
    
    // Test main leaderboard
    console.log('\n3. Testing main leaderboard...');
    const mainResponse = await axios.get(`${BASE_URL}/leaderboard`);
    
    if (mainResponse.data.success) {
      console.log('✅ Main leaderboard working');
      console.log(`   Licensed users: ${mainResponse.data.leaderboard.length}`);
    } else {
      console.log('❌ Main leaderboard failed:', mainResponse.data.error);
    }
    
    console.log('\n🎉 Leaderboard test completed!');
    
  } catch (error) {
    console.error('❌ Test error:', error.response?.data || error.message);
  }
}

testLeaderboard();