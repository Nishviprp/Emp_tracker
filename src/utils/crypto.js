// Lightweight password hashing using the browser's native SubtleCrypto
// (SHA-256). This is a client-only demo app with no backend, so this is
// meant to avoid storing plaintext passwords in localStorage - it is not
// a substitute for real server-side auth/security.

export async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(`employeeTracker:${password}`);
  const digest = await window.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyPassword(password, hash) {
  const computed = await hashPassword(password);
  return computed === hash;
}
