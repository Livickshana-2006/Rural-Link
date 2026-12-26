import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
dotenv.config();
const required=['DB_HOST','DB_USER','DB_NAME'];
for(const k of required) if(!process.env[k]) throw new Error(`Missing ${k}. Create backend/.env from .env.example.`);
const dbName=process.env.DB_NAME;
if(!/^[a-zA-Z0-9_]+$/.test(dbName)) throw new Error('DB_NAME may contain only letters, numbers and underscores.');
let connection;
try{
 connection=await mysql.createConnection({host:process.env.DB_HOST,port:Number(process.env.DB_PORT||3306),user:process.env.DB_USER,password:process.env.DB_PASSWORD||'',multipleStatements:true});
 await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
 await connection.query(`USE \`${dbName}\``);
 const here=path.dirname(fileURLToPath(import.meta.url));
 const schema=await fs.readFile(path.resolve(here,'schema.sql'),'utf8');
 await connection.query(schema);
 const adminEmail=process.env.ADMIN_EMAIL||'admin@rurallink.local';
 const adminName=process.env.ADMIN_NAME||'RuralLink Administrator';
 const adminPassword=process.env.ADMIN_PASSWORD||'ChangeMe123!';
 const [existing]=await connection.execute('SELECT id FROM users WHERE email=?',[adminEmail]);
 if(!existing.length){
  const hash=await bcrypt.hash(adminPassword,12);
  await connection.execute('INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,"admin")',[adminName,adminEmail,hash]);
  console.log(`Default administrator created: ${adminEmail}`);
 }else console.log(`Administrator already exists: ${adminEmail} (existing password unchanged)`);
 console.log(`Database "${dbName}" and tables initialized safely. Existing records were not dropped.`);
 console.log('IMPORTANT: Change ADMIN_PASSWORD in backend/.env before sharing or deploying this project.');
}catch(err){
 console.error('\\nDatabase initialization failed.');
 if(err.code==='ECONNREFUSED') console.error('MySQL refused the connection. Check that MySQL Server is running and DB_HOST/DB_PORT are correct.');
 else if(err.code==='ER_ACCESS_DENIED_ERROR') console.error('MySQL access denied. Check DB_USER and DB_PASSWORD in backend/.env.');
 else console.error(err.message);
 process.exitCode=1;
}finally{if(connection)await connection.end();}
