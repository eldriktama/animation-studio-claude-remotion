import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest { return { name:'Animation Studio', short_name:'Anim Studio', description:'Claude-directed animation production', start_url:'/', display:'standalone', background_color:'#0d111b', theme_color:'#101522', orientation:'portrait' }; }
