import React from 'react';
import {
  AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig
} from 'remotion';

type Beat = {
  beat_id?: string;
  label?: string;
  summary?: string;
  narration?: string;
  frame_in?: number;
  frame_out?: number;
};
type Props = {
  title: string;
  theme: string;
  script: string;
  beats: Beat[];
  audioSrc: string;
  durationInFrames: number;
};

const ink = '#252035';
const cream = '#FFF4DD';
const orange = '#F47B45';
const yellow = '#FFD166';
const teal = '#58B8A7';
const pink = '#EF9CB5';

function splitLines(script: string) {
  return script.split(/\n+|(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
}
function makeSegments(props: Props) {
  const raw = props.beats?.length
    ? props.beats.filter((b) => (b.narration || '').trim())
    : splitLines(props.script).map((narration, i) => ({ narration, label: 'Adegan ' + (i + 1) }));
  if (!raw.length) return [{ narration: props.theme || props.title, from: 0, duration: props.durationInFrames, summary: '' }];
  const hasFrames = raw.every((b) => Number.isFinite(b.frame_in) && Number.isFinite(b.frame_out) && (b.frame_out as number) > (b.frame_in as number));
  if (hasFrames) return raw.map((b) => ({
    narration: b.narration || '',
    from: b.frame_in as number,
    duration: (b.frame_out as number) - (b.frame_in as number),
    summary: b.summary || ''
  }));
  const weights = raw.map((b) => Math.max(1, (b.narration || '').trim().split(/\s+/).length));
  const sum = weights.reduce((a, b) => a + b, 0);
  let used = 0;
  return raw.map((b, i) => {
    const from = Math.round(props.durationInFrames * used / sum);
    used += weights[i];
    const end = i === raw.length - 1 ? props.durationInFrames : Math.round(props.durationInFrames * used / sum);
    return { narration: b.narration || '', from, duration: Math.max(1, end - from), summary: b.summary || '' };
  });
}

function MarketBackdrop({ shift = 0 }: { shift?: number }) {
  return <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <linearGradient id="marketSky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#F6C98B"/><stop offset=".55" stopColor="#F5A878"/><stop offset="1" stopColor="#E98769"/></linearGradient>
      <linearGradient id="marketGround" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#C98758"/><stop offset="1" stopColor="#76513F"/></linearGradient>
      <linearGradient id="stallWood" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#A86B45"/><stop offset="1" stopColor="#5C3A34"/></linearGradient>
      <filter id="marketShadow" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="18"/></filter>
    </defs>
    <rect width="1080" height="1920" fill="url(#marketSky)"/>
    <circle cx="845" cy="235" r="110" fill="#FFE3A6" opacity=".7"/>
    <path d="M0 700 L0 420 L160 300 L320 420 L320 700Z" fill="#D17D61"/>
    <path d="M280 700 L280 360 L470 250 L660 360 L660 700Z" fill="#B96F5C"/>
    <path d="M650 700 L650 420 L840 300 L1080 430 L1080 700Z" fill="#C67C60"/>
    <g opacity=".25" fill="#FFF1D6"><rect x="60" y="470" width="55" height="80"/><rect x="185" y="470" width="55" height="80"/><rect x="360" y="420" width="65" height="100"/><rect x="510" y="420" width="65" height="100"/><rect x="760" y="485" width="55" height="85"/><rect x="925" y="485" width="55" height="85"/></g>
    <path d="M0 1230 Q260 1160 520 1220 T1080 1200 L1080 1920 L0 1920Z" fill="url(#marketGround)"/>
    <g transform={'translate(' + shift + ' 0)'}>
      <g>
        <rect x="28" y="760" width="455" height="510" rx="24" fill="url(#stallWood)" stroke="#4E342F" strokeWidth="18"/>
        <path d="M0 790 L520 790 L475 570 L45 570Z" fill="#F6E2BF" stroke="#4E342F" strokeWidth="16"/>
        {Array.from({length: 7}, (_, i) => <path key={i} d={'M' + (48 + i * 66) + ' 580 L' + (82 + i * 66) + ' 785 L' + (130 + i * 66) + ' 785 L' + (96 + i * 66) + ' 580Z'} fill={i % 2 ? '#E85F4A' : '#F5D8B2'}/>)}
        <rect x="80" y="880" width="350" height="180" rx="18" fill="#6C4435"/>
        {Array.from({length: 16}, (_, i) => <circle key={i} cx={110 + (i % 8) * 42} cy={920 + Math.floor(i / 8) * 65} r="23" fill={['#E84F3D','#F3C94F','#5D9B5B','#E77E3C'][i % 4]} stroke="#8B4936" strokeWidth="5"/>)}
      </g>
      <g transform="translate(565 0)">
        <rect x="0" y="770" width="485" height="500" rx="24" fill="#7B4A37" stroke="#4E342F" strokeWidth="18"/>
        <path d="M-30 790 L530 790 L480 565 L20 565Z" fill="#F6E2BF" stroke="#4E342F" strokeWidth="16"/>
        {Array.from({length: 7}, (_, i) => <path key={i} d={'M' + (20 + i * 72) + ' 575 L' + (55 + i * 72) + ' 785 L' + (102 + i * 72) + ' 785 L' + (67 + i * 72) + ' 575Z'} fill={i % 2 ? '#4F9B91' : '#F6E2BF'}/>)}
        <rect x="45" y="890" width="390" height="170" rx="18" fill="#5B3A31"/>
        {Array.from({length: 13}, (_, i) => <ellipse key={i} cx={80 + (i % 7) * 55} cy={935 + Math.floor(i / 7) * 64} rx="25" ry="32" fill={['#F4C94D','#EA654B','#6EAA58'][i % 3]} stroke="#8B4936" strokeWidth="5"/>)}
      </g>
    </g>
    <g opacity=".9">
      {Array.from({length: 12}, (_, i) => <g key={i} transform={'translate(' + (30 + i * 92) + ' ' + (1020 + (i % 3) * 48) + ')'}>
        <ellipse cx="0" cy="0" rx="31" ry="44" fill={['#354B66','#A24E46','#527B69','#D7A24F'][i % 4]}/>
        <circle cx="0" cy="-58" r="28" fill={['#D99B78','#A96E56','#E2B38D'][i % 3]}/>
        <path d="M-27 -66 Q0 -105 29 -65" fill="#40302D"/>
      </g>)}
    </g>
    <path d="M0 1540 Q180 1480 360 1540 T720 1510 T1080 1545 L1080 1920 L0 1920Z" fill="#8B5D48" opacity=".45"/>
    <g opacity=".35" filter="url(#marketShadow)"><ellipse cx="540" cy="1700" rx="460" ry="70" fill="#2B1E1B"/></g>
  </svg>;
}

function Cat({ x, y, scale = 1, action = 'idle', phase = 0 }: { x: number; y: number; scale?: number; action?: string; phase?: number }) {
  const f = useCurrentFrame();
  const bob = Math.sin((f + phase) / 4) * (action === 'run' ? 18 : 7);
  const tilt = action === 'run' ? Math.sin((f + phase) / 3) * 9 : 0;
  const tail = Math.sin((f + phase) / 5) * 24;
  return <svg viewBox="0 0 360 420" width="360" height="420" style={{ position: 'absolute', left: x, top: y, width: 360 * scale, height: 420 * scale, transform: 'translateY(' + bob + 'px) rotate(' + tilt + 'deg)', overflow: 'visible', filter: 'drop-shadow(0 22px 16px #3b241c55)' }}>
    <defs><linearGradient id="catFur" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#FFC078"/><stop offset="1" stopColor="#D96E3D"/></linearGradient></defs>
    <ellipse cx="180" cy="382" rx="112" ry="24" fill="#37231F" opacity=".25"/>
    <path d={'M258 280 Q345 ' + (240 + tail) + ' 318 ' + (145 + tail) + ' Q300 ' + (90 + tail) + ' 274 ' + (130 + tail)} fill="none" stroke="#C96C3C" strokeWidth="28" strokeLinecap="round"/>
    <ellipse cx="178" cy="280" rx="92" ry="105" fill="url(#catFur)" stroke="#8E4D35" strokeWidth="8"/>
    <path d="M104 125 L85 30 Q82 4 110 26 L160 82Z" fill="#E98A4C" stroke="#8E4D35" strokeWidth="8"/>
    <path d="M210 82 L260 25 Q285 2 284 34 L267 132Z" fill="#E98A4C" stroke="#8E4D35" strokeWidth="8"/>
    <path d="M108 74 L117 48 L139 91Z M237 90 L265 49 L257 112Z" fill="#F5B2A0"/>
    <ellipse cx="180" cy="154" rx="112" ry="105" fill="url(#catFur)" stroke="#8E4D35" strokeWidth="8"/>
    <ellipse cx="140" cy="150" rx="18" ry="26" fill="#FFF5E6"/><ellipse cx="220" cy="150" rx="18" ry="26" fill="#FFF5E6"/>
    <ellipse cx="144" cy="154" rx="8" ry="14" fill="#28202A"/><ellipse cx="216" cy="154" rx="8" ry="14" fill="#28202A"/>
    <ellipse cx="180" cy="190" rx="43" ry="30" fill="#FFE2C4"/>
    <path d="M169 178 Q180 166 191 178 Q180 195 169 178Z" fill="#A64E50"/>
    <path d="M180 193 Q163 216 148 202 M180 193 Q197 216 212 202" fill="none" stroke="#7D3D36" strokeWidth="6" strokeLinecap="round"/>
    <path d="M145 191 L72 179 M145 207 L67 216 M215 191 L288 179 M215 207 L293 216" stroke="#8E4D35" strokeWidth="5" strokeLinecap="round"/>
    <path d="M125 330 Q105 370 118 394 M228 330 Q247 370 234 394" stroke="#A85D3C" strokeWidth="28" strokeLinecap="round"/>
    <path d="M110 270 Q65 300 92 334 M245 270 Q290 300 266 334" stroke="#E98A4C" strokeWidth="24" strokeLinecap="round"/>
    {action === 'shock' ? <path d="M165 230 Q180 250 195 230" stroke="#6D2F34" strokeWidth="9" fill="none"/> : null}
  </svg>;
}

function Dog({ x, y, scale = 1, action = 'idle', phase = 0 }: { x: number; y: number; scale?: number; action?: string; phase?: number }) {
  const f = useCurrentFrame();
  const bob = Math.sin((f + phase) / 4) * (action === 'run' ? 20 : 7);
  const swing = Math.sin((f + phase) / 3) * 16;
  return <svg viewBox="0 0 400 420" width="400" height="420" style={{ position: 'absolute', left: x, top: y, width: 400 * scale, height: 420 * scale, transform: 'translateY(' + bob + 'px) rotate(' + (action === 'run' ? swing * .35 : 0) + 'deg)', overflow: 'visible', filter: 'drop-shadow(0 22px 16px #3b241c55)' }}>
    <defs><linearGradient id="dogFur" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#D89A62"/><stop offset="1" stopColor="#945638"/></linearGradient></defs>
    <ellipse cx="200" cy="384" rx="130" ry="24" fill="#37231F" opacity=".25"/>
    <path d="M278 280 Q360 240 344 178" fill="none" stroke="#945638" strokeWidth="28" strokeLinecap="round"/>
    <ellipse cx="202" cy="286" rx="122" ry="103" fill="url(#dogFur)" stroke="#6D432F" strokeWidth="9"/>
    <ellipse cx="200" cy="145" rx="116" ry="108" fill="url(#dogFur)" stroke="#6D432F" strokeWidth="9"/>
    <path d="M105 90 Q45 25 47 140 Q55 210 120 195Z" fill="#74452F" stroke="#583729" strokeWidth="8"/>
    <path d="M278 90 Q350 25 350 142 Q345 210 280 195Z" fill="#74452F" stroke="#583729" strokeWidth="8"/>
    <ellipse cx="155" cy="144" rx="18" ry="25" fill="#FFF3DC"/><ellipse cx="242" cy="144" rx="18" ry="25" fill="#FFF3DC"/>
    <ellipse cx="159" cy="148" rx="8" ry="14" fill="#28202A"/><ellipse cx="238" cy="148" rx="8" ry="14" fill="#28202A"/>
    <ellipse cx="200" cy="190" rx="62" ry="46" fill="#F5D8B7"/>
    <ellipse cx="200" cy="175" rx="22" ry="16" fill="#33252A"/>
    <path d="M170 213 Q200 244 230 213" fill="none" stroke="#693C34" strokeWidth="8" strokeLinecap="round"/>
    <path d="M112 325 L98 395 M175 340 L170 397 M235 340 L245 397 M295 325 L310 395" stroke="#8D5336" strokeWidth="30" strokeLinecap="round"/>
    <path d="M120 260 Q95 285 110 306 M280 260 Q305 285 290 306" stroke="#C88A56" strokeWidth="28" strokeLinecap="round"/>
    {action === 'run' ? <path d="M95 260 l-48 -25 M315 260 l48 -25" stroke="#FFF4DD" strokeWidth="8" strokeLinecap="round"/> : null}
  </svg>;
}

function Chicken({ x, y, scale = 1, action = 'idle', phase = 0 }: { x: number; y: number; scale?: number; action?: string; phase?: number }) {
  const f = useCurrentFrame();
  const flap = Math.sin((f + phase) / 2.5) * (action === 'flap' || action === 'run' ? 38 : 9);
  const bob = Math.sin((f + phase) / 4) * 10;
  return <svg viewBox="0 0 320 360" width="320" height="360" style={{ position: 'absolute', left: x, top: y, width: 320 * scale, height: 360 * scale, transform: 'translateY(' + bob + 'px) rotate(' + (action === 'run' ? Math.sin(f / 3) * 7 : 0) + 'deg)', overflow: 'visible', filter: 'drop-shadow(0 20px 14px #3b241c55)' }}>
    <ellipse cx="160" cy="330" rx="95" ry="20" fill="#37231F" opacity=".25"/>
    <ellipse cx="160" cy="205" rx="115" ry="112" fill="#FFF9E9" stroke="#C8B9A5" strokeWidth="8"/>
    <circle cx="158" cy="95" r="76" fill="#FFF9E9" stroke="#C8B9A5" strokeWidth="8"/>
    <path d="M118 34 Q108 -20 144 15 Q166 -28 185 17 Q218 -6 207 48Z" fill="#D94E4E" stroke="#963A43" strokeWidth="7"/>
    <path d="M229 90 L296 115 L229 142Z" fill="#F6B63D" stroke="#C9852E" strokeWidth="7"/>
    <ellipse cx="135" cy="91" rx="12" ry="17" fill="#30232B"/><ellipse cx="185" cy="91" rx="12" ry="17" fill="#30232B"/>
    <path d="M145 117 Q160 128 175 117" stroke="#A64C4A" strokeWidth="6" fill="none"/>
    <path d={'M95 190 Q' + (35 - flap) + ' 135 62 235 Q' + (55 + flap) + ' 300 125 286'} fill="#F0E7D8" stroke="#C8B9A5" strokeWidth="8"/>
    <path d={'M225 190 Q' + (285 + flap) + ' 135 258 235 Q' + (265 - flap) + ' 300 195 286'} fill="#F0E7D8" stroke="#C8B9A5" strokeWidth="8"/>
    <path d="M125 300 L115 342 M195 300 L205 342" stroke="#D98B37" strokeWidth="12" strokeLinecap="round"/>
    <path d="M92 344 L125 344 M190 344 L224 344" stroke="#D98B37" strokeWidth="10" strokeLinecap="round"/>
  </svg>;
}

function Bird({ x, y, scale = 1, action = 'fly', phase = 0 }: { x: number; y: number; scale?: number; action?: string; phase?: number }) {
  const f = useCurrentFrame();
  const flap = Math.sin((f + phase) / 2) * 28;
  const bob = Math.sin((f + phase) / 3) * 17;
  return <svg viewBox="0 0 250 220" width="250" height="220" style={{ position: 'absolute', left: x, top: y, width: 250 * scale, height: 220 * scale, transform: 'translateY(' + bob + 'px) rotate(' + (action === 'fly' ? Math.sin(f / 3) * 7 : 0) + 'deg)', overflow: 'visible', filter: 'drop-shadow(0 14px 10px #3b241c55)' }}>
    <ellipse cx="125" cy="120" rx="84" ry="68" fill="#56AFC0" stroke="#286F82" strokeWidth="8"/>
    <circle cx="166" cy="78" r="55" fill="#64C2CE" stroke="#286F82" strokeWidth="8"/>
    <path d={'M105 112 Q' + (45 - flap) + ' 52 55 128 Q' + (50 + flap) + ' 188 126 170'} fill="#F4D36A" stroke="#B18C3D" strokeWidth="7"/>
    <path d="M210 75 L247 92 L210 109Z" fill="#F5A843" stroke="#B36C31" strokeWidth="6"/>
    <circle cx="179" cy="72" r="10" fill="#FFF8E8"/><circle cx="182" cy="73" r="5" fill="#252035"/>
    <path d="M78 160 Q45 195 24 185 M94 170 Q80 205 61 210" stroke="#E9B44D" strokeWidth="8" fill="none" strokeLinecap="round"/>
  </svg>;
}

function ComicBurst({ word, color = orange }: { word: string; color?: string }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f, fps, config: { damping: 10, stiffness: 160 } });
  return <div style={{ position: 'absolute', right: 42, top: 440, width: 250, height: 190, display: 'grid', placeItems: 'center', transform: 'rotate(9deg) scale(' + pop + ')', background: color, clipPath: 'polygon(50% 0%,61% 26%,87% 10%,77% 38%,100% 50%,76% 63%,90% 91%,61% 77%,50% 100%,39% 76%,10% 90%,24% 62%,0% 50%,24% 38%,10% 10%,39% 25%)', border: '8px solid ' + ink, filter: 'drop-shadow(0 12px 0 #251b27)' }}>
    <span style={{ color: ink, fontFamily: 'Arial Black,Arial,sans-serif', fontSize: 38, fontWeight: 1000, textAlign: 'center', lineHeight: .95, padding: 16 }}>{word}</span>
  </div>;
}

