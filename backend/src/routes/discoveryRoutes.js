
import { Router } from "express";

import { feedController } from "../controllers/feedController.js";
import { swipeController } from "../controllers/swipeController.js";
import { matchController } from "../controllers/matchController.js";

const router = Router();

router.get("/feed", feedController);
router.post("/swipe", swipeController);
router.get("/matches", matchController);

export default router;
