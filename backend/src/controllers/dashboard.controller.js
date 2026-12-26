import { query } from '../config/db.js';
export async function dashboard(req,res){
 const role=req.user.role;
 if(role==='admin'){
  const [u,j,a,w]=await Promise.all([query('SELECT COUNT(*) n FROM users'),query('SELECT COUNT(*) n FROM jobs WHERE status="open"'),query('SELECT COUNT(*) n FROM applications'),query('SELECT COUNT(*) n FROM workers')]);
  const regions=await query('SELECT COALESCE(NULLIF(district,""),"Not specified") district,COUNT(*) workers FROM workers GROUP BY district ORDER BY workers DESC LIMIT 8');
  return res.json({role,stats:{users:u[0].n,openJobs:j[0].n,applications:a[0].n,workers:w[0].n},regions});
 }
 if(role==='employer'){
  const [j,a]=await Promise.all([query('SELECT COUNT(*) n FROM jobs j JOIN employers e ON e.id=j.employer_id WHERE e.user_id=?',[req.user.id]),query('SELECT COUNT(*) n FROM applications a JOIN jobs j ON j.id=a.job_id JOIN employers e ON e.id=j.employer_id WHERE e.user_id=?',[req.user.id])]);
  return res.json({role,stats:{jobs:j[0].n,applications:a[0].n}});
 }
 const [jobs,apps,profile]=await Promise.all([query('SELECT COUNT(*) n FROM jobs WHERE status="open"'),query('SELECT COUNT(*) n FROM applications a JOIN workers w ON w.id=a.worker_id WHERE w.user_id=?',[req.user.id]),query('SELECT availability,location FROM workers WHERE user_id=?',[req.user.id])]);
 res.json({role,stats:{openJobs:jobs[0].n,applications:apps[0].n,profileComplete:profile.length && profile[0].location?100:35},profile:profile[0]||{}});
}
