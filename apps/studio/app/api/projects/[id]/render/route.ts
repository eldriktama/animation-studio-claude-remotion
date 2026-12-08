import { NextRequest,NextResponse } from 'next/server';
import { readFile,writeFile } from 'node:fs/promises';
import path from 'node:path';
import { renderQueue } from '@/lib/queue';
export const runtime='nodejs';
const root=path.resolve(process.env.STORAGE_DIR||'../../storage');
export async function POST(_:NextRequest,{params}:{params:Promise<{id:string}>}){try{const {id}=await params;const file=path.join(root,'projects',id,'project.json');const p=JSON.parse(await readFile(file,'utf8'));if(!p.audioFile)return NextResponse.json({error:'Unggah audio VO terlebih dahulu.'},{status:409});p.status='queued';delete p.error;await writeFile(file,JSON.stringify(p,null,2));await renderQueue.add('render-project',{projectId:id},{jobId:id,removeOnComplete:100,removeOnFail:100});return NextResponse.json(p)}catch{return NextResponse.json({error:'Tidak dapat mengantrekan render. Pastikan Redis aktif.'},{status:503})}}
