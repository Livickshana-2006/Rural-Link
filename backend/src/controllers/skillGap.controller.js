
import { analyseWorkerSkillGaps } from '../services/skillGap.js';

export async function getWorkerSkillGaps(req, res, next) {
  try {
    const result = await analyseWorkerSkillGaps(req.user.id);
    res.json({
      success: true,
      analysis: result
    });
  } catch (error) {
    next(error);
  }
}
