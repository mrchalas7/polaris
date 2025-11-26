// const fetch = require('cross-fetch');

async function testBackend() {
  try {
    console.log('Fetching from http://127.0.0.1:5002/api/threats/latest...');
    const res = await fetch('http://127.0.0.1:5002/api/threats/latest');
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    const data = await res.json();
    console.log('Status:', data.status);
    console.log('Count:', data.count);
    if (data.items && data.items.length > 0) {
      console.log('First item sample:', JSON.stringify(data.items[0], null, 2));
      
      // Check for required fields for the map
      const first = data.items[0];
      if (first.lat && first.lng && first.type) {
        console.log('✅ Data has lat/lng/type required for map.');
      } else {
        console.log('❌ Data MISSING lat/lng/type required for map.');
      }
    } else {
      console.log('⚠️ No data returned.');
    }
  } catch (err) {
    console.error('Fetch failed:', err);
  }
}

testBackend();
