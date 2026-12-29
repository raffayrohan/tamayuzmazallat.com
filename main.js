/* شبكة التميز V3 — vanilla, no libs */
document.documentElement.classList.add('js');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const WA='966500000000',waLink=t=>'https://wa.me/'+WA+'?text='+encodeURIComponent(t);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* header + burger */
const header=$('#header'),burger=$('#burger'),menu=$('#mobileMenu');
addEventListener('scroll',()=>header.classList.toggle('scrolled',scrollY>40),{passive:true});
burger.addEventListener('click',()=>{const open=menu.hidden;menu.hidden=!open;header.classList.toggle('solid',open);burger.setAttribute('aria-expanded',open)});
menu.addEventListener('click',e=>{if(e.target.closest('a')){menu.hidden=true;header.classList.remove('solid')}});

/* ticker duplicate for loop */
const track=$('#tickerTrack');track.innerHTML+=track.innerHTML;

/* حرّك الشمس */
const hero=$('.hero'),sun=$('#sunRange'),sunNow=$('#sunNow');
function setSun(v){
  const t=v/100; /* 0 مغرب .. 1 صباح (RTL marks) */
  hero.style.setProperty('--sun-angle',(62+t*96)+'deg');
  hero.style.setProperty('--slat-shift',((t-.5)*260)+'px');
  hero.style.setProperty('--warm',(Math.abs(t-.5)*1.15).toFixed(2));
  hero.style.setProperty('--bright',(0.9+Math.sin(t*Math.PI)*0.22).toFixed(2));
  sunNow.textContent=t<.18?'المغرب':t<.45?'العصر':t<.72?'الظهر':'الصباح';
}
sun.addEventListener('input',()=>setSun(+sun.value));setSun(+sun.value);

/* material picker */
const MATS={
 lexan:{t:'لكسان',img:'/images/barjolat-shadows.webp',cap:'لكسان — برجولات ومظلات جلسات',
  d:'ألواح شفافة أو نصف شفافة تدخل الضوء الطبيعي وتحجب المطر والغبار، مناسبة للجلسات التي تريدها مضيئة لا معتمة.',
  fit:'برجولات الجلسات، مظلات المداخل، تغطية الأحواش المضيئة',
  note:'الشفافية تعني حرارة أكثر من القماش المعتم، فاسأل عن اللون والسماكة في المعاينة',use:'برجولات · مظلات · سواتر'},
 panel:{t:'ساندوتش بانل',img:'/images/industrial-hall.webp',cap:'ساندوتش بانل — هناجر ومستودعات معزولة',
  d:'ألواح معزولة بطبقة عزل بين صاجين، تخفف انتقال حرارة الشمس إلى داخل الهنجر أو المستودع مقارنة بالتغطية المفردة.',
  fit:'هناجر ومستودعات التخزين، الورش، ملاحق الأسطح',
  note:'العزل يرفع التكلفة عن الشينكو المفرد، فحدد احتياجك الحقيقي قبل الاختيار',use:'هناجر · مستودعات · ملاحق'},
 steel:{t:'حديد',img:'/images/material-steel-mesh.webp',cap:'حديد وشبك مجلفن — سواتر وشبوك وهياكل',
  d:'الهيكل الأساسي لمعظم أعمالنا: أعمدة وعوارض المظلات والهناجر، وسواتر مغلقة أو شرائح، وشبوك مجلفنة للأراضي والمزارع.',
  fit:'هياكل المظلات والهناجر، سواتر الخصوصية، شبوك التسوير',
  note:'اسأل عن الدهان والحماية من الصدأ، وتُكتب المواصفة في عرض السعر',use:'مظلات · سواتر · هناجر · شبوك'},
 wpc:{t:'خشب / WPC',img:'/images/sawatir-slats.webp',cap:'شرائح خشب وWPC — سواتر وبرجولات',
  d:'مظهر الخشب الدافئ للسواتر والبرجولات، وWPC بديل مصنّع يقاوم الرطوبة والشمس أكثر من الخشب الطبيعي في أجواء الرياض.',
  fit:'سواتر الأحواش، برجولات الجلسات، واجهات المداخل',
  note:'الخشب الطبيعي يحتاج صيانة دورية، فاسأل عن الفرق بينه وبين WPC',use:'سواتر · برجولات'},
 tiles:{t:'قرميد',img:'/images/material-tiles.webp',cap:'قرميد — أسطح فلل وملاحق',
  d:'أسطح قرميد فخاري أو معدني تعطي الفيلا شكلها الكلاسيكي، وتُركّب على هيكل مائل مع العوازل أو بدونها حسب حالة السطح.',
  fit:'أسطح الفلل، الملاحق، المجالس الخارجية',
  note:'الوزن وحالة السطح يحددان الهيكل والعزل المناسبين، فيلزم معاينة أولاً',use:'قرميد · ملاحق · مجالس'}
};
const matImg=$('#matImg');
function setMat(key){
  const m=MATS[key];if(!m)return;
  matImg.src=m.img;matImg.alt='خامة '+m.t+' في أعمال شبكة التميز بالرياض';
  $('#matCap').textContent=m.cap;$('#matTitle').textContent=m.t;
  $('#matDesc').textContent=m.d;$('#matFit').textContent=m.fit;
  $('#matNote').textContent=m.note;$('#matUse').textContent=m.use;
  const wa=$('#matWa');wa.textContent='اسأل عن '+m.t+' عبر واتساب';
  wa.href=waLink('السلام عليكم، أرغب في الاستفسار عن خامة '+m.t+' لمشروعي في الرياض. سأرسل صورة المكان والمقاسات التقريبية.');
  $$('.p-chip').forEach(c=>{const on=c.dataset.mat===key;c.classList.toggle('is-on',on);c.setAttribute('aria-selected',on)});
}
$$('.p-chip').forEach(c=>c.addEventListener('click',()=>setMat(c.dataset.mat)));
setMat('lexan');

