/**
 * Password Reset Email Delivery Abstraction for LorrySetu.
 * Supports configured webhook/custom providers without pretending an email
 * was delivered when no provider is configured, and never logs reset tokens.
 */

function maskRecipient(email) {
  const clean = String(email || '').trim().toLowerCase();
  const atIdx = clean.indexOf('@');
  if (atIdx <= 1) return '***';
  return `${clean.slice(0, 2)}***${clean.slice(atIdx)}`;
}

export function resolveEmailConfig(env = process.env) {
  const provider = String(env?.EMAIL_PROVIDER || '')
    .trim()
    .toLowerCase();
  const from = String(env?.EMAIL_FROM || '').trim();
  const webhookUrl = String(env?.EMAIL_WEBHOOK_URL || '').trim();
  const webhookApiKey = String(env?.EMAIL_WEBHOOK_API_KEY || '').trim();
  const appBaseUrl = String(env?.APP_BASE_URL || 'http://127.0.0.1:5173')
    .trim()
    .replace(/\/+$/, '');

  const webhookConfigured = provider === 'webhook' && Boolean(webhookUrl && from);

  return {
    provider: webhookConfigured ? 'webhook' : null,
    configured: webhookConfigured,
    from,
    webhookUrl,
    webhookApiKey,
    appBaseUrl,
  };
}

export function createEmailService(env = process.env, customTransport = null) {
  if (customTransport && typeof customTransport.sendPasswordResetEmail === 'function') {
    return {
      isConfigured: () =>
        typeof customTransport.isConfigured === 'function'
          ? Boolean(customTransport.isConfigured())
          : true,
      getAppBaseUrl: () =>
        typeof customTransport.getAppBaseUrl === 'function'
          ? customTransport.getAppBaseUrl()
          : resolveEmailConfig(env).appBaseUrl,
      sendPasswordResetEmail: (payload) =>
        customTransport.sendPasswordResetEmail(payload),
    };
  }

  const config = resolveEmailConfig(env);

  return {
    isConfigured() {
      return config.configured;
    },

    getAppBaseUrl() {
      return config.appBaseUrl;
    },

    async sendPasswordResetEmail({ to, fullName, resetUrl, expiresInMinutes }) {
      if (!config.configured) {
        return {
          delivered: false,
          provider: null,
          reason: 'Email delivery provider is not configured.',
        };
      }

      if (config.provider === 'webhook') {
        const headers = {
          'Content-Type': 'application/json',
        };
        if (config.webhookApiKey) {
          headers.Authorization = `Bearer ${config.webhookApiKey}`;
        }

        const response = await fetch(config.webhookUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            from: config.from,
            to,
            subject: 'LorrySetu Password Reset Request',
            text: `Hello ${fullName || 'LorrySetu User'},\n\nUse the following link within ${expiresInMinutes} minutes to reset your password:\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
          }),
        });

        if (!response.ok) {
          throw new Error(
            `Email webhook delivery failed with status ${response.status} for ${maskRecipient(to)}.`
          );
        }

        return {
          delivered: true,
          provider: 'webhook',
        };
      }

      return {
        delivered: false,
        provider: null,
        reason: 'Unsupported email provider configuration.',
      };
    },
  };
}
