import { z } from 'zod/v3';
import { query } from '../config/db.js';
import { recommendationsForWorker } from '../services/matching.js';
const schema=z.object({full_name:z.string().trim().max(120).optional(),phone:z.string().trim().max(30).optional(),village:z.string().trim().max(120).optional(),district:z.string().trim().max(120).optional(),state:z.string().trim().max(120).optional(),location:z.string().trim().max(180).optional(),education:z.string().max(100).optional(),skills:z.array(z.string().trim().min(1).max(60)).max(30).optional(),experience_years:z.coerce.number().min(0).max(60).optional(),availability:z.enum(['available','employed','seeking_part_time']).optional(),preferred_work:z.string().max(120).optional(),languages:z.array(z.string().max(40)).max(10).optional()});
export async function getProfile(req,res){
 const rows=await query('SELECT w.*,u.name,u.email,u.phone account_phone FROM workers w JOIN users u ON u.id=w.user_id WHERE w.user_id=?',[req.user.id]);
 if(!rows.length) return res.status(404).json({message:'Worker profile not found.'});
 const w=rows[0]; for(const k of ['skills','languages']) w[k] = typeof w[k] === 'string' ? JSON.parse(w[k]||'[]') : (w[k]||[]); res.json({profile:w});
}
export async function updateProfile(req,res){
 const p=schema.safeParse(req.body); if(!p.success) return res.status(400).json({message:p.error.issues[0].message});
 const d=p.data, fields=['full_name','phone','village','district','state','location','education','skills','experience_years','availability','preferred_work','languages'];
 const vals=fields.map(k=>['skills','languages'].includes(k)?JSON.stringify(d[k]||[]):(d[k]??null));
 await query(`UPDATE workers SET ${fields.map(k=>`${k}=?`).join(',')},updated_at=NOW() WHERE user_id=?`,[...vals,req.user.id]);
 if(d.full_name || d.phone) await query('UPDATE users SET name=COALESCE(?,name),phone=COALESCE(?,phone) WHERE id=?',[d.full_name||null,d.phone||null,req.user.id]);
 res.json({message:'Worker profile updated.'});
}
export async function listWorkers(req,res){
 const page=Math.max(1,Number(req.query.page)||1), limit=Math.min(50,Math.max(1,Number(req.query.limit)||10)), offset=(page-1)*limit;
 const search=`%${String(req.query.search||'').slice(0,80)}%`;
 const rows=await query(`SELECT w.id,w.user_id,w.full_name,w.village,w.district,w.state,w.location,w.education,w.skills,w.experience_years,w.availability,u.email FROM workers w JOIN users u ON u.id=w.user_id WHERE (w.full_name LIKE ? OR w.location LIKE ? OR w.skills LIKE ?) ORDER BY w.updated_at DESC LIMIT ? OFFSET ?`,[search,search,search,limit,offset]);
 const count=await query('SELECT COUNT(*) total FROM workers w WHERE w.full_name LIKE ? OR w.location LIKE ? OR w.skills LIKE ?',[search,search,search]);
 res.json({workers:rows.map(w=>({...w,skills:(typeof w.skills === 'string' ? (typeof w.skills === 'string' ? JSON.parse(w.skills||'[]') : (w.skills||[])) : (w.skills||[]))})),pagination:{page,limit,total:count[0].total,pages:Math.ceil(count[0].total/limit)}});
}
export async function recommendations(req,res){res.json({recommendations:await recommendationsForWorker(req.user.id)});}