/* quote builder */
const sel={service:'مظلات',place:'الرياض — حي الملقا',start:'سأرسل صورة المكان والمقاسات التقريبية',time:'صباحاً'};
function buildMsg(){
  const msg='السلام عليكم، أرغب في عرض سعر لخدمة '+sel.service+'. الموقع: '+sel.place+'. '+sel.start+'. الوقت المناسب للتواصل: '+sel.time+'.';
  $('#builderMsg').textContent=msg;$('#builderWa').href=waLink(msg);
}
$$('.b-chips').forEach(group=>{
  group.addEventListener('click',e=>{
    const chip=e.target.closest('.b-chip');if(!chip)return;
    group.querySelectorAll('.b-chip').forEach(c=>c.classList.remove('is-on'));
    chip.classList.add('is-on');sel[group.dataset.group]=chip.dataset.val;buildMsg();
  });
});
buildMsg();

/* gallery filter + progress */
const strip=$('#gStrip'),bar=$('#gBar');
$$('.g-chip').forEach(chip=>chip.addEventListener('click',()=>{
  $$('.g-chip').forEach(c=>c.classList.remove('is-on'));chip.classList.add('is-on');
  const f=chip.dataset.filter;
  $$('.g-item').forEach(it=>it.classList.toggle('is-hidden',f!=='all'&&it.dataset.cat!==f));
  strip.scrollTo({left:0,behavior:reduced?'auto':'smooth'});gProgress();
}));
function gProgress(){
  const max=strip.scrollWidth-strip.clientWidth;
  const p=max>0?Math.abs(strip.scrollLeft)/max:0;
  bar.style.width=(12+p*88)+'%';
}
strip.addEventListener('scroll',gProgress,{passive:true});gProgress();

/* reveals + curtain + hangar draw + side index */
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;
  e.target.classList.add('in');
  if(e.target.id==='hangarSvg'||e.target.querySelector&&e.target.querySelector('#hangarSvg'))drawHangar();
  io.unobserve(e.target);
}),{threshold:.15});
$$('.reveal,.curtain').forEach(el=>io.observe(el));

function drawHangar(){
  $$('#hangarSvg .draw').forEach((p,i)=>{
    const len=p.getTotalLength();
    p.style.strokeDasharray=len;p.style.strokeDashoffset=reduced?0:len;
    if(!reduced)p.animate([{strokeDashoffset:len},{strokeDashoffset:0}],
      {duration:1400,delay:i*130,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});
  });
}
const bp=$('.blueprint');if(bp)io.observe(bp);

const sideNum=$('#sideNum'),sideName=$('#sideName');
const ioIdx=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){sideNum.textContent=e.target.dataset.index;sideName.textContent=e.target.dataset.name}
}),{rootMargin:'-42% 0px -52% 0px'});
$$('[data-index]').forEach(el=>ioIdx.observe(el));

/* process rail fill */
const rail=$('#processRail'),fill=$('#railFill');
function railFill(){
  if(!rail)return;const r=rail.getBoundingClientRect();
  const p=Math.min(1,Math.max(0,(innerHeight*.78-r.top)/r.height));
  if(innerWidth<=860){fill.style.height=(p*100)+'%';fill.style.width='100%'}
  else{fill.style.width=(p*100)+'%';fill.style.height='100%'}
}
addEventListener('scroll',railFill,{passive:true});addEventListener('resize',railFill);railFill();

/* copy phone (desktop) / call (mobile) */
const copyBtn=$('#copyPhone');
copyBtn.addEventListener('click',async()=>{
  if(innerWidth<=860){location.href='tel:+966500000000';return}
  try{await navigator.clipboard.writeText('+966500000000');
    copyBtn.querySelector('.copy-hint').textContent='تم نسخ الرقم';
    setTimeout(()=>copyBtn.querySelector('.copy-hint').textContent='نسخ الرقم',2200);
  }catch(e){location.href='tel:+966500000000'}
});
