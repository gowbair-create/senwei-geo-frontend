var nav=document.getElementById('nav');
window.addEventListener('scroll',function(){
  nav.classList.toggle('solid',window.scrollY>60);
});
var burger=document.getElementById('burger'),navLinks=document.getElementById('navLinks');
burger.addEventListener('click',function(){navLinks.classList.toggle('open')});
navLinks.addEventListener('click',function(e){
  var a=e.target.closest ? e.target.closest('a') : null;
  if(!a || (a.parentElement && a.parentElement.classList.contains('nav-item'))) return;
  navLinks.classList.remove('open');
});

var io=new IntersectionObserver(function(entries){
  entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('show');io.unobserve(e.target)}})
},{threshold:.12});
document.querySelectorAll('.reveal').forEach(function(el,i){el.style.transitionDelay=(i%4*.08)+'s';io.observe(el)});

function submitForm(e){e.preventDefault();toast('提交成功（演示）· 顾问将尽快联系您');e.target.reset()}
/* 漂浮光点 + 点击迸发粒子 */
(function(){
  var cv=document.getElementById('sparkles'),ctx=cv.getContext('2d');
  var W,H,dpr=Math.min(window.devicePixelRatio||1,2);
  var colors=['#0A3CBB','#0A3CBB','#00B8D9','#2A62F1','#36B37E','#F074AD'];
  var dots=[],bursts=[],pointer={x:-100,y:-100};
  function resize(){
    W=document.documentElement.clientWidth||window.innerWidth;H=window.innerHeight;
    cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    var target=Math.round(W*H/62000);target=Math.max(10,Math.min(target,18));
    dots=[];
    for(var i=0;i<target;i++)dots.push(newDot(true));
  }
  function newDot(init){
    return{x:Math.random()*W,y:init?Math.random()*H:-20,r:Math.random()*1.3+.7,
      c:colors[Math.floor(Math.random()*colors.length)],
      vy:Math.random()*.06+.025,sway:Math.random()*.3+.1,
      a:Math.random()*.28+.16,ph:Math.random()*Math.PI*2,sp:Math.random()*.008+.003,
      swayPh:Math.random()*Math.PI*2,swaySp:Math.random()*.005+.002};
  }
  function glow(x,y,r,color,alpha){
    var g=ctx.createRadialGradient(x,y,0,x,y,r*3);
    g.addColorStop(0,color);g.addColorStop(.3,color);g.addColorStop(1,'transparent');
    ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*3,0,Math.PI*2);ctx.fill();
    ctx.globalAlpha=alpha*1.3;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,r*.45,0,Math.PI*2);ctx.fill();
    ctx.globalAlpha=1;
  }
  function tick(){
    ctx.clearRect(0,0,W,H);
    for(var i=0;i<dots.length;i++){
      var d=dots[i];d.y+=d.vy;d.swayPh+=d.swaySp;d.ph+=d.sp;
      var dx=Math.sin(d.swayPh)*d.sway;
      if(d.y>H+20)dots[i]=newDot(false);
      var a=d.a*(.55+.45*Math.sin(d.ph));
      glow(d.x+dx,d.y,d.r,d.c,a*.55);
    }
    for(var i=bursts.length-1;i>=0;i--){
      var b=bursts[i];b.life-=.011;b.r+=(b.max-b.r)*.04;
      if(b.life<=0){bursts.splice(i,1);continue}
      if(b.kind==='dot'){
        ctx.globalAlpha=b.life*.85;ctx.fillStyle='#fff';ctx.shadowColor=b.c;ctx.shadowBlur=12*b.life;
        ctx.beginPath();ctx.arc(b.x,b.y,4*b.life,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.globalAlpha=1;
      }else{
        ctx.globalAlpha=b.life*.7;ctx.strokeStyle=b.c;
        ctx.lineWidth=1.5*b.life+.3;
        ctx.shadowColor=b.c;ctx.shadowBlur=9*b.life;
        ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.stroke();
        ctx.shadowBlur=0;ctx.globalAlpha=1;
      }
    }
    requestAnimationFrame(tick);
  }
  function burst(x,y){
    var c=colors[Math.floor(Math.random()*colors.length)];
    bursts.push({kind:'ring',x:x,y:y,r:3,life:1,max:42,c:c});
    bursts.push({kind:'dot',x:x,y:y,life:1,c:c});
  }
  window.addEventListener('resize',resize);
  window.addEventListener('pointerdown',function(e){burst(e.clientX,e.clientY)});
  resize();tick();
})();

document.querySelectorAll('.btn').forEach(function(btn){
  btn.addEventListener('click',function(e){
    var r=document.createElement('span');r.className='ripple';
    var rect=btn.getBoundingClientRect();var size=Math.max(rect.width,rect.height);
    r.style.width=r.style.height=size+'px';
    r.style.left=((e.clientX||rect.left+rect.width/2)-rect.left-size/2)+'px';
    r.style.top=((e.clientY||rect.top+rect.height/2)-rect.top-size/2)+'px';
    btn.appendChild(r);setTimeout(function(){r.remove()},600);
  });
});
function mascotJump(){
  var m=document.getElementById('mascot');
  if(m.classList.contains('flip'))return;
  m.classList.add('flip');
  setTimeout(function(){m.classList.remove('flip')},980);
}
var toastTimer;
function toast(msg){
  var t=document.getElementById('toast');t.textContent=msg;t.classList.add('on');
  clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.classList.remove('on')},2600);
}

