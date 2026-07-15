import { Router, type IRouter } from "express";
import { eq, avg, count, and, sql } from "drizzle-orm";
import { db, menuItemsTable, categoriesTable, ratingsTable } from "@workspace/db";
import {
  ListMenuItemsResponse,
  GetMenuItemResponse,
  GetMenuItemParams,
  ListMenuItemsQueryParams,
  GetMenuSummaryResponse,
  GetFeaturedItemsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const buildMenuItemQuery = async (filter?: { categoryId?: number; featured?: boolean }) => {
  const ratingSubquery = db
    .select({
      menuItemId: ratingsTable.menuItemId,
      averageRating: avg(ratingsTable.stars).as("average_rating"),
      ratingCount: count(ratingsTable.id).as("rating_count"),
    })
    .from(ratingsTable)
    .groupBy(ratingsTable.menuItemId)
    .as("ratings_agg");

  const conditions = [];
  if (filter?.categoryId !== undefined) {
    conditions.push(eq(menuItemsTable.categoryId, filter.categoryId));
  }
  if (filter?.featured === true) {
    conditions.push(eq(menuItemsTable.isFeatured, true));
  }

  const rows = await db
    .select({
      id: menuItemsTable.id,
      name: menuItemsTable.name,
      description: menuItemsTable.description,
      price: menuItemsTable.price,
      imageUrl: menuItemsTable.imageUrl,
      categoryId: menuItemsTable.categoryId,
      categoryName: categoriesTable.name,
      isFeatured: menuItemsTable.isFeatured,
      isAvailable: menuItemsTable.isAvailable,
      allergens: menuItemsTable.allergens,
      minOrderQty: menuItemsTable.minOrderQty,
      averageRating: ratingSubquery.averageRating,
      ratingCount: ratingSubquery.ratingCount,
    })
    .from(menuItemsTable)
    .leftJoin(categoriesTable, eq(menuItemsTable.categoryId, categoriesTable.id))
    .leftJoin(ratingSubquery, eq(menuItemsTable.id, ratingSubquery.menuItemId))
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  return rows.map((r) => ({
    ...r,
    price: parseFloat(r.price as string),
    averageRating: r.averageRating != null ? parseFloat(r.averageRating as string) : null,
    ratingCount: Number(r.ratingCount ?? 0),
  }));
};

router.get("/menu-items", async (req, res): Promise<void> => {
  const parsed = ListMenuItemsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const items = await buildMenuItemQuery(parsed.data);
  res.json(ListMenuItemsResponse.parse(items));
});

router.get("/menu-items/:id", async (req, res): Promise<void> => {
  const params = GetMenuItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const ratingSubquery = db
    .select({
      menuItemId: ratingsTable.menuItemId,
      averageRating: avg(ratingsTable.stars).as("average_rating"),
      ratingCount: count(ratingsTable.id).as("rating_count"),
    })
    .from(ratingsTable)
    .groupBy(ratingsTable.menuItemId)
    .as("ratings_agg");

  const [row] = await db
    .select({
      id: menuItemsTable.id,
      name: menuItemsTable.name,
      description: menuItemsTable.description,
      price: menuItemsTable.price,
      imageUrl: menuItemsTable.imageUrl,
      categoryId: menuItemsTable.categoryId,
      categoryName: categoriesTable.name,
      isFeatured: menuItemsTable.isFeatured,
      isAvailable: menuItemsTable.isAvailable,
      allergens: menuItemsTable.allergens,
      minOrderQty: menuItemsTable.minOrderQty,
      averageRating: ratingSubquery.averageRating,
      ratingCount: ratingSubquery.ratingCount,
    })
    .from(menuItemsTable)
    .leftJoin(categoriesTable, eq(menuItemsTable.categoryId, categoriesTable.id))
    .leftJoin(ratingSubquery, eq(menuItemsTable.id, ratingSubquery.menuItemId))
    .where(eq(menuItemsTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Menu item not found" });
    return;
  }

  res.json(
    GetMenuItemResponse.parse({
      ...row,
      price: parseFloat(row.price as string),
      averageRating: row.averageRating != null ? parseFloat(row.averageRating as string) : null,
      ratingCount: Number(row.ratingCount ?? 0),
    }),
  );
});

router.get("/menu/summary", async (req, res): Promise<void> => {
  const rows = await db
    .select({
      id: categoriesTable.id,
      name: categoriesTable.name,
      slug: categoriesTable.slug,
      imageUrl: categoriesTable.imageUrl,
      itemCount: count(menuItemsTable.id),
      averageRating: avg(ratingsTable.stars),
    })
    .from(categoriesTable)
    .leftJoin(menuItemsTable, eq(categoriesTable.id, menuItemsTable.categoryId))
    .leftJoin(ratingsTable, eq(menuItemsTable.id, ratingsTable.menuItemId))
    .groupBy(categoriesTable.id, categoriesTable.name, categoriesTable.slug, categoriesTable.imageUrl);

  res.json(
    GetMenuSummaryResponse.parse(
      rows.map((r) => ({
        ...r,
        itemCount: Number(r.itemCount),
        averageRating: r.averageRating != null ? parseFloat(r.averageRating as string) : null,
      })),
    ),
  );
});

router.get("/menu/featured", async (req, res): Promise<void> => {
  const items = await buildMenuItemQuery({ featured: true });
  res.json(GetFeaturedItemsResponse.parse(items));
});

export default router;
