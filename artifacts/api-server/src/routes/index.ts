import { Router, type IRouter } from "express";
import healthRouter from "./health";
import categoriesRouter from "./categories";
import menuItemsRouter from "./menu-items";
import ratingsRouter from "./ratings";
import ordersRouter from "./orders";
import checkoutRouter from "./checkout";

const router: IRouter = Router();

router.use(healthRouter);
router.use(categoriesRouter);
router.use(menuItemsRouter);
router.use(ratingsRouter);
router.use(ordersRouter);
router.use(checkoutRouter);

export default router;
