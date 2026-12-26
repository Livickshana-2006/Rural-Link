import { query } from '../config/db.js';
import { z } from 'zod/v3';
const batch=z.object({records:z.array(z.object({client_id:z.string().min(1).max(100),name:z.string().min(2).max(100),phone:z.string().max(30).optional().default(''),village:z.string().max(120).optional().default(''),district:z.string().max(120).optional().default(''),skills:z.array(z.string().max(60)).max(25).default([])})).max(100)});
export async function syncBatch(req,res){
 const p=batch.safeParse(req.body);if(!p.success)return res.status(400).json({message:p.error.issues[0].message});
 const results=[];
 for(const r of p.data.records){
  const exists=await query('SELECT id FROM offline_sync_records WHERE client_id=?',[r.client_id]);
  if(exists.length){results.push({client_id:r.client_id,status:'already_synced'});continue;}
  const email=`terminal_${Buffer.from(r.client_id).toString('hex').slice(0,24)}@offline.rurallink.local`;
  const hash='$2a$10$abcdefghijklmnopqrstuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu';
  const user=await query('INSERT INTO users(name,email,password_hash,role,phone) VALUES(?,?,?,"worker",?)',[r.name,email,hash,r.phone]);
  await query('INSERT INTO workers(user_id,full_name,phone,village,district,location,skills,availability) VALUES(?,?,?,?,?,?,?,"available")',[user.insertId,r.name,r.phone,r.village,r.district,r.district,JSON.stringify(r.skills)]);
  await query('INSERT INTO offline_sync_records(client_id,user_id,synced_by) VALUES(?,?,?)',[r.client_id,user.insertId,req.user.id]);
  results.push({client_id:r.client_id,status:'created',worker_id:user.insertId});
 }
 res.json({message:'Offline batch processed.',results});
}

