import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, ratingsTable, menuItemsTable } from "@workspace/db";
import {
  ListMenuItemRatingsResponse,
  ListMenuItemRatingsParams,
  CreateRatingBody,
  CreateRatingResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/menu-items/:id/ratings", async (req, res): Promise<void> => {
  const params = ListMenuItemRatingsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const ratings = await db
    .select()
    .from(ratingsTable)
    .where(eq(ratingsTable.menuItemId, params.data.id))
    .orderBy(ratingsTable.createdAt);

  res.json(
    ListMenuItemRatingsResponse.parse(
      ratings.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
    ),
  );
});

router.post("/ratings", async (req, res): Promise<void> => {
  const parsed = CreateRatingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Verify menu item exists
  const [item] = await db
    .select({ id: menuItemsTable.id })
    .from(menuItemsTable)
    .where(eq(menuItemsTable.id, parsed.data.menuItemId));

  if (!item) {
    res.status(404).json({ error: "Menu item not found" });
    return;
  }

  const [rating] = await db.insert(ratingsTable).values(parsed.data).returning();

  res.status(201).json(CreateRatingResponse.parse({ ...rating, createdAt: rating.createdAt.toISOString() }));
});

export default router;
