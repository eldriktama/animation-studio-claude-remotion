import { NextRequest, NextResponse } from 'next/server';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ProjectSchema } from '@/lib/schema';
export const runtime='nodejs';
const file=(id:string)=>path.resolve(process.env.STORAGE_DIR||'../../storage','projects',id,'project.json');
async function load(id:string){return ProjectSchema.parse(JSON.parse(await readFile(file(id),'utf8')))}
export async function GET(_:NextRequest,{params}:{params:Promise<{id:string}>}){try{return NextResponse.json(await load((await params).id))}catch{return NextResponse.json({error:'Proyek tidak ditemukan.'},{status:404})}}
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}){try{const {id}=await params;const old=await load(id);const b=await req.json();const p=ProjectSchema.parse({...old,...b,id});await writeFile(file(id),JSON.stringify(p,null,2));return NextResponse.json(p)}catch{return NextResponse.json({error:'Gagal menyimpan proyek.'},{status:400})}}
