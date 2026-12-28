import os,sys
d=os.path.dirname(os.path.abspath(__file__));r=lambda f:open(f,encoding='utf8').read()
g=r(d+'/../../sayyara/game.html');live=r(d+'/../../../sayyara/index.html')
NM='/home/claude/car/node_modules/'
s=g[g.index('/* ---------- places'):g.index('const MISSIONS=[')]+g[g.index('/* ---------- three scene'):g.index('/* ---------- game flow')]
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
rep("ring:[0,-148]}","ring:[0,-148]},\n table:{n:'الطَّاوِلَةُ',ring:[52,-45]},\n chair:{n:'الْكُرْسِيُّ',ring:[26,-95]}")
rep("return;}\nrenderer.set","throw e}\nrenderer.set")
rep("document.getElementById('pv').innerHTML=","document.getElementById('pv').style.display='flex';document.getElementById('pv').innerHTML=")
rep("keys[e.key]=1;if(e.key.startsWith('Arrow'))e.preventDefault();","keys[e.code]=1;if(e.code.startsWith('Arrow')&&!/^(TEXTAREA|INPUT)$/.test(e.target.tagName))e.preventDefault();")
rep("keys[e.key]=0;","keys[e.code]=0;")
rep("const bodyM=M(0xff66c4)","const bodyM=M(0xffd43b)")
rep("[24,-75],","")
rep("label('الدُّكَّانُ',-16,9.6,-26","label('الدُّكَّانُ',-16,13.6,-27")
rep("sp.position.set(x,y,z);scene.add(sp);","sp.position.set(x,y,z);scene.add(sp);LABS.push(sp);");rep('const SOLID=[];','const SOLID=[],LABS=[];')
s=s.replace('/*TOUCH*/',r(d+'/../../touch.js'))
props='''
/* أشياء الزبون: كرة فوق الدكان، حقيبة تحت الطاولة، كتاب على الكرسي */
{const b=new THREE.Mesh(new THREE.SphereGeometry(2,20,14),M(0xff66c4));b.position.set(-13,8,-22);b.castShadow=true;scene.add(b);
 const b2=new THREE.Mesh(new THREE.TorusGeometry(2,.22,8,24),M(0xffffff));b2.position.copy(b.position);b2.rotation.y=1;scene.add(b2);
 box(9,.8,14,0x9c5b32,64,7,-45);[[60.5,-51],[60.5,-39],[67.5,-51],[67.5,-39]].forEach(([x,z])=>box(.9,7,.9,0x7a4b2a,x,3.5,z));
 box(3,3.4,4.4,0xe2483d,62.5,1.7,-45);box(.4,1.2,2.4,0x9f2a22,60.9,1.6,-45);box(.6,.9,1.8,0x2a1d24,62.5,3.8,-45);solid(64,-45,9,14);
 box(6,.8,6,0xc68642,26,4,-107);box(6,7,.8,0xc68642,26,7.5,-110);[[23.5,-104.5],[28.5,-104.5],[23.5,-109.5],[28.5,-109.5]].forEach(([x,z])=>box(.7,4,.7,0x9c5b32,x,2,z));
 box(3.4,1,4,0x3a7bd5,26,4.95,-106.5);box(3.1,.6,3.8,0xffffff,26.25,4.95,-106.4);solid(26,-107,6,7);}
'''
i=s.index('// world bounds');s=s[:i]+props+s[i:]
s=s.replace("scene.add(car);\n","scene.add(car);\n{const c=document.createElement('canvas');c.width=256;c.height=80;const g=c.getContext('2d');g.fillStyle='#2a1d24';g.fillRect(0,0,256,80);g.fillStyle='#ffd43b';g.font='bold 54px \"Baloo Bhaijaan 2\",Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('تاكسي',128,42);const m=new THREE.Mesh(new THREE.BoxGeometry(2,.65,.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(0,3.1,.3);car.add(m)}\n",1)
out=r(d+'/head.html')+'<script>'+r(NM+'three/build/three.min.js').replace('</script','<\\/script')+'</script>\n<script>'+r(NM+'mqtt/dist/mqtt.min.js').replace('</script','<\\/script')+'</script>\n<script>\n'+r(d+'/bank.js')+'\n'+s+'\n'+r(d+'/game.js')+'</script></body></html>'
open(d+'/../../../omar-kull/taxi/index.html','w',encoding='utf8').write(out);print(len(out))
