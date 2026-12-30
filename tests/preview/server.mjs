import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {extname} from 'node:path'
const local=['music.html','callback.js','drive.wav','index.html','preview.css','preview.js']
const allowed=['spotify-config.js','pulse.css','pulse-core.js','demos.js','foods.js','gym.js','coach-tools.js','fuel.js','journey.js','squad.js','day.js','reel.js','pulse.js','spotify-account.js','motion.js','muscles.js','vendor/barcode.js','vendor/three.js']
const port=41872
createServer((req,res)=>{
 const path=req.url.split('?')[0].slice(1)||'index.html'
 if(req.headers.host!=='127.0.0.1:'+port||!['GET','HEAD'].includes(req.method)||!(allowed.includes(path)||local.includes(path)||/^demos\/[0-7]\d\.mp4$/.test(path))){res.writeHead(404).end();return}
 try{
 const file=readFileSync(new URL((local.includes(path)?'./':'../../public-site/')+path,import.meta.url))
 res.setHeader('Content-Type',({'.wav':'audio/wav','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.mp4':'video/mp4'})[extname(path)])
 res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob: https://i.scdn.co https://image-cdn-ak.spotifycdn.com; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; connect-src https://accounts.spotify.com https://api.spotify.com; base-uri 'none'; frame-ancestors 'none'; form-action 'none'")
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Accept-Ranges','bytes')
 const m=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
 if(m){const a=+m[1],b=Math.min(file.length-1,m[2]?+m[2]:file.length-1);if(a>b){res.writeHead(416).end();return}res.writeHead(206,{'Content-Range':'bytes '+a+'-'+b+'/'+file.length,'Content-Length':b-a+1});res.end(file.subarray(a,b+1));return}
 res.setHeader('Content-Length',file.length);res.end(file)
 }catch{res.writeHead(404).end()}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
