
import { getMatches } from "../services/discoveryService.js";

export async function matchController(req, res, next) {
  try {
    const matches = await getMatches();

    res.status(200).json({
      success: true,
      count: matches.length,
      matches,
    });
  } catch (error) {
    next(error);
  }
}
