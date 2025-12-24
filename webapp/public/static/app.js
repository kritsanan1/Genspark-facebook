// Facebook Graph API Explorer - Frontend JavaScript

let currentSession = null;
let requestCount = 0;
let recentActivity = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    setupEventListeners();
    updateRequestCount();
});

// Check authentication status
async function checkAuthStatus() {
    try {
        const response = await axios.get('/api/user/info');
        if (response.data && response.data.id) {
            currentSession = response.data;
            updateUIAuthenticated();
        }
    } catch (error) {
        currentSession = null;
        updateUINotAuthenticated();
    }
}

// Setup event listeners
function setupEventListeners() {
    const fbLoginBtn = document.getElementById('fbLoginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (fbLoginBtn) {
        fbLoginBtn.addEventListener('click', () => {
            window.location.href = '/api/auth/facebook';
        });
    }
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
}

// Update UI for authenticated user
function updateUIAuthenticated() {
    const loginSection = document.getElementById('loginSection');
    const userInfo = document.getElementById('userInfo');
    const authStatus = document.getElementById('authStatus');
    
    if (loginSection) loginSection.classList.add('hidden');
    if (userInfo) userInfo.classList.remove('hidden');
    if (authStatus) {
        authStatus.innerHTML = '<span class="text-green-600"><i class="fas fa-check-circle mr-1"></i>Connected</span>';
    }
    
    // Update user info
    if (currentSession) {
        const userName = document.getElementById('userName');
        const userId = document.getElementById('userId');
        const userAvatar = document.getElementById('userAvatar');
        
        if (userName) userName.textContent = currentSession.name;
        if (userId) userId.textContent = `ID: ${currentSession.id}`;
        if (userAvatar && currentSession.picture) {
            userAvatar.src = currentSession.picture.data.url;
        }
    }
    
    // Enable API buttons
    const apiButtons = ['getUserBtn', 'getPostsBtn', 'getPhotosBtn', 'getFriendsBtn', 'customCallBtn'];
    apiButtons.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) btn.disabled = false;
    });
    
    updateTokenStatus('Active');
}

// Update UI for non-authenticated user
function updateUINotAuthenticated() {
    const loginSection = document.getElementById('loginSection');
    const userInfo = document.getElementById('userInfo');
    const authStatus = document.getElementById('authStatus');
    
    if (loginSection) loginSection.classList.remove('hidden');
    if (userInfo) userInfo.classList.add('hidden');
    if (authStatus) {
        authStatus.innerHTML = '<span class="text-gray-500">Not authenticated</span>';
    }
    
    // Disable API buttons
    const apiButtons = ['getUserBtn', 'getPostsBtn', 'getPhotosBtn', 'getFriendsBtn', 'customCallBtn'];
    apiButtons.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) btn.disabled = true;
    });
    
    updateTokenStatus('Unknown');
}

// Logout function
async function logout() {
    try {
        await axios.post('/api/logout');
        document.cookie = 'fb_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;';
        currentSession = null;
        updateUINotAuthenticated();
        hideResponse();
        addRecentActivity('Logged out successfully');
    } catch (error) {
        console.error('Logout error:', error);
    }
}

// API Functions
async function getUserInfo() {
    showLoading('getUserBtn');
    
    try {
        const response = await axios.get('/api/user/info');
        displayResponse(response.data, 'User Information');
        addRecentActivity('Fetched user information');
        incrementRequestCount();
    } catch (error) {
        handleAPIError(error, 'Failed to fetch user info');
    } finally {
        hideLoading('getUserBtn');
    }
}

async function getUserPosts() {
    showLoading('getPostsBtn');
    
    try {
        const response = await axios.get('/api/user/posts');
        displayResponse(response.data, 'User Posts');
        addRecentActivity('Fetched user posts');
        incrementRequestCount();
    } catch (error) {
        handleAPIError(error, 'Failed to fetch posts');
    } finally {
        hideLoading('getPostsBtn');
    }
}

async function getUserPhotos() {
    showLoading('getPhotosBtn');
    
    try {
        const response = await axios.get('/api/user/photos');
        displayResponse(response.data, 'User Photos');
        addRecentActivity('Fetched user photos');
        incrementRequestCount();
    } catch (error) {
        handleAPIError(error, 'Failed to fetch photos');
    } finally {
        hideLoading('getPhotosBtn');
    }
}

