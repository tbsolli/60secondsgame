// Build a self-contained native bundle without changing the Pages PWA.
import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
mkdirSync('www',{recursive:true})
for(const name of ['icon.png','manifest.webmanifest'])copyFileSync('docs/'+name,'www/'+name)
const html=readFileSync('docs/index.html','utf8')
writeFileSync('www/index.html',html.replace('</style>',`
body{padding-inline:env(safe-area-inset-left) env(safe-area-inset-right);overflow-x:hidden}
main{padding-top:max(18px,env(safe-area-inset-top));padding-bottom:max(18px,env(safe-area-inset-bottom))}
</style>`))
let js=readFileSync('docs/game.js','utf8')
function edit(before,after){
 const changed=js.replace(before,()=>after)
 if(changed===js)throw Error('Native integration needs review: '+before)
 js=changed
}
edit('navigator.vibrate?.(ok ? 9 : 35)',"Capacitor.Plugins.Haptics.impact({style:ok?'LIGHT':'MEDIUM'}).catch(()=>{})")
edit('navigator.vibrate ?', "Capacitor.isPluginAvailable('Haptics') ?")
edit("location.href.split('#')[0]", "'https://tbsolli.github.io/60secondsgame/'")
edit(/if \(navigator.share\)[\s\S]*?else \{[\s\S]*?\n    \}/,`await Capacitor.Plugins.Share.share({title:'60 Seconds',text:tr('Slår du ','Can you beat ')+score+tr(' i ',' in ')+names[mode]+'?',url})`)
edit(/<button onclick="updateGame\(this\)">[\s\S]*?<\/p>/,`<button onclick="privacy()">\${tr('Personvern','Privacy')}</button><p>\${tr('Oppdater via TestFlight eller App Store.','Update through TestFlight or the App Store.')}</p>`)
edit(/if \('serviceWorker' in navigator\)[\s\S]*?function card\(\) \{/,`
function privacy(){
 main.innerHTML='<header><h2>'+tr('Personvern','Privacy')+'</h2>'+closeBtn+tr('</header><p>Spillet lagrer rekorder, progresjon og valg på enheten. Det finnes ingen konto, reklame eller sporing. Du velger selv om du deler poeng, duell-lenker eller resultatkort. Kort lagres midlertidig i appens hurtigbuffer. Slett appen for å fjerne lokale data.</p>','</header><p>Your scores, progress and settings stay on this device. No accounts, ads or tracking. You choose when to share scores, challenge links or scorecards. Cards are temporarily cached. Delete the app to remove local data.</p>')
}
async function card(){`)
edit(/const link = document.createElement\('a'\)[\s\S]*?link.click\(\)/,`
  const fs=Capacitor.Plugins.Filesystem
  const file={path:'result-'+Date.now()+'.png',directory:'CACHE'}
  try {
    const {uri}=await fs.writeFile({...file,data:c.toDataURL().split(',')[1]})
    await Capacitor.Plugins.Share.share({files:[uri],title:'60 Seconds'})
  }catch(e){
    if(!/cancel/i.test(e.message))alert(tr('Kunne ikke dele resultatkortet.','Could not share the scorecard.'))
  }finally{
    await fs.deleteFile(file).catch(()=>{})
  }`)
writeFileSync('www/game.js',js)