/* ===== v39 · 全站导航大卡片式下拉（Mega Menu） ===== */
(function(){
  var ICONS={
    search:'<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>',
    activity:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    globe:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 0 20M12 2a15.3 15.3 0 0 0 0 20"/>',
    star:'<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
    trending:'<path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
    shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    award:'<circle cx="12" cy="8" r="7"/><path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12"/>',
    users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    book:'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    layers:'<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>',
    help:'<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>',
    zap:'<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
    code:'<path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>',
    /* GEO工具 · 专业数据仪表图标（精细线性） */
    gauge:'<path d="M4.2 18a9 9 0 1 1 15.6 0"/><path d="m12 13 4.3-4.3"/><circle cx="12" cy="13" r="1.3"/><path d="M12 4v1.8M4.6 8.6l1.5.9M19.4 8.6l-1.5.9"/>',
    ranking:'<path d="M3.5 20h17"/><rect x="5" y="12" width="3.4" height="8" rx="1"/><rect x="10.3" y="6.5" width="3.4" height="13.5" rx="1"/><rect x="15.6" y="14.5" width="3.4" height="5.5" rx="1"/>',
    database:'<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v6c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8v-6"/><path d="M4.5 11.5v6c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8v-6"/>',
    scan:'<path d="M3.5 8V5.5a2 2 0 0 1 2-2H8M16 3.5h2.5a2 2 0 0 1 2 2V8M20.5 16v2.5a2 2 0 0 1-2 2H16M8 20.5H5.5a2 2 0 0 1-2-2V16"/><circle cx="11.5" cy="11.5" r="2.8"/><path d="m13.6 13.6 3.2 3.2"/>',
    monitorcheck:'<rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M8.5 20.5h7M12 16.5v4"/><path d="m9.3 9.6 2 2 3.8-4"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>'
  };
  var META={
    /* GEO工具 · 查询工具（3 项一排） */
    'GEO指数查询':['gauge','品牌 AI 可见度指数'],
    'GEO排名查询':['ranking','关键词排名实时追踪'],
    'GEO收录查询':['database','内容收录状态快查'],
    /* GEO工具 · 诊断工具（3 项一排） */
    '品牌诊断':['scan','查看品牌 AI 表现'],
    '官网诊断':['monitorcheck','检测 AI 抓取与结构'],
    'GEO品牌诊断':['scan','查看品牌 AI 表现'],
    'GEO官网诊断':['monitorcheck','检测 AI 抓取与结构'],
    /* 产品服务（6 项，两排） */
    'GEO基础版':['star','快速建立 AI 品牌认知'],
    'GEO高级版':['layers','覆盖内容与信源建设'],
    'GEO定制版':['shield','全链路 GEO 深度运营'],
    'GEO培训':['award','把 GEO 能力，交给自己的团队'],
    'GEO顾问':['users','从品牌视角，做 AI 全域 GEO 运营'],
    '渠道合作':['link','共享 AI 全域获客红利'],
    /* 其它栏目（兼容保留） */
    '查询工具':['search','指数 / 排名 / 收录一键查询'],
    '监测工具':['activity','6 大平台持续监测品牌提及'],
    'GEO知识':['book','系统掌握 GEO 方法论'],
    '公司动态':['layers','森伟 GEO 最新资讯'],
    '常见问题':['help','高频疑问一次说清'],
    'GEO案例':['award','真实客户增长实践'],
    '官网建设':['code','GEO 时代企业官网方案']
  };
  var TAGS={'渠道合作':'beta','GEO培训':'HOT'};
  var EXTRA={
    '品牌诊断':[{t:'查询工具',p:'tool-query.html'},{t:'监测工具',p:'tool-monitor.html'}],
    '行业洞察':[{t:'GEO案例',p:'cases.html'}]
  };
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function clean(s){return String(s||'').replace(/\s+/g,' ').trim()}
  function svg(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[n]||ICONS.grid)+'</svg>'}

  var nav=document.getElementById('nav');
  if(!nav)return;
  var items=nav.querySelectorAll('.nav-item');
  if(!items.length)return;

  items.forEach(function(item){
    var trigger=item.querySelector('a'),dd=item.querySelector('.dropdown');
    if(!trigger||!dd)return;
    if(trigger.classList.contains('nav-static')){
      trigger.setAttribute('aria-haspopup','true');
      if(!trigger.hasAttribute('tabindex'))trigger.setAttribute('tabindex','0');
    }
    var title=clean(trigger.textContent),list=[],prefix='';
    dd.querySelectorAll('a').forEach(function(a){
      var href=a.getAttribute('href')||'#';
      if(!prefix&&/^pages\//.test(href))prefix='pages/';
      if(a.classList.contains('dd-sub'))return;
      var label=clean(a.textContent).replace(/^[└　\s]+/,'');
      if(title==='GEO工具'){
        if(label==='品牌诊断')label='GEO品牌诊断';
        if(label==='官网诊断')label='GEO官网诊断';
      }
      list.push({t:label,href:href});
    });
    (EXTRA[title]||[]).forEach(function(x){list.push({t:x.t,href:prefix+x.p})});
    if(!list.length)return;
    var html='<div class="mega-head">'+esc(title)+'</div><div class="mega-grid">';
    list.forEach(function(x){
      var m=META[x.t]||['grid','点击进入了解详情'],tag=TAGS[x.t]||'';
      html+='<a class="mega-item" href="'+esc(x.href)+'">'+
        '<span class="mega-ico">'+svg(m[0])+'</span>'+
        '<span class="mega-txt"><b>'+esc(x.t)+(tag?'<em class="mega-tag">'+esc(tag)+'</em>':'')+'</b>'+
        '<small>'+esc(m[1])+'</small></span></a>';
    });
    html+='</div>';
    dd.className = title === 'GEO工具' ? 'dd-mega dd-mega--geo dd-mega--tools'
                 : title === '产品服务' ? 'dd-mega dd-mega--geo' : 'dd-mega';
    dd.innerHTML=html;
  });

  items.forEach(function(item){
    var trigger=item.querySelector('a');
    if(!trigger)return;
    trigger.addEventListener('click',function(e){
      if(!window.matchMedia('(max-width:1080px)').matches)return;
      e.preventDefault();
      var willOpen=!item.classList.contains('open');
      items.forEach(function(n){n.classList.remove('open')});
      if(willOpen)item.classList.add('open');
    });
  });

  var timer;
  function clear(){clearTimeout(timer)}
  function open(item){
    clear();
    items.forEach(function(n){if(n!==item)n.classList.remove('open')});
    item.classList.add('open');
  }
  function close(delay){
    clear();
    timer=setTimeout(function(){items.forEach(function(n){n.classList.remove('open')})},delay||0);
  }
  items.forEach(function(item){
    item.addEventListener('mouseenter',function(){open(item)});
    item.addEventListener('focusin',function(){open(item)});
    var dd=item.querySelector('.dd-mega');
    if(dd)dd.addEventListener('mouseenter',clear);
  });
  nav.addEventListener('mouseenter',clear);
  nav.addEventListener('mouseleave',function(){close(180)});
  nav.addEventListener('focusout',function(e){if(!nav.contains(e.relatedTarget))close(160)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close(0)});
})();

/* ===== v51 · 悬浮栏接近页脚自动淡出，避免遮挡底部内容 ===== */
(function(){
  var bar=document.querySelector('.float-bar');
  var footer=document.querySelector('footer');
  if(!bar||!footer)return;
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){bar.classList.toggle('at-footer',e.isIntersecting)});
  },{rootMargin:'0px 0px -40px 0px',threshold:0});
  io.observe(footer);
})();

