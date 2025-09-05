import { useState, useEffect } from 'react';
import { useAuthContext } from '../contexts/AuthContext';
import apiService from '../services/api';

const DebugInfo = () => {
  const { user, isAuthenticated } = useAuthContext();
  const [apiStatus, setApiStatus] = useState('checking...');

  useEffect(() => {
    const checkAPI = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/health');
        const data = await response.json();
        setApiStatus(data.status === 'OK' ? 'Connected' : 'Error');
      } catch (error) {
        setApiStatus('Disconnected');
      }
    };
    checkAPI();
  }, []);

  const testLogin = async () => {
    try {
      const result = await apiService.login({
        email: 'admin@example.com',
        password: 'password123'
      });
      console.log('Login test result:', result);
    } catch (error) {
      console.error('Login test error:', error);
    }
  };

  const testTasks = async () => {
    try {
      const result = await apiService.getTasks({ page: 0, limit: 3 });
      console.log('Tasks test result:', result);
    } catch (error) {
      console.error('Tasks test error:', error);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 bg-gray-800 text-white p-4 rounded-lg text-sm max-w-xs">
      <h4 className="font-bold mb-2">Debug Info</h4>
      <p>API Status: {apiStatus}</p>
      <p>Authenticated: {isAuthenticated ? 'Yes' : 'No'}</p>
      <p>User: {user ? user.name : 'None'}</p>
      <p>Token: {localStorage.getItem('token') ? 'Present' : 'Missing'}</p>
      <div className="mt-2 space-x-2">
        <button 
          onClick={testLogin}
          className="bg-blue-600 px-2 py-1 rounded text-xs"
        >
          Test Login
        </button>
        <button 
          onClick={testTasks}
          className="bg-green-600 px-2 py-1 rounded text-xs"
        >
          Test Tasks
        </button>
      </div>
    </div>
  );
};

export default DebugInfo;