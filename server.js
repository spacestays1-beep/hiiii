import express from 'express';
import fetch from 'node-fetch';
import ical from 'node-ical';
import dotenv from 'dotenv';
dotenv.config();
const app = express();
const ICS_URLS = (process.env.ICS_URLS||'').split(',').map(s=>s.trim()).filter(Boolean).map(p=>{const [n,u]=p.split('|');return {name:n?.trim()||'Objekt',url:u?.trim()||''};});
app.use(express.static('public'));
app.get('/api/health', (_req,res)=>res.json({ok:true,properties:ICS_URLS.map(x=>x.name)}));
app.get('/api/calendars', async (_req,res)=>{
  try{
    const all=[];
    for(const {name,url} of ICS_URLS){
      if(!url) continue;
      const r = await fetch(url); if(!r.ok) throw new Error('Fetch fail');
      const txt = await r.text();
      const data = ical.parseICS(txt);
      Object.values(data).forEach(ev=>{
        if(ev.type==='VEVENT'){
          all.push({property:name,title:`${name} (belegt)`,start:ev.start,end:ev.end,allDay:true});
        }
      });
    }
    res.json({events:all});
  }catch(e){ res.status(500).json({error:'ICS konnte nicht gelesen werden'}); }
});
const port = process.env.PORT||3000;
app.listen(port, ()=>console.log('Running on http://localhost:'+port));