/* ===== v67 全站：导航下拉「官网诊断」统一为「GEO官网诊断」 ===== */
(function(){
  document.querySelectorAll('a[href$="diagnosis-site.html"]').forEach(function(a){
    var b=a.querySelector('b');
    if(b&&b.textContent.trim()==='官网诊断')b.textContent='GEO官网诊断';
    for(var i=0;i<a.childNodes.length;i++){
      var n=a.childNodes[i];
      if(n.nodeType===3&&n.textContent.indexOf('官网诊断')>=0){
        n.textContent=n.textContent.replace('官网诊断','GEO官网诊断');
        break;
      }
    }
  });
})();

/* ===== v70 全站 · 右上角登录 + 右下角微信咨询 + 全站可用登录弹窗 =====
   共享脚本被全部页面加载，因此导航/悬浮栏按 DOM 统一改造，避免逐页改 HTML。 */
(function(){
  function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn);else fn();}
  ready(function(){
    /* 1) 顶部右上角：文字入口「登录」 */
    var navAct=document.querySelector('.nav .nav-act');
    if(navAct&&!navAct.querySelector('.nav-login')){
      var loginBtn=document.createElement('button');
      loginBtn.type='button';
      loginBtn.className='nav-login';
      loginBtn.textContent='登录';
      loginBtn.setAttribute('aria-label','登录');
      loginBtn.setAttribute('onclick','openAuthModal()');
      navAct.insertBefore(loginBtn,navAct.querySelector('.burger'));
    }

    /* 2) 右下角：只保留微信二维码咨询 + 返回顶部 */
    var bar=document.querySelector('.float-bar');
    if(bar){
      Array.prototype.slice.call(bar.querySelectorAll('.float-btn')).forEach(function(b){
        var href=b.getAttribute('href')||'',oc=b.getAttribute('onclick')||'';
        if(/^mailto:/i.test(href)||/^tel:/i.test(href)||oc.indexOf('openAuthModal')>=0){
          if(b.parentNode)b.parentNode.removeChild(b);
        }
      });
      var prev=bar.querySelector('.float-qr-btn');
      if(prev&&prev.parentNode)prev.parentNode.removeChild(prev);
      var qrSrc=/\/pages\/[^/]*$/.test(location.pathname)?'../qr-phone.svg':'qr-phone.svg';
      var qrBtn=document.createElement('button');
      qrBtn.type='button';
      qrBtn.className='float-btn float-qr-btn';
      qrBtn.setAttribute('aria-label','微信二维码咨询');
      qrBtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+
        '<path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.6A8.5 8.5 0 1 1 21 11.5z"/>'+
        '<path d="M8 11h.01M12 11h.01M16 11h.01"/></svg>'+
        '<span class="tip">微信咨询</span>'+
        '<span class="float-qr-pop"><img src="'+qrSrc+'" alt="扫码咨询二维码">'+
        '<b>扫码咨询</b><small>扫码联系顾问，微信与电话均可沟通</small></span>';
      bar.insertBefore(qrBtn,bar.querySelector('.float-btn.main'));
      qrBtn.addEventListener('click',function(e){
        e.stopPropagation();
        var willOpen=!qrBtn.classList.contains('qr-open');
        document.querySelectorAll('.float-qr-btn.qr-open').forEach(function(x){x.classList.remove('qr-open')});
        if(willOpen)qrBtn.classList.add('qr-open');
      });
      document.addEventListener('click',function(e){
        if(!qrBtn.contains(e.target))qrBtn.classList.remove('qr-open');
      });
    }

    /* 3) 内页缺少登录弹窗时补一套同款组件与样式 */
    if(!document.getElementById('authModal')){
      var css=document.createElement('style');
      css.id='swAuthCss';
      css.textContent=
        '.auth-modal{position:fixed;inset:0;z-index:100000;display:none;align-items:center;justify-content:center;padding:20px}'+
        '.auth-modal.open{display:flex}'+
        '.auth-backdrop{position:absolute;inset:0;background:rgba(15,30,70,.55);backdrop-filter:blur(4px)}'+
        '.auth-dialog{position:relative;z-index:1;width:100%;max-width:400px;background:#fff;border-radius:20px;padding:30px 28px 26px;box-shadow:0 24px 70px rgba(15,30,70,.28)}'+
        '.auth-close{position:absolute;right:16px;top:14px;width:32px;height:32px;border:0;border-radius:50%;background:#F0F4FB;color:#3C4858;font-size:20px;line-height:1;cursor:pointer}'+
        '.auth-brand{display:flex;align-items:center;gap:12px;margin-bottom:20px}'+
        '.auth-logo{width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,#0A3CBB,#2A62F1);color:#fff;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800}'+
        '.auth-brand b{display:block;font-size:17px;color:#273444}'+
        '.auth-brand small{display:block;font-size:12px;color:#5C6B7F;margin-top:2px}'+
        '.auth-tabs{display:flex;background:#EFF3FA;border-radius:10px;padding:4px;margin-bottom:20px}'+
        '.auth-tab{flex:1;border:0;border-radius:8px;padding:10px;background:transparent;color:#5C6B7F;font-size:14px;font-weight:700;cursor:pointer}'+
        '.auth-tab.on{background:#fff;color:#0A3CBB;box-shadow:0 4px 12px rgba(10,60,187,.12)}'+
        '.auth-form{display:flex;flex-direction:column;gap:14px}'+
        '.auth-form[hidden],.auth-tabs[hidden],.auth-signed[hidden]{display:none!important}'+
        '.auth-field{display:flex;flex-direction:column;gap:6px;font-size:13px;color:#273444;font-weight:600}'+
        '.auth-field input{flex:1;min-width:0;width:100%;padding:11px 13px;border:1px solid #D9E1F0;border-radius:9px;font-size:14px;color:#273444;outline:none}'+
        '.auth-code-row{display:flex;gap:8px}'+
        '.auth-code-btn{flex:none;padding:0 12px;border:1px solid #0A3CBB;border-radius:9px;background:#fff;color:#0A3CBB;font-size:12px;font-weight:700;cursor:pointer}'+
        '.auth-err{min-height:16px;color:#D14343;font-size:12px;margin:0}'+
        '.auth-submit{border:0;border-radius:10px;padding:13px;background:linear-gradient(120deg,#0A3CBB,#2A62F1);color:#fff;font-size:15px;font-weight:700;cursor:pointer}'+
        '.auth-switch,.auth-note{text-align:center;font-size:12px;color:#5C6B7F;margin:0}'+
        '.auth-signed{display:flex;flex-direction:column;gap:10px;text-align:center;padding:10px 0 2px}'+
        '.auth-signed .who{font-size:14px;color:#273444}'+
        '.auth-signed .meta{font-size:11px;color:#5C6B7F;line-height:1.5}'+
        '.auth-logout{border:0;border-radius:10px;padding:12px;background:#EFF3FA;color:#0A3CBB;font-size:14px;font-weight:700;cursor:pointer}';
      document.head.appendChild(css);
      var box=document.createElement('div');
      box.innerHTML='<div class="auth-modal" id="authModal" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="authTitle">'+
        '<div class="auth-backdrop" onclick="closeAuthModal()"></div>'+
        '<div class="auth-dialog" role="document">'+
        '<button class="auth-close" aria-label="关闭" onclick="closeAuthModal()" type="button">×</button>'+
        '<div class="auth-brand"><span class="auth-logo">森</span><div><b id="authTitle">森伟 GEO</b><small>让 AI 正确推荐你的品牌</small></div></div>'+
        '<div class="auth-tabs" role="tablist">'+
        '<button class="auth-tab on" id="authTabLogin" onclick="switchAuthTab(\'login\');return false" role="tab" type="button" aria-selected="true">登录</button>'+
        '<button class="auth-tab" id="authTabReg" onclick="switchAuthTab(\'reg\');return false" role="tab" type="button" aria-selected="false">注册</button>'+
        '</div>'+
        '<form class="auth-form" id="authForm" novalidate onsubmit="submitAuthForm(event)">'+
        '<label class="auth-field"><span>手机号</span><input autocomplete="tel" id="authPhone" inputmode="numeric" maxlength="11" placeholder="请输入 11 位手机号" required type="tel"></label>'+
        '<label class="auth-field" id="authCodeField"><span>验证码</span><span class="auth-code-row"><input id="authCode" inputmode="numeric" maxlength="6" placeholder="请输入验证码" type="text"><button class="auth-code-btn" onclick="sendAuthCode()" type="button">获取验证码</button></span></label>'+
        '<p class="auth-err" id="authErr" role="alert"></p>'+
        '<button class="auth-submit" id="authSubmit" type="submit">登录 / 注册</button>'+
        '<p class="auth-switch">未注册手机号验证后自动创建账号</p>'+
        '<p class="auth-note">本地版：账号与资料只保存在当前浏览器，不会上传服务器。</p>'+
        '</form>'+
        '<div class="auth-signed" hidden id="authSigned"><b>已登录</b><span class="who" id="authSignedPhone"></span><small class="meta" id="authSignedMeta"></small><button class="auth-logout" onclick="logoutLocal()" type="button">退出登录</button></div>'+
        '</div></div>';
      document.body.appendChild(box.firstElementChild);
    }

    /* 4) 全站统一的登录逻辑（覆盖首页内联旧版，使导航入口在内页同样可用） */
    var USERS_KEY='sw_local_auth_users_v1',SESSION_KEY='sw_local_auth_session_v1',PROFILE_KEY='sw_local_auth_profile_v1',pendingOtp=null;
    function byId(id){return document.getElementById(id)}
    function readJSON(k,f){try{var v=localStorage.getItem(k);return v?JSON.parse(v):f}catch(e){return f}}
    function saveJSON(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
    function maskPhone(p){return p?String(p).slice(0,3)+'****'+String(p).slice(7):''}
    function getSession(){return readJSON(SESSION_KEY,null)}
    function setErr(msg,ok){var e=byId('authErr');if(e){e.style.color=ok?'#1B8A5A':'#D14343';e.textContent=msg||''}}
    function saveProfile(u){var ps=readJSON(PROFILE_KEY,{}),old=ps[u.uid]||{};ps[u.uid]={uid:u.uid,phone:u.phone,source:'local',createdAt:old.createdAt||u.createdAt,lastLoginAt:new Date().toISOString(),loginCount:(old.loginCount||0)+1,page:location.pathname};saveJSON(PROFILE_KEY,ps)}

    window.renderAuthState=function(){
      var u=getSession(),form=byId('authForm'),tabs=document.querySelector('.auth-tabs'),signed=byId('authSigned');
      var navLabel=document.querySelector('.nav-login');
      var tip=document.querySelector('.float-btn[onclick="openAuthModal()"] .tip');
      if(u){
        if(form)form.hidden=true;
        if(tabs)tabs.hidden=true;
        if(signed)signed.hidden=false;
        var sp=byId('authSignedPhone'),sm=byId('authSignedMeta');
        if(sp)sp.textContent=maskPhone(u.phone);
        if(sm)sm.textContent='本地账号 · '+String(u.uid).slice(0,8)+' · 资料仅保存在当前浏览器';
        if(tip)tip.textContent='已登录 · '+maskPhone(u.phone);
        if(navLabel)navLabel.textContent='已登录';
      }else{
        if(form)form.hidden=false;
        if(tabs)tabs.hidden=false;
        if(signed)signed.hidden=true;
        if(tip)tip.textContent='登录 / 注册';
        if(navLabel)navLabel.textContent='登录';
      }
    };
    window.openAuthModal=function(){
      var m=byId('authModal');if(!m)return;
      window.renderAuthState();
      m.classList.add('open');m.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
      setErr('');
      setTimeout(function(){var el=byId('authPhone')||byId('authSignedPhone');if(el&&el.focus)el.focus()},60);
    };
    window.closeAuthModal=function(){
      var m=byId('authModal');if(!m)return;
      m.classList.remove('open');m.setAttribute('aria-hidden','true');document.body.style.overflow='';setErr('');
    };
    window.switchAuthTab=function(mode){
      var isReg=mode==='reg',tl=byId('authTabLogin'),tr=byId('authTabReg'),sub=byId('authSubmit');
      if(tl){tl.classList.toggle('on',!isReg);tl.setAttribute('aria-selected',String(!isReg))}
      if(tr){tr.classList.toggle('on',isReg);tr.setAttribute('aria-selected',String(isReg))}
      if(sub)sub.textContent='登录 / 注册';
      setErr('');
    };
    window.sendAuthCode=function(){
      var phone=(byId('authPhone')||{}).value||'';
      if(!/^1\d{10}$/.test(phone)){setErr('请先输入正确的 11 位手机号');return}
      var code=String(Math.floor(100000+Math.random()*900000));
      pendingOtp={phone:phone,code:code,expiresAt:Date.now()+300000};
      var btn=document.querySelector('.auth-code-btn');
      if(btn&&!btn.disabled){
        var n=60;btn.disabled=true;btn.textContent=n+'s 后重发';
        var t=setInterval(function(){n--;btn.textContent=n+'s 后重发';if(n<=0){clearInterval(t);btn.disabled=false;btn.textContent='获取验证码'}},1000);
      }
      setErr('本地演示验证码：'+code+'（5 分钟内有效，不会发送短信）',true);
    };
    window.submitAuthForm=function(ev){
      ev.preventDefault();
      var phone=(byId('authPhone')||{}).value||'',code=((byId('authCode')||{}).value||'').trim();
      if(!/^1\d{10}$/.test(phone)){setErr('请输入正确的 11 位手机号');return}
      if(!/^\d{6}$/.test(code)){setErr('请输入 6 位数字验证码');return}
      if(!pendingOtp||pendingOtp.phone!==phone){setErr('请先获取当前手机号的验证码');return}
      if(Date.now()>pendingOtp.expiresAt){setErr('验证码已过期，请重新获取');return}
      if(code!==pendingOtp.code){setErr('验证码不正确');return}
      var users=readJSON(USERS_KEY,[]),user=null;
      for(var i=0;i<users.length;i++){if(users[i].phone===phone){user=users[i];break}}
      if(!user){user={uid:'u_'+Date.now().toString(36),phone:phone,createdAt:new Date().toISOString()};users.push(user);saveJSON(USERS_KEY,users)}
      saveJSON(SESSION_KEY,{uid:user.uid,phone:user.phone,loginAt:new Date().toISOString()});
      saveProfile(user);pendingOtp=null;
      setErr('登录成功，账号与资料已保存在当前浏览器。',true);
      setTimeout(function(){window.closeAuthModal();window.renderAuthState()},350);
    };
    window.localWechatLogin=function(){setErr('本地版无法连接微信授权；开通云服务后可启用真实微信登录。')};
    window.logoutLocal=function(){saveJSON(SESSION_KEY,null);pendingOtp=null;setErr('已退出登录',true);setTimeout(function(){window.closeAuthModal();window.renderAuthState()},250)};
    document.addEventListener('keydown',function(e){if(e.key==='Escape')window.closeAuthModal()});
    window.renderAuthState();
  });
})();

