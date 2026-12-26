import { query } from '../config/db.js';
export async function apply(req,res){
 const jobId=Number(req.params.jobId);if(!jobId)return res.status(400).json({message:'Invalid job ID.'});
 const jobs=await query("SELECT id FROM jobs WHERE id=? AND status='open'",[jobId]);if(!jobs.length)return res.status(404).json({message:'This vacancy is no longer available.'});
 const worker=await query('SELECT id FROM workers WHERE user_id=?',[req.user.id]);if(!worker.length)return res.status(403).json({message:'Only worker accounts can apply.'});
 await query('INSERT INTO applications(job_id,worker_id,cover_note) VALUES(?,?,?)',[jobId,worker[0].id,String(req.body.cover_note||'').slice(0,1500)]);
 res.status(201).json({message:'Application submitted successfully.'});
}
export async function myApplications(req,res){
 const rows=await query(`SELECT a.id,a.status,a.cover_note,a.created_at,j.title,j.location,j.job_type,j.salary_min,j.salary_max,u.name employer_name FROM applications a JOIN workers w ON w.id=a.worker_id JOIN jobs j ON j.id=a.job_id JOIN employers e ON e.id=j.employer_id JOIN users u ON u.id=e.user_id WHERE w.user_id=? ORDER BY a.created_at DESC`,[req.user.id]);res.json({applications:rows});
}
export async function employerApplications(req,res){
 const rows=await query(`SELECT a.id,a.status,a.cover_note,a.created_at,j.title,w.full_name,w.location,w.skills,w.experience_years,u.email FROM applications a JOIN jobs j ON j.id=a.job_id JOIN employers e ON e.id=j.employer_id JOIN workers w ON w.id=a.worker_id JOIN users u ON u.id=w.user_id WHERE e.user_id=? ORDER BY a.created_at DESC`,[req.user.id]);res.json({applications:rows.map(a=>({...a,skills:(typeof a.skills === 'string' ? JSON.parse(a.skills||'[]') : (a.skills||[]))}))});
}
export async function updateApplication(req,res){
 const status=req.body.status;if(!['reviewing','shortlisted','rejected','hired'].includes(status))return res.status(400).json({message:'Invalid application status.'});
 const r=await query(`UPDATE applications a JOIN jobs j ON j.id=a.job_id JOIN employers e ON e.id=j.employer_id SET a.status=? WHERE a.id=? AND e.user_id=?`,[status,req.params.id,req.user.id]);
 if(!r.affectedRows)return res.status(404).json({message:'Application not found.'});res.json({message:'Application status updated.'});
}
