import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod/v3';
import { query } from '../config/db.js';
import { config } from '../config/env.js';
const registerSchema = z.object({
  name:z.string().trim().min(2).max(100), email:z.string().email().max(190),
  password:z.string().min(8).max(72), role:z.enum(['worker','employer']),
  phone:z.string().trim().max(30).optional().default('')
});
function tokenFor(user) { return jwt.sign({id:user.id,name:user.name,email:user.email,role:user.role},config.jwtSecret,{expiresIn:config.jwtExpiresIn}); }
export async function register(req,res) {
  const parsed=registerSchema.safeParse(req.body);
  if(!parsed.success) return res.status(400).json({message:parsed.error.issues[0].message});
  const {name,email,password,role,phone}=parsed.data;
  const hash=await bcrypt.hash(password,12);
  const result=await query('INSERT INTO users(name,email,password_hash,role,phone) VALUES(?,?,?,?,?)',[name,email.toLowerCase(),hash,role,phone]);
  if(role==='worker') await query('INSERT INTO workers(user_id) VALUES(?)',[result.insertId]);
  if(role==='employer') await query('INSERT INTO employers(user_id,organization_name) VALUES(?,?)',[result.insertId,name]);
  const user={id:result.insertId,name,email:email.toLowerCase(),role};
  res.status(201).json({token:tokenFor(user),user});
}
export async function login(req,res) {
  const email=String(req.body.email||'').toLowerCase().trim(), password=String(req.body.password||'');
  if(!email || !password) return res.status(400).json({message:'Email and password are required.'});
  const rows=await query('SELECT id,name,email,password_hash,role FROM users WHERE email=? AND is_active=1',[email]);
  if(!rows.length || !(await bcrypt.compare(password,rows[0].password_hash))) return res.status(401).json({message:'Invalid email or password.'});
  const {password_hash,...user}=rows[0]; res.json({token:tokenFor(user),user});
}
export async function me(req,res) {
  const rows=await query('SELECT id,name,email,role,phone,created_at FROM users WHERE id=?',[req.user.id]);
  if(!rows.length) return res.status(404).json({message:'Account not found.'});
  res.json({user:rows[0]});
}

