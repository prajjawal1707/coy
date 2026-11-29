
import { swipeSchema } from "../validators/swipeValidator.js";
import { recordSwipe } from "../services/discoveryService.js";

export async function swipeController(req, res, next) {
  try {
    const validation = swipeSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid swipe request",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const { toUserId, action } = validation.data;

    const result = await recordSwipe(toUserId, action);

    return res.status(200).json({
      success: true,
      message: result.matched
        ? "It's a match!"
        : "Swipe recorded successfully",
      matched: result.matched,
      matchId: result.matchId,
    });
  } catch (error) {
    next(error);
  }
}
