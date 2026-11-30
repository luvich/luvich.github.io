// Native Node middleware; no Vite module runner or production route.
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const {createHash} = require('node:crypto');
const prefix = '/images/luvich-media/';
const endpoint = '/dev/studio-media/';
const maxBytes = 8 * 1024 * 1024;
const maxFiles = 100;
const idPattern = /^[a-f0-9]{64}\.(png|jpg|webp)$/;
const mime = {png:'image/png',jpg:'image/jpeg',webp:'image/webp'};
const storage = path.join(os.homedir(), '.luvich-studio', 'media', createHash('sha256').update(path.resolve(__dirname,'../..')).digest('hex').slice(0,24));
function rasterType(b) {
  if(b.length>=33 && b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) && b.toString('ascii',12,16)==='IHDR') return 'png';
  if(b.length>=4 && b[0]===255 && b[1]===216 && b[2]===255 && b[b.length-2]===255 && b[b.length-1]===217) return 'jpg';
  if(b.length>=20 && b.toString('ascii',0,4)==='RIFF' && b.toString('ascii',8,12)==='WEBP' && b.readUInt32LE(4)+8===b.length && ['VP8 ','VP8L','VP8X'].includes(b.toString('ascii',12,16))) return 'webp';
  return null;
}
function local(req) {
  return ['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress) && /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(req.headers.host??'') && (!req.headers['sec-fetch-site']||['same-origin','none'].includes(req.headers['sec-fetch-site']));
}
function createMediaMiddleware(dir=storage) {
  let queue=Promise.resolve();
  return async (req,res,next)=>{
    const route=(req.url??'').split('?')[0];
    if(route!==endpoint && route!==endpoint.slice(0,-1) && !route.startsWith(prefix))return next();
    const reply=(status,data)=>{res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(data));};
    res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cross-Origin-Resource-Policy','same-origin');
    if(!local(req))return reply(403,{error:'Media Studio chỉ hoạt động trên máy cục bộ.'});
    try {
      if(route.startsWith(prefix)) {
        const id=route.slice(prefix.length);if(!idPattern.test(id))return reply(404,{error:'Image not found'});
        if(!['GET','HEAD'].includes(req.method))return reply(405,{error:'GET required'});
        let bytes;try{bytes=await fs.readFile(path.join(dir,id));}catch(e){if(e.code==='ENOENT')return next();throw e;}
        if(rasterType(bytes)!==id.split('.').pop())return reply(404,{error:'Invalid image'});
        res.setHeader('Content-Type',mime[id.split('.').pop()]);res.setHeader('Content-Length',bytes.length);res.setHeader('Content-Security-Policy',"default-src 'none'; sandbox");
        return res.end(req.method==='HEAD'?undefined:bytes);
      }
      await fs.mkdir(dir,{recursive:true,mode:0o700});
      const list=async()=>{const entries=await fs.readdir(dir,{withFileTypes:true});return Promise.all(entries.filter(e=>e.isFile()&&idPattern.test(e.name)).sort((a,b)=>a.name.localeCompare(b.name)).map(async e=>({id:e.name,src:prefix+e.name,bytes:(await fs.stat(path.join(dir,e.name))).size})));};
      if(req.method==='GET')return reply(200,{images:await list()});
      if(req.method!=='POST')return reply(405,{error:'GET or POST required'});
      if(req.headers.origin!==`http://${req.headers.host}` || !Object.values(mime).includes(req.headers['content-type']))return reply(403,{error:'Same-origin raster upload required'});
      if(Number(req.headers['content-length'])>maxBytes)return reply(413,{error:'Ảnh tối đa 8 MiB.'});
      let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>maxBytes){chunks.length=0;}else chunks.push(chunk);}
      if(size>maxBytes)return reply(413,{error:'Ảnh tối đa 8 MiB.'});
      const bytes=Buffer.concat(chunks),ext=rasterType(bytes);if(!ext||mime[ext]!==req.headers['content-type'])return reply(415,{error:'Chỉ nhận PNG, JPEG, WebP đúng định dạng.'});
      const id=createHash('sha256').update(bytes).digest('hex')+'.'+ext;
      const write=queue.then(async()=>{const images=await list();if(images.some(i=>i.id===id))return;if(images.length>=maxFiles)throw new Error('Kho ảnh đã đạt giới hạn 100 ảnh.');await fs.writeFile(path.join(dir,id),bytes,{flag:'wx',mode:0o600});});queue=write.catch(()=>{});await write;
      return reply(201,{id,src:prefix+id,bytes:bytes.length});
    }catch(e){if(!res.writableEnded&&!res.destroyed){console.error('[luvich-media]',e);reply(400,{error:e instanceof Error&&e.message.startsWith('Kho ảnh')?e.message:'Không xử lý được ảnh; kiểm tra Terminal.'});}}
  };
}
module.exports={createMediaMiddleware,rasterType,storage};
