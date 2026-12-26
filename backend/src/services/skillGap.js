
import { query } from '../config/db.js';
import { config } from '../config/env.js';

function parseSkills(value) {
  if (Array.isArray(value)) return value;

  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
}

export async function analyseWorkerSkillGaps(userId) {
  // Get the worker's existing skills.
  const workers = await query(
    'SELECT skills FROM workers WHERE user_id = ?',
    [userId]
  );

  if (!workers.length) {
    const error = new Error('Worker profile not found.');
    error.status = 404;
    throw error;
  }

  const workerSkills = parseSkills(workers[0].skills);

  // Get skills from all currently open vacancies.
  const jobs = await query(
    "SELECT skills FROM jobs WHERE status = 'open'"
  );

  const vacancies = jobs
    .map(job => parseSkills(job.skills))
    .filter(skills => skills.length > 0);

  // Send the worker profile and vacancy requirements to Python AI.
  const response = await fetch(
    `${config.aiServiceUrl}/skill-gap`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        worker_skills: workerSkills,
        vacancies
      }),
      signal: AbortSignal.timeout(10000)
    }
  );

  if (!response.ok) {
    throw new Error(
      `AI skill-gap service returned HTTP ${response.status}.`
    );
  }

  const result = await response.json();

  return {
    ...result,
    total_vacancies_in_database: jobs.length
  };
}
