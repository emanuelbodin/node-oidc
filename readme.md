# Node OIDC

A simple Node.js application demonstrating OpenID Connect (OIDC) authentication with Express. This implementation follows best practices including PKCE (Proof Key for Code Exchange), secure cookie handling, and token refresh flows.

## Features

- OpenID Connect authentication flow
- PKCE support for enhanced security
- Automatic token refresh using refresh tokens
- Secure HTTP-only cookies for session management
- Token revocation on logout
- User info retrieval from the identity provider
- Works with any OIDC-compliant provider (Google, Auth0, Okta, etc.)

## Prerequisites

- Node.js (v18 or higher recommended)
- An OIDC provider account (e.g., Google Cloud Console, Auth0, etc.)
- Client ID and Client Secret from your OIDC provider

## Installation

```bash
npm install
```

## Configuration

1. Copy the `.env.example` file to `.env`:

```bash
cp .env.example .env
```

2. Fill in your OIDC provider credentials in `.env`:

```env
CLIENT_ID=your-client-id
CLIENT_SECRET=your-client-secret
WELL_KNOWN_URL=https://accounts.google.com/.well-known/openid-configuration
REDIRECT_URL=http://localhost:3000/callback
```

### Setting up with Google

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to "APIs & Services" > "Credentials"
4. Click "Create Credentials" > "OAuth 2.0 Client ID"
5. Configure the consent screen if you haven't already
6. Select "Web application" as the application type
7. Add `http://localhost:3000/callback` to "Authorized redirect URIs"
8. Copy the Client ID and Client Secret to your `.env` file

## Usage

Start the development server:

```bash
npm run dev
```

The server will start on `http://localhost:3000`.

## API Endpoints

### `GET /authorize`

Initiates the OIDC authentication flow. Redirects the user to the identity provider's login page.

### `GET /callback`

Handles the callback from the identity provider after successful authentication. Exchanges the authorization code for tokens and sets secure cookies.

### `GET /`

Returns the authenticated user's information if logged in, otherwise returns `null`.

**Response:**

```json
{
  "userInfo": {
    "sub": "user-id",
    "email": "user@example.com",
    ...
  }
}
```

### `GET /refresh`

Refreshes the access token using the refresh token stored in cookies. Automatically updates session cookies with new tokens.

### `GET /logout`

Revokes the access token and clears all authentication cookies.

## Security Features

### PKCE (Proof Key for Code Exchange)

The implementation uses PKCE to protect against authorization code interception attacks. A code verifier is generated for each authorization request and stored securely in HTTP-only cookies.

### Secure Cookies

All authentication-related data (tokens, user ID) is stored in HTTP-only, secure cookies with appropriate expiration times:

- Access token and user session: 15 minutes
- Refresh token: 24 hours

### Token Revocation

On logout, the access token is explicitly revoked at the identity provider to ensure immediate session termination.

## Token Lifecycle

1. User visits `/authorize` and is redirected to the identity provider
2. After successful login, user is redirected to `/callback`
3. Application exchanges authorization code for tokens
4. Tokens are stored in secure cookies
5. Access token expires after 15 minutes
6. User can visit `/refresh` to get a new access token using the refresh token
7. User can visit `/logout` to revoke tokens and clear session

## License

ISC

## Contributing

Feel free to submit issues and pull requests.
