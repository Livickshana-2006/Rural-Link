
import { query } from '../config/db.js';

// Safely convert MySQL JSON values into arrays.
function toArray(value) {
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

function normalize(value) {
  return String(value || '').trim().toLowerCase();
}

// Compare education levels without assuming every qualification
// has the same naming convention.
const educationLevels = {
  'below 10th': 1,
  '10th': 2,
  'sslc': 2,
  '12th': 3,
  'hsc': 3,
  'diploma': 4,
  'iti': 4,
  'undergraduate': 5,
  'degree': 5,
  'graduate': 5,
  'bachelor': 5,
  'postgraduate': 6,
  'master': 6
};

function educationLevel(value) {
  const text = normalize(value);

  for (const [name, level] of Object.entries(educationLevels)) {
    if (text.includes(name)) return level;
  }

  return null;
}

export function scoreJob(worker, job) {
  const workerSkills = toArray(worker.skills).map(normalize);
  const jobSkills = toArray(job.skills).map(normalize);

  const uniqueJobSkills = [...new Set(jobSkills)].filter(Boolean);
  const workerSkillSet = new Set(workerSkills.filter(Boolean));

  const skillMatches = uniqueJobSkills.filter(skill =>
    workerSkillSet.has(skill)
  );

  const missingSkills = uniqueJobSkills.filter(skill =>
    !workerSkillSet.has(skill)
  );

  // 1. Skill compatibility: 40 points.
  const skillScore = uniqueJobSkills.length
    ? (skillMatches.length / uniqueJobSkills.length) * 40
    : 20;

  // 2. Location compatibility: 25 points.
  const workerDistrict = normalize(worker.district);
  const jobDistrict = normalize(job.district);
  const workerVillage = normalize(worker.village);
  const jobLocation = normalize(job.location);
  const workerLocation = normalize(worker.location);

  let locationScore = 8;
  let locationReason = 'Location information is incomplete.';

  if (workerVillage && jobLocation === workerVillage) {
    locationScore = 25;
    locationReason = 'Job location matches your village.';
  } else if (workerLocation && jobLocation === workerLocation) {
    locationScore = 25;
    locationReason = 'Job location matches your preferred location.';
  } else if (workerDistrict && jobDistrict &&
             workerDistrict === jobDistrict) {
    locationScore = 20;
    locationReason = 'Job is in your district.';
  } else if (workerDistrict && jobDistrict) {
    locationScore = 8;
    locationReason = 'Job is outside your district.';
  } else {
    locationScore = 12;
    locationReason = 'Location compatibility needs confirmation.';
  }

  // 3. Experience compatibility: 15 points.
  const experience = Number(worker.experience_years || 0);
  const requiredExperience = Number(job.min_experience || 0);

  let experienceScore = 0;
  let experienceReason = '';

  if (experience >= requiredExperience) {
    experienceScore = 15;
    experienceReason = 'You meet the experience requirement.';
  } else if (requiredExperience > 0) {
    experienceScore = Math.max(
      0,
      15 * (experience / requiredExperience)
    );
    experienceReason = 'Additional experience may be required.';
  } else {
    experienceScore = 15;
    experienceReason = 'No prior experience is required.';
  }

  // 4. Education compatibility: 10 points.
  const requiredEducation = normalize(job.education);
  const workerEducation = normalize(worker.education);

  let educationScore = 0;
  let educationReason = '';

  if (!requiredEducation || requiredEducation === 'any') {
    educationScore = 10;
    educationReason = 'No specific education requirement.';
  } else if (requiredEducation === workerEducation) {
    educationScore = 10;
    educationReason = 'Your education matches the requirement.';
  } else {
    const workerLevel = educationLevel(worker.education);
    const requiredLevel = educationLevel(job.education);

    if (workerLevel !== null && requiredLevel !== null &&
        workerLevel >= requiredLevel) {
      educationScore = 10;
      educationReason = 'Your qualification meets the required level.';
    } else {
      educationScore = 0;
      educationReason = 'Education eligibility needs verification.';
    }
  }

  // 5. Availability and job preference: 10 points.
  let availabilityScore = 0;
  let availabilityReason = '';

  if (worker.availability === 'available') {
    availabilityScore += 5;
    availabilityReason = 'You are available for work.';
  } else if (worker.availability === 'seeking_part_time' &&
             job.job_type === 'Part-time') {
    availabilityScore += 5;
    availabilityReason = 'Job matches your part-time availability.';
  } else if (worker.availability === 'employed') {
    availabilityReason = 'You are currently marked as employed.';
  } else {
    availabilityReason = 'Availability compatibility is limited.';
  }

  const preferredWork = normalize(worker.preferred_work);
  const jobType = normalize(job.job_type);

  if (preferredWork && preferredWork === jobType) {
    availabilityScore += 5;
  } else if (!preferredWork) {
    availabilityScore += 2;
  }

  const score = Math.min(
    100,
    Math.round(
      skillScore +
      locationScore +
      experienceScore +
      educationScore +
      availabilityScore
    )
  );

  const reasons = [
    locationReason,
    experienceReason,
    educationReason,
    availabilityReason
  ];

  if (skillMatches.length) {
    reasons.unshift(
      `You match ${skillMatches.length} of ${uniqueJobSkills.length} required skills.`
    );
  } else if (uniqueJobSkills.length) {
    reasons.unshift('Your listed skills do not yet match the required skills.');
  }

  return {
    score,
    skillMatches,
    missingSkills,
    scoreBreakdown: {
      skills: Math.round(skillScore),
      location: Math.round(locationScore),
      experience: Math.round(experienceScore),
      education: Math.round(educationScore),
      availability: Math.round(availabilityScore)
    },
    reasons
  };
}

export async function recommendationsForWorker(workerId) {
  const workers = await query(
    'SELECT * FROM workers WHERE user_id = ?',
    [workerId]
  );

  if (!workers.length) return [];

  const worker = workers[0];

  worker.skills = toArray(worker.skills);
  worker.languages = toArray(worker.languages);

  // Exclude vacancies for which this worker has already applied.
  // employer_name must come through employers.user_id, not jobs.employer_id.
  const jobs = await query(
    `SELECT
       j.*,
       u.name AS employer_name
     FROM jobs j
     JOIN employers e ON e.id = j.employer_id
     JOIN users u ON u.id = e.user_id
     WHERE j.status = 'open'
       AND NOT EXISTS (
         SELECT 1
         FROM applications a
         WHERE a.job_id = j.id
           AND a.worker_id = ?
       )
     ORDER BY j.created_at DESC`,
    [worker.id]
  );

  return jobs
    .map(job => ({
      ...job,
      skills: toArray(job.skills)
    }))
    .map(job => ({
      ...job,
      ...scoreJob(worker, job)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 30);
}
