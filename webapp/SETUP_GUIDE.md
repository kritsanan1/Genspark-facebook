# Facebook Graph API Explorer - Setup Guide

## 🚀 Current Status

✅ **Development Server**: Running at https://3000-i8ppu652vmzdjyxr6z2pv-cbeee0f9.sandbox.novita.ai

## 📋 Prerequisites for Full Deployment

### 1. Facebook Developer Account
- Go to https://developers.facebook.com/
- Create a Facebook Developer account
- Create a new app or use existing one

### 2. Cloudflare Account
- Sign up at https://dash.cloudflare.com/
- Create a Workers & Pages project

### 3. Required Environment Variables

Create a `.dev.vars` file for local development:

```bash
# .dev.vars (for local development)
FACEBOOK_APP_ID=your_facebook_app_id
FACEBOOK_APP_SECRET=your_facebook_app_secret
JWT_SECRET=your_jwt_secret_key
```

For production, set these as Cloudflare secrets:
```bash
npx wrangler secret put FACEBOOK_APP_ID
npx wrangler secret put FACEBOOK_APP_SECRET
npx wrangler secret put JWT_SECRET
```

## 🔧 Step-by-Step Setup

### Step 1: Configure Facebook App

1. **Create Facebook App**:
   - Go to https://developers.facebook.com/apps/
   - Click "Create App"
   - Choose "Consumer" app type
   - Fill app details

2. **Add Facebook Login Product**:
   - In your app dashboard, click "Add Product"
   - Select "Facebook Login"
   - Configure OAuth settings

3. **Set Redirect URI**:
   - Add: `https://your-domain.pages.dev/api/auth/facebook/callback`
   - For local development: `http://localhost:3000/api/auth/facebook/callback`

4. **Configure App Settings**:
   - Go to Settings → Basic
   - Note your App ID and App Secret
   - Add App Domains: `your-domain.pages.dev`

### Step 2: Configure Cloudflare KV

```bash
# Create KV namespace for production
npx wrangler kv:namespace create webapp_KV

# Create KV namespace for preview (local development)
npx wrangler kv:namespace create webapp_KV --preview
```

Update `wrangler.jsonc` with your KV namespace IDs:
```json
{
  "kv_namespaces": [
    {
      "binding": "KV",
      "id": "your-kv-namespace-id",
      "preview_id": "your-kv-preview-id"
    }
  ]
}
```

### Step 3: Set Environment Variables

```bash
# Set production secrets
npx wrangler secret put FACEBOOK_APP_ID
# Enter your Facebook App ID when prompted

npx wrangler secret put FACEBOOK_APP_SECRET
# Enter your Facebook App Secret when prompted

npx wrangler secret put JWT_SECRET
# Enter a secure JWT secret key
```

### Step 4: Deploy to Cloudflare

```bash
# Build the application
npm run build

# Deploy to Cloudflare Pages
npx wrangler pages deploy dist --project-name facebook-graph-explorer
```

### Step 5: Configure Facebook App for Production

Update your Facebook app settings:
- App Domains: `your-project.pages.dev`
- Site URL: `https://your-project.pages.dev`
- Redirect URI: `https://your-project.pages.dev/api/auth/facebook/callback`

## 🧪 Testing the Application

### Local Development
```bash
# Start the development server
pm2 start ecosystem.config.cjs

# Access at http://localhost:3000
```

### Production Testing
```bash
# Test the deployed application
curl https://your-project.pages.dev
curl https://your-project.pages.dev/api/hello
```

## 🔍 Available API Endpoints

### Authentication
- `GET /api/auth/facebook` - Start Facebook OAuth flow
- `GET /api/auth/facebook/callback` - OAuth callback handler
- `POST /api/logout` - Logout and clear session

### User Data
- `GET /api/user/info` - Get current user information
- `GET /api/user/posts` - Get user's recent posts
- `GET /api/user/photos` - Get user's photos
- `GET /api/user/friends` - Get user's friends

### Custom API
- `ALL /api/graph/*` - Make custom Graph API calls

## 📊 Features Overview

### Authentication
- ✅ Facebook OAuth 2.0 integration
- ✅ Secure token storage in Cloudflare KV
- ✅ Automatic session management
- ✅ Token expiration handling

### API Explorer
- ✅ Interactive Graph API testing
- ✅ Quick action buttons for common endpoints
- ✅ Custom API call builder
- ✅ Real-time response display
- ✅ JSON formatting and syntax highlighting

### User Interface
- ✅ Responsive design for mobile and desktop
- ✅ Facebook brand styling
- ✅ Loading states and error handling
- ✅ Recent activity tracking
- ✅ API usage statistics

### Security
- ✅ CORS protection
- ✅ Secure session management
- ✅ No client-side token exposure
- ✅ Rate limiting

## 🚨 Common Issues and Solutions

### Issue: "Can't connect to Facebook"
**Solution**: Check Facebook app settings and ensure redirect URI matches exactly

### Issue: "Session expired"
**Solution**: Re-authenticate with Facebook, tokens expire after 1 hour

### Issue: "API rate limit exceeded"
**Solution**: Wait for rate limit to reset (200 requests/hour)

### Issue: "CORS errors"
**Solution**: Ensure proper CORS configuration in the application

## 🔧 Development Commands

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Start development server
pm2 start ecosystem.config.cjs

# Check logs
pm2 logs webapp --nostream

# Deploy to Cloudflare
npx wrangler pages deploy dist --project-name facebook-graph-explorer

# Stop the server
pm2 stop webapp
pm2 delete webapp
```

## 📞 Support

For issues related to:
- **Facebook Graph API**: https://developers.facebook.com/docs/graph-api/
- **Cloudflare Workers**: https://developers.cloudflare.com/workers/
- **Hono Framework**: https://hono.dev/

---

**Current Development Server**: https://3000-i8ppu652vmzdjyxr6z2pv-cbeee0f9.sandbox.novita.ai