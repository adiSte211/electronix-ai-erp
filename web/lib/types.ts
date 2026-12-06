/** Trimmed DTOs sent to the admin screens (only what each screen needs). Dates are ISO strings. */
export type Customer = { id: string; customerId: string; name: string; email: string; phone: string; company: string; city: string; created: string };
export type Lead = { id: string; leadId: string; name: string; email: string; phone: string; company: string; product: string; source: string; status: string; marketingConsent: boolean; created: string };
export type Order = { id: string; orderId: string; customerId: string; productId: string; productName: string; quantity: number; amount: number; status: string; created: string };
export type Invoice = {
  id: string;
  invoiceNumber: number;
  customerId: string;
  customerName: string;
  orderId: string;
  docType: string;
  amount: number;
  vatAmount: number;
  total: number;
  status: string;
  issueDate: string;
  pdfUrl: string;
  errorMessage: string;
  created: string;
};
export type Product = { id: string; productId: string; name: string; category: string; price: number; description: string; inStock: boolean };
export type Task = { id: string; title: string; status: string; dueDate: string; priority: string; relatedId: string; notes: string };
