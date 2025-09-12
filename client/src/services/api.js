// API service for HandyConnect frontend
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const SERVER_URL = API_BASE_URL.replace('/api', '');

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.authToken = localStorage.getItem('token');
  }

  setToken(token) {
    if (token) {
      this.authToken = token;
      localStorage.setItem('token', token);
    }
  }

  getToken() {
    if (!this.authToken) {
      this.authToken = localStorage.getItem('token');
    }
    return this.authToken;
  }

  removeToken() {
    this.authToken = null;
    localStorage.removeItem('token');
  }

  // Helper method to get full URL for uploaded files
  getFileUrl(relativePath) {
    console.log('getFileUrl input:', relativePath);
    
    if (!relativePath) {
      console.log('No path provided');
      return null;
    }
    
    if (relativePath.startsWith('http')) {
      console.log('Already a full URL:', relativePath);
      return relativePath;
    }
    
    let fullUrl;
    if (relativePath.startsWith('uploads/')) {
      fullUrl = `${SERVER_URL}/${relativePath}`;
    } else {
      fullUrl = `${SERVER_URL}/uploads/${relativePath}`;
    }
    
    console.log('Constructed URL:', fullUrl);
    return fullUrl;
  }

  // Helper method to make API requests
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    // Get a fresh token
    const token = this.getToken();
    
    // Determine if we're sending FormData
    const isFormData = options.body instanceof FormData;
    
    const config = {
      headers: {
        // Only set Content-Type for non-FormData requests
        ...(!isFormData && { 'Content-Type': 'application/json' }),
        // Always include Authorization header if we have a token
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
      ...options
    };

    // Log the request for debugging
    console.log('Making API request:', {
      url,
      method: options.method || 'GET',
      headers: config.headers,
    });

    try {
      const response = await fetch(url, config);
      
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server response was not JSON');
      }

      const data = await response.json();
      console.log('Response:', { status: response.status, data }); // Debug log

      if (!response.ok) {
        if (response.status === 401) {
          console.log('Auth error:', data.message); // Debug log
          
          // Check for specific auth errors
          if (data.message === 'Authentication required' || 
              data.message === 'Invalid token.' ||
              data.message === 'Access denied. No authorization header.' ||
              data.message === 'Invalid authorization format. Must be Bearer token.' ||
              data.message === 'Access denied. No token provided.' ||
              data.message === 'Invalid token format. Missing user ID.' ||
              data.message === 'User not found.' ||
              data.message === 'Invalid or expired token.') {
            this.removeToken();
          }
          throw new Error('Authentication required');
        }
        throw new Error(data.message || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error('API request error:', error);
      // Only remove token for specific auth failures, not network errors
      if (error.response && error.response.status === 401) {
        const data = await error.response.json();
        if (data.message && (
          data.message.includes('invalid token') ||
          data.message.includes('expired token') ||
          data.message.includes('malformed token')
        )) {
          this.removeToken();
        }
      }
      throw error;
    }
  }

  // Authentication endpoints
  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async login(credentials) {
    try {
      const response = await this.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
      
      if (response.success && response.token) {
        this.setToken(response.token);
        localStorage.setItem('token', response.token);
      }
      
      return response;
    } catch (error) {
      // Clear any existing token on login failure
      this.removeToken();
      localStorage.removeItem('token');
      throw error;
    }
  }

  async getCurrentUser() {
    try {
      // First check if we have a token
      const token = this.getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await this.request('/auth/me');
      if (response.success && response.user) {
        // Update stored user data
        localStorage.setItem('user', JSON.stringify(response.user));
        return response;
      }
      throw new Error('Failed to get current user');
    } catch (error) {
      console.error('getCurrentUser error:', error);
      // Only clear auth data for specific authentication failures
      if (error.response && error.response.status === 401) {
        const data = await error.response.json();
        if (data.message && (
          data.message.includes('invalid token') ||
          data.message.includes('expired token') ||
          data.message.includes('malformed token')
        )) {
          this.removeToken();
          localStorage.removeItem('user');
        }
      }
      throw error;
    }
  }

  async getCategories() {
    return this.request('/categories');
  }

  // Task endpoints
  async createTask(taskData) {
    try {
      // Ensure we have a fresh token
      const token = this.getToken();
      if (!token) {
        throw new Error('No authentication token available. Please log in.');
      }

      // Check if taskData is FormData or plain object
      const isFormData = taskData instanceof FormData;
      const requestBody = isFormData ? taskData : JSON.stringify(taskData);

      const response = await this.request('/tasks', {
        method: 'POST',
        body: requestBody,
        headers: {
          ...(!isFormData && { 'Content-Type': 'application/json' }), // Only set Content-Type for non-FormData
          'Authorization': `Bearer ${token}` // Explicitly include token
        }
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to create task');
      }

      return response;
    } catch (error) {
      console.error('Error creating task:', error);
      if (error.message.includes('Authentication required') || error.message.includes('No authentication token')) {
        // Clear invalid auth state
        this.removeToken();
        localStorage.removeItem('user');
      }
      throw error;
    }
  }

    // Admin routes
  getProviders() {
    return this.request('/admin/providers', { method: 'GET' });
  }

  updateProviderStatus(providerId, status) {
    return this.request(`/admin/providers/${providerId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
  }

  // Client Management
  getClients() {
    return this.request('/admin/clients', { method: 'GET' });
  }

  updateClientStatus(clientId, status) {
    return this.request(`/admin/clients/${clientId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
  }

  getAdminStatistics() {
    return this.request('/admin/statistics', { method: 'GET' });
  }

  getAdminTasks() {
    return this.request('/admin/tasks', { method: 'GET' });
  }

  async addCategory(categoryData) {
    return this.request('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(categoryData)
    });
  }

  async updateCategory(categoryId, categoryData) {
    return this.request(`/admin/categories/${categoryId}`, {
      method: 'PUT',
      body: JSON.stringify(categoryData)
    });
  }



  async getAllTasks() {
    return this.request('/admin/tasks');
  }

  async updateTaskStatus(taskId, status) {
    return this.request(`/admin/tasks/${taskId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
  }

  // Client/Provider task endpoints
  async getMyTasks() {
    return this.request('/tasks/my-tasks');
  }

  async getAvailableTasks() {
    return this.request('/tasks/available');
  }

  async getTasks() {
    return this.request('/tasks');
  }

  async getTask(id) {
    return this.request('/tasks/'+id);
  }

  async applyToTask(id, data){
      return this.request(`/tasks/${id}/apply`, {
        method:'post', body:JSON.stringify(data)})
  }

  async getMyBookings(){
    return this.request("/tasks/user-applications")
  }

  async deleteTask(id){
    return this.request("/tasks/"+id ,{
      method:'delete'
    })
  }

  async updateProposalStatus(id, status){
    return this.request("/tasks/update-application-status/"+id , {
      method:'put',
      body:JSON.stringify({newStatus:status})
    })
  }

  async removeApplication(id){
    return this.request('/tasks/remove-application/'+id ,{
      method:'delete'
    })
  }

  async book(){
    return this.request('/bookings')
  }

  // Provider endpoints
  async getProviderStatistics() {
    try {
      const response = await this.request('/provider/statistics');
      if (!response.success) {
        throw new Error(response.message || 'Failed to fetch provider statistics');
      }
      return response;
    } catch (error) {
      console.error('Error fetching provider statistics:', error);
      throw error;
    }
  }

  async getAvailableProviderTasks() {
    return this.request('/provider/tasks/available');
  }

  async getProviderProfile() {
    return this.request('/provider/profile');
  }

  async updateProviderProfile(profileData) {
    return this.request('/provider/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
  }

  async switchRole(role) {
    try {
      const response = await this.request('/roles/switch', {
        method: 'PUT',
        body: JSON.stringify({ role }),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to switch role');
      }

      return response;
    } catch (error) {
      console.error('Error switching role:', error);
      throw error;
    }
  }
}

// Create a singleton instance
const apiService = new ApiService();

// Export the singleton instance
export default apiService;
