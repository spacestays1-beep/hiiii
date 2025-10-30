// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', e=>{
    const id = a.getAttribute('href').slice(1);
    const el = document.getElementById(id);
    if(el){ e.preventDefault(); el.scrollIntoView({behavior:'smooth', block:'start'}); }
  });
});
// Slideshow
(function(){
  const slides = Array.from(document.querySelectorAll('.slide'));
  if(!slides.length) return;
  let i = slides.findIndex(s => s.classList.contains('active'));
  if(i < 0){ i = 0; slides[0].classList.add('active'); }
  setInterval(()=>{
    slides[i].classList.remove('active');
    i = (i + 1) % slides.length;
    slides[i].classList.add('active');
  }, 3000);
})();
// Kalender via API
(async function(){
  try {
    const res = await fetch('/api/calendars');
    const data = await res.json();
    if(!data || !data.events){ return; }
    const events = data.events;
    const props = [...new Set(events.map(e => e.property))];
    const colors = ['#16a34a','#06b6d4','#f59e0b','#ef4444','#8b5cf6','#22c55e','#0ea5e9','#e11d48'];
    const colorMap = Object.fromEntries(props.map((p,i)=>[p, colors[i % colors.length]]));
    const legend = document.getElementById('legend');
    props.forEach(p=>{
      const el = document.createElement('span');
      el.className = 'badge';
      el.innerHTML = `<span class="dot" style="display:inline-block;width:10px;height:10px;border-radius:999px;background:${colorMap[p]}"></span> ${p}`;
      legend.appendChild(el);
    });
    const fcEvents = events.map(e => ({ title:e.title, start:e.start, end:e.end, allDay:true, color:colorMap[e.property] }));
    const el = document.getElementById('calendar'); if(!el) return;
    const calendar = new FullCalendar.Calendar(el, { initialView:'dayGridMonth', height:'auto', headerToolbar:{ left:'prev,next today', center:'title', right:'dayGridMonth,timeGridWeek,listWeek' }, events: fcEvents });
    calendar.render();
  } catch (e) { console.warn('Kalender konnte nicht geladen werden.', e); }
})();
