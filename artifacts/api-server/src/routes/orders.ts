import { Router, type IRouter } from "express";
import { db, ordersTable } from "@workspace/db";
import {
  CreateOrderBody,
  CreateOrderResponse,
  ListOrdersResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [order] = await db
    .insert(ordersTable)
    .values({
      type: parsed.data.type,
      customerName: parsed.data.customerName,
      customerEmail: parsed.data.customerEmail,
      customerPhone: parsed.data.customerPhone,
      eventDate: parsed.data.eventDate,
      eventAddress: parsed.data.eventAddress ?? null,
      guestCount: parsed.data.guestCount ?? null,
      specialRequests: parsed.data.specialRequests ?? null,
      items: parsed.data.items,
      status: "pending",
    })
    .returning();

  res.status(201).json(
    CreateOrderResponse.parse({
      ...order,
      createdAt: order.createdAt.toISOString(),
      items: order.items as Array<{ menuItemId: number; quantity: number; notes?: string }>,
    }),
  );
});

router.get("/orders", async (_req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable).orderBy(ordersTable.createdAt);
  res.json(
    ListOrdersResponse.parse(
      orders.map((o) => ({
        ...o,
        createdAt: o.createdAt.toISOString(),
        items: o.items as Array<{ menuItemId: number; quantity: number; notes?: string }>,
      })),
    ),
  );
});

export default router;