/* ===== v71 全站 · 为尚未实现的栏目页补全面包屑导航 ===== */
(function(){
  function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn);else fn();}
  function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
  var MAP={
    'about.html':[['关于森伟',null]],
    'cases.html':[['GEO案例',null]],
    'contact.html':[['联系我们',null]],
    'diagnosis.html':[['品牌诊断',null]],
    'insights.html':[['行业洞察',null]],
    'services.html':[['产品服务',null]],
    'tools.html':[['GEO工具',null]],
    'service-diagnosis.html':[['产品服务','services.html'],['AI 品牌可见度诊断',null]],
    'service-cognition.html':[['产品服务','services.html'],['品牌认知体系建设',null]],
    'service-content.html':[['产品服务','services.html'],['官网与内容及品牌信源优化',null]],
    'service-monitor.html':[['产品服务','services.html'],['持续监测与迭代',null]]
  };
  ready(function(){
    if(!/\/pages\/[^/]*\.html(?:[?#]|$)/.test(location.pathname))return;
    if(document.querySelector('.breadcrumb'))return;
    var main=document.querySelector('main');
    if(!main)return;
    var name=location.pathname.split('/').pop().split(/[?#]/)[0];
    var trail=MAP[name];
    if(!trail){
      var h1=main.querySelector('h1');
      var label=h1?h1.textContent.replace(/\s+/g,' ').trim():(document.title||'').split(/[|｜]/)[0].trim();
      trail=[[label||'当前页面',null]];
    }
    var html='';
    html+='<a href="../index.html">首页</a>';
    trail.forEach(function(p){
      html+='<span class="sep">/</span>';
      html+=p[1]?'<a href="'+esc(p[1])+'">'+esc(p[0])+'</a>':'<span class="cur">'+esc(p[0])+'</span>';
    });
    var bar=document.createElement('div');
    bar.className='crumb-bar';
    bar.innerHTML='<div class="wrap"><div class="breadcrumb">'+html+'</div></div>';
    main.insertBefore(bar,main.firstChild);
    main.classList.add('has-crumb');
  });
})();

/* ===== v72 全站 · 正式品牌 Logo：左上角与页脚统一为图形标识 ===== */
(function(){
  function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn);else fn();}
  var MARK='<svg class="sw-logo-mark" viewBox="0 0 48 48" fill="none" aria-hidden="true">'+
    '<defs><linearGradient id="swLogoG" x1="4" y1="6" x2="44" y2="42" gradientUnits="userSpaceOnUse">'+
    '<stop stop-color="#8FE3FF"/><stop offset="1" stop-color="#3A6FD8"/></linearGradient></defs>'+
    '<rect x="3" y="3" width="42" height="42" rx="12" fill="url(#swLogoG)"/>'+
    '<path d="M24 9l12 7v16l-12 7-12-7V16l12-7z" stroke="#fff" stroke-width="2" stroke-linejoin="round" opacity=".95"/>'+
    '<circle cx="24" cy="24" r="5.5" fill="#fff"/><path d="M24 14.5v4M24 29.5v4M14.5 24h4M29.5 24h4" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'+
    '</svg>';
  var LOCK=MARK+'<span class="sw-logo-word">森伟<b>GEO</b></span>';
  ready(function(){
    var logos=document.querySelectorAll('.nav .logo,.footer-brand .logo');
    Array.prototype.forEach.call(logos,function(el){
      if(el.querySelector('.sw-logo-lock'))return;
      var word=(el.textContent||'').replace(/\s+/g,'');
      if(!word)word='森伟GEO';
      el.innerHTML='<span class="sw-logo-lock">'+MARK+'<span class="sw-logo-word">森伟<b>GEO</b></span></span>';
      el.setAttribute('aria-label',word);
    });
    /* 首页团队 / 荣誉切换 */
    document.querySelectorAll('.sw-tab-layout').forEach(function(root){
      var btns=root.querySelectorAll('.sw-tab-btn'),panels=root.querySelectorAll('.sw-tab-panel');
      btns.forEach(function(btn,idx){
        btn.addEventListener('click',function(){
          btns.forEach(function(b,i){b.classList.toggle('is-on',i===idx);b.setAttribute('aria-selected',String(i===idx))});
          panels.forEach(function(p,i){p.classList.toggle('is-on',i===idx)});
        });
      });
    });
  });
})();

/* ===== v73 团队板块：鼠标滑过切换团队，竖屏照片+简介自动展示（独立作用域） ===== */
(function(){
  function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn);else fn();}
  ready(function(){
    var box=document.querySelector('.sw-team .sw-team-v2');
    if(!box)return;
    var navs=box.querySelectorAll('.sw-team-nav-btn');
    var cards=box.querySelectorAll('.sw-team-card');
    if(!navs.length||!cards.length)return;
    var hasHover=window.matchMedia&&window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    function activate(idx){
      Array.prototype.forEach.call(navs,function(b,i){
        b.classList.toggle('is-on',i===idx);
        b.setAttribute('aria-selected',String(i===idx));
      });
      Array.prototype.forEach.call(cards,function(c,i){c.classList.toggle('is-on',i===idx)});
    }
    Array.prototype.forEach.call(navs,function(btn,idx){
      btn.addEventListener('click',function(){activate(idx)});
      if(hasHover)btn.addEventListener('mouseenter',function(){activate(idx)});
      btn.addEventListener('focus',function(){activate(idx)});
    });
  });
})();

