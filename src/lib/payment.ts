/**
 * Mock payment processor with simulated client-side and server-side security checks.
 */
export async function processPayment(
  amount: number,
  token: string
): Promise<{ success: boolean; transactionId?: string; error?: string }> {
  // Simulate API Network Delay (800 - 1200 ms)
  const delay = Math.floor(Math.random() * (1200 - 800 + 1)) + 800;
  await new Promise((resolve) => setTimeout(resolve, delay));

  // --- CRITICAL SECURITY: HTTPS Enforcement Check ---
  if (typeof window !== 'undefined' && window.location.protocol !== 'https:') {
    console.warn(
      '⚠️ SECURITY WARNING: processPayment called over unencrypted protocol (HTTP). HTTPS is strictly required in production.'
    );
  }

  // --- CRITICAL SECURITY: Input Sanitization ---
  // Strip HTML/JS tokens from token parameter by replacing with HTML entities
  const sanitizedToken = token
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');

  // --- CRITICAL SECURITY: SQLi Prevention ---
  // SQLi prevention: ensure token is alphanumeric + hyphens/underscores only
  // Reject if it contains sql injection markers like ;, --, /*, etc.
  const isSqliThreat = /[\/;]|--|\/\*/.test(token);
  const isValidFormat = /^[a-zA-Z0-9\-_]+$/.test(token);

  if (isSqliThreat || !isValidFormat) {
    console.error('🚫 SECURITY ALERT: Suspicious token format detected (Possible SQLi or XSS attempt). Request aborted.');
    return {
      success: false,
      error: 'Invalid payment token format. Payment aborted for security reasons.'
    };
  }

  // Simulate 90% success rate
  const isSuccessful = Math.random() < 0.9;

  if (isSuccessful) {
    const transactionId = `tx_${Math.random().toString(36).substring(2, 15).toUpperCase()}`;
    return {
      success: true,
      transactionId
    };
  } else {
    return {
      success: false,
      error: 'Declined by banking gateway. Please verify card details and retry.'
    };
  }
}
