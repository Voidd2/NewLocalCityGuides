interface CloudflareEnv {
  CWS_AUTH_DB?: D1Database;
  CWS_AUTH_RATE_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> };
}
