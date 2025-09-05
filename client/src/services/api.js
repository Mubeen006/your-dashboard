const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

class ApiService {
  constructor() {
    this.token = localStorage.getItem('token')
  }

  setToken(token) {
    this.token = token
    if (token) {
      localStorage.setItem('token', token)
    } else {
      localStorage.removeItem('token')
    }
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers,
      },
      ...options,
    }

    console.log('API Request:', { url, config, hasToken: !!this.token }); // Debug log

    try {
      const response = await fetch(url, config)
      console.log('API Response status:', response.status); // Debug log
      
      if (!response.ok) {
        if (response.status === 401) {
          console.log('Unauthorized, removing token'); // Debug log
          this.setToken(null)
          window.location.href = '/login'
        }
        const errorData = await response.json().catch(() => ({}))
        console.log('API Error data:', errorData); // Debug log
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      console.log('API Response data:', data); // Debug log
      return data
    } catch (error) {
      console.error('API request failed:', error)
      throw error
    }
  }

  // Auth endpoints
  async register(userData) {
    const response = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    })
    if (response.data?.token) {
      this.setToken(response.data.token)
    }
    return response
  }

  async login(credentials) {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
    if (response.data?.token) {
      this.setToken(response.data.token)
    }
    return response
  }

  async logout() {
    const response = await this.request('/auth/logout', {
      method: 'POST',
    })
    this.setToken(null)
    return response
  }

  async getCurrentUser() {
    return this.request('/auth/me')
  }

  // Tasks endpoints
  async getTasks(params = {}) {
    const queryString = new URLSearchParams(params).toString()
    return this.request(`/tasks${queryString ? `?${queryString}` : ''}`)
  }

  async getTask(id) {
    return this.request(`/tasks/${id}`)
  }

  async createTask(task) {
    return this.request('/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    })
  }

  async updateTask(id, updates) {
    return this.request(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
  }

  async updateTaskStatus(id, status) {
    return this.request(`/tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
  }

  async completeTask(id) {
    return this.request(`/tasks/${id}/complete`, {
      method: 'PATCH',
    })
  }

  async deleteTask(id) {
    return this.request(`/tasks/${id}`, {
      method: 'DELETE',
    })
  }

  async addTaskComment(id, text) {
    return this.request(`/tasks/${id}/comments`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    })
  }

  // Meetings endpoints
  async getMeetings(params = {}) {
    const queryString = new URLSearchParams(params).toString()
    return this.request(`/meetings${queryString ? `?${queryString}` : ''}`)
  }

  async getMeeting(id) {
    return this.request(`/meetings/${id}`)
  }

  async createMeeting(meeting) {
    return this.request('/meetings', {
      method: 'POST',
      body: JSON.stringify(meeting),
    })
  }

  async updateMeeting(id, updates) {
    return this.request(`/meetings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
  }

  async updateMeetingStatus(id, status) {
    return this.request(`/meetings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
  }

  async respondToMeeting(id, response) {
    return this.request(`/meetings/${id}/respond`, {
      method: 'PATCH',
      body: JSON.stringify({ response }),
    })
  }

  async deleteMeeting(id) {
    return this.request(`/meetings/${id}`, {
      method: 'DELETE',
    })
  }

  // Reminders endpoints
  async getReminders(params = {}) {
    const queryString = new URLSearchParams(params).toString()
    return this.request(`/reminders${queryString ? `?${queryString}` : ''}`)
  }

  async getReminder(id) {
    return this.request(`/reminders/${id}`)
  }

  async createReminder(reminder) {
    return this.request('/reminders', {
      method: 'POST',
      body: JSON.stringify(reminder),
    })
  }

  async updateReminder(id, updates) {
    return this.request(`/reminders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
  }

  async completeReminder(id) {
    return this.request(`/reminders/${id}/complete`, {
      method: 'PATCH',
    })
  }

  async snoozeReminder(id, snoozeUntil) {
    return this.request(`/reminders/${id}/snooze`, {
      method: 'PATCH',
      body: JSON.stringify({ snoozeUntil }),
    })
  }

  async deleteReminder(id) {
    return this.request(`/reminders/${id}`, {
      method: 'DELETE',
    })
  }

  async getReminderStats() {
    return this.request('/reminders/stats/overview')
  }

  // Task Stats endpoints
  async getTaskStats() {
    return this.request('/task-stats')
  }

  // Users endpoints
  async getUsers(params = {}) {
    const queryString = new URLSearchParams(params).toString()
    return this.request(`/users${queryString ? `?${queryString}` : ''}`)
  }

  async getUser(id) {
    return this.request(`/users/${id}`)
  }

  async getUserProfile() {
    return this.request('/users/profile')
  }

  async updateProfile(updates) {
    return this.request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
  }

  async changePassword(passwords) {
    return this.request('/users/change-password', {
      method: 'PUT',
      body: JSON.stringify(passwords),
    })
  }
}

export default new ApiService()