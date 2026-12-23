const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path=require('path');
(async()=>{
  const out=process.argv[2]; const stills=(process.argv[3]||'').split(',').filter(Boolean).map(Number);
  const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920}});
  await p.goto('file://'+path.resolve('scene.html')); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(500);
  if(stills.length){for(const t of stills){await p.evaluate(t=>seek(t),t);await p.screenshot({path:`still-${t}.jpg`,type:'jpeg',quality:90});}await b.close();return;}
  const dur=await p.evaluate(()=>DURATION),fps=30,n=dur*fps;
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-movflags','+faststart','-an',out]);
  for(let i=0;i<n;i++){await p.evaluate(t=>seek(t),i/fps);const buf=await p.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
  ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('ok');
})();
