import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './src/config/env.js';
import { pool } from './src/config/db.js';
import routes from './src/routes/index.js';
import { notFound,errorHandler } from './src/middleware/errors.js';
const app=express();
app.use(helmet());
app.use(cors({origin:config.frontendUrl.split(',').map(s=>s.trim()),credentials:false}));
app.use(express.json({limit:'1mb'}));
app.use('/api/auth',rateLimit({windowMs:15*60*1000,limit:100,standardHeaders:true,legacyHeaders:false}));
app.use('/api',routes);
app.use(notFound);app.use(errorHandler);
const server=app.listen(config.port,()=>console.log(`RuralLink API running at http://localhost:${config.port}/api`));
async function shutdown(){server.close();await pool.end();process.exit(0);}
process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);
