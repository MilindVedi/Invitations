// Prints a fresh RS256 keypair as the two .env lines the API needs.
//   npm run keys:generate
// For production, put each value in Secret Manager (docs/gcp/03-secrets-and-env.md);
// never commit them.
import { generateKeyPairSync, randomBytes } from 'node:crypto';

const { privateKey, publicKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});

console.log(`JWT_PRIVATE_KEY_BASE64=${Buffer.from(privateKey).toString('base64')}`);
console.log(`JWT_PUBLIC_KEY_BASE64=${Buffer.from(publicKey).toString('base64')}`);
console.log('');
console.log('# Also useful — random secrets for the other signing keys:');
console.log(`OAUTH_STATE_SECRET=${randomBytes(32).toString('base64url')}`);
console.log(`STORAGE_SIGNING_SECRET=${randomBytes(32).toString('base64url')}`);
console.log(`STUB_PAYMENT_SECRET=${randomBytes(32).toString('base64url')}`);
