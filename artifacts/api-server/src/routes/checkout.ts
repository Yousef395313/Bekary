import { Router } from "express";

const STREAM_PAY_BASE = "https://stream-app-service.streampay.sa";

interface CartItem {
  menuItemId: number;
  name: string;
  price: number;
  quantity: number;
}

interface CheckoutBody {
  items: CartItem[];
  successUrl: string;
  failureUrl: string;
}

function isValidUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

function validateBody(body: unknown): { data: CheckoutBody } | { error: string } {
  if (!body || typeof body !== "object") {
    return { error: "Request body must be a JSON object." };
  }
  const b = body as Record<string, unknown>;

  if (!Array.isArray(b.items) || b.items.length === 0) {
    return { error: "items must be a non-empty array." };
  }

  for (const item of b.items as unknown[]) {
    if (!item || typeof item !== "object") return { error: "Each item must be an object." };
    const i = item as Record<string, unknown>;
    if (typeof i.menuItemId !== "number") return { error: "item.menuItemId must be a number." };
    if (typeof i.name !== "string" || !i.name) return { error: "item.name must be a non-empty string." };
    if (typeof i.price !== "number" || i.price <= 0) return { error: "item.price must be a positive number." };
    if (typeof i.quantity !== "number" || !Number.isInteger(i.quantity) || i.quantity < 1) {
      return { error: "item.quantity must be a positive integer." };
    }
  }

  if (!isValidUrl(b.successUrl)) return { error: "successUrl must be a valid URL." };
  if (!isValidUrl(b.failureUrl)) return { error: "failureUrl must be a valid URL." };

  return { data: b as unknown as CheckoutBody };
}

const router = Router();

router.post("/checkout", async (req, res) => {
  const apiKey = process.env.STREAM_PAY_API_KEY;
  if (!apiKey) {
    return res
      .status(503)
      .json({ error: "Payment service is not configured. Please add STREAM_PAY_API_KEY." });
  }

  const validation = validateBody(req.body);
  if ("error" in validation) {
    return res.status(400).json({ error: validation.error });
  }

  const { items, successUrl, failureUrl } = validation.data;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "x-api-key": apiKey,
  };

  // Create a Stream Pay product for each distinct cart item
  const linkItems: { product_id: string; quantity: number }[] = [];

  for (const item of items) {
    let productRes: Response;
    try {
      productRes = await fetch(`${STREAM_PAY_BASE}/api/v2/products`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: item.name,
          price: {
            currency: "SAR",
            amount: item.price.toFixed(2),
            is_price_inclusive_of_vat: true,
          },
        }),
      });
    } catch (err) {
      console.error("Stream Pay network error (product):", err);
      return res.status(502).json({ error: "Unable to reach payment service. Please try again." });
    }

    if (!productRes.ok) {
      const body = await productRes.text();
      console.error(`Stream Pay product creation failed (${productRes.status}):`, body);
      return res.status(502).json({ error: "Failed to create payment product." });
    }

    const product = (await productRes.json()) as { id: string };
    linkItems.push({ product_id: product.id, quantity: item.quantity });
  }

  // Create a single-use payment link containing all products
  let linkRes: Response;
  try {
    linkRes = await fetch(`${STREAM_PAY_BASE}/api/v2/payment_links`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        name: "Kanz Bakery Order",
        items: linkItems,
        max_number_of_payments: 1,
        success_redirect_url: successUrl,
        failure_redirect_url: failureUrl,
      }),
    });
  } catch (err) {
    console.error("Stream Pay network error (payment link):", err);
    return res.status(502).json({ error: "Unable to reach payment service. Please try again." });
  }

  if (!linkRes.ok) {
    const body = await linkRes.text();
    console.error(`Stream Pay payment link creation failed (${linkRes.status}):`, body);
    return res.status(502).json({ error: "Failed to create payment link." });
  }

  const link = (await linkRes.json()) as { url: string };
  return res.json({ checkoutUrl: link.url });
});

export default router;
