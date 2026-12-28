import type { ComponentChildren } from 'preact';
import type { Piesinys } from './punktai';

/** Paprasti piešiniai 360×200. Vieta, į kurią žiūrėti, pažymėta geltonu apskritimu. */
const L = '#171a1c', S = '#dfe5e2', T = '#c3ccc8', D = '#b7d3e2', M = '#d9bf98', P = '#d98f73';
const r = (x: number, y: number, w: number, h: number, f = 'none', extra = {}) => <rect x={x} y={y} width={w} height={h} fill={f} {...extra} />;
const l = (d: string, extra = {}) => <path d={d} fill="none" {...extra} />;
const plona = { 'stroke-width': 1.3 };
const zeme = (y = 176) => <><path d={`M0 ${y}H360V200H0z`} fill="#cfd8cb" stroke="none" />{l(`M0 ${y}H360`)}</>;
const langas = (x: number, y: number, w = 26, h = 28) => <>{r(x, y, w, h, D)}{l(`M${x + w / 2} ${y}v${h}`, plona)}</>;
const lasai = (x: number, y: number) => <path d={`M${x} ${y}q-5 8 0 10q5-2 0-10M${x + 14} ${y + 6}q-5 8 0 10q5-2 0-10`} fill="#3f87b0" stroke="none" />;

