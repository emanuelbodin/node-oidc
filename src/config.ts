import dotenv from 'dotenv';

dotenv.config();

const getEnvOrThrowError = (env: string): string => {
  const value = process.env[env];
  if (value === undefined || !value) {
    throw new Error(`Required environment variable ${env} missing`);
  }
  return value;
};

export const config = {
  clientId: getEnvOrThrowError('CLIENT_ID'),
  clientSecret: getEnvOrThrowError('CLIENT_SECRET'),
  wellKnownUrl: getEnvOrThrowError('WELL_KNOWN_URL'),
  redirectUrl: getEnvOrThrowError('REDIRECT_URL'),
};
