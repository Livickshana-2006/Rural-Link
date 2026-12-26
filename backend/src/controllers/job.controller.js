import { z } from 'zod/v3';
import { query } from '../config/db.js';
const schema=z.object({title:z.string().trim().min(3).max(150),description:z.string().trim().min(20).max(5000),location:z.string().trim().min(2).max(180),district:z.string().max(120).optional().default(''),job_type:z.enum(['Full-time','Part-time','Contract','Daily wage','Apprenticeship']).default('Full-time'),salary_min:z.coerce.number().min(0).optional().default(0),salary_max:z.coerce.number().min(0).optional().default(0),min_experience:z.coerce.number().min(0).max(50).optional().default(0),education:z.string().max(100).optional().default('Any'),skills:z.array(z.string().trim().min(1).max(60)).max(25).default([]),vacancies:z.coerce.number().int().min(1).max(10000).default(1)});
export async function listJobs(req,res){
 const page=Math.max(1,Number(req.query.page)||1),limit=Math.min(50,Math.max(1,Number(req.query.limit)||10)),offset=(page-1)*limit;
 const search=`%${String(req.query.search||'').slice(0,80)}%`; const location=`%${String(req.query.location||'').slice(0,80)}%`;
 const rows=await query(`SELECT j.*,u.name employer_name FROM jobs j JOIN employers e ON e.id=j.employer_id
JOIN users u ON u.id=e.user_id WHERE j.status='open' AND (j.title LIKE ? OR j.description LIKE ? OR j.skills LIKE ?) AND j.location LIKE ? ORDER BY j.created_at DESC LIMIT ? OFFSET ?`,[search,search,search,location,limit,offset]);
 const count=await query(`SELECT COUNT(*) total FROM jobs WHERE status='open' AND (title LIKE ? OR description LIKE ? OR skills LIKE ?) AND location LIKE ?`,[search,search,search,location]);
 res.json({jobs:rows.map(j=>({...j,skills:(typeof j.skills === 'string' ? JSON.parse(j.skills||'[]') : (j.skills||[]))})),pagination:{page,limit,total:count[0].total,pages:Math.ceil(count[0].total/limit)}});
}
export async function createJob(req,res){
 const p=schema.safeParse(req.body); if(!p.success)return res.status(400).json({message:p.error.issues[0].message});
 const d=p.data; if(d.salary_max && d.salary_min>d.salary_max)return res.status(400).json({message:'Maximum salary must be greater than or equal to minimum salary.'});
 const emp=await query('SELECT id FROM employers WHERE user_id=?',[req.user.id]); if(!emp.length)return res.status(403).json({message:'Employer profile required.'});
 const r=await query(`INSERT INTO jobs(employer_id,title,description,location,district,job_type,salary_min,salary_max,min_experience,education,skills,vacancies) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`,[emp[0].id,d.title,d.description,d.location,d.district,d.job_type,d.salary_min,d.salary_max,d.min_experience,d.education,JSON.stringify(d.skills),d.vacancies]);
 res.status(201).json({message:'Vacancy published.',id:r.insertId});
}
export async function updateJob(req,res){
 const p=schema.partial().safeParse(req.body);if(!p.success)return res.status(400).json({message:p.error.issues[0].message});
 const own=await query('SELECT j.id FROM jobs j JOIN employers e ON e.id=j.employer_id WHERE j.id=? AND e.user_id=?',[req.params.id,req.user.id]);
 if(!own.length)return res.status(404).json({message:'Vacancy not found or not owned by this employer.'});
 const keys=Object.keys(p.data);if(!keys.length)return res.json({message:'No changes supplied.'});
 const vals=keys.map(k=>k==='skills'?JSON.stringify(p.data[k]):p.data[k]);
 await query(`UPDATE jobs SET ${keys.map(k=>`${k}=?`).join(',')},updated_at=NOW() WHERE id=?`,[...vals,req.params.id]);res.json({message:'Vacancy updated.'});
}
export async function deleteJob(req,res){
 const r=await query('DELETE j FROM jobs j JOIN employers e ON e.id=j.employer_id WHERE j.id=? AND e.user_id=?',[req.params.id,req.user.id]);
 if(!r.affectedRows)return res.status(404).json({message:'Vacancy not found or not owned by this employer.'});res.json({message:'Vacancy removed.'});
}
export async function myJobs(req,res){
 const rows=await query('SELECT j.*,(SELECT COUNT(*) FROM applications a WHERE a.job_id=j.id) applicants FROM jobs j JOIN employers e ON e.id=j.employer_id WHERE e.user_id=? ORDER BY j.created_at DESC',[req.user.id]);
 res.json({jobs:rows.map(j=>({...j,skills:(typeof j.skills === 'string' ? JSON.parse(j.skills||'[]') : (j.skills||[]))}))});
}