/* ===== v76 团队板块 6 列：鼠标滑过高亮切换 ===== */
(function(){
  function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn);else fn();}
  ready(function(){
    var grid=document.querySelector('.sw-team6');
    if(!grid)return;
    var cols=grid.querySelectorAll('.sw-team6-col');
    if(!cols.length)return;
    Array.prototype.forEach.call(cols,function(col){
      col.addEventListener('mouseenter',function(){
        Array.prototype.forEach.call(cols,function(c){c.classList.remove('is-on')});
        col.classList.add('is-on');
      });
      col.addEventListener('focus',function(){
        Array.prototype.forEach.call(cols,function(c){c.classList.remove('is-on')});
        col.classList.add('is-on');
      });
    });
  });
})();

/* ===== v77 荣誉资质 6 列：鼠标滑过高亮切换 ===== */
(function(){
  function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn);else fn();}
  ready(function(){
    var grid=document.querySelector('.sw-honors6');
    if(!grid)return;
    var cols=grid.querySelectorAll('.sw-honors6-col');
    if(!cols.length)return;
    Array.prototype.forEach.call(cols,function(col){
      col.addEventListener('mouseenter',function(){
        Array.prototype.forEach.call(cols,function(c){c.classList.remove('is-on')});
        col.classList.add('is-on');
      });
      col.addEventListener('focus',function(){
        Array.prototype.forEach.call(cols,function(c){c.classList.remove('is-on')});
        col.classList.add('is-on');
      });
    });
  });
})();



