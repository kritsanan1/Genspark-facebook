# Facebook Graph API Explorer

A lightweight web application built with Hono and Cloudflare Pages for exploring and testing Facebook Graph API v24.0 endpoints.

## Features

- **Facebook OAuth Integration**: Secure authentication with Facebook
- **Interactive API Explorer**: Test various Graph API endpoints
- **User Information**: Fetch and display user profile data
- **Posts Management**: View user's posts with engagement metrics
- **Photo Gallery**: Browse user's photos
- **Friends List**: Access user's friends information
- **Custom API Calls**: Make custom requests to any Graph API endpoint
- **Rate Limiting**: Built-in request tracking and limits
- **Responsive Design**: Works on desktop and mobile devices

## URLs

- **Production**: https://your-project.pages.dev
- **GitHub**: https://github.com/username/webapp

## Data Architecture

- **Authentication**: Facebook OAuth 2.0 flow with access token management
- **Session Storage**: Cloudflare KV for secure token storage
- **API Rate Limiting**: Client-side request tracking with 200 requests/hour limit
- **Data Models**: User profile, posts, photos, friends

## User Guide

### Getting Started

1. **Connect Facebook Account**: Click "Connect with Facebook" to authenticate
2. **Grant Permissions**: Allow the app to access your Facebook data
3. **Explore APIs**: Use the quick action buttons or custom API calls
4. **View Results**: API responses are displayed in JSON format

### Available Endpoints

- **User Info**: `/api/user/info` - Get current user information
- **User Posts**: `/api/user/posts` - Get user's recent posts
- **User Photos**: `/api/user/photos` - Get user's photos
- **User Friends**: `/api/user/friends` - Get user's friends
- **Custom API**: `/api/graph/*` - Make custom Graph API calls

### Environment Variables Required

```
FACEBOOK_APP_ID=your_facebook_app_id
FACEBOOK_APP_SECRET=your_facebook_app_secret
JWT_SECRET=your_jwt_secret
```

## Deployment

### Prerequisites

- Facebook Developer account with app configured
- Cloudflare account
- Node.js 18+ and npm

### Setup

1. **Clone and install dependencies**:
   ```bash
   git clone <repository>
   cd webapp
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   # Create KV namespace
   npx wrangler kv:namespace create webapp_KV
   npx wrangler kv:namespace create webapp_KV --preview
   
   # Update wrangler.jsonc with your KV namespace IDs
   ```

3. **Set Facebook app credentials**:
   ```bash
   # Set as Cloudflare secrets
   npx wrangler secret put FACEBOOK_APP_ID
   npx wrangler secret put FACEBOOK_APP_SECRET
   npx wrangler secret put JWT_SECRET
   ```

4. **Configure Facebook App**:
   - Go to Facebook Developers Console
   - Create a new app or use existing one
   - Add Facebook Login product
   - Set OAuth redirect URI to: `https://your-domain.pages.dev/api/auth/facebook/callback`
   - Add required permissions: `email`, `user_posts`, `user_photos`, `user_friends`

5. **Deploy to Cloudflare**:
   ```bash
   npm run build
   npx wrangler pages deploy dist
   ```

### Development

```bash
# Start local development server
npm run dev

# Or with Cloudflare Pages local simulation
npm run preview
```

## Security Features

- **Secure token storage** using Cloudflare KV
- **Session management** with automatic expiration
- **Rate limiting** to prevent abuse
- **CORS protection** for API endpoints
- **No client-side token exposure**

## API Rate Limits

- **Default limit**: 200 requests per hour per user
- **Rate limiting**: Built into the application
- **Usage tracking**: Displayed in the UI

## Supported Permissions

The application requests these Facebook permissions:

- `email` - Access user's email address
- `user_posts` - Access user's posts
- `user_photos` - Access user's photos
- `user_friends` - Access user's friends list

## Troubleshooting

### Common Issues

1. **Authentication fails**: Check Facebook app settings and redirect URI
2. **API calls fail**: Verify access token permissions and expiration
3. **Rate limit exceeded**: Wait for the rate limit to reset
4. **CORS errors**: Ensure proper CORS configuration

### Logs and Debugging

- Check browser console for JavaScript errors
- Monitor Cloudflare Workers logs for backend issues
- Use Facebook Graph API Explorer for testing endpoints

## Technology Stack

- **Backend**: Hono framework on Cloudflare Workers
- **Frontend**: Vanilla JavaScript with Tailwind CSS
- **Authentication**: Facebook OAuth 2.0
- **Storage**: Cloudflare KV
- **Deployment**: Cloudflare Pages

## Next Steps

- Add support for Facebook Pages API
- Implement real-time notifications
- Add data export functionality
- Support for Facebook Marketing API
- Enhanced analytics and reporting

---

**Status**: ✅ Active
**Last Updated**: 2025-12-24