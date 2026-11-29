
import { getFeed } from "../services/discoveryService.js";

export async function feedController(req, res, next) {
  try {
    const profiles = await getFeed();

    res.status(200).json({
      success: true,
      count: profiles.length,
      profiles,
    });
  } catch (error) {
    next(error);
  }
}
