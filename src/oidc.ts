import * as client from 'openid-client';
import { config } from './config.js';
import { Request, Response } from 'express';

const SESSION_AGE = 15 * 60 * 1000; // 15 min
const REFRESH_TOKEN_AGE = 60 * 60 * 1000 * 24; // 1 day

const clientConfig: client.Configuration = await client.discovery(
  new URL(config.wellKnownUrl),
  config.clientId,
  config.clientSecret
);

export const authorize = async (req: Request, res: Response) => {
  let code_challenge_method = 'S256';
  /**
   * The following (code_verifier and potentially nonce) MUST be generated for
   * every redirect to the authorization_endpoint. You must store the
   * code_verifier and nonce in the end-user session such that it can be recovered
   * as the user gets redirected from the authorization server back to your
   * application.
   */
  const codeVerifier = client.randomPKCECodeVerifier();
  const code_challenge = await client.calculatePKCECodeChallenge(codeVerifier);
  let nonce!: string;

  // redirect user to as.authorization_endpoint
  const parameters: Record<string, string> = {
    redirect_uri: config.redirectUrl,
    scope: 'openid email',
    code_challenge,
    code_challenge_method,
    access_type: 'offline',
  };

  /**
   * We cannot be sure the AS supports PKCE so we're going to use nonce too. Use
   * of PKCE is backwards compatible even if the AS doesn't support it which is
   * why we're using it regardless.
   */
  if (!clientConfig.serverMetadata().supportsPKCE()) {
    nonce = client.randomNonce();
    console.log('nonce', nonce);
    parameters.nonce = nonce;
    res.cookie('nonce', nonce, {
      maxAge: SESSION_AGE,
      httpOnly: true,
      secure: true,
    });
  }

  const redirectTo = client.buildAuthorizationUrl(clientConfig, parameters);
  res.cookie('code_verifier', codeVerifier, {
    maxAge: SESSION_AGE,
    httpOnly: true,
    secure: true,
  });
  console.log('authorize', redirectTo.toString());
  return res.redirect(redirectTo.toString());
};

export const callback = async (req: Request, res: Response) => {
  // one eternity later, the user lands back on the redirect_uri
  // Authorization Code Grant
  const protocol = req.protocol;
  const host = req.hostname;
  const url = req.originalUrl;
  const port = 3000;

  const fullUrl = `${protocol}://${host}:${port}${url}`;
  let currentUrl: URL = new URL(fullUrl);
  console.log('callback', currentUrl.toString());

  const tokens = await client.authorizationCodeGrant(clientConfig, currentUrl, {
    pkceCodeVerifier: req.cookies.code_verifier,
    // expectedNonce: req.cookies.nonce,
    idTokenExpected: true,
  });

  res.clearCookie('code_verifier');

  console.log('Token Endpoint Response', tokens);
  const { access_token, refresh_token } = tokens;
  const claims = tokens.claims()!;
  const { sub } = claims;

  res.cookie('access_token', access_token, {
    maxAge: SESSION_AGE,
    httpOnly: true,
    secure: true,
  });
  res.cookie('refresh_token', refresh_token, {
    maxAge: REFRESH_TOKEN_AGE,
    httpOnly: true,
    secure: true,
  });
  res.cookie('userId', sub, {
    maxAge: SESSION_AGE,
    httpOnly: true,
    secure: true,
  });

  res.redirect('/');
};

export const logout = async (req: Request, res: Response) => {
  if (req.cookies.access_token)
    client.tokenRevocation(clientConfig, req.cookies.access_token);
  res.clearCookie('access_token');
  res.clearCookie('userId');
  res.redirect('/');
};

export const refresh = async (req: Request, res: Response) => {
  if (!req.cookies.refresh_token) return res.redirect('/');
  const tokens = await client.refreshTokenGrant(
    clientConfig,
    req.cookies.refresh_token
  );
  const { access_token, refresh_token } = tokens;
  const claims = tokens.claims()!;
  const { sub } = claims;

  res.cookie('access_token', access_token, {
    maxAge: SESSION_AGE,
    httpOnly: true,
    secure: true,
  });
  res.cookie('refresh_token', refresh_token, {
    maxAge: REFRESH_TOKEN_AGE,
    httpOnly: true,
    secure: true,
  });
  res.cookie('userId', sub, {
    maxAge: SESSION_AGE,
    httpOnly: true,
    secure: true,
  });
  res.redirect('/');
};

export const userInfo = async (req: Request, res: Response) => {
  if (!req.cookies.access_token) return res.json({ userInfo: null });
  const userInfo = await client.fetchUserInfo(
    clientConfig,
    req.cookies.access_token,
    req.cookies.userId
  );
  res.json({ userInfo });
};
