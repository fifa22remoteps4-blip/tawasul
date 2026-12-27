import esbuild from '/home/user/tools/node_modules/esbuild/lib/main.js';import fs from 'fs';
const r=await esbuild.build({entryPoints:['/home/user/game/src/main.js'],bundle:true,minify:true,format:'iife',write:false,charset:'utf8',target:'es2020'});
const f=(p,n,w)=>`@font-face{font-family:'${n}';font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync('/home/user/tools/node_modules/@fontsource/'+p).toString('base64')}) format('woff2');unicode-range:U+0600-06FF,U+200C-200E,U+25CC,U+FB50-FDFF,U+FE70-FEFC}`;
const css=f('baloo-bhaijaan-2/files/baloo-bhaijaan-2-arabic-600-normal.woff2','Baloo Bhaijaan 2','600')+f('baloo-bhaijaan-2/files/baloo-bhaijaan-2-arabic-800-normal.woff2','Baloo Bhaijaan 2','800')+f('noto-naskh-arabic/files/noto-naskh-arabic-arabic-600-normal.woff2','Noto Naskh Arabic','600')+fs.readFileSync('/home/user/game/src/style.css','utf8');
const html=`<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>رجال الفجر · تواصل</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#0f1540"><style>${css}</style></head>
<body><canvas id="cv"></canvas><main id="ui"></main><div id="boot">لَحْظَةً…</div><div id="err" role="alert" hidden></div>
<script>${r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')}</script></body></html>`;
fs.mkdirSync('/home/user/game/dist',{recursive:true});fs.writeFileSync('/home/user/game/dist/index.html',html);console.log(html.length);
