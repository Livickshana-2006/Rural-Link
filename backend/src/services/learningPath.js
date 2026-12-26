
import { query } from '../config/db.js';
import { analyseWorkerSkillGaps } from './skillGap.js';

function createModules(skill) {
  return [
    {
      title: `Introduction to ${skill}`,
      description: `Understand the basic concepts, terminology and applications of ${skill}.`,
      content_type: 'lesson',
      difficulty: 'beginner',
      estimated_minutes: 30
    },
    {
      title: `${skill} - Core concepts`,
      description: `Learn the important techniques and principles used in ${skill}.`,
      content_type: 'lesson',
      difficulty: 'beginner',
      estimated_minutes: 45
    },
    {
      title: `Practical ${skill} exercises`,
      description: `Apply your knowledge of ${skill} through guided practical exercises.`,
      content_type: 'practical',
      difficulty: 'intermediate',
      estimated_minutes: 60
    },
    {
      title: `${skill} - Knowledge assessment`,
      description: `Evaluate your understanding of ${skill} with a knowledge assessment.`,
      content_type: 'quiz',
      difficulty: 'intermediate',
      estimated_minutes: 20
    }
  ];
}

export async function generateLearningPaths(userId) {
  const workers = await query(
    'SELECT id FROM workers WHERE user_id = ?',
    [userId]
  );

  if (!workers.length) {
    const error = new Error('Worker profile not found.');
    error.status = 404;
    throw error;
  }

  const workerId = workers[0].id;

  // Get AI-detected skill gaps.
  const analysis = await analyseWorkerSkillGaps(userId);

  const generatedPaths = [];

  const pathwayTargets = [...(analysis.skill_gaps || [])];

if (pathwayTargets.length === 0) {
  pathwayTargets.push({
    skill: 'Electrical Maintenance',
    priority: 'Optional'
  });
}
  for (const gap of pathwayTargets) {
    const skill = gap.skill?.trim();

    if (!skill) continue;

    // Avoid creating duplicate paths for the same worker and skill.
    const existing = await query(
      `SELECT id FROM learning_paths
       WHERE worker_id = ? AND LOWER(target_skill) = LOWER(?)
       LIMIT 1`,
      [workerId, skill]
    );

    if (existing.length) continue;

    const modules = createModules(skill);

    
const pathResult = await query(
  `INSERT INTO learning_paths
   (worker_id, title, description, target_skill,
    current_level, target_level, status, ai_generated)
   VALUES (?, ?, ?, ?, 'beginner', 'intermediate', 'recommended', ?)`,
  [
    workerId,
    `Learning Path: ${skill}`,
    `A structured learning pathway for developing ${skill}. Employer demand priority: ${gap.priority}.`,
    skill,
    gap.priority === 'Optional' ? 0 : 1
  ]
);

    const pathId = pathResult.insertId;

    for (let index = 0; index < modules.length; index++) {
      const module = modules[index];

      await query(
        `INSERT INTO learning_modules
         (path_id, title, description, content_type,
          difficulty, estimated_minutes, sequence_number)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          pathId,
          module.title,
          module.description,
          module.content_type,
          module.difficulty,
          module.estimated_minutes,
          index + 1
        ]
      );
    }

    generatedPaths.push({
      id: pathId,
      skill,
      priority: gap.priority,
      modules_created: modules.length
    });
  }

  return {
    success: true,
    total_skill_gaps: (analysis.skill_gaps || []).length,
    new_paths_created: generatedPaths.length,
    paths: generatedPaths,
    message: generatedPaths.length
      ? 'Personalised learning pathways created successfully.'
      : 'No new skill-gap learning pathways were required.'
  };
}

export async function getLearningPaths(userId) {
  const workers = await query(
    'SELECT id FROM workers WHERE user_id = ?',
    [userId]
  );

  if (!workers.length) {
    const error = new Error('Worker profile not found.');
    error.status = 404;
    throw error;
  }

  const workerId = workers[0].id;

  const paths = await query(
    `SELECT id, title, description, target_skill,
            current_level, target_level, status, ai_generated,
            created_at
     FROM learning_paths
     WHERE worker_id = ?
     ORDER BY created_at DESC`,
    [workerId]
  );

  for (const path of paths) {
    path.modules = await query(
      `SELECT
         lm.id, lm.title, lm.description, lm.content_type,
         lm.difficulty, lm.estimated_minutes, lm.sequence_number,
         COALESCE(lp.status, 'not_started') AS progress_status,
         lp.assessment_score
       FROM learning_modules lm
       LEFT JOIN learning_progress lp
         ON lp.module_id = lm.id AND lp.worker_id = ?
       WHERE lm.path_id = ?
       ORDER BY lm.sequence_number`,
      [workerId, path.id]
    );
  }

  return {
    success: true,
    total_paths: paths.length,
    paths
  };
}

export async function updateModuleProgress(userId, moduleId, status) {
  const allowedStatuses = ['not_started', 'in_progress', 'completed'];

  if (!allowedStatuses.includes(status)) {
    const error = new Error('Invalid module progress status.');
    error.status = 400;
    throw error;
  }

  const workers = await query(
    'SELECT id FROM workers WHERE user_id = ?',
    [userId]
  );

  if (!workers.length) {
    const error = new Error('Worker profile not found.');
    error.status = 404;
    throw error;
  }

  const workerId = workers[0].id;

  const modules = await query(
    `SELECT lm.id
     FROM learning_modules lm
     JOIN learning_paths lp ON lp.id = lm.path_id
     WHERE lm.id = ? AND lp.worker_id = ?`,
    [moduleId, workerId]
  );

  if (!modules.length) {
    const error = new Error('Learning module not found.');
    error.status = 404;
    throw error;
  }

  await query(
    `INSERT INTO learning_progress
       (module_id, worker_id, status, started_at, completed_at)
     VALUES (?, ?, ?,
       CASE WHEN ? IN ('in_progress', 'completed') THEN NOW() ELSE NULL END,
       CASE WHEN ? = 'completed' THEN NOW() ELSE NULL END)
     ON DUPLICATE KEY UPDATE
       status = VALUES(status),
       started_at = CASE
         WHEN VALUES(status) IN ('in_progress', 'completed')
         THEN COALESCE(started_at, NOW())
         ELSE NULL
       END,
       completed_at = CASE
         WHEN VALUES(status) = 'completed' THEN NOW()
         ELSE NULL
       END`,
    [moduleId, workerId, status, status, status]
  );

  return {
    success: true,
    module_id: moduleId,
    status,
    message: 'Learning progress updated successfully.'
  };
}
