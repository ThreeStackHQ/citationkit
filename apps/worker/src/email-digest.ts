import { Resend } from 'resend'
import { db, users, prompts, scanResults, eq, and, gte } from '@citationkit/db'

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL ?? 'noreply@citationkit.threestack.io'

/**
 * SEC-005 FIX: HTML-escape user-supplied data before embedding in email HTML.
 * Prevents XSS if a prompt label or text contains HTML/script tags.
 */
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export async function sendWeeklyDigest(userId: string): Promise<void> {
  // Fetch user
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1)

  if (!user) {
    console.error(`[email-digest] User ${userId} not found`)
    return
  }

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

  // Fetch user's prompts
  const userPrompts = await db
    .select()
    .from(prompts)
    .where(and(eq(prompts.userId, userId), eq(prompts.isActive, true)))

  if (userPrompts.length === 0) {
    console.log(`[email-digest] No active prompts for user ${userId}, skipping`)
    return
  }

  const promptIds = userPrompts.map((p) => p.id)

  // Fetch scan results from last 7 days
  const results = await db
    .select()
    .from(scanResults)
    .where(
      and(
        gte(scanResults.scannedAt, sevenDaysAgo),
        // Filter by prompt IDs
        ...promptIds.map((id) => eq(scanResults.promptId, id))
      )
    )

  const totalScans = results.length
  const mentionedScans = results.filter((r) => r.brandMentioned).length
  const visibilityScore =
    totalScans > 0 ? Math.round((mentionedScans / totalScans) * 100) : 0

  const chatgptResults = results.filter((r) => r.engine === 'chatgpt')
  const perplexityResults = results.filter((r) => r.engine === 'perplexity')
  const chatgptScore =
    chatgptResults.length > 0
      ? Math.round((chatgptResults.filter((r) => r.brandMentioned).length / chatgptResults.length) * 100)
      : 0
  const perplexityScore =
    perplexityResults.length > 0
      ? Math.round((perplexityResults.filter((r) => r.brandMentioned).length / perplexityResults.length) * 100)
      : 0

  const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0d1117; color: #e6edf3; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
    .logo { color: #0d9488; font-size: 24px; font-weight: bold; margin-bottom: 24px; }
    .card { background: #161b22; border: 1px solid #30363d; border-radius: 12px; padding: 24px; margin-bottom: 16px; }
    .metric { display: inline-block; text-align: center; margin: 0 16px; }
    .metric-value { font-size: 36px; font-weight: bold; color: #0d9488; }
    .metric-label { font-size: 13px; color: #8b949e; margin-top: 4px; }
    .footer { color: #8b949e; font-size: 12px; margin-top: 32px; text-align: center; }
    h2 { color: #e6edf3; margin-bottom: 16px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">📍 CitationKit</div>
    <h2>Your Weekly Brand Visibility Report</h2>
    <p style="color:#8b949e">Here's how your brand performed in AI responses over the last 7 days.</p>

    <div class="card">
      <div style="text-align:center; padding: 16px 0">
        <div class="metric">
          <div class="metric-value">${visibilityScore}%</div>
          <div class="metric-label">Overall Visibility</div>
        </div>
        <div class="metric">
          <div class="metric-value">${totalScans}</div>
          <div class="metric-label">Total Scans</div>
        </div>
        <div class="metric">
          <div class="metric-value">${mentionedScans}</div>
          <div class="metric-label">Mentions</div>
        </div>
      </div>
    </div>

    <div class="card">
      <h2 style="font-size:16px; margin-bottom:12px">By Engine</h2>
      <div style="display:flex; justify-content:space-around">
        <div class="metric">
          <div class="metric-value" style="font-size:24px">${chatgptScore}%</div>
          <div class="metric-label">ChatGPT</div>
        </div>
        <div class="metric">
          <div class="metric-value" style="font-size:24px">${perplexityScore}%</div>
          <div class="metric-label">Perplexity</div>
        </div>
      </div>
    </div>

    <div class="card">
      <h2 style="font-size:16px; margin-bottom:12px">Active Prompts (${userPrompts.length})</h2>
      ${userPrompts
        .map(
          (p) => `
        <div style="padding: 8px 0; border-bottom: 1px solid #30363d; color:#8b949e; font-size:14px">
          ${p.label ? `<strong style="color:#e6edf3">${escapeHtml(p.label)}</strong> — ` : ''}${escapeHtml(p.text)}
        </div>
      `
        )
        .join('')}
    </div>

    <div style="text-align:center; margin-top:24px">
      <a href="${process.env.NEXT_PUBLIC_APP_URL ?? 'https://citationkit.threestack.io'}/dashboard"
         style="display:inline-block; background:#0d9488; color:white; padding:12px 24px; border-radius:8px; text-decoration:none; font-weight:600">
        View Full Dashboard →
      </a>
    </div>

    <div class="footer">
      <p>CitationKit — Track your brand visibility in AI responses</p>
      <p>You're receiving this because you have active prompts on CitationKit.</p>
    </div>
  </div>
</body>
</html>
`

  await resend.emails.send({
    from: FROM_EMAIL,
    to: user.email,
    subject: `Your Weekly Brand Visibility: ${visibilityScore}% — CitationKit`,
    html: emailHtml,
  })

  console.log(`[email-digest] Sent weekly digest to ${user.email} (visibility: ${visibilityScore}%)`)
}