function MarketShot({ title, narration, summary, index, count }: { title: string; narration: string; summary: string; index: number; count: number }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = f / Math.max(1, fps * 4);
  const zoom = interpolate(f, [0, fps * 4], [1.02, 1.09], { extrapolateRight: 'clamp' });
  const pan = Math.sin((index + f / fps) * .65) * 22;
  const group = index < 8 ? 'intro' : index < 18 ? 'cat' : index < 24 ? 'chicken' : index < 29 ? 'bird' : index < 37 ? 'chaos' : index < 44 ? 'cleanup' : 'final';
  const catX = group === 'cat' ? 340 + Math.sin(f / 5) * 90 : group === 'chaos' ? 300 : group === 'cleanup' ? 420 : 330;
  const dogX = group === 'cat' ? 610 - progress * 80 : group === 'chaos' ? 590 : group === 'cleanup' ? 590 : 650;
  const chickenX = group === 'chicken' ? 340 + Math.sin(f / 3) * 120 : group === 'chaos' ? 90 : group === 'cleanup' ? 100 : 70;
  const birdX = group === 'bird' ? 520 + Math.sin(f / 4) * 100 : group === 'chaos' ? 760 : group === 'cleanup' ? 760 : 770;
  const comicWord = index >= 10 && index <= 17 ? 'MEONG!' : index >= 18 && index <= 23 ? 'KUKURUYUK!' : index >= 24 && index <= 28 ? 'CIAP!' : index >= 29 && index <= 31 ? 'BRAK!' : index >= 34 && index <= 36 ? 'KETANGKAP!' : index >= 44 ? 'LANJUT!' : '';
  const captionPop = spring({ frame: f, fps, config: { damping: 14 } });
  const cameraTransform = 'translateX(' + pan + 'px) scale(' + zoom + ')';
  const warm = group === 'cleanup' || group === 'final';
  return <AbsoluteFill style={{ background: '#D88B66', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', inset: 0, transform: cameraTransform, transformOrigin: '50% 60%' }}>
      <MarketBackdrop shift={group === 'cat' ? -30 : group === 'chicken' ? 25 : 0}/>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 380, background: 'linear-gradient(0deg,#553A35AA,transparent)' }}/>
      <div style={{ position: 'absolute', left: 40, bottom: 120, width: 1000, height: 100, borderRadius: '50%', background: '#35221D55', filter: 'blur(24px)' }}/>
      <Cat x={catX} y={group === 'intro' ? 1000 : 930} scale={group === 'cleanup' ? .92 : 1.06} action={group === 'cat' || group === 'chaos' ? 'run' : index === 35 ? 'shock' : 'idle'} phase={index * 3}/>
      <Dog x={dogX} y={group === 'intro' ? 1080 : 1030} scale={1.02} action={group === 'cat' || group === 'chaos' || group === 'cleanup' ? 'run' : 'idle'} phase={index * 5}/>
      <Chicken x={chickenX} y={group === 'intro' ? 1190 : 1120} scale={.9} action={group === 'chicken' || group === 'chaos' || group === 'cleanup' ? 'flap' : 'idle'} phase={index * 4}/>
      <Bird x={birdX} y={group === 'intro' ? 470 : group === 'bird' ? 430 : 500} scale={group === 'bird' ? 1.12 : .85} action={group === 'bird' || group === 'chaos' ? 'fly' : 'idle'} phase={index * 2}/>
      {group === 'cleanup' ? <div style={{ position: 'absolute', left: 100, top: 800, fontSize: 80, transform: 'rotate(-8deg)' }}>🍅</div> : null}
      {group === 'chaos' ? <div style={{ position: 'absolute', right: 90, bottom: 400, fontSize: 110, transform: 'rotate(' + (f * 2) + 'deg)' }}>🍊</div> : null}
      {warm ? <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(130deg,#FFD98A22,#FFF0D422)', pointerEvents: 'none' }}/> : null}
    </div>
    <div style={{ position: 'absolute', top: 48, left: 46, right: 46, display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: cream, fontFamily: 'Arial Black,Arial,sans-serif', fontSize: 22, letterSpacing: 3, textShadow: '0 3px 4px #59342E' }}>
      <span>EMPAT SAHABAT</span><span>{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
    </div>
    {index === 0 ? <div style={{ position: 'absolute', top: 160, left: 42, right: 42, textAlign: 'center', fontFamily: 'Arial Black,Arial,sans-serif', fontSize: 60, color: cream, textShadow: '0 6px 0 #613D35', transform: 'rotate(-2deg)' }}>PASAR HARI INI...</div> : null}
    {comicWord ? <ComicBurst word={comicWord} color={index >= 37 ? yellow : orange}/> : null}
    {summary ? <div style={{ position: 'absolute', top: 285, left: 55, right: 55, textAlign: 'center', color: cream, fontFamily: 'Arial Black,Arial,sans-serif', fontSize: 25, letterSpacing: 2, textShadow: '0 3px 4px #59342E', opacity: .92 }}>{summary.length > 82 ? summary.slice(0, 79) + '…' : summary}</div> : null}
    <div style={{ position: 'absolute', left: 44, right: 44, bottom: 170, padding: '25px 32px', border: '5px solid ' + ink, borderRadius: 28, background: '#FFF4DDF2', boxShadow: '9px 12px 0 #35252D', transform: 'translateY(' + ((1 - captionPop) * 30) + 'px)' }}>
      <div style={{ color: ink, fontFamily: 'Arial Black,Arial,sans-serif', fontSize: 37, fontWeight: 900, lineHeight: 1.12, textAlign: 'center' }}>{narration}</div>
    </div>
    <div style={{ position: 'absolute', bottom: 65, left: 55, right: 55, height: 8, borderRadius: 8, background: '#FFF4DD88' }}>
      <div style={{ width: (progress % 1) * 100 + '%', height: '100%', borderRadius: 8, background: orange }}/>
    </div>
    <div style={{ position: 'absolute', bottom: 24, left: 0, right: 0, textAlign: 'center', color: cream, fontFamily: 'Arial Black,Arial,sans-serif', fontSize: 16, letterSpacing: 4, textShadow: '0 2px 4px #59342E' }}>{title.toUpperCase()}</div>
  </AbsoluteFill>;
}

export const MarketAnimalsVideo: React.FC<Props> = (props) => {
  const segments = makeSegments(props);
  return <AbsoluteFill style={{ background: '#D88B66' }}>
    {segments.map((segment, i) => <Sequence key={i} from={segment.from} durationInFrames={segment.duration}>
      <MarketShot title={props.title} narration={segment.narration} summary={segment.summary} index={i} count={segments.length}/>
    </Sequence>)}
    {props.audioSrc ? <Audio src={staticFile(props.audioSrc)} volume={1}/> : null}
  </AbsoluteFill>;
};
