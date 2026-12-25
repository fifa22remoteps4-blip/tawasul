import os
d=os.path.dirname(os.path.abspath(__file__));r=lambda f:open(os.path.join(d,f),encoding='utf8').read()
open(os.path.join(d,'../../omar-kull/index.html'),'w',encoding='utf8').write(r('page.html').replace('/*PICS*/',r('pics.json')).replace('/*DATA*/',r('data.js')))