/* ============================================================================
   rich-content detail interactions · rch-*
   目录自动生成 / 滚动高亮 / 阅读进度 / 复制链接 / FAQ / 返回顶部顾忌
   ============================================================================ */
(function(){
  function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn);else fn();}
  ready(function(){
    var body=document.querySelector('.rch-body');
    if(!body)return; // 非详情页直接跳过

    /* ---- 1. 阅读进度条 ---- */
    var bar=document.createElement('div');bar.className='rch-progress';document.body.appendChild(bar);
    function onScroll(){
      var h=document.documentElement,st=h.scrollTop||document.body.scrollTop;
      var max=(h.scrollHeight-h.clientHeight)||1;
      bar.style.width=Math.min(100,Math.max(0,st/max*100))+'%';
      highlightToc();
    }
    window.addEventListener('scroll',onScroll,{passive:true});onScroll();

    /* ---- 2. 自动生成目录 TOC ---- */
    var tocNav=document.querySelector('.rch-toc nav');
    var heads=[];
    if(tocNav){
      var hs=body.querySelectorAll('h2[id],h3[id]');
      hs.forEach(function(h){
        if(!h.id)h.id='rch-sec-'+Math.random().toString(36).slice(2,8);
        heads.push(h);
        var a=document.createElement('a');
        a.href='#'+h.id;a.textContent=h.textContent.trim();
        if(h.tagName==='H3')a.className='lv3';
        tocNav.appendChild(a);
      });
    }
    function highlightToc(){
      if(!tocNav||!heads.length)return;
      var links=tocNav.querySelectorAll('a'),idx=-1;
      for(var i=0;i<heads.length;i++){
        if(heads[i].getBoundingClientRect().top<=130)idx=i;else break;
      }
      links.forEach(function(a,i){a.classList.toggle('active',i===idx);});
    }

    /* ---- 3. 目录平滑滚动（含导航偏移） ---- */
    if(tocNav){
      tocNav.addEventListener('click',function(e){
        var a=e.target.closest('a');if(!a)return;
        var id=a.getAttribute('href');if(!id||id.charAt(0)!=='#')return;
        var t=document.querySelector(id);if(!t)return;
        e.preventDefault();
        var y=t.getBoundingClientRect().top+window.pageYOffset-88;
        window.scrollTo({top:y,behavior:'smooth'});
      });
    }

    /* ---- 4. 复制本文链接 ---- */
    var copyBtn=document.querySelector('.rch-copy');
    if(copyBtn){copyBtn.addEventListener('click',function(){
      var url=window.location.href;
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(url).then(ok,fallback);
      }else{fallback();}
      function ok(){if(window.toast){window.toast('链接已复制');}}
      function fallback(){var ta=document.createElement('textarea');ta.value=url;document.body.appendChild(ta);
        ta.select();try{document.execCommand('copy');if(window.toast){window.toast('链接已复制');}}catch(err){}document.body.removeChild(ta);}
    });}
  });
})();

