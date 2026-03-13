const axios = require('axios');

const testAPI = async () => {
  try {
    // First login
    console.log('1. Logging in...');
    const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@blackspot.com',
      password: 'admin123'
    });
    
    const token = loginRes.data.token;
    console.log('✅ Login successful, token:', token.substring(0, 20) + '...');

    // Then fetch blackspots
    console.log('\n2. Fetching blackspots...');
    const blackspotsRes = await axios.get('http://localhost:5000/api/blackspots', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('✅ Blackspots fetched:', blackspotsRes.data.count, 'blackspots');
    console.log('\nFirst blackspot sample:');
    if (blackspotsRes.data.blackspots[0]) {
      const first = blackspotsRes.data.blackspots[0];
      console.log({
        address: first.address,
        coordinates: first.center.coordinates,
        severity: first.severity,
        accidents: first.accidentCount
      });
    }
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
};

testAPI();
