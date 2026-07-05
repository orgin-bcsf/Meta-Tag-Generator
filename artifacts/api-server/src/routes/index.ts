import { Router, type IRouter } from "express";
import healthRouter from "./health";
import captionsRouter from "./captions";
import thumbnailsRouter from "./thumbnails";
import transcribeRouter from "./transcribe";
import stripeRouter from "./stripe";
import configRouter from "./config";

const router: IRouter = Router();

router.use(healthRouter);
router.use(captionsRouter);
router.use(thumbnailsRouter);
router.use(transcribeRouter);
router.use(stripeRouter);
router.use(configRouter);

export default router;