async function getUserFriends() {
    showLoading('getFriendsBtn');
    
    try {
        const response = await axios.get('/api/user/friends');
        displayResponse(response.data, 'User Friends');
        addRecentActivity('Fetched user friends');
        incrementRequestCount();
    } catch (error) {
        handleAPIError(error, 'Failed to fetch friends');
    } finally {
        hideLoading('getFriendsBtn');
    }
}

async function makeCustomCall() {
    const httpMethod = document.getElementById('httpMethod').value;
    const endpoint = document.getElementById('apiEndpoint').value;
    
    if (!endpoint.trim()) {
        alert('Please enter an API endpoint');
        return;
    }
    
    showLoading('customCallBtn');
    
    try {
        let response;
        const url = `/api/graph${endpoint}`;
        
        if (httpMethod === 'GET') {
            response = await axios.get(url);
        } else if (httpMethod === 'POST') {
            response = await axios.post(url, {});
        }
        
        displayResponse(response.data, `Custom API Call: ${endpoint}`);
        addRecentActivity(`Made custom ${httpMethod} call to ${endpoint}`);
        incrementRequestCount();
    } catch (error) {
        handleAPIError(error, `Failed to make custom call to ${endpoint}`);
    } finally {
        hideLoading('customCallBtn');
    }
}

// UI Helper Functions
function displayResponse(data, title) {
    const responseArea = document.getElementById('responseArea');
    const apiResponse = document.getElementById('apiResponse');
    
    if (responseArea) responseArea.classList.remove('hidden');
    if (apiResponse) {
        apiResponse.innerHTML = `
            <div class="flex justify-between items-center mb-3">
                <h4 class="font-semibold text-gray-800">${title}</h4>
                <button onclick="hideResponse()" class="text-gray-500 hover:text-gray-700">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <pre class="text-sm text-gray-700 whitespace-pre-wrap">${JSON.stringify(data, null, 2)}</pre>
        `;
    }
}

function hideResponse() {
    const responseArea = document.getElementById('responseArea');
    if (responseArea) responseArea.classList.add('hidden');
}

function showLoading(buttonId) {
    const btn = document.getElementById(buttonId);
    if (btn) {
        btn.innerHTML = '<span class="loading mr-2"></span>Loading...';
        btn.disabled = true;
    }
}

function hideLoading(buttonId) {
    const btn = document.getElementById(buttonId);
    if (btn) {
        btn.innerHTML = btn.innerHTML.replace(/<span.*<\/span>/, '').replace('Loading...', '');
        btn.disabled = false;
    }
}

function handleAPIError(error, message) {
    console.error('API Error:', error);
    
    let errorMessage = message;
    if (error.response && error.response.data) {
        errorMessage = error.response.data.error?.message || message;
    }
    
    alert(`${message}: ${errorMessage}`);
    addRecentActivity(`Error: ${message}`);
}

function incrementRequestCount() {
    requestCount++;
    updateRequestCount();
    localStorage.setItem('fb_api_requests', requestCount);
}

function updateRequestCount() {
    const countElement = document.getElementById('requestCount');
    if (countElement) {
        countElement.textContent = requestCount;
    }
}

function updateTokenStatus(status) {
    const statusElement = document.getElementById('tokenStatus');
    if (statusElement) {
        statusElement.textContent = status;
        statusElement.className = `text-sm ${
            status === 'Active' ? 'text-green-600' : 
            status === 'Expired' ? 'text-red-600' : 'text-yellow-600'
        }`;
    }
}

function addRecentActivity(activity) {
    const timestamp = new Date().toLocaleTimeString();
    recentActivity.unshift({
        activity,
        timestamp,
        id: Date.now()
    });
    
    // Keep only last 5 activities
    if (recentActivity.length > 5) {
        recentActivity = recentActivity.slice(0, 5);
    }
    
    updateRecentActivity();
}

function updateRecentActivity() {
    const container = document.getElementById('recentActivity');
    if (!container) return;
    
    if (recentActivity.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center">No recent activity</p>';
        return;
    }
    
    container.innerHTML = recentActivity.map(item => `
        <div class="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
            <div>
                <p class="text-sm text-gray-800">${item.activity}</p>
                <p class="text-xs text-gray-500">${item.timestamp}</p>
            </div>
        </div>
    `).join('');
}

// Initialize request count from localStorage
function initializeRequestCount() {
    const saved = localStorage.getItem('fb_api_requests');
    if (saved) {
        requestCount = parseInt(saved, 10);
    }
}

// Initialize on load
initializeRequestCount();