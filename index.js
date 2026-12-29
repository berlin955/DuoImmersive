(() => {
  const id = "duo-iphonie-v1";
  if (document.getElementById(id)) return;
  const style = document.createElement("style");
  style.id = id;
  document.head.append(style);
  const inner = `
  html body .stage {padding:0!important;width:100%!important;max-width:none!important}
  html body .stage .device {aspect-ratio:auto!important;width:100%!important;max-width:none!important;padding:0!important;border-radius:0!important;box-shadow:none!important}
  html body .device .screen {border-radius:0!important}
  html body .stage .stage-bar,html body .stage .statusbar,html body .stage .power-key {display:none!important}
  html body .screen .island:not([data-active]) {display:none!important}
  html body .screen .home .home-close {display:grid!important;opacity:1!important;top:calc(env(safe-area-inset-top,0px) + 8px)!important}
  html body .screen .pull-tab {display:block!important}
  html body .screen :is(.pull-tab,.home-indicator) {opacity:0!important}
  html body .screen :is(.pull-tab,.home-indicator):is(:active,:focus-visible) {opacity:1!important}
  html body .screen .home .home-close {z-index:10!important}
  html body .screen .today-top {margin-right:44px!important;min-width:0}
  html body .screen .today-search {min-width:0}
  html body .screen .today-page:not([data-editing]) .tw:has(.tw-ring.none) {display:none!important}
  html body .screen .today-page:not([data-editing]) .today-grid:has(.tw-ring.none):not(:has(.tw[data-size=s] ~ .tw[data-size=s] ~ .tw[data-size=s])) .tw[data-size=s]:not(:has(.tw-ring.none)) {grid-column:span 2}
  html[data-duo-full] body .screen .today-page {padding-top:max(58px,env(safe-area-inset-top,0px))!important}
  html[data-duo-full] body .screen .home .home-close {right:max(14px,env(safe-area-inset-right,0px))!important}
  html,html body,html body #root,html body #root .stage,html body #root .stage .device,html body #root .device .screen {
    box-sizing:border-box!important;width:100%!important;height:100%!important;
    min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;
  }
  html body #root .stage .device {flex:1 1 auto!important;aspect-ratio:auto!important}
  /* Reserve space inside each page, preserving the original scroll snap width. */
  @media (max-width:540px) and (min-aspect-ratio:13/20) and (max-aspect-ratio:4/5) and (min-height:400px),
         (orientation:landscape) and (min-width:541px) and (min-height:320px) {
    html[data-duo-full] body .screen .home {--rail:min(16vw,74px,15vh);--gap:min(2.4vw,12px);--side:calc(var(--rail) + 2 * var(--gap));--tile:min(10.4vw,46px,10vh)}
    html[data-duo-full] body .screen .home .home-page,html[data-duo-full] body .screen .home .today-page {
      box-sizing:border-box!important;padding-right:var(--side)!important;padding-top:max(44px,env(safe-area-inset-top,0px))!important;padding-bottom:38px!important
    }
    html[data-duo-full] body .screen .home .today-page {padding-left:10px!important}
    html[data-duo-full] body .screen .home .today-top {margin-right:4px!important}
    html[data-duo-full] body .screen .home .apps-grid {grid-template-columns:repeat(4,minmax(0,1fr))!important;padding-inline:2vw!important;column-gap:0!important;row-gap:clamp(10px,2vh,18px)!important}
    html[data-duo-full] body .screen .home .apps-grid .icon-tile {width:min(13vw,60px)!important;height:min(13vw,60px)!important;border-radius:30%!important}
    html[data-duo-full] body .screen .home .app-label {max-width:100%;overflow:hidden;text-overflow:ellipsis}
    html[data-duo-full] body .screen .home .widgets {padding-inline:2vw;gap:2vw;grid-template-columns:repeat(2,minmax(0,1fr))}
    html[data-duo-full] body .screen .home .widget {min-width:0;padding-inline:8px;overflow:hidden}
    html[data-duo-full] body .screen .home .home-foot {height:28px!important;overflow:visible!important;pointer-events:none!important}
    html[data-duo-full] body .screen .home .dots {margin-right:var(--side)}
    html[data-duo-full] body .screen .home .phone-dock {
      position:absolute!important;right:var(--gap)!important;bottom:23vh!important;
      width:var(--rail)!important;height:40vh!important;box-sizing:border-box!important;
      display:grid!important;grid-template-columns:1fr!important;grid-template-rows:repeat(4,minmax(0,1fr))!important;
      gap:0!important;place-items:stretch!important;padding:1vh 0!important;margin:0!important;border-radius:calc(var(--rail)*.35)!important
    }
    html[data-duo-full] body .screen .home:not([data-today]) .phone-dock {pointer-events:auto!important}
    html[data-duo-full] body .screen .home .phone-dock .app-icon {min-height:0!important;height:100%!important;width:100%!important;justify-content:center!important;padding:0!important}
    html[data-duo-full] body .screen .home .phone-dock .icon-tile {width:min(var(--tile),9vh)!important;height:min(var(--tile),9vh)!important;border-radius:25%!important}
    html[data-duo-full] body .screen .home .phone-dock .icon-tile svg {max-width:85%;max-height:85%}
    html[data-duo-full] body .screen .home .home-close {right:var(--side)!important;top:4px!important}
    html[data-duo-full] body .screen .home .today-page {padding-top:58px!important}
    html[data-duo-full] body .screen .home .home-page {padding-top:54px!important}
  }
  html[data-duo-rail] body .screen .home .phone-dock {display:none!important}
  html[data-duo-rail] body .screen .home .home-page {padding-bottom:36px!important}
  html[data-duo-rail] body .screen .home .dots {margin:0!important}
  `;
  let enabled=false, session=null;
  let compatibility=false;
  try {compatibility=localStorage.getItem(id+'-compat')==='1';}catch{}
  function mount(){
    const target=document.querySelector('#extensions_settings');
    if(!target || document.getElementById(id+'-controls')) return;
    const box=document.createElement('div');
    box.id=id+'-controls';
    box.innerHTML='<div style="padding:10px 4px"><b>Duo 1.9.0 · 独立入口</b><button type="button" class="menu_button" style="width:auto">全屏打开 Duo</button><button type="button" class="menu_button" style="width:auto" data-window>窗口打开 Duo</button><button type="button" class="menu_button" style="width:auto" data-native>原生侧栏（试用）</button><label class="checkbox_label"><input type="checkbox">后台黑屏兼容模式（切后台退出全屏）</label><small role="status"></small></div>';
    function launchDuo(wantFull,native=false){
      const status=box.querySelector('small');
      status.textContent='';
      const launch=document.getElementById('sttts-open');
      if(!launch){status.textContent='请先启用 ST-iPhonie';return;}
      if(document.querySelector('#sttts-panel[open]')){status.textContent='请先关闭小手机';return;}
      reset();
      launch.click();
      const frame=document.querySelector('#sttts-panel[open] > iframe');
      if(!frame){status.textContent='未识别到小手机窗口，请检查原版是否正常打开';return;}
      const dialog=frame.closest('dialog');
      const observer=new MutationObserver(records=>{
        if(session?.observer===observer && (!dialog.open || records.some(r=>r.oldValue!==null)))reset();
      });
      session={frame,dialog,observer,native};
      enabled=true;
      observer.observe(dialog,{attributes:true,attributeFilter:['open'],attributeOldValue:true});
      frame.addEventListener('load',loadFrame);
      apply(frame);settle();
      if(wantFull)enter(frame);
    }
    box.querySelector("button").onclick=()=>launchDuo(true);
    box.querySelector("[data-window]").onclick=()=>launchDuo(false);
    box.querySelector('[data-native]').onclick=()=>launchDuo(false,true);
    const opt=box.querySelector('input');
    opt.checked=compatibility;
    opt.onchange=()=>{compatibility=opt.checked;try{localStorage.setItem(id+'-compat',compatibility?'1':'0');}catch{}};
    target.prepend(box);
  }
  // TauriTavern mirrors top-level drawers into its WKWebView host's bar.
  function clearRail(s){
    const rail=s.rail;
    if(!rail)return;
    s.rail=null;
    rail.obs.disconnect();
    rail.dom.disconnect();
    rail.doc.documentElement.removeAttribute('data-duo-rail');
    for(const node of rail.nodes)node.remove();
    rail.restore();
  }
  function installRail(s,d){
    if(!s.native || s.rail?.doc===d)return;
    clearRail(s);
    const root=document.documentElement;
    const rail=s.rail={doc:d,nodes:[],restore:()=>{}};
    const refresh=()=>{
      if(session!==s || s.rail!==rail)return;
      const holder=document.getElementById('top-settings-holder');
      const dock=[...d.querySelectorAll('.phone-dock .app-icon[data-app]')];
      const side=['right','left'].includes(root.dataset.ttDrawerBar);
      const valid=side && holder && dock.length===4;
      const keys=valid?dock.map(b=>b.dataset.app).join('|'):'';
      if(keys===rail.keys && holder===rail.holder)return;
      rail.keys=keys;rail.holder=holder;
      d.documentElement.removeAttribute('data-duo-rail');
      for(const n of rail.nodes)n.remove();
      rail.nodes=[];
      rail.restore();
      rail.restore=()=>{};
      if(!valid)return;
      // ST-iPhonie skips rendering the covered host. Keep it visually hidden
      // and untouchable, but let the drawer publisher find its children.
      const cover=holder.closest('[data-sttts-panel-hidden="1"]');
      if(cover && cover.style.getPropertyValue('content-visibility')==='hidden'){
        const priority=cover.style.getPropertyPriority('content-visibility');
        cover.style.setProperty('content-visibility','visible','important');
        rail.restore=()=>{
          if(cover.hasAttribute('data-sttts-panel-hidden') && cover.style.getPropertyValue('content-visibility')==='visible')
            cover.style.setProperty('content-visibility','hidden',priority);
        };
      }
      for(const [i,b] of dock.entries()){
        const drawer=document.createElement('div');
        drawer.id='duo-native-'+i;
        drawer.className='drawer';
        drawer.innerHTML='<div class="drawer-toggle drawer-header"><div class="drawer-icon closedIcon"></div></div>';
        const icon=drawer.querySelector('.drawer-icon');
        icon.title=(i+1)+' · '+(b.querySelector('.app-label')?.textContent||b.dataset.app);
        drawer.addEventListener('click',e=>{
          e.stopImmediatePropagation();
          if(session!==s || !s.dialog.open || document.querySelector(':modal'))return;
          const win=s.frame.contentWindow;
          if(typeof win.stTtsOpenApp==='function')win.stTtsOpenApp(b.dataset.app);
          else if(b.isConnected)b.click();
        },true);
        rail.nodes.push(drawer);
      }
      holder.prepend(...rail.nodes);
      if(rail.nodes.every(n=>n.checkVisibility?.())){
        d.documentElement.setAttribute('data-duo-rail','');
      }
    };
    rail.obs=new MutationObserver(refresh);
    rail.obs.observe(root,{attributes:true,attributeFilter:['data-tt-drawer-bar']});
    rail.dom=new MutationObserver(records=>{
      if(records.some(r=>r.target.closest?.('.phone-dock') || [...r.addedNodes].some(n=>n.nodeType===1 && (n.matches('.phone-dock')||n.querySelector('.phone-dock')))))refresh();
    });
    rail.dom.observe(d.documentElement,{childList:true,subtree:true});
    refresh();
  }
  function loadFrame(){if(session)apply(session.frame);}
  function onDate(e){
    if(enabled && !session?.native && !active() && e.target.closest?.('.home .clock-block .home-date')) enter(session.frame);
  }
  function reset(){
    if(!session)return;
    const {frame,observer,doc}=session;
    enabled=false;
    clearRail(session);
    clearRecovery(session);
    session=null;
    observer.disconnect();
    frame.removeEventListener('load',loadFrame);
    doc?.removeEventListener('click',onDate,true);
    doc?.getElementById(id)?.remove();
    doc?.documentElement?.removeAttribute('data-duo-full');
    style.textContent='';
    if(active()===frame)toggle(frame);
  }
  const active=()=>document.fullscreenElement || document.webkitFullscreenElement;
  function note(f,msg){
    if(session?.frame!==f)return;
    const label=document.querySelector('#'+id+'-controls small');
    if(label) label.textContent=msg;
    const d=f.contentDocument;
    if(!d?.body)return;
    const el=d.createElement('div');
    el.textContent=msg;
    el.style.cssText='position:fixed;top:18%;left:50%;transform:translateX(-50%);background:#111e;color:white;padding:10px;border-radius:12px;z-index:2147483647;pointer-events:none;width:max-content;max-width:86%;font-size:14px';
    d.body.append(el);setTimeout(()=>el.remove(),3000);
  }
  const pending = new WeakSet();
  function enter(f){
    if(enabled && !active() && !pending.has(f)) toggle(f);
  }
  async function toggle(f){
    const current=session;
    try{
      if(active()===f){
        await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
        return;
      }
      if(active())return note(f,'请先退出其他全屏');
      const request=f.requestFullscreen||f.webkitRequestFullscreen;
      if(!request)return note(f,'此版本未提供元素全屏接口');
      entered.delete(f);
      if(pending.has(f)) return;
      pending.add(f);
      try { await request.call(f); } finally { pending.delete(f); }
      if(session!==current || (document.hidden && compatibility)){if(active()===f && (!session || session===current))toggle(f);return;}
      syncFull();
      setTimeout(()=>{
        if(document.hidden || !current || session!==current || !f.closest('dialog[open]'))return;
        syncFull();
        if(active()!==f && !entered.has(f)) note(f,'未进入全屏，请点首页日期重试');
      },700);
    }catch(e){note(f,'全屏请求失败 '+e.name+'，请点首页日期重试');}
  }
  const entered=new WeakSet();
  function syncFull(){
    const f=session?.frame;
    if(!f)return;
    const full=active()===f;
    if(full){
      entered.add(f);
      session.wasFull=true;
      clearRecovery(session);
    }
    f.contentDocument?.documentElement?.toggleAttribute('data-duo-full',enabled && full);
  }
  function apply(frame){
    if(session?.frame!==frame)return;
    const d=frame.contentDocument;
    if(!d?.head)return;
    session.doc=d;
    d.addEventListener('click',onDate,true);
    if(!d.getElementById(id)){
      const sheet=d.createElement('style');
      sheet.id=id;sheet.textContent=inner;d.head.append(sheet);
    }
    syncFull();
    installRail(session,d);
  }
  function discover(){
    mount();
    if(session && (!session.dialog.open || !session.frame.isConnected))reset();
  }
  function fit() {
    if (!enabled) return;
    if(document.hidden)return;
    const v = window.visualViewport;
    const use = v && Math.abs(v.scale - 1) < .01 && v.width && v.height;
    const [x,y,w,h] = use ? [v.offsetLeft,v.offsetTop,v.width,v.height] : [0,0,innerWidth,innerHeight];
    if(!(w>0 && h>0))return;
    style.textContent = `
    html body #sttts-panel[open] {box-sizing:border-box!important;min-width:0!important;min-height:0!important;scale:none!important;
      position:fixed!important;left:${x}px!important;top:${y}px!important;
      right:auto!important;bottom:auto!important;width:${w}px!important;height:${h}px!important;
      margin:0!important;padding:0!important;max-width:none!important;max-height:none!important;
      border-radius:0!important;transform:none!important;translate:none!important;
    }
    html body #sttts-panel[open] > iframe {max-width:none!important;max-height:none!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;width:100%!important;height:100%!important;transform:none!important}
    `;
  }
  new MutationObserver(records => {
    if(session && !session.frame.isConnected)reset();
    if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1 && (n.matches('#extensions_settings,#sttts-panel,iframe') || n.querySelector('#extensions_settings,#sttts-panel'))))) discover();
  }).observe(document.body,{childList:true,subtree:true});
  let timer;
  function settle(){
    fit();
    clearTimeout(timer);
    timer=setTimeout(()=>{syncFull();fit();},320);
  }
  if(typeof ResizeObserver==='function')new ResizeObserver(settle).observe(document.documentElement);
  window.addEventListener("resize",settle);
  window.addEventListener("orientationchange",settle);
  window.visualViewport?.addEventListener("resize",fit);
  window.visualViewport?.addEventListener("scroll",fit);
  for(const event of ['fullscreenchange','webkitfullscreenchange']) document.addEventListener(event,()=>{syncFull();settle();});
  function clearRecovery(s){
    clearTimeout(s.dismiss);
    s.restore?.remove();
    s.restore=null;
  }
  function recover(s){
    if(!s || s!==session || !s.dialog.open || document.hidden || active() || !s.wasFull || s.restore)return;
    const button=document.createElement('button');
    button.type='button';
    button.textContent='恢复全屏';
    button.style.cssText='position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:2147483647;background:#172031ee;color:#fff;border:1px solid #ffffff50;border-radius:22px;padding:10px 18px;font-size:15px;white-space:nowrap';
    button.onclick=()=>{clearRecovery(s);if(session===s)enter(s.frame);};
    s.restore=button;
    s.dialog.append(button);
    s.dismiss=setTimeout(()=>clearRecovery(s),6500);
  }
  let suspended=false;
  function leaveOwnFullscreen(){
    const f=session?.frame;
    if(f && active()===f)toggle(f);
  }
  function suspend(){
    if(suspended)return;
    suspended=true;
    if(!session)return;
    if(active()===session.frame)session.wasFull=true;
    clearRecovery(session);
    if(compatibility)leaveOwnFullscreen();
  }
  function resume(){
    if(document.hidden)return;
    const previous=suspended?session:null;
    suspended=false;
    discover();syncFull();settle();
    if(previous)setTimeout(()=>recover(previous),450);
  }
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',resume);
  discover(); fit();
})();
