import os
d=os.path.dirname(os.path.abspath(__file__));r=lambda f:open(f,encoding='utf8').read()
T=r('/home/claude/car/node_modules/three/build/three.min.js')
open(d+'/../../sayyara/index.html','w',encoding='utf8').write(r(d+'/game.html').replace('/*THREE*/',T.replace('</script','<\\/script')).replace('/*TOUCH*/',r(d+'/../touch.js')))