/* ===== 右侧统一悬浮服务条：机器人 + 在线咨询 + 扫一扫 + 回顶部 ===== */
(function(){
'use strict';
if(window.__swqReady)return;window.__swqReady=true;
/* 替换客服微信二维码只需改这里：wechatQr 填二维码图片地址，wechatId 填微信号 */
var CFG={wechatId:'待填写客服微信号',wechatQr:'',tel:'18996078454',email:'cq@cnge.net.cn'};
var qp=/\/pages\//.test(location.pathname)?'':'pages/';
var ICO={
  service:'<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-4-.9L3 21l1.9-5A8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5Z"/><circle cx="9" cy="11" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="11" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="11" r="1" fill="currentColor" stroke="none"/>',
  quote:'<path d="M6 3h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  scan:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z"/><path d="M14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z" fill="currentColor" stroke="none"/>'
};
var CSS=[
'.swq-rail{position:fixed;z-index:90;right:0;top:50%;transform:translateY(-50%);width:64px;background:#fff;border:1px solid rgba(10,60,187,.18);border-right:0;border-radius:12px 0 0 12px;box-shadow:-6px 0 22px rgba(39,52,68,.12);display:flex;flex-direction:column;align-items:center;overflow:hidden;font-family:inherit}',
'.swq-rail .swq-toggle{display:none}',
'.swq-rail .swq-item,.swq-rail .float-btn{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:100%;min-height:60px;padding:8px 2px;border:0;border-bottom:1px solid rgba(39,52,68,.07);background:#fff;color:#273444;cursor:pointer;font:inherit;text-decoration:none;box-sizing:border-box;transition:background .2s}',
'.swq-rail .swq-item:last-child,.swq-rail .float-btn:last-child{border-bottom:0}',
'.swq-rail .swq-item:hover,.swq-rail .float-btn:hover,.swq-rail .swq-item:focus-visible,.swq-rail .float-btn:focus-visible{background:#EFF2F7;color:#0A3CBB;outline:none}',
'.swq-rail .swq-ico{position:relative;display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:#0A3CBB;color:#fff;flex-shrink:0}',
'.swq-rail .swq-ico svg{width:19px;height:19px;stroke:#fff;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
'.swq-rail .swq-lb{font-size:11px;letter-spacing:.02em;line-height:1.2}',
'.swq-rail .swq-dot{position:absolute;right:-1px;bottom:0;width:9px;height:9px;border-radius:50%;background:#36B37E;border:2px solid #fff}',
'.swq-rail .swq-free{position:absolute;top:-8px;right:-16px;padding:1px 4px;border-radius:7px 7px 7px 0;background:#F074AD;color:#fff;font-size:9px;font-style:normal;line-height:1.3;white-space:nowrap}',
'.swq-rail .float-btn.main{background:#fff;border:none;box-shadow:none}',
'.swq-rail .float-btn .tip{display:none}',
'.swq-rail .mascot-wrap{position:static;width:64px;height:74px;display:flex;align-items:center;justify-content:center;padding:6px 0 8px;border-bottom:1px solid rgba(39,52,68,.07);flex-shrink:0}',
'.swq-rail .mascot-bubble{display:none}',
'.swq-rail .mascot{width:auto;height:66px;filter:none}',
'.swq-modal{position:fixed;inset:0;z-index:220;display:flex;align-items:center;justify-content:center;padding:20px}',
'.swq-modal[hidden]{display:none}',
'.swq-mask{position:absolute;inset:0;background:rgba(20,28,45,.6)}',
'.swq-card{position:relative;width:100%;max-width:300px;padding:24px 20px 20px;background:#fff;border:1px solid rgba(10,60,187,.25);border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,.28);text-align:center;font-family:inherit;color:#273444}',
'.swq-close{position:absolute;top:6px;right:10px;width:30px;height:30px;border:0;background:transparent;color:#8492A6;font-size:24px;line-height:1;cursor:pointer}',
'.swq-title{margin:0 0 14px;color:#0A3CBB;font-size:17px;font-weight:600;line-height:1.4}',
'.swq-qrbox{display:inline-block;padding:8px;background:#fff;border:1px solid #DEE6F2;border-radius:8px}',
'.swq-qrbox img{display:block;width:176px;height:176px;object-fit:contain}',
'.swq-qr-ph{width:176px;height:176px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background-color:#fff;background-image:linear-gradient(45deg,#EFF2F7 25%,transparent 25%,transparent 75%,#EFF2F7 75%),linear-gradient(45deg,#EFF2F7 25%,transparent 25%,transparent 75%,#EFF2F7 75%);background-size:16px 16px;background-position:0 0,8px 8px;border:1px dashed #8492A6;border-radius:8px}',
'.swq-qr-ph span,.swq-qr-ph small{background:#fff;padding:3px 10px;border-radius:6px}',
'.swq-qr-ph span{color:#273444;font-size:13px;font-weight:600}',
'.swq-qr-ph small{color:#8492A6;font-size:11px}',
'.swq-sub{margin:10px 0 12px;color:#3C4858;font-size:12.5px;line-height:1.5}',
'.swq-wxrow{display:flex;align-items:center;justify-content:center;gap:10px;padding:9px 0;border-top:1px dashed #DEE6F2;font-size:13px;color:#3C4858}',
'.swq-wxrow b{color:#0A3CBB;letter-spacing:.04em}',
'.swq-wxrow button{padding:4px 10px;border:1px solid #0A3CBB;border-radius:4px;background:#fff;color:#0A3CBB;font-size:12px;cursor:pointer}',
'.swq-wxrow button:hover{background:#0A3CBB;color:#fff}',
'.swq-tel{display:block;margin-top:12px;padding:10px;border-radius:6px;background:linear-gradient(135deg,#0A3CBB,#2A62F1);color:#fff;font-size:14px;text-decoration:none}',
'.swq-mail{display:block;margin-top:8px;font-size:12px;color:#3C4858;text-decoration:none;word-break:break-all}',
'@media(max-width:1023px){',
'.swq-rail{top:auto;right:10px;bottom:16px;transform:none;width:52px;border:1px solid rgba(10,60,187,.18);border-radius:26px;box-shadow:0 6px 22px rgba(39,52,68,.16);transition:border-radius .22s ease}',
'.swq-rail.swq-open{border-radius:12px}',
'.swq-rail .swq-toggle{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:100%;min-height:50px;padding:5px 2px;border:0;border-radius:26px;background:linear-gradient(135deg,#0A3CBB,#2A62F1);color:#fff;cursor:pointer;font:inherit}',
'.swq-rail.swq-open .swq-toggle{border-radius:12px 12px 0 0}',
'.swq-rail .swq-toggle .swq-ico{background:transparent}',
'.swq-rail .swq-toggle .swq-lb{color:#fff}',
'.swq-rail .swq-item,.swq-rail .float-btn,.swq-rail .mascot-wrap{display:none}',
'.swq-rail.swq-open .swq-item,.swq-rail.swq-open .float-btn{display:flex}',
'.swq-rail.swq-open .mascot-wrap{display:flex}',
'.swq-rail .swq-ico{width:26px;height:26px}',
'.swq-rail .swq-ico svg{width:16px;height:16px}',
'.swq-rail .swq-lb{font-size:10px}',
'.swq-rail .mascot{height:50px}',
'.swq-rail .mascot-wrap{min-height:56px;height:56px}',
'.swq-rail .swq-free{top:-7px;right:-14px;font-size:8px}',
'.swq-card{max-width:280px}',
'}'
].join('');

function mkBtn(cls,attrs,inner){
  var b=document.createElement(attrs.href?'a':'button');
  b.className=cls;
  if(attrs.href){b.setAttribute('href',attrs.href);}else{b.setAttribute('type','button');}
  if(attrs.onclick)b.setAttribute('onclick',attrs.onclick);
  if(attrs.open)b.setAttribute('data-swq-open',attrs.open);
  if(attrs.label)b.setAttribute('aria-label',attrs.label);
  b.innerHTML=inner;
  return b;
}
function ico(path,extra){return '<span class="swq-ico"><svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>'+(extra||'')+'</span>';}

function init(){
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  var rail=document.createElement('div');rail.className='swq-rail';rail.setAttribute('aria-label','快捷服务');

  /* 移动端展开胶囊 */
  var toggle=document.createElement('button');toggle.type='button';toggle.className='swq-toggle';
  toggle.setAttribute('aria-label','展开快捷服务');toggle.setAttribute('aria-expanded','false');
  toggle.innerHTML=ico(ICO.service,'<i class="swq-dot"></i>')+'<span class="swq-lb">客服</span>';
  rail.appendChild(toggle);

  /* 1) 机器人：移动到最上面（首页有；用 DOM 移动保留跳跃动画与点击） */
  var mascot=document.querySelector('.mascot-wrap');
  if(mascot)rail.appendChild(mascot);

  /* 2) 在线咨询 / 扫一扫 */
  rail.appendChild(mkBtn('swq-item',{open:'service',label:'在线咨询'},ico(ICO.service,'<i class="swq-dot"></i>')+'<span class="swq-lb">在线咨询</span>'));
  rail.appendChild(mkBtn('swq-item',{open:'qr',label:'扫一扫'},ico(ICO.scan)+'<span class="swq-lb">扫一扫</span>'));

  /* 3) 回顶部：重建进同一条（旧的 v70 脚本会删原按钮，故不复用其 DOM） */
  var ICO_TOP='<path d="M12 19V5M12 5l-6 6M12 5l6 6"/>';
  rail.appendChild(mkBtn('swq-item',{href:'#top',label:'回到顶部'},ico(ICO_TOP)+'<span class="swq-lb">顶部</span>'));

  /* 移除旧 float-bar（含 v70 加的聊天气泡），避免重复悬浮 */
  var fb=document.querySelector('.float-bar');
  if(fb&&fb.parentNode)fb.parentNode.removeChild(fb);
  document.body.appendChild(rail);

  /* 微信二维码弹窗（占位，可替换） */
  var modal=document.createElement('div');modal.className='swq-modal';modal.hidden=true;
  var qrHtml=CFG.wechatQr?'<img src="'+CFG.wechatQr+'" alt="客服微信二维码" width="176" height="176">':'<div class="swq-qr-ph" role="img" aria-label="客服微信二维码占位，待替换为真实二维码"><span>客服微信二维码</span><small>待替换</small></div>';
  modal.innerHTML='<div class="swq-mask" data-swq-close></div><div class="swq-card" role="dialog" aria-modal="true" aria-label="客服微信"><button type="button" class="swq-close" data-swq-close aria-label="关闭">×</button><p class="swq-title" data-swq-title>添加客服微信 · 免费咨询</p><div class="swq-qrbox">'+qrHtml+'</div><p class="swq-sub">微信扫码 / 长按识别 · 一对一咨询 GEO 优化</p><div class="swq-wxrow"><span>微信号 <b data-swq-wx>'+CFG.wechatId+'</b></span><button type="button" data-swq-copy>复制</button></div><a class="swq-tel" href="tel:'+CFG.tel+'">电话咨询 '+CFG.tel+'</a><a class="swq-mail" href="mailto:'+CFG.email+'">邮箱咨询：'+CFG.email+'</a></div>';
  document.body.appendChild(modal);

  var titleEl=modal.querySelector('[data-swq-title]'),prevOverflow='';
  function closeBar(){rail.classList.remove('swq-open');toggle.setAttribute('aria-expanded','false');}
  function openModal(kind){closeBar();titleEl.textContent=kind==='service'?'添加客服微信 · 免费咨询':'扫码添加客服微信';prevOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';modal.hidden=false;}
  function closeModal(){modal.hidden=true;document.documentElement.style.overflow=prevOverflow||'';}
  toggle.addEventListener('click',function(e){e.stopPropagation();var o=rail.classList.toggle('swq-open');toggle.setAttribute('aria-expanded',o?'true':'false');});
  rail.addEventListener('click',function(e){var o=e.target.closest('[data-swq-open]');if(o){openModal(o.getAttribute('data-swq-open'));return;}if(e.target.closest('a'))closeBar();});
  modal.addEventListener('click',function(e){if(e.target.closest('[data-swq-close]')){closeModal();return;}if(e.target.closest('[data-swq-copy]')){var t=CFG.wechatId,b=e.target.closest('[data-swq-copy]');function done(){b.textContent='已复制';setTimeout(function(){b.textContent='复制';},1600);}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,function(){done();});}else{done();}}});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(!modal.hidden)closeModal();else closeBar();}});
  document.addEventListener('click',function(e){if(rail.classList.contains('swq-open')&&!rail.contains(e.target))closeBar();});
}
if(document.body)init();else document.addEventListener('DOMContentLoaded',init);
})();