const SCENOS: Record<Piesinys, { vaizdas: ComponentChildren; vietos: Record<string, [number, number, number]> }> = {
  blokinis: {
    vaizdas: <>{zeme()}{r(60, 14, 240, 162, S)}{[54, 95, 136].map((y) => l(`M60 ${y}H300`))}{[120, 180, 240].map((x) => l(`M${x} 14V176`))}
      {[22, 63, 104].flatMap((y) => [77, 197, 257].map((x) => langas(x, y)))}{[22, 63, 104].map((y) => <>{r(134, y, 32, 28, D)}{r(126, y + 14, 48, 18, '#f3f5f3')}{l(`M134 ${y + 14}v18M142 ${y + 14}v18M150 ${y + 14}v18M158 ${y + 14}v18M166 ${y + 14}v18`, plona)}</>)}
      {r(196, 146, 28, 30, '#7d8885')}{r(77, 150, 26, 12, D)}{r(257, 150, 26, 12, D)}<path d="M118 60q-9 12-2 26" fill="none" stroke="#55605d" stroke-width="5" opacity=".45" /></>,
    vietos: { siule: [120, 72, 22], balkonas: [150, 92, 26] },
  },
  murinis: {
    vaizdas: <>{zeme()}<path d="M52 44 180 8l128 36z" fill="#8c6f63" />{r(62, 44, 236, 132, P)}{[60, 76, 92, 108, 124, 140].map((y) => l(`M62 ${y}H298`, { 'stroke-width': .7, opacity: .5 }))}
      {[[90, 58], [166, 58], [242, 58], [90, 112], [242, 112]].map(([x, y]) => langas(x, y, 30, 32))}{r(166, 112, 30, 50, '#7a4f3e')}{r(56, 158, 248, 18, '#aeb5b0')}
      <path d="M121 91l8 8v7l9 9v8l8 8v9l7 7" fill="none" stroke="#111" stroke-width="3" /><path d="M210 157q12-12 26-4t30-3 30 6" fill="none" stroke="#fff" stroke-width="5" opacity=".85" /></>,
    vietos: { trukis: [136, 116, 27], cokolis: [252, 160, 24] },
  },
  karkasinis: {
    vaizdas: <>{zeme(168)}{r(40, 150, 280, 30, '#aeb5b0')}{r(70, 20, 14, 130, '#e9d8b9')}{r(84, 20, 8, 130, '#fff')}{r(92, 20, 60, 130, '#f6e39a')}{[28, 48, 68, 88, 108, 128].map((y) => l(`M94 ${y}q14 12 28 0t28 0`, { ...plona, stroke: '#b99a2c' }))}{l('M156 20V150', { stroke: '#2f78a5', 'stroke-width': 3 })}{r(160, 20, 12, 130, '#e8ebe9')}
      {r(92, 138, 60, 12, M)}{r(172, 140, 148, 10, '#caa67a')}<g font-size="13" stroke="none" fill={L}><text x="196" y="40">gipskartonis</text><text x="196" y="64">plėvelė</text><text x="196" y="88">vata</text><text x="196" y="112">oro tarpas</text></g>
      {l('M192 36H172M192 60H158M192 84H140M192 108H89', plona)}{r(12, 162, 58, 8, '#7d8885')}</>,
    vietos: { apacia: [76, 154, 24], tarpas: [88, 126, 18], sluoksniai: [156, 56, 22], vidus: [168, 126, 20] },
  },
  medinis: {
    vaizdas: <>{zeme()}<path d="M50 74 180 14l130 60z" fill="#7d6a58" />{r(228, 12, 20, 44, P)}{r(70, 74, 220, 90, M)}{[86, 98, 110, 122, 134, 146].map((y) => l(`M70 ${y}H290`, plona))}
      {[80, 92, 104, 116, 128, 140, 152].map((y) => <><circle cx="70" cy={y} r="6" fill="#efdcb8" /><circle cx="290" cy={y} r="6" fill="#efdcb8" /></>)}{langas(110, 94, 34, 32)}{langas(216, 94, 34, 32)}{r(164, 98, 30, 66, '#7a4f3e')}{r(66, 164, 228, 12, '#aeb5b0')}
      {l('M304 72V170', { 'stroke-width': 4, stroke: '#69736f' })}<path d="M84 150h60v12H84z" fill="#6d5130" stroke="none" opacity=".7" /><path d="M250 164l6 12" stroke="#111" stroke-width="3" /></>,
    vietos: { vainikas: [112, 156, 24], kampas: [70, 116, 20], pamatas: [254, 168, 20], grindys: [181, 158, 20], lietvamzdis: [304, 156, 20] },
  },
  naujas: {
    vaizdas: <>{zeme()}{r(70, 16, 150, 160, '#f2f3f1')}{r(220, 46, 74, 130, '#8e9995')}{[28, 66, 104].flatMap((y) => [84, 134].map((x) => r(x, y, 32, 28, D)))}{[28, 66, 104, 142].map((y) => <>{r(182, y, 32, 24, D)}{l(`M178 ${y + 24}h40v-10h-40z`)}</>)}{[60, 98].map((y) => r(236, y, 42, 24, D))}{r(236, 140, 42, 36, '#59635f')}
      <path d="M96 56q-2 6 1 9M106 57q1 5-1 8" stroke="#7a807d" stroke-width="3" fill="none" />{l('M130 64l-6 20 7 12-4 16', { 'stroke-width': 1.6 })}{l('M20 176h34M306 176h40', { 'stroke-width': 5 })}<path d="M20 164h26l5 8v6H14v-6z" fill={T} /><circle cx="23" cy="178" r="4" fill={L} /><circle cx="43" cy="178" r="4" fill={L} /></>,
    vietos: { fasadas: [124, 84, 24], kiemas: [44, 168, 26] },
  },
  kambarys: {
    vaizdas: <><path d="M0 0H360V200H0z" fill="#fbfbf9" stroke="none" /><path d="M0 0 80 34V146L0 196z" fill="#eceeea" /><path d="M360 0 280 34V146l80 50z" fill="#eceeea" /><path d="M0 196 80 146H280l80 50V200H0z" fill={M} />{r(80, 34, 200, 112, '#f7f7f4')}{l('M0 0 80 34M360 0 280 34M130 146l-28 54M180 146v54M230 146l28 54', plona)}
      {langas(150, 52, 60, 52)}{r(150, 104, 60, 5, '#fff')}{r(222, 78, 40, 74, '#a88a63')}{l('M242 78v74', plona)}<path d="M80 34q26 2 30 14t-14 16-16 14z" fill="#5f6b58" stroke="none" opacity=".65" /><path d="M168 18q16-8 34 0t10 10-30 4-14-14" fill="#c9a563" stroke="none" opacity=".6" /><circle cx="196" cy="170" r="8" fill="#b02a1c" />{l('M176 172h-18', plona)}{l('M36 60l14 26-5 14 12 22', { 'stroke-width': 1.8 })}</>,
    vietos: { kampas: [92, 50, 24], lubos: [190, 24, 22], grindys: [194, 170, 22], siena: [46, 92, 26] },
  },
  langas: {
    vaizdas: <><path d="M0 0H360V200H0z" fill="#f1efe8" stroke="none" />{r(96, 18, 168, 140, '#fff')}{r(108, 30, 68, 116, D)}{r(184, 30, 68, 116, D)}{l('M180 18V158')}{r(187, 82, 6, 24, '#7d8885')}{r(82, 158, 196, 12, '#fff')}<path d="M118 118q10-12 20-4t18 2 14 6v18h-52z" fill="#fff" stroke="none" opacity=".75" />{lasai(130, 88)}
      {l('M90 160q-14 12-8 28M270 162q10 10 6 26', { stroke: '#8b7d5b', 'stroke-width': 3 })}{l('M268 40q10-4 18 0t18 0M268 54q10-4 18 0t18 0', { stroke: '#3f87b0' })}</>,
    vietos: { remas: [258, 48, 24], stiklas: [140, 112, 26], palange: [92, 172, 22] },
  },
  skydine: {
    vaizdas: <><path d="M0 0H360V200H0z" fill="#f4f4f1" stroke="none" />{r(92, 14, 176, 172, '#e4e8e6')}{r(112, 28, 60, 44, '#fff')}{r(120, 38, 44, 14, '#20282a')}<text x="126" y="50" font-size="12" fill="#fff" stroke="none">01978</text>{l('M106 88H254', plona)}
      {[112, 130, 148].map((x) => <>{r(x, 96, 16, 38, '#fff')}{r(x + 4, 104, 8, 12, L)}</>)}{r(180, 96, 36, 38, '#fff')}{r(186, 104, 8, 12, L)}<circle cx="205" cy="110" r="7" fill="#ffc627" /><text x="201.5" y="114.500" font-size="11" stroke="none" fill={L}>T</text>{r(224, 96, 16, 38, '#fff')}{r(228, 104, 8, 12, L)}
      {l('M120 134v44M138 134v44M156 134v44', { stroke: '#c0704a', 'stroke-width': 3 })}{l('M198 134v44M232 134v44', { stroke: '#8f9a96', 'stroke-width': 3 })}{r(190, 28, 60, 44, '#fff')}{l('M196 40h48M196 50h48M196 60h30', plona)}</>,
    vietos: { automatai: [138, 114, 28], rele: [200, 114, 24], skaitiklis: [142, 48, 26], laidai: [215, 158, 24] },
  },
  virtuve: {
    vaizdas: <><path d="M0 0H360V200H0z" fill="#fbfbf9" stroke="none" />{r(30, 92, 300, 10, '#8c958f')}{r(38, 102, 284, 84, '#eceeea')}{l('M130 102V186M226 102V186')}{r(136, 108, 84, 72, '#fff')}<path d="M150 92v-6h62v6" fill={S} />{l('M181 86V56q0-14 14-14t14 14v6', { 'stroke-width': 5 })}{lasai(206, 68)}{l('M180 102v22h-14v14h24v-14', { 'stroke-width': 4, stroke: '#69736f' })}
      {lasai(174, 144)}<path d="M156 176q22-8 44 0z" fill="#3f87b0" opacity=".6" stroke="none" />{r(40, 14, 80, 44, '#eceeea')}{r(240, 14, 80, 44, '#eceeea')}<circle cx="56" cy="144" r="3" fill={L} /><circle cx="304" cy="144" r="3" fill={L} /></>,
    vietos: { ciaupas: [204, 64, 26], plautuve: [180, 148, 28] },
  },
  vonia: {
    vaizdas: <><path d="M0 0H360V200H0z" fill="#fff" stroke="none" />{[24, 48, 72, 96, 120, 144].map((y) => l(`M0 ${y}H360`, { 'stroke-width': .8, stroke: '#aab4b0' }))}{[30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((x) => l(`M${x} 0V168`, { 'stroke-width': .8, stroke: '#aab4b0' }))}<path d="M0 168H360V200H0z" fill={T} />
      <path d="M24 112h140v36q0 20-20 20H44q-20 0-20-20z" fill="#fff" />{l('M44 112V40q0-10 12-10h10', { 'stroke-width': 4 })}{l('M60 38h16', { 'stroke-width': 5 })}{r(108, 80, 24, 20, '#b9c0bc')}{l('M106 76l-6 22', { 'stroke-width': 3 })}
      <path d="M212 168v-24h40v24z" fill="#fff" /><path d="M204 130h56q-2 18-18 18h-20q-16 0-18-18z" fill="#fff" />{r(214, 98, 36, 32, '#fff')}{r(286, 0, 16, 168, '#8a6d5b')}{l('M282 60h24M282 120h24')}{r(196, 10, 40, 30, '#fff')}{l('M202 18h28M202 25h28M202 32h28')}<path d="M206 40l4 20 16-2 2-18" fill="#fffbe8" /></>,
    vietos: { plyteles: [118, 88, 24], ventiliacija: [216, 28, 26], stovas: [294, 92, 26] },
  },
  rusys: {
    vaizdas: <><path d="M0 0H360V200H0z" fill="#d9ddd9" stroke="none" /><path d="M0 164H360V200H0z" fill="#b8bfba" />{l('M0 164H360')}{l('M0 34H360', { stroke: '#8a6d5b', 'stroke-width': 13 })}{l('M0 60H360', { stroke: '#69736f', 'stroke-width': 9 })}{l('M250 60V164', { stroke: '#69736f', 'stroke-width': 9 })}{[60, 180, 300].map((x) => r(x, 24, 10, 20, '#5c6663'))}
      <path d="M170 34q10 6 0 16" fill="none" stroke="#b2541c" stroke-width="6" />{lasai(176, 46)}<path d="M30 164V120q18-14 36 0t40-2 34 10v36z" fill="#6f7f84" stroke="none" opacity=".55" /><path d="M70 176q50-14 110 0t-110 0" fill="#3f87b0" stroke="none" opacity=".6" />{r(286, 96, 50, 68, '#a88a63')}{l('M296 96v68M306 96v68M316 96v68M326 96v68', plona)}</>,
    vietos: { siena: [84, 138, 28], vamzdis: [178, 38, 24] },
  },
  palepe: {
    vaizdas: <><path d="M0 0H360V200H0z" fill="#e7ebe9" stroke="none" /><path d="M20 170 180 20l160 150z" fill="#fbf7ee" />{l('M10 178 180 18l170 160', { 'stroke-width': 9, stroke: '#7d6a58' })}{l('M62 142 180 32l118 110', { 'stroke-width': 7, stroke: '#c79f65' })}{l('M100 106H260', { 'stroke-width': 7, stroke: '#c79f65' })}<path d="M20 170H340V186H20z" fill="#f6e39a" />
      {r(212, 6, 30, 164, P)}{l('M218 60l8 12-6 10 10 14', { stroke: '#111', 'stroke-width': 2.5 })}<path d="M98 100l10 12-14 10z" fill="#6d5130" stroke="none" opacity=".75" />{lasai(110, 122)}{l('M140 46l-14-16M131 55l-12-14', { stroke: '#e0a800', 'stroke-width': 3 })}</>,
    vietos: { danga: [128, 60, 24], gegnes: [104, 114, 24], kaminas: [226, 80, 24] },
  },
  radiatorius: {
    vaizdas: <><path d="M0 0H360V200H0z" fill="#fbfbf9" stroke="none" /><path d="M0 176H360V200H0z" fill={M} />{langas(120, 0, 120, 60)}{r(110, 60, 140, 8, '#fff')}{r(110, 86, 140, 74, '#fff')}{[122, 138, 154, 170, 186, 202, 218, 234].map((x) => l(`M${x} 90V156`))}{l('M250 98h30V0M250 150h44V0', { 'stroke-width': 5, stroke: '#69736f' })}{r(252, 90, 20, 16, '#ffc627')}
      {l('M130 82q-6-8 0-14M160 82q-6-8 0-14M190 82q-6-8 0-14', { stroke: '#b02a1c' })}</>,
    vietos: { termostatas: [262, 98, 22], radiatorius: [170, 124, 34] },
  },
  laiptine: {
    vaizdas: <><path d="M0 0H360V200H0z" fill="#f1f2ee" stroke="none" /><path d="M0 0H360L320 24H40z" fill="#fff" />{l('M40 24V170M320 24V170M40 170H320')}<path d="M0 200 40 170H320l40 30z" fill={T} /><path d="M136 6q24-6 40 2t-6 12-34-4z" fill="#c9a563" opacity=".75" stroke="none" />{r(60, 62, 58, 64, '#fff')}{r(66, 68, 20, 24, '#fff4c4')}{r(92, 68, 20, 18, '#fff')}{r(68, 98, 40, 20, '#fff')}{l('M70 74h12M70 80h12M96 74h12M72 104h32M72 110h24', plona)}
      {r(146, 58, 70, 112, '#aeb5b0')}{l('M181 58V170')}{r(222, 104, 8, 16, '#ffc627')}{r(250, 70, 46, 100, '#7a4f3e')}<circle cx="288" cy="122" r="3" fill="#ffc627" /></>,
    vietos: { lubos: [156, 12, 24], skelbimai: [90, 92, 34], liftas: [182, 112, 34] },
  },
  katiline: {
    vaizdas: <><path d="M0 0H360V200H0z" fill="#f4f4f1" stroke="none" /><path d="M0 176H360V200H0z" fill={T} />{r(50, 44, 74, 104, '#fff')}{r(64, 58, 46, 18, '#20282a')}<text x="72" y="72" font-size="13" fill="#7be0a4" stroke="none">55 °C</text>{r(64, 118, 46, 20, '#fff4c4')}{l('M68 124h36M68 131h24', plona)}{l('M87 44V0', { 'stroke-width': 12, stroke: '#aeb5b0' })}{l('M66 148v28M86 148v28M106 148v28', { 'stroke-width': 4, stroke: '#c0704a' })}
      {r(150, 70, 54, 106, '#e4e8e6')}{r(230, 40, 100, 62, '#fff')}<circle cx="258" cy="71" r="17" fill={S} />{l('M258 54v34M241 71h34', plona)}{r(286, 52, 34, 12, '#9ca6a2')}{r(286, 70, 34, 12, '#d9d3bf')}{l('M250 40V0M310 40V0', { 'stroke-width': 13, stroke: '#cfd6d3' })}</>,
    vietos: { katilas: [87, 126, 28], rekuperatorius: [294, 68, 30] },
  },
  pamatas: {
    vaizdas: <>{zeme(112)}<path d="M0 112H360V200H0z" fill="#c9b79d" stroke="none" />{r(60, 6, 240, 76, P)}{[20, 34, 48, 62].map((y) => l(`M60 ${y}H300`, { 'stroke-width': .8, opacity: .5 }))}{langas(150, 16, 50, 44)}{r(52, 82, 256, 78, '#b3bab6')}{r(40, 160, 280, 14, '#9ba39f')}
      <path d="M118 82l7 14-6 12 10 14-5 14 9 24" fill="none" stroke="#111" stroke-width="3.500" /><path d="M308 106l44 12v-6H308z" fill="#8c958f" />{l('M308 106l44 11', { 'stroke-width': 4, stroke: '#69736f' })}{l('M322 98q12 0 20 8M334 99l9 8-11 1', { stroke: '#3f87b0' })}{l('M52 106 8 116', { 'stroke-width': 4, stroke: '#69736f' })}</>,
    vietos: { trukis: [122, 110, 26], nuogrinda: [330, 110, 24] },
  },
  rusys_namo: {
    vaizdas: <><path d="M0 0H360V200H0z" fill="#e3e6e2" stroke="none" />{[30, 60, 90, 120, 150].map((y) => l(`M0 ${y}H360`, { 'stroke-width': .8, stroke: '#9ba6a1' }))}{[40, 120, 200, 280].map((x) => l(`M${x} 0V30M${x + 40} 30V60M${x} 60V90M${x + 40} 90V120M${x} 120V150`, { 'stroke-width': .8, stroke: '#9ba6a1' }))}
      <path d="M0 112q40-12 90 0t100-4 90 6 80-6V164H0z" fill="#7f9a93" opacity=".5" stroke="none" />{l('M0 112q40-12 90 0t100-4 90 6 80-6', { stroke: '#fff', 'stroke-width': 5 })}<path d="M0 164H360V200H0z" fill={T} /><path d="M200 182q30-14 80-4t30 16-70 4-40-16" fill="#3f87b0" opacity=".65" stroke="none" />{r(236, 12, 70, 34, D)}{l('M271 12v34', plona)}
      {r(24, 150, 100, 8, M)}{l('M32 158v10M74 158v10M116 158v10', { 'stroke-width': 4, stroke: '#a88a63' })}{r(34, 116, 38, 34, '#caa67a')}{r(74, 126, 36, 24, '#e9d8b9')}</>,
    vietos: { siena: [168, 122, 28], grindys: [252, 184, 24] },
  },
  vanduo: {
    vaizdas: <><path d="M0 0H360V78H0z" fill="#eef4f6" stroke="none" /><path d="M0 78H360V200H0z" fill="#c9b79d" stroke="none" />{l('M0 78H360')}<path d="M0 158H360V200H0z" fill="#8fb9cf" stroke="none" opacity=".8" />{r(66, 44, 64, 128, '#dfe5e2')}{[66, 88, 110, 132].map((y) => l(`M66 ${y}H130`))}<path d="M69 148H127V171H69z" fill="#3f87b0" stroke="none" />
      {l('M74 44V14M122 44V14')}<path d="M62 16 98 0l36 16z" fill="#8c6f63" />{l('M74 24h48M98 24v84', plona)}<path d="M90 108h16l-2 16H92z" fill="#9ca6a2" />{r(246, 60, 44, 18, '#9ca6a2')}{r(262, 78, 12, 122, '#e4e8e6')}{r(259, 150, 18, 34, '#69736f')}{l('M290 70h40V20h30', { 'stroke-width': 5, stroke: '#2f78a5' })}<g font-size="14" stroke="none" fill={L}><text x="140" y="70">šulinys</text><text x="240" y="50">gręžinys</text></g></>,
    vietos: { sulinys: [98, 150, 30], grezinys: [268, 70, 24] },
  },
  nuotekos: {
    vaizdas: <><path d="M0 0H360V74H0z" fill="#eef4f6" stroke="none" /><path d="M0 74H360V200H0z" fill="#c9b79d" stroke="none" />{l('M0 74H360')}{r(8, 14, 62, 76, '#e6b9a6')}<path d="M2 16 39-6l37 22z" fill="#8c6f63" />{langas(24, 30, 30, 26)}{l('M56 90v18h54', { 'stroke-width': 8, stroke: '#a5653c' })}
      {r(110, 92, 150, 78, '#dfe5e2')}{l('M160 100v70M210 108v62')}<path d="M112 116H159V169H112z" fill="#8a7550" stroke="none" /><path d="M161 122H209V169H161z" fill="#a9a27c" stroke="none" /><path d="M211 128H258V169H211z" fill="#8fb9cf" stroke="none" />{r(122, 66, 28, 26, '#7d8885')}{r(116, 60, 40, 8, '#59635f')}{r(222, 66, 28, 26, '#7d8885')}{r(216, 60, 40, 8, '#59635f')}
      {l('M260 126h40v34h54', { 'stroke-width': 8, stroke: '#7d9aa8' })}{lasai(314, 172)}{lasai(336, 172)}{r(176, 44, 26, 30, '#fff')}{l('M182 54h14M182 61h14', plona)}</>,
    vietos: { bakas: [136, 120, 34], isleidimas: [324, 168, 26] },
  },
  kaminas: {
    vaizdas: <><path d="M0 0H360V200H0z" fill="#f4f4f1" stroke="none" /><path d="M0 176H360V200H0z" fill={T} />{r(150, 0, 60, 120, P)}{[14, 28, 42, 56, 70, 84, 98].map((y) => l(`M150 ${y}h60`, { 'stroke-width': .8, opacity: .6 }))}{r(0, 60, 150, 16, M)}{r(210, 60, 150, 16, M)}{r(130, 120, 100, 58, '#c9cfcb')}{r(146, 132, 68, 32, L)}<path d="M160 162q4-20 14-24 0 10 8 6 12 6 12 18z" fill="#ffc627" stroke="none" />
      <path d="M164 4l7 12-6 10 10 12-6 12" fill="none" stroke="#111" stroke-width="3.500" /><path d="M158 6q24 14 12 44-14-8-12-44" fill="#111" opacity=".25" stroke="none" />{r(280, 122, 50, 32, '#fff')}{l('M286 130h38M286 138h38M286 146h38')}<circle cx="292" cy="90" r="10" fill="#fff" /><circle cx="292" cy="90" r="3" fill="#b02a1c" stroke="none" />{r(30, 142, 70, 34, '#caa67a')}{l('M36 152h58M36 164h58', plona)}</>,
    vietos: { plysys: [170, 32, 26], sija: [140, 68, 18], anga: [305, 138, 30] },
  },
  ribos: {
    vaizdas: <><path d="M0 0H360V200H0z" fill="#dce6d5" stroke="none" /><path d="M70 24H250V176H70z" fill="#eaf1e4" stroke="#b02a1c" stroke-width="3" stroke-dasharray="9 6" />{l('M62 16H274L284 184H62z', { 'stroke-width': 4, stroke: '#8a6d5b' })}{[74, 98, 122, 146, 170, 194, 218, 242, 266].map((x) => l(`M${x} 12v8`, { stroke: '#8a6d5b' }))}{r(104, 54, 78, 60, '#e6b9a6')}{l('M104 54l39 30 39-30M143 84v30M104 114l39-30 39 30', plona)}{r(238, 124, 34, 38, '#cfd4d1')}
      {[[70, 24], [250, 24], [250, 176], [70, 176]].map(([x, y]) => <circle cx={x} cy={y} r="5" fill="#b02a1c" stroke="none" />)}<g font-size="14" stroke="none"><text x="78" y="168" fill="#b02a1c">riba plane</text><text x="292" y="60" fill={L}>tvora</text></g>{l('M290 62 276 66', plona)}</>,
    vietos: { tvora: [262, 92, 28], taskas: [250, 24, 18], garazas: [256, 143, 26] },
  },
  kelias: {
    vaizdas: <><path d="M0 0H360V200H0z" fill="#dce6d5" stroke="none" /><path d="M0 164H360V200H0z" fill="#aab1ad" />{l('M0 182H360', { stroke: '#fff', 'stroke-dasharray': '16 12', 'stroke-width': 3 })}<path d="M60 88H300V164H60z" fill="#f3e6d3" /><path d="M60 8H300V88H60z" fill="#eaf1e4" /><path d="M206 88h36v76h-36z" fill="#ffc627" opacity=".55" stroke="none" />{l('M206 88v76M242 88v76', { 'stroke-dasharray': '7 5' })}{l('M224 156V100M216 110l8-11 8 11', { 'stroke-width': 4 })}{r(100, 22, 66, 44, '#e6b9a6')}{l('M100 22l33 22 33-22M133 44v22', plona)}{r(84, 108, 56, 40, '#cfd4d1')}
      <g font-size="14" stroke="none" fill={L}><text x="172" y="50">jūsų sklypas</text><text x="68" y="104">kaimyno sklypas</text></g>{l('M12 34 348 14', { 'stroke-width': 1.6 })}{l('M30 16v38M20 22h20M330 2v32M320 8h20', { 'stroke-width': 3 })}</>,
    vietos: { ivaziavimas: [224, 128, 30], linija: [262, 20, 20] },
  },
  registras: {
    vaizdas: <><path d="M0 0H360V200H0z" fill="#e8ebe9" stroke="none" />{r(22, 10, 176, 180, '#fff')}<g font-size="14" stroke="none" fill={L}><text x="34" y="34" font-weight="700">Registro išrašas</text><text x="34" y="66">Paskirtis: gyvenamoji</text><text x="34" y="96">Baigtumas: 82 %</text></g>{l('M34 42h152M34 74h152M34 104h152M34 128h120', { 'stroke-width': 1, stroke: '#aab4b0' })}{r(34, 146, 152, 32, L, { rx: 4 })}<text x="110" y="169" text-anchor="middle" font-size="20" font-weight="700" stroke="none" fill="#fff">PAVYZDYS</text>
      {r(222, 40, 118, 120, '#fff')}<path d="M238 78h58v64h-58z" fill="#e6b9a6" /><path d="M296 100h32v42h-32z" fill="none" stroke="#b02a1c" stroke-width="3" stroke-dasharray="6 5" />{l('M267 78v64M238 110h58', plona)}<g font-size="14" stroke="none" fill={L}><text x="232" y="60">Planas</text></g></>,
    vietos: { baigtumas: [122, 92, 24], priestatas: [312, 121, 26] },
  },
  sklypas: {
    vaizdas: <><path d="M0 0H360V200H0z" fill="#dce6d5" stroke="none" /><path d="M0 158H360V200H0z" fill="#aab1ad" />{l('M0 179H360', { stroke: '#fff', 'stroke-dasharray': '16 12', 'stroke-width': 3 })}<path d="M78 24H238V150H78z" fill="#eaf1e4" stroke-dasharray="7 5" />{l('M70 18H246V150', { 'stroke-width': 3, stroke: '#8a6d5b' })}{r(112, 46, 76, 58, '#e6b9a6')}{l('M112 46l38 29 38-29M150 75v29M112 104l38-29 38 29', plona)}{r(194, 108, 30, 50, '#cfd4d1')}{r(199, 122, 20, 32, '#4d6f8a', { rx: 5 })}
      {r(268, 34, 70, 72, '#fff', { 'stroke-dasharray': '4 4' })}{l('M284 106V20h40M324 20v14', { stroke: '#b08200', 'stroke-width': 4 })}<path d="M10 130q20-14 44-4t18 20-40 8-22-24" fill="#3f87b0" opacity=".6" stroke="none" />{l('M22 126v-16M32 122v-18M44 124v-14', { stroke: '#5f7d45', 'stroke-width': 3 })}</>,
    vietos: { kelias: [120, 178, 22], parkavimas: [209, 134, 26], kaimynas: [300, 62, 36], riba: [242, 60, 22], vanduo: [40, 134, 28] },
  },
};

export function Piesinelis({ v, zyma, apie }: { v: Piesinys; zyma: string; apie: string }) {
  const s = SCENOS[v], [x, y, sp] = s.vietos[zyma];
  return (
    <svg viewBox="0 0 360 200" role="img" aria-label={`${v === 'registras' ? 'Pavyzdys, ne šio būsto dokumentas' : 'Piešinys'}: ${apie}`} stroke={L} stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      {s.vaizdas}
      <circle cx={x} cy={y} r={sp} fill="#ffc627" fill-opacity=".28" stroke={L} stroke-width="7" />
      <circle cx={x} cy={y} r={sp} fill="none" stroke="#ffc627" stroke-width="4" />
    </svg>
  );
}
export const yraVieta = (v: Piesinys, z: string) => !!SCENOS[v].vietos[z];
