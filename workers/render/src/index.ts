import express from 'express';
import path from 'node:path';
import fs from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const execFileAsync=promisify(execFile);
import {Worker} from 'bullmq';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderMedia} from '@remotion/renderer';
const storage=path.resolve(process.env.STORAGE_DIR||'../../storage');
const redisUrl=new URL(process.env.REDIS_URL||'redis://localhost:6379');
const connection={host:redisUrl.hostname,port:Number(redisUrl.port||6379),...(redisUrl.password?{password:decodeURIComponent(redisUrl.password)}:{}),...(redisUrl.username?{username:decodeURIComponent(redisUrl.username)}:{})};
const app=express();app.get('/health',(_,res)=>res.json({ok:true,service:'remotion-render-worker'}));
app.get('/renders/:id.mp4',async(req,res)=>{const file=path.join(storage,'renders',`${req.params.id}.mp4`);try{await fs.access(file);res.download(file)}catch{res.status(404).json({error:'Render belum tersedia'})}});
app.listen(Number(process.env.PORT||4100),'0.0.0.0',()=>console.log('Render worker listening'));
const worker=new Worker('video-render',async job=>{
 const id=String(job.data.projectId);const dir=path.join(storage,'projects',id);const projectPath=path.join(dir,'project.json');const project=JSON.parse(await fs.readFile(projectPath,'utf8'));
 project.status='rendering';await fs.writeFile(projectPath,JSON.stringify(project,null,2));
 try{
  let durationInFrames=Math.max(24,Math.round((project.durationSeconds||68)*24));
  const publicDir=path.resolve('public','audio');await fs.mkdir(publicDir,{recursive:true});
  let audioSrc='';if(project.audioFile){const source=path.join(dir,project.audioFile);const target=path.join(publicDir,`${id}-${project.audioFile}`);await fs.copyFile(source,target);audioSrc=`audio/${id}-${project.audioFile}`;
   try { const probe=await execFileAsync('ffprobe',['-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',source]); const seconds=Number(probe.stdout.trim()); if(Number.isFinite(seconds)&&seconds>0){project.durationSeconds=seconds;durationInFrames=Math.max(24,Math.ceil(seconds*24));} } catch { console.warn('ffprobe unavailable; using planned duration'); }}
  const entry=path.resolve('src/Root.tsx');const serveUrl=await bundle({entryPoint:entry,publicDir:path.resolve('public')});
  const inputProps={title:project.title,theme:project.theme,script:project.script,beats:project.beats||[],audioSrc,durationInFrames};
  const composition=await selectComposition({serveUrl,id:'AnimationStudio',inputProps});
  const outDir=path.join(storage,'renders');await fs.mkdir(outDir,{recursive:true});const outputLocation=path.join(outDir,`${id}.mp4`);
  await renderMedia({composition,serveUrl,codec:'h264',audioCodec:'aac',audioBitrate:'192k',outputLocation,inputProps,crf:20,concurrency:2});
  project.status='complete';project.renderUrl=`${process.env.PUBLIC_RENDER_URL||'http://localhost:4100'}/renders/${id}.mp4`;await fs.writeFile(projectPath,JSON.stringify(project,null,2));return {outputLocation};
 }catch(error){project.status='failed';project.error=error instanceof Error?error.message:String(error);await fs.writeFile(projectPath,JSON.stringify(project,null,2));throw error;}
},{connection,concurrency:1});
worker.on('completed',job=>console.log('Rendered',job.id));worker.on('failed',(job,err)=>console.error('Render failed',job?.id,err));
