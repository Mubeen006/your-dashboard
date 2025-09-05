const fetch = require('node-fetch');

async function testAPI() {
  try {
    console.log('Testing login...');
    
    // First login to get a fresh token
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'password123'
      })
    });
    
    const loginData = await loginResponse.json();
    console.log('Login response:', loginData);
    
    if (loginData.data && loginData.data.token) {
      console.log('\nTesting task stats...');
      
      // Test task stats with fresh token
      const statsResponse = await fetch('http://localhost:5000/api/task-stats', {
        headers: {
          'Authorization': `Bearer ${loginData.data.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const statsData = await statsResponse.json();
      console.log('Task stats response:', statsData);
      
      // Also test regular tasks endpoint for comparison
      console.log('\nTesting regular tasks endpoint...');
      const tasksResponse = await fetch('http://localhost:5000/api/tasks', {
        headers: {
          'Authorization': `Bearer ${loginData.data.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const tasksData = await tasksResponse.json();
      console.log('Tasks response:', tasksData);
      
    } else {
      console.log('Login failed');
    }
    
  } catch (error) {
    console.error('Error:', error);
  }
}

testAPI();