/* ===== v80 · 移动端独立「返回顶部」按钮 =====
   悬浮栏在移动端折叠后，返回顶部藏进菜单不易发现；这里补一个常驻按钮。
   桌面端由 .swq-rail 常驻显示，不重复添加（CSS 已限制仅 <=560px 显示）。 */
(function(){
  function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn);else fn();}
  ready(function(){
    if(document.querySelector('.backtop-fab'))return;
    var b=document.createElement('button');
    b.type='button';b.className='backtop-fab';
    b.setAttribute('aria-label','返回顶部');b.title='返回顶部';
    b.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 19V5M12 5l-6 6M12 5l6 6"/></svg>';
    document.body.appendChild(b);
    var ticking=false;
    function update(){
      var st=window.pageYOffset||document.documentElement.scrollTop||document.body.scrollTop||0;
      b.classList.toggle('show',st>260);
      ticking=false;
    }
    window.addEventListener('scroll',function(){
      if(!ticking){ticking=true;requestAnimationFrame(update);}
    },{passive:true});
    update();
    b.addEventListener('click',function(){
      try{window.scrollTo({top:0,behavior:'smooth'});}catch(e){window.scrollTo(0,0);}
    });
    /* 客服菜单展开时同步 body 状态类，让返回顶部按钮让位 */
    var rail=document.querySelector('.swq-rail');
    if(rail&&window.MutationObserver){
      var mo=new MutationObserver(function(){
        document.body.classList.toggle('swq-bar-open',rail.classList.contains('swq-open'));
      });
      mo.observe(rail,{attributes:true,attributeFilter:['class']});
    }
  });
})();
