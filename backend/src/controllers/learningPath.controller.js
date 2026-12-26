import {
  generateLearningPaths,
  getLearningPaths,
  updateModuleProgress
} from '../services/learningPath.js';

export async function createLearningPaths(req, res, next) {
  try {
    const result = await generateLearningPaths(req.user.id);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function listLearningPaths(req, res, next) {
  try {
    const result = await getLearningPaths(req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function updateLearningModule(req, res, next) {
  try {
    const moduleId = Number(req.params.moduleId);
    const { status } = req.body;

    if (!Number.isSafeInteger(moduleId) || moduleId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid module ID.'
      });
    }

    const result = await updateModuleProgress(
      req.user.id,
      moduleId,
      status
    );

    res.json(result);
  } catch (error) {
    next(error);
  }
}