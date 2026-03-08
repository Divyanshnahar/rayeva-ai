export default function ArchitecturePage() {
  return (
    <div style={{ padding: "40px 48px", maxWidth: "920px" }}>
      <div className="animate-fade-up" style={{ marginBottom: "40px" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "4px 12px",
            borderRadius: "100px",
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            marginBottom: "12px",
          }}
        >
          <span style={{ fontSize: "10px", color: "var(--text-muted)", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: "600" }}>
            Modules 3 & 4 — Architecture Design
          </span>
        </div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "40px", fontWeight: "600", lineHeight: 1.1, marginBottom: "8px" }}>
          System Architecture
        </h1>
        <p style={{ color: "var(--text-muted)", maxWidth: "580px" }}>
          Detailed architecture design for Impact Reporting and WhatsApp Support Bot — covering data flow, AI prompts, business logic, and database schema.
        </p>
      </div>

      {/* Module 3 */}
      <section className="animate-fade-up animation-delay-100" style={{ marginBottom: "48px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
          <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "var(--accent-dim)", border: "1px solid rgba(79,194,79,0.2)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent)", fontWeight: "700", fontSize: "14px" }}>3</div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "28px", fontWeight: "600" }}>AI Impact Reporting</h2>
        </div>

        <ArchCard title="Problem Statement">
          <p style={{ color: "var(--text-muted)", lineHeight: 1.7 }}>
            Customers and businesses need transparent environmental impact data for every order.
            The system must estimate plastic saved, carbon avoided, and local sourcing benefits
            from structured order data — then present it in a human-readable impact statement.
          </p>
        </ArchCard>

        <ArchCard title="Data Flow">
          <FlowDiagram steps={[
            { label: "Order Completed", icon: "📦", desc: "Webhook triggers impact calculation" },
            { label: "Fetch Order Items", icon: "🗄", desc: "Query products table for material data" },
            { label: "Business Logic", icon: "⚙️", desc: "Calculate plastic & CO₂ estimates" },
            { label: "AI Narrative", icon: "🤖", desc: "Claude generates impact statement" },
            { label: "Store & Display", icon: "📊", desc: "Saved to impact_reports table" },
          ]} />
        </ArchCard>

        <ArchCard title="Business Logic (Non-AI)">
          <CodeBlock code={`// Impact calculation — deterministic, no AI needed
function calculateImpact(orderItems: OrderItem[]): ImpactData {
  let plasticGrams = 0;
  let localItems = 0;

  for (const item of orderItems) {
    const product = await db.getProduct(item.product_id);
    // Each eco item replaces one plastic equivalent
    plasticGrams += product.plastic_weight_grams * item.quantity;
    if (product.sourced_within_km <= 200) localItems += item.quantity;
  }

  const plasticKg = plasticGrams / 1000;
  const co2AvoidedKg = plasticKg * 6; // 6kg CO₂ per kg plastic

  return { plastic_saved_kg: plasticKg, co2_avoided_kg: co2AvoidedKg, local_items: localItems };
}`} />
        </ArchCard>

        <ArchCard title="AI Prompt Design">
          <CodeBlock code={`SYSTEM:
You are a sustainability report writer for Rayeva.
Given impact data, write a clear, inspiring 2-3 sentence summary.
Be specific with numbers. Focus on positive environmental outcomes.
Return ONLY the summary string, no JSON wrapper.

USER:
plastic_saved_kg: 3.2
co2_avoided_kg: 19.2
local_items: 450
order_id: ORD-2024-001

Write the impact statement.`} />
        </ArchCard>

        <ArchCard title="Database Schema">
          <CodeBlock code={`CREATE TABLE impact_reports (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id        TEXT NOT NULL UNIQUE,
  plastic_saved_kg REAL NOT NULL,
  co2_avoided_kg  REAL NOT NULL,
  local_items     INTEGER NOT NULL DEFAULT 0,
  statement       TEXT NOT NULL,          -- AI-generated narrative
  raw_data        TEXT NOT NULL,          -- JSON of source order items
  created_at      TEXT DEFAULT (datetime('now'))
);`} />
        </ArchCard>

        <ArchCard title="API Endpoint">
          <CodeBlock code={`POST /api/impact
Body: { order_id: string }

Response:
{
  "success": true,
  "data": {
    "plastic_saved_kg": 3.2,
    "co2_avoided_kg": 19.2,
    "local_items": 450,
    "statement": "Your order prevented 3.2kg of plastic waste...",
    "order_id": "ORD-2024-001"
  }
}`} />
        </ArchCard>
      </section>

      {/* Module 4 */}
      <section className="animate-fade-up animation-delay-200">
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
          <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "var(--earth-dim)", border: "1px solid rgba(217,127,58,0.2)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--earth)", fontWeight: "700", fontSize: "14px" }}>4</div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "28px", fontWeight: "600" }}>WhatsApp Support Bot</h2>
        </div>

        <ArchCard title="Problem Statement">
          <p style={{ color: "var(--text-muted)", lineHeight: 1.7 }}>
            Customers ask questions via WhatsApp about order status, returns, and product sustainability.
            The bot must handle routine queries automatically, query live order data from the database,
            and escalate complex issues to human agents with context preserved.
          </p>
        </ArchCard>

        <ArchCard title="Architecture Overview">
          <FlowDiagram steps={[
            { label: "WhatsApp Message", icon: "💬", desc: "Via Twilio / Meta Cloud API webhook" },
            { label: "Intent Classifier", icon: "🧠", desc: "AI classifies: order_status | returns | escalate | general" },
            { label: "Route Handler", icon: "🔀", desc: "Business logic routes to correct handler" },
            { label: "Response Generator", icon: "🤖", desc: "AI crafts natural language reply" },
            { label: "Send + Log", icon: "📝", desc: "Reply via WhatsApp API, log conversation" },
          ]} />
        </ArchCard>

        <ArchCard title="Intent Classification Prompt">
          <CodeBlock code={`SYSTEM:
Classify the user's WhatsApp message into exactly one intent.
Return ONLY valid JSON with shape: { "intent": string, "entities": object }

Intents:
- "order_status"   → user asks about order, tracking, delivery
- "return_policy"  → user asks about returns, refunds, exchange
- "escalate"       → user is angry, demands refund NOW, mentions legal action
- "sustainability" → questions about product eco credentials
- "general"        → anything else

USER: "Where is my order #1234? It's been 5 days!"

EXPECTED OUTPUT:
{ "intent": "order_status", "entities": { "order_id": "1234" } }`} />
        </ArchCard>

        <ArchCard title="Order Status Handler">
          <CodeBlock code={`// Business logic — not AI
async function handleOrderStatus(orderId: string): Promise<string> {
  const order = await db.getOrder(orderId);
  
  if (!order) {
    return \`Sorry, I couldn't find order #\${orderId}. 
Please check the order number and try again.\`;
  }
  
  // Structured DB query feeds into template
  return \`Your order #\${orderId} (\${order.items_summary}) is currently 
\${order.status}. \${order.tracking_url 
    ? \`Track here: \${order.tracking_url}\` 
    : \`Expected delivery: \${order.estimated_delivery}\`}\`;
}`} />
        </ArchCard>

        <ArchCard title="Escalation Logic">
          <CodeBlock code={`// Escalation: flag + notify human agent
async function handleEscalation(userId: string, message: string) {
  // 1. Mark conversation as high priority
  await db.updateConversation(userId, { priority: 'HIGH', status: 'ESCALATED' });
  
  // 2. Notify agent via Slack / email
  await notifyAgent({
    user_id: userId,
    trigger_message: message,
    conversation_history: await db.getConversation(userId, { limit: 10 }),
  });
  
  // 3. Auto-reply
  return "I've escalated your issue to our support team. " +
    "A human agent will contact you within 2 hours. " +
    "Your case ID is #" + generateCaseId();
}`} />
        </ArchCard>

        <ArchCard title="Database Schema">
          <CodeBlock code={`CREATE TABLE support_conversations (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  whatsapp_number TEXT NOT NULL,
  session_id      TEXT NOT NULL,
  intent          TEXT,
  user_message    TEXT NOT NULL,
  ai_response     TEXT NOT NULL,
  priority        TEXT DEFAULT 'NORMAL',  -- NORMAL | HIGH
  status          TEXT DEFAULT 'OPEN',    -- OPEN | RESOLVED | ESCALATED
  created_at      TEXT DEFAULT (datetime('now'))
);

CREATE TABLE escalations (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_id INTEGER REFERENCES support_conversations(id),
  case_id         TEXT NOT NULL UNIQUE,
  assigned_agent  TEXT,
  resolved_at     TEXT,
  created_at      TEXT DEFAULT (datetime('now'))
);`} />
        </ArchCard>

        <ArchCard title="Tech Stack">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            {[
              { layer: "Webhook Provider", tech: "Twilio or Meta WhatsApp Cloud API" },
              { layer: "Backend", tech: "Next.js API Routes (serverless)" },
              { layer: "AI", tech: "Gemini 1.5 Flash for intent classification + replies" },
              { layer: "Database", tech: "Neon PostgreSQL (serverless)" },
              { layer: "Notifications", tech: "Slack Webhooks / SendGrid email" },
              { layer: "Session State", tech: "Redis (for multi-turn context)" },
            ].map(({ layer, tech }) => (
              <div key={layer} style={{ padding: "12px", borderRadius: "8px", background: "var(--bg)", border: "1px solid var(--border)" }}>
                <div style={{ fontSize: "10px", color: "var(--text-dim)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "4px" }}>{layer}</div>
                <div style={{ fontSize: "13px", color: "var(--text)", fontFamily: "var(--font-mono)" }}>{tech}</div>
              </div>
            ))}
          </div>
        </ArchCard>
      </section>
    </div>
  );
}

function ArchCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card" style={{ padding: "20px 24px", marginBottom: "16px" }}>
      <h3 style={{ fontFamily: "var(--font-display)", fontSize: "16px", fontWeight: "600", marginBottom: "14px", color: "var(--text-muted)" }}>
        {title}
      </h3>
      {children}
    </div>
  );
}

function FlowDiagram({ steps }: { steps: Array<{ label: string; icon: string; desc: string }> }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: "0", overflowX: "auto" }}>
      {steps.map((step, i) => (
        <div key={i} style={{ display: "flex", alignItems: "flex-start" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: "130px" }}>
            <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "var(--bg)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", marginBottom: "8px" }}>
              {step.icon}
            </div>
            <div style={{ fontSize: "12px", fontWeight: "600", textAlign: "center", marginBottom: "4px" }}>{step.label}</div>
            <div style={{ fontSize: "10px", color: "var(--text-dim)", textAlign: "center", maxWidth: "110px" }}>{step.desc}</div>
          </div>
          {i < steps.length - 1 && (
            <div style={{ alignSelf: "flex-start", marginTop: "18px", padding: "0 4px", color: "var(--text-dim)", fontSize: "16px" }}>→</div>
          )}
        </div>
      ))}
    </div>
  );
}

function CodeBlock({ code }: { code: string }) {
  return (
    <pre style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px", color: "var(--accent)", background: "var(--bg)", padding: "16px", borderRadius: "8px", border: "1px solid var(--border)", overflow: "auto", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
      {code}
    </pre>
  );
}
