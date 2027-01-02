// The same daily cleanup runs before rollout and after the beta has ended.
export async function purgeBetaFeedback(db: Required<CloudflareEnv>["CWS_AUTH_DB"], now: number, enabled: boolean) {
  const { results } = await db.prepare(
    "SELECT name FROM sqlite_master WHERE type='table' AND name IN ('beta_feedback', 'beta_feedback_invites')"
  ).all<{ name: string }>();
  const tables = new Set(results.map((row: { name: string }) => row.name));
  const cleanup = [];
  if (tables.has("beta_feedback")) {
    cleanup.push(db.prepare("DELETE FROM beta_feedback WHERE received_at <= ?").bind(now - 89 * 86_400_000));
  }
  if (tables.has("beta_feedback_invites")) {
    cleanup.push(enabled
      ? db.prepare("DELETE FROM beta_feedback_invites WHERE expires_at <= ?").bind(now)
      : db.prepare("DELETE FROM beta_feedback_invites"));
  }
  if (cleanup.length) await db.batch(cleanup);
}
