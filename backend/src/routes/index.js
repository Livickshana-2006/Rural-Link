import { getWorkerSkillGaps } from '../controllers/skillGap.controller.js';
import {
  createLearningPaths,
  listLearningPaths,
  updateLearningModule
} from '../controllers/learningPath.controller.js';
import { Router } from 'express';
import { register,login,me } from '../controllers/auth.controller.js';
import { authenticate,allowRoles } from '../middleware/auth.js';
import * as worker from '../controllers/worker.controller.js';
import * as job from '../controllers/job.controller.js';
import * as app from '../controllers/application.controller.js';
import { dashboard } from '../controllers/dashboard.controller.js';
import { syncBatch } from '../controllers/offline.controller.js';
const router=Router();
router.get('/health',(req,res)=>res.json({status:'ok',service:'RuralLink API'}));
router.post('/auth/register',register);router.post('/auth/login',login);router.get('/auth/me',authenticate,me);
router.get('/dashboard',authenticate,dashboard);
router.get('/workers/me',authenticate,allowRoles('worker'),worker.getProfile);
router.put('/workers/me',authenticate,allowRoles('worker'),worker.updateProfile);
router.get('/workers',authenticate,allowRoles('admin','employer'),worker.listWorkers);
router.get('/workers/recommendations',authenticate,allowRoles('worker'),worker.recommendations);
router.get('/workers/me/skill-gaps',authenticate,allowRoles('worker'),getWorkerSkillGaps);
router.post(
  '/workers/me/learning-paths/generate',
  authenticate,
  allowRoles('worker'),
  createLearningPaths
);
router.get(
  '/workers/me/learning-paths',
  authenticate,
  allowRoles('worker'),
  listLearningPaths
);
router.patch(
  '/workers/me/learning-modules/:moduleId/progress',
  authenticate,
  allowRoles('worker'),
  updateLearningModule
);
router.get('/jobs',job.listJobs);
router.post('/jobs',authenticate,allowRoles('employer'),job.createJob);
router.get('/jobs/mine',authenticate,allowRoles('employer'),job.myJobs);
router.put('/jobs/:id',authenticate,allowRoles('employer'),job.updateJob);
router.delete('/jobs/:id',authenticate,allowRoles('employer'),job.deleteJob);
router.post('/jobs/:jobId/apply',authenticate,allowRoles('worker'),app.apply);
router.get('/applications/mine',authenticate,allowRoles('worker'),app.myApplications);
router.get('/applications/employer',authenticate,allowRoles('employer'),app.employerApplications);
router.patch('/applications/:id',authenticate,allowRoles('employer'),app.updateApplication);
router.post('/offline/sync',authenticate,allowRoles('admin'),syncBatch);
router.get('/intelligence/skill-gaps',authenticate,allowRoles('admin'),async(req,res)=>{
 const rows=await (await import('../config/db.js')).query(`SELECT skill,COUNT(*) demand_count FROM (SELECT TRIM(BOTH '"' FROM jt.skill) skill FROM jobs j JOIN JSON_TABLE(j.skills,'$[*]' COLUMNS(skill VARCHAR(80) PATH '$')) jt WHERE j.status='open') x GROUP BY skill ORDER BY demand_count DESC LIMIT 15`);
 const supply=await (await import('../config/db.js')).query(`SELECT skill,COUNT(*) supply_count FROM (SELECT TRIM(BOTH '"' FROM jt.skill) skill FROM workers w JOIN JSON_TABLE(w.skills,'$[*]' COLUMNS(skill VARCHAR(80) PATH '$')) jt) x GROUP BY skill`);
 const map=new Map(supply.map(s=>[s.skill,s.supply_count]));
 res.json({gaps:rows.map(r=>({...r,supply_count:map.get(r.skill)||0,gap:Math.max(0,r.demand_count-(map.get(r.skill)||0))}))});
});
export default router;
