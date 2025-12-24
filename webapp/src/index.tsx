import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'

// Environment bindings for Facebook Graph API
interface Bindings {
  FACEBOOK_APP_ID: string
  FACEBOOK_APP_SECRET: string
  JWT_SECRET: string
  KV: KVNamespace
}

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS for API routes
app.use('/api/*', cors())

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

// Index route with Facebook OAuth integration
app.get('/', (c) => {
  const appId = c.env.FACEBOOK_APP_ID || 'YOUR_APP_ID'
  const redirectUri = `${c.req.url}api/auth/facebook/callback`
  
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Facebook Graph API Explorer</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <style>
          .fb-login {
            background-color: #1877F2;
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            border: none;
            font-weight: 600;
            cursor: pointer;
            transition: background-color 0.2s;
          }
          .fb-login:hover {
            background-color: #166FE5;
          }
          .api-response {
            background: #f8fafc;
            border-left: 4px solid #3b82f6;
            padding: 16px;
            margin: 16px 0;
            border-radius: 4px;
          }
          .loading {
            display: inline-block;
            width: 20px;
            height: 20px;
            border: 3px solid #f3f3f3;
            border-top: 3px solid #3498db;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        </style>
    </head>
    <body class="bg-gray-50 min-h-screen">
        <div class="container mx-auto px-4 py-8 max-w-6xl">
            <!-- Header -->
            <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
                <div class="flex items-center justify-between">
                    <div class="flex items-center">
                        <i class="fab fa-facebook text-blue-600 text-3xl mr-4"></i>
                        <div>
                            <h1 class="text-2xl font-bold text-gray-800">Facebook Graph API Explorer</h1>
                            <p class="text-gray-600">Interactive tool for exploring Facebook Graph API v24.0</p>
                        </div>
                    </div>
                    <div id="authStatus" class="flex items-center">
                        <span class="text-gray-500">Not authenticated</span>
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Authentication Panel -->
                <div class="lg:col-span-1">
                    <div class="bg-white rounded-lg shadow-sm p-6">
                        <h2 class="text-xl font-semibold text-gray-800 mb-4">
                            <i class="fas fa-key mr-2"></i>Authentication
                        </h2>
                        <div id="loginSection">
                            <p class="text-gray-600 mb-4">Connect your Facebook account to access Graph API</p>
                            <button id="fbLoginBtn" class="fb-login w-full">
                                <i class="fab fa-facebook mr-2"></i>
                                Connect with Facebook
                            </button>
                            <p class="text-xs text-gray-500 mt-2">
                                You'll be redirected to Facebook to authorize this application.
                            </p>
                        </div>
                        <div id="userInfo" class="hidden">
                            <div class="flex items-center mb-4">
                                <img id="userAvatar" class="w-12 h-12 rounded-full mr-3" src="" alt="Avatar">
                                <div>
                                    <p id="userName" class="font-semibold text-gray-800"></p>
                                    <p id="userId" class="text-sm text-gray-600"></p>
                                </div>
                            </div>
                            <button id="logoutBtn" class="w-full bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition">
                                <i class="fas fa-sign-out-alt mr-2"></i>Disconnect
                            </button>
                        </div>
                    </div>

                    <!-- API Stats -->
                    <div class="bg-white rounded-lg shadow-sm p-6 mt-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">
                            <i class="fas fa-chart-bar mr-2"></i>API Usage
                        </h3>
                        <div class="space-y-3">
                            <div class="flex justify-between">
                                <span class="text-gray-600">Requests Today:</span>
                                <span id="requestCount" class="font-semibold">0</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-gray-600">Rate Limit:</span>
                                <span class="text-sm text-gray-500">200/hour</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-gray-600">Token Status:</span>
                                <span id="tokenStatus" class="text-sm text-yellow-600">Unknown</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- API Explorer -->
                <div class="lg:col-span-2">
                    <div class="bg-white rounded-lg shadow-sm p-6">
                        <h2 class="text-xl font-semibold text-gray-800 mb-4">
                            <i class="fas fa-code mr-2"></i>Graph API Explorer
                        </h2>
                        
                        <!-- Quick Actions -->
                        <div class="mb-6">
                            <h3 class="text-sm font-medium text-gray-700 mb-3">Quick Actions</h3>
                            <div class="grid grid-cols-2 gap-3">
                                <button onclick="getUserInfo()" class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition disabled:bg-gray-300" id="getUserBtn" disabled>
                                    <i class="fas fa-user mr-2"></i>Get User Info
                                </button>
                                <button onclick="getUserPosts()" class="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition disabled:bg-gray-300" id="getPostsBtn" disabled>
                                    <i class="fas fa-list mr-2"></i>Get Posts
                                </button>
                                <button onclick="getUserPhotos()" class="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 transition disabled:bg-gray-300" id="getPhotosBtn" disabled>
                                    <i class="fas fa-image mr-2"></i>Get Photos
                                </button>
                                <button onclick="getUserFriends()" class="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 transition disabled:bg-gray-300" id="getFriendsBtn" disabled>
                                    <i class="fas fa-users mr-2"></i>Get Friends
                                </button>
                            </div>
                        </div>

                        <!-- Custom API Call -->
                        <div class="mb-6">
                            <h3 class="text-sm font-medium text-gray-700 mb-3">Custom API Call</h3>
                            <div class="flex gap-2 mb-3">
                                <select id="httpMethod" class="border border-gray-300 rounded px-3 py-2">
                                    <option value="GET">GET</option>
                                    <option value="POST">POST</option>
                                </select>
                                <input type="text" id="apiEndpoint" placeholder="/me?fields=id,name,email" 
                                       class="flex-1 border border-gray-300 rounded px-3 py-2 text-sm">
                                <button onclick="makeCustomCall()" class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition disabled:bg-gray-300" id="customCallBtn" disabled>
                                    Send
                                </button>
                            </div>
                        </div>

                        <!-- Response Area -->
                        <div id="responseArea" class="hidden">
                            <h3 class="text-sm font-medium text-gray-700 mb-3">Response</h3>
                            <div id="apiResponse" class="api-response overflow-auto max-h-96"></div>
                        </div>
                    </div>

                    <!-- Recent Activity -->
                    <div class="bg-white rounded-lg shadow-sm p-6 mt-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">
                            <i class="fas fa-history mr-2"></i>Recent Activity
                        </h3>
                        <div id="recentActivity" class="space-y-3">
                            <p class="text-gray-500 text-center">No recent activity</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/app.js"></script>
    </body>
    </html>
  `)
})

// Facebook OAuth authentication endpoints
app.get('/api/auth/facebook', (c) => {
  const appId = c.env.FACEBOOK_APP_ID
  const redirectUri = `${c.req.url}/callback`
  const scope = 'email,user_posts,user_photos,user_friends'
  
  const authUrl = `https://www.facebook.com/v24.0/dialog/oauth?client_id=${appId}&redirect_uri=${redirectUri}&scope=${scope}&response_type=code`
  
  return c.redirect(authUrl)
})

app.get('/api/auth/facebook/callback', async (c) => {
  const code = c.req.query('code')
  const appId = c.env.FACEBOOK_APP_ID
  const appSecret = c.env.FACEBOOK_APP_SECRET
  const redirectUri = c.req.url.replace('/callback', '')
  
  if (!code) {
    return c.json({ error: 'No authorization code provided' }, 400)
  }
  
  try {
    // Exchange code for access token
    const tokenResponse = await fetch(`https://graph.facebook.com/v24.0/oauth/access_token?client_id=${appId}&client_secret=${appSecret}&redirect_uri=${redirectUri}&code=${code}`)
    const tokenData = await tokenResponse.json()
    
    if (!tokenData.access_token) {
      return c.json({ error: 'Failed to get access token' }, 400)
    }
    
    // Store access token in KV storage
    const sessionId = crypto.randomUUID()
    await c.env.KV.put(`session:${sessionId}`, JSON.stringify({
      accessToken: tokenData.access_token,
      expiresAt: Date.now() + (tokenData.expires_in * 1000)
    }), { expirationTtl: 3600 })
    
    // Set session cookie and redirect to main page
    return c.html(`
      <!DOCTYPE html>
      <html>
      <head>
          <title>Facebook Authentication Success</title>
          <script>
              document.cookie = "fb_session=${sessionId}; path=/; max-age=3600; SameSite=Strict";
              window.location.href = "/";
          </script>
      </head>
      <body>
          <p>Authentication successful! Redirecting...</p>
      </body>
      </html>
    `)
    
  } catch (error) {
    console.error('OAuth error:', error)
    return c.json({ error: 'Authentication failed' }, 500)
  }
})

// API endpoints for Facebook Graph API operations
app.get('/api/user/info', async (c) => {
  const sessionId = c.req.header('Cookie')?.match(/fb_session=([^;]+)/)?.[1]
  
  if (!sessionId) {
    return c.json({ error: 'Not authenticated' }, 401)
  }
  
  try {
    const sessionData = await c.env.KV.get(`session:${sessionId}`)
    if (!sessionData) {
      return c.json({ error: 'Session expired' }, 401)
    }
    
    const { accessToken } = JSON.parse(sessionData)
    
    const response = await fetch(`https://graph.facebook.com/v24.0/me?fields=id,name,email,picture&access_token=${accessToken}`)
    const userData = await response.json()
    
    return c.json(userData)
    
  } catch (error) {
    console.error('API error:', error)
    return c.json({ error: 'Failed to fetch user info' }, 500)
  }
})

app.get('/api/user/posts', async (c) => {
  const sessionId = c.req.header('Cookie')?.match(/fb_session=([^;]+)/)?.[1]
  
  if (!sessionId) {
    return c.json({ error: 'Not authenticated' }, 401)
  }
  
  try {
    const sessionData = await c.env.KV.get(`session:${sessionId}`)
    if (!sessionData) {
      return c.json({ error: 'Session expired' }, 401)
    }
    
    const { accessToken } = JSON.parse(sessionData)
    
    const response = await fetch(`https://graph.facebook.com/v24.0/me/posts?fields=id,message,created_time,likes.summary(true),comments.summary(true)&limit=10&access_token=${accessToken}`)
    const postsData = await response.json()
    
    return c.json(postsData)
    
  } catch (error) {
    console.error('API error:', error)
    return c.json({ error: 'Failed to fetch posts' }, 500)
  }
})

app.get('/api/user/photos', async (c) => {
  const sessionId = c.req.header('Cookie')?.match(/fb_session=([^;]+)/)?.[1]
  
  if (!sessionId) {
    return c.json({ error: 'Not authenticated' }, 401)
  }
  
  try {
    const sessionData = await c.env.KV.get(`session:${sessionId}`)
    if (!sessionData) {
      return c.json({ error: 'Session expired' }, 401)
    }
    
    const { accessToken } = JSON.parse(sessionData)
    
    const response = await fetch(`https://graph.facebook.com/v24.0/me/photos?fields=id,source,created_time&limit=9&access_token=${accessToken}`)
    const photosData = await response.json()
    
    return c.json(photosData)
    
  } catch (error) {
    console.error('API error:', error)
    return c.json({ error: 'Failed to fetch photos' }, 500)
  }
})

app.get('/api/user/friends', async (c) => {
  const sessionId = c.req.header('Cookie')?.match(/fb_session=([^;]+)/)?.[1]
  
  if (!sessionId) {
    return c.json({ error: 'Not authenticated' }, 401)
  }
  
  try {
    const sessionData = await c.env.KV.get(`session:${sessionId}`)
    if (!sessionData) {
      return c.json({ error: 'Session expired' }, 401)
    }
    
    const { accessToken } = JSON.parse(sessionData)
    
    const response = await fetch(`https://graph.facebook.com/v24.0/me/friends?fields=id,name,picture&limit=20&access_token=${accessToken}`)
    const friendsData = await response.json()
    
    return c.json(friendsData)
    
  } catch (error) {
    console.error('API error:', error)
    return c.json({ error: 'Failed to fetch friends' }, 500)
  }
})

// Custom API endpoint for any Graph API call
app.all('/api/graph/*', async (c) => {
  const sessionId = c.req.header('Cookie')?.match(/fb_session=([^;]+)/)?.[1]
  
  if (!sessionId) {
    return c.json({ error: 'Not authenticated' }, 401)
  }
  
  try {
    const sessionData = await c.env.KV.get(`session:${sessionId}`)
    if (!sessionData) {
      return c.json({ error: 'Session expired' }, 401)
    }
    
    const { accessToken } = JSON.parse(sessionData)
    const endpoint = c.req.path.replace('/api/graph', '')
    const method = c.req.method
    
    let url = `https://graph.facebook.com/v24.0${endpoint}`
    
    if (method === 'GET') {
      const queryParams = new URLSearchParams(c.req.query())
      queryParams.append('access_token', accessToken)
      url += `?${queryParams.toString()}`
    }
    
    const response = await fetch(url, {
      method,
      headers: method !== 'GET' ? { 'Content-Type': 'application/json' } : {},
      body: method !== 'GET' ? JSON.stringify(await c.req.json()) : undefined
    })
    
    const data = await response.json()
    return c.json(data)
    
  } catch (error) {
    console.error('API error:', error)
    return c.json({ error: 'API request failed' }, 500)
  }
})

// Logout endpoint
app.post('/api/logout', async (c) => {
  const sessionId = c.req.header('Cookie')?.match(/fb_session=([^;]+)/)?.[1]
  
  if (sessionId) {
    await c.env.KV.delete(`session:${sessionId}`)
  }
  
  return c.json({ success: true })
})

export default app