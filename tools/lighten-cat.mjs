// Makes the sculpted body lighter to draw: fewer faces, same look. Run it after sculpt-cat: npm i --no-save meshoptimizer && npm run lighten-cat && npm run lock-cat
// It drops the faces that change his shape, shading, coat and fur direction least. 20,000 was chosen by comparing pictures of every move with the full body.
import {pathToFileURL as u,fileURLToPath} from 'node:url';import {writeFileSync} from 'node:fs';import {resolve} from 'node:path';
import {MeshoptSimplifier as S,MeshoptEncoder as E} from 'meshoptimizer';
await S.ready;await E.ready;
const body=fileURLToPath(new URL('../cat/body.js',import.meta.url)),[,,f=20000,i=body,o=body]=process.argv,{POINTS:n,CORNERS:c,DATA}=await import(u(resolve(i)));
const b=new Uint8Array(Buffer.from(DATA,'base64'));let p=0;const take=k=>b.slice(p,p+=k);
const place=new Uint16Array(take(n*6).buffer),norm=new Int8Array(take(n*3).buffer),tint=take(n*3),flow=take(n),si=take(n*4),sw=take(n*4),ix=new Uint32Array(c);let was=0;
for(let k=0;k<c;k++){let d=0,a=0,v;do{v=b[p++];d|=(v&127)<<a;a+=7}while(v>127);was+=d&1?-(d+1)/2:d/2;ix[k]=was}
const P=Float32Array.from(place,v=>v/65535*4-2),A=new Float32Array(n*7);for(let k=0;k<n;k++){for(let j=0;j<3;j++){A[k*7+j]=norm[k*3+j]/127;A[k*7+3+j]=tint[k*3+j]/255}A[k*7+6]=flow[k]}
const [t,err]=S.simplifyWithAttributes(ix,P,3,A,7,[.3,.3,.3,1,1,1,.3],null,f*3,1);
const [map,m]=E.reorderMesh(t,true,true);const inv=new Uint32Array(m);map.forEach((v,k)=>{if(v!==0xffffffff)inv[v]=k});
const out=[],put=(a,s)=>{for(const k of inv)for(let j=0;j<s;j++)out.push(a[k*s+j]&255)};for(const k of inv)for(let j=0;j<3;j++){const v=place[k*3+j];out.push(v&255,v>>8)}
put(norm,3);put(tint,3);put(flow,1);put(si,4);put(sw,4);was=0;for(const v of t){let d=v-was;was=v;d=d<0?-d*2-1:d*2;while(d>127){out.push(d&127|128);d>>=7}out.push(d)}
if(c/3<=f){console.log('Already light enough');process.exit()}
writeFileSync(o,`// Cattings' finished body, made by tools/sculpt-cat.mjs and tools/lighten-cat.mjs. Do not edit by hand.\nexport const POINTS = ${m}, CORNERS = ${t.length};\nexport const DATA = '${Buffer.from(out).toString('base64')}';\n`);console.log(f,'->',t.length/3,'faces',m,'points err',err.toFixed(4));
