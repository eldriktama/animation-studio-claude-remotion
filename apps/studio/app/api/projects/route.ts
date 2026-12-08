import { NextRequest, NextResponse } from 'next/server';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { ProjectSchema } from '@/lib/schema';
export const runtime = 'nodejs';
const root = path.resolve(process.env.STORAGE_DIR || '../../storage');
export async function POST(req:NextRequest){
 try { const body=await req.json(); if(typeof body.theme!=='string'||!body.theme.trim())return NextResponse.json({error:'Tema wajib diisi.'},{status:400});
 const id=randomUUID(); const p=ProjectSchema.parse({id,title:String(body.title||body.theme).slice(0,100),theme:body.theme,script:body.script||'',beats:[],createdAt:new Date().toISOString(),status:body.script?'script-ready':'draft'});
 await mkdir(path.join(root,'projects',id),{recursive:true}); await writeFile(path.join(root,'projects',id,'project.json'),JSON.stringify(p,null,2)); return NextResponse.json(p,{status:201});
 } catch(e){return NextResponse.json({error:'Tidak dapat membuat proyek.'},{status:500});}
}
