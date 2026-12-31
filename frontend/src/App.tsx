import { useState } from 'react';

interface ReviewResult {
  status: 'PASS' | 'NEEDS_WORK' | 'BLOCKED';
  summary: string;
  metCriteria: string[];
  missedCriteria: string[];
  risks: string[];
}

const SAMPLE_TICKET = `Title: Add Promo Code Discount Endpoint
Acceptance Criteria:
1. Apply 15% discount for valid promo codes.
2. Reject expired promo codes with a 400 Bad Request.
3. Require a minimum basket total of £20.00 before applying a discount.`;

const SAMPLE_DIFF = `@@ -12,6 +12,11 @@ public class CheckoutService
+    public decimal ApplyPromo(decimal basketTotal, PromoCode code)
+    {
+        // TODO: check expiry later
+        return basketTotal * 0.85m;
+    }`;

export default function App() {
  const [ticketText, setTicketText] = useState(SAMPLE_TICKET);
  const [gitDiff, setGitDiff] = useState(SAMPLE_DIFF);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleReview = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      // Update port 5000 if your dotnet run terminal prints a different HTTP port
      const res = await fetch('http://localhost:5200/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketText, gitDiff }),
      });

      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data: ReviewResult = await res.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Failed to connect to backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 1100, margin: '2rem auto', fontFamily: 'system-ui, sans-serif', padding: '0 1rem' }}>
      <h1>AI PR & Spec Alignment Checker</h1>
      <p style={{ color: '#555' }}>Compare ticket acceptance criteria against your code diff before opening a PR.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
        {/* Left Column: Inputs */}
        <div>
          <label style={{ fontWeight: 600, display: 'block', marginBottom: 6 }}>Ticket / Acceptance Criteria</label>
          <textarea
            rows={8}
            value={ticketText}
            onChange={(e) => setTicketText(e.target.value)}
            style={{ width: '100%', padding: 10, fontFamily: 'monospace', marginBottom: '1rem' }}
          />

          <label style={{ fontWeight: 600, display: 'block', marginBottom: 6 }}>Git Diff</label>
          <textarea
            rows={10}
            value={gitDiff}
            onChange={(e) => setGitDiff(e.target.value)}
            style={{ width: '100%', padding: 10, fontFamily: 'monospace', marginBottom: '1rem' }}
          />

          <button
            onClick={handleReview}
            disabled={loading}
            style={{ padding: '10px 20px', fontSize: 16, fontWeight: 600, cursor: 'pointer' }}
          >
            {loading ? 'Analysing Diff...' : 'Run Pre-Flight Check'}
          </button>
        </div>

        {/* Right Column: Scorecard */}
        <div style={{ background: '#f8f9fa', padding: '1.25rem', borderRadius: 8, border: '1px solid #ddd' }}>
          <h3>Review Scorecard</h3>
          {error && <p style={{ color: 'crimson' }}>{error}</p>}
          {!result && !loading && <p style={{ color: '#777' }}>Click "Run Pre-Flight Check" to analyse the diff.</p>}

          {result && (
            <div>
              <div style={{ marginBottom: '1rem' }}>
                <strong>Status: </strong>
                <span style={{
                  padding: '3px 8px',
                  borderRadius: 4,
                  background: result.status === 'PASS' ? '#d4edda' : '#f8d7da',
                  color: result.status === 'PASS' ? '#155724' : '#721c24',
                  fontWeight: 700
                }}>
                  {result.status}
                </span>
              </div>
              <p>{result.summary}</p>

              <h4>✅ Met Criteria</h4>
              <ul>{result.metCriteria.map((item, i) => <li key={i}>{item}</li>)}</ul>

              <h4>❌ Missed Criteria</h4>
              <ul>{result.missedCriteria.map((item, i) => <li key={i}>{item}</li>)}</ul>

              <h4>⚠️ Risks & Edge Cases</h4>
              <ul>{result.risks.map((item, i) => <li key={i}>{item}</li>)}</ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
