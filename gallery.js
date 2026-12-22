'use strict';
const $ = selector => document.querySelector(selector);
const params = new URLSearchParams(location.search);
let lang = params.get('lang') === 'ru' ? 'ru' : 'en';
let stopped = false;
const labels = {
  en:['Andrey Voitov','Games','Game portfolio','Play','Pause all','Play all','Previous clip','Next clip','Back to top','Download GIF','Game developer & designer','Clip'],
  ru:['Андрей Войтов','Игры','Игровое портфолио','Играть','Пауза','Смотреть','Предыдущий ролик','Следующий ролик','Наверх','Скачать GIF','Разработчик игр и геймдизайнер','Ролик']
};
const icons = {
  arrow:'M4 10h12m-5-5 5 5-5 5',
  save:'M10 2v10m-4-4 4 4 4-4M3 13v4h14v-4',
  start:'M6 4l10 6-10 6Z',
  pause:'M7 4v12m6-12v12'
};
function svg(key) {
  return '<svg aria-hidden="true" viewBox="0 0 20 20" class="'+key+'"><path d="'+icons[key]+'"/></svg>';
}
const sections = games.map((game,i)=>{
  const section=document.createElement('section');
  section.id=game.id;
  section.setAttribute('aria-labelledby',game.id+'-title');
  const n=String(i+1).padStart(2,'0');
  section.innerHTML=`<div class="info">
    <img class="cover" alt="" src="icons/${game.id}.webp" width="76" height="76">
    <div class="title"><small><span>${n}</span><b></b></small><h2 id="${game.id}-title"></h2></div>
    <p></p>
    <a class="play" href="${game.url}" target="_blank" rel="noopener">${svg('start')}<span></span></a></div>
    <div class="reel" tabindex="0"></div>
    <div class="steps"><button class="prev">${svg('arrow')}</button><div class="dots"></div><button class="next">${svg('arrow')}</button></div>`;
  $('#gallery').append(section);
  const find=s=>section.querySelector(s);
  const reel=find('.reel');
  let current=0;
  const cards=[1,2,3].map(j=>{
    const tag=game.id+'-'+j;
    const fig=document.createElement('figure');
    fig.id=tag;
    fig.innerHTML=`<div class="media"><video muted loop playsinline preload="none" poster="stills/${tag}.jpg" data-src="clips/${tag}.mp4"></video></div>
      <figcaption><span></span><a download href="clips/${tag}.gif">${svg('save')} GIF</a></figcaption>`;
    reel.append(fig);
    const dot=document.createElement('button');
    dot.addEventListener('click',()=>move(j-1));
    find('.dots').append(dot);
    return {fig,dot,video:fig.querySelector('video')};
  });
  const link=document.createElement('a');
  link.href='#'+game.id;
  link.innerHTML=`<img src="icons/${game.id}.webp" alt="" width="30" height="30"><span></span>`;
  $('#links').append(link);
  link.onclick=e=>{
    e.preventDefault();
    $('#picker').open=false;
    document.querySelectorAll('.featured').forEach(el=>el.classList.remove('featured'));
    const dest=new URL(location.href);
    dest.searchParams.delete('clip');
    dest.hash=game.id;
    history.pushState(null,'',dest);
    syncLanguages();
    move(0,false);
    section.scrollIntoView();
  };
  function show(j) {
    current=j;
    cards.forEach(({dot},k)=>dot.setAttribute('aria-pressed',String(k===j)));
    find('.prev').disabled=j===0;
    find('.next').disabled=j===2;
  }
  const unit=()=>cards[1].fig.offsetLeft-cards[0].fig.offsetLeft;
  function move(j,smooth=true) {
    j=Math.min(2,Math.max(0,j));
    show(j);
    reel.scrollTo({left:unit()*j,behavior:smooth?'smooth':'instant'});
  }
  show(0);
  reel.addEventListener('scroll',()=>{
    if(reel.scrollWidth>reel.clientWidth)show(Math.min(2,Math.max(0,Math.round(reel.scrollLeft/unit()))));
  },{passive:true});
  reel.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();move(current+(e.key==='ArrowLeft'?-1:1));
    }
  });
  find('.prev').onclick=()=>move(current-1);
  find('.next').onclick=()=>move(current+1);
  return {section,move,update(){
    const [name,genre,desc,captions]=game[lang],t=labels[lang];
    find('b').textContent=genre;
    find('h2').textContent=name;
    link.querySelector('span').textContent=name;
    find('p').textContent=desc;
    find('.play span').textContent=t[3];
    find('.play').setAttribute('aria-label',t[3]+' · '+name);
    reel.setAttribute('aria-label',name);
    find('.prev').setAttribute('aria-label',t[6]);
    find('.next').setAttribute('aria-label',t[7]);
    cards.forEach(({fig,dot,video},k)=>{
      fig.querySelector('span').textContent=captions[k];
      video.setAttribute('aria-label',captions[k]);
      fig.querySelector('a').setAttribute('aria-label',t[9]+' · '+captions[k]);
      dot.setAttribute('aria-label',t[11]+' '+(k+1)+' · '+captions[k]);
    });
  }};
});
function syncLanguages(){
  document.querySelectorAll('#language a').forEach(a=>{
    const url=new URL(location.href);
    url.searchParams.set('lang',a.hreflang);
    a.href=url.href;
    a.setAttribute('aria-current',String(lang===a.hreflang));
  });
}
function updateMotion(){
  $('#motion').innerHTML=svg(stopped?'start':'pause')+labels[lang][stopped?5:4];
}
function translate(){
  const t=labels[lang];
  document.documentElement.lang=lang;
  document.title=t[0]+' · '+t[2];
  $('#author').innerHTML=t[0]+'<small>'+t[10]+'</small>';
  $('#menuName').textContent=t[1];
  $('h1').textContent=t[2];
  $('#up').textContent='↑ '+t[8];
  updateMotion();syncLanguages();
  sections.forEach(s=>s.update());
}
document.querySelectorAll('#language a').forEach(a=>{
  a.onclick=e=>{
    e.preventDefault();
    lang=a.hreflang;history.replaceState(null,'',a.href);translate();
  };
});
document.addEventListener('click',e=>{if(!e.target.closest('details'))$('#picker').open=false;});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#picker').open=false;});
function focusClip(){
  const clip=new URLSearchParams(location.search).get('clip');
  const match=/^([a-z]+)-([123])$/.exec(clip);
  const selected=match && sections.find(x=>x.section.id===match[1]);
  document.querySelectorAll('.featured').forEach(el=>el.classList.remove('featured'));
  if(selected){
    selected.move(Number(match[2])-1,false);
    document.getElementById(clip).classList.add('featured');
    selected.section.scrollIntoView();
  }
}
translate();
focusClip();
window.addEventListener('popstate',()=>{syncLanguages();focusClip();});
const videos=[...document.querySelectorAll('video')];
function playback(v){
  if(!v.isConnected)return;
  if(!v.visible||stopped||document.hidden){v.pause();return;}
  v.muted=true;
  if(!v.hasAttribute('src'))v.src=v.dataset.src;
  v.play().catch(()=>{});
}
const observer=new IntersectionObserver(entries=>{
  entries.forEach(({target,intersectionRatio})=>{
    target.visible=intersectionRatio>=.1;
    playback(target);
  });
},{threshold:[0,.1]});
videos.forEach(v=>{
  v.addEventListener('error',()=>{
    observer.unobserve(v);
    const img=new Image();
    img.alt=v.getAttribute('aria-label');
    img.src=stopped?v.poster:v.dataset.src.replace('.mp4','.gif');
    img.dataset.fallback=v.dataset.src.replace('.mp4','.gif');
    img.dataset.still=v.poster;
    v.replaceWith(img);
  },{once:true});
  observer.observe(v);
});
document.addEventListener('visibilitychange',()=>videos.forEach(playback));
$('#motion').onclick=()=>{
  stopped=!stopped;
  videos.forEach(playback);
  document.querySelectorAll('[data-fallback]').forEach(img=>img.src=stopped?img.dataset.still:img.dataset.fallback);
  updateMotion();
};
