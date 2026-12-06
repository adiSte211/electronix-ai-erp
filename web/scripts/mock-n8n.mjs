// Local stand-in for the n8n WF13 webhook (verification only; never imported by app code).
// Usage: MOCK_SECRET=... node scripts/mock-n8n.mjs [port]
import http from "node:http";

const port = Number(process.argv[2] ?? 5678);
const secret = process.env.MOCK_SECRET;
if (!secret) {
  console.error("MOCK_SECRET is required");
  process.exit(1);
}
const today = new Date().toISOString().slice(0, 10);
const month = today.slice(0, 7);
const day = (d) => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);

const db = {
  Customers: [
    { id: "rec1", CustomerId: "CUST-0001", Name: "דנה לוי", Email: "dana@example.com", Phone: "050-1234567", City: "תל אביב-יפו", Created: "2026-09-01T08:00:00.000Z" },
    { id: "rec2", CustomerId: "CUST-0002", Name: "יוסי כהן", Email: "yossi@example.com", Phone: "052-7654321", Company: "כהן ובניו", City: "חיפה", Created: "2026-09-10T08:00:00.000Z" },
  ],
  Leads: [
    { id: "recL1", LeadId: "LEAD-0001", Name: "נועה בר", Email: "noa@example.com", Phone: "053-1112222", Product: "שעון חכם עם מד דופק", Source: "דף נחיתה", Status: "חדש", Created: "2026-11-20T08:00:00.000Z" },
    { id: "recL2", LeadId: "LEAD-0002", Name: "איתי שמש", Email: "itai@example.com", Product: "אחר", Source: "הוזן ידנית", Status: "ענה", Created: "2026-11-10T08:00:00.000Z" },
  ],
  Orders: [{ id: "recO1", OrderId: "ORD-0001", CustomerId: "CUST-0001", ProductId: "PRD-001", ProductName: "אוזניות אלחוטיות עם סינון רעשים", Quantity: 2, Amount: 898, Status: "בטיפול", Created: "2026-11-15T08:00:00.000Z" }],
  Invoices: [
    { id: "recI1", InvoiceNumber: 1001, CustomerId: "CUST-0001", CustomerName: "דנה לוי", DocType: "חשבונית מס", Amount: 1000, VatAmount: 180, Total: 1180, Status: "הופק", IssueDate: `${month}-02`, PdfUrl: "https://drive.google.com/file/d/abc/view" },
    { id: "recI2", InvoiceNumber: 1002, CustomerId: "CUST-0002", CustomerName: "יוסי כהן", DocType: "חשבונית מס", Amount: 500, VatAmount: 90, Total: 590, Status: "שולם", IssueDate: `${month}-03` },
    { id: "recI3", InvoiceNumber: 1001, CustomerId: "CUST-0002", CustomerName: "יוסי כהן", DocType: "קבלה", Amount: 590, VatAmount: 0, Total: 590, Status: "שולם", IssueDate: `${month}-04` },
    { id: "recI4", InvoiceNumber: 1003, CustomerId: "CUST-0001", CustomerName: "דנה לוי", DocType: "חשבונית מס", Amount: 100, VatAmount: 18, Total: 118, Status: "שגיאה", IssueDate: `${month}-05`, ErrorMessage: "העלאה ל-Drive נכשלה" },
  ],
  Products: [
    { id: "recP1", ProductId: "PRD-001", Name: "אוזניות אלחוטיות עם סינון רעשים", Category: "אוזניות", Price: 449, InStock: true },
    { id: "recP4", ProductId: "PRD-004", Name: "שעון חכם עם מד דופק", Category: "שעונים חכמים", Price: 699, InStock: true },
    { id: "recP8", ProductId: "PRD-008", Name: "מצלמת אבטחה חכמה לבית", Category: "בית חכם", Price: 249 },
  ],
  Tasks: [
    { id: "recT1", Title: "לחזור לנועה", Status: "פתוחה", DueDate: today, Priority: "גבוהה", RelatedId: "LEAD-0001" },
    { id: "recT2", Title: "לבדוק חשבונית 1003", Status: "פתוחה", DueDate: day(-2), Priority: "גבוהה" },
  ],
};

http
  .createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      const send = (code, body) => {
        res.writeHead(code, { "Content-Type": "application/json" });
        res.end(JSON.stringify(body));
      };
      if (req.headers["x-electronix-key"] !== secret) return send(403, { message: "Authorization data is wrong!" });
      let req_;
      try {
        req_ = JSON.parse(raw || "{}");
      } catch {
        return send(400, { ok: false, error: "גוף לא תקין" });
      }
      const { action, table, payload } = req_;
      console.log(action, table ?? "");
      if (action === "list") return send(200, { ok: true, records: db[table] ?? [] });
      if (action === "chat") return send(200, { ok: true, reply: `הכנסות החודש: 1,770 ₪ (תשובת דמו לשאלה: ${payload.message})` });
      if (action === "create") {
        if (table === "Leads") {
          const dup = db.Leads.some((l) => l.Email === payload.Email);
          if (!dup) db.Leads.unshift({ id: `recL${Date.now()}`, LeadId: "LEAD-9999", Status: "חדש", Created: new Date().toISOString(), ...payload });
          return send(200, { ok: true, duplicate: dup, leadId: "LEAD-9999" });
        }
        if (table === "Invoices" && payload.Amount > 100000) return send(400, { ok: false, error: "הסכום חורג מהמותר" });
        const rec = { id: `rec${Date.now()}`, Created: new Date().toISOString(), ...payload };
        if (table === "Invoices") Object.assign(rec, { InvoiceNumber: 1004, Status: "בתור הפקה", VatAmount: Math.round(payload.Amount * 18) / 100, IssueDate: today });
        db[table].unshift(rec);
        console.log("  payload keys:", Object.keys(payload).join(","));
        return send(200, { ok: true, record: rec });
      }
      send(400, { ok: false, error: "פעולה לא מוכרת" });
    });
  })
  .listen(port, "127.0.0.1", () => console.log("mock n8n on 127.0.0.1:" + port));
