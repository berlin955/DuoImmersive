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
  @media (max-aspect-ratio: 4/5) and (max-width: 540px) {
    html[data-duo-full] body .screen .home .home-close {right:max(18vw,env(safe-area-inset-right,0px))!important}
    html[data-duo-full] body .screen .today-top {margin-right:18vw!important}
  }
  `;
  let enabled = true;
  try { enabled = localStorage.getItem(id) !== 'off'; } catch {}
  function mount() {
    const target = document.querySelector('#extensions_settings');
    if (!target || document.getElementById(id+'-controls')) return;
    const box = document.createElement('div');
    box.id = id+'-controls';
    box.innerHTML = '<div style="padding:10px 4px"><b>Duo 沉浸模式 · 1.4.0</b><label class="checkbox_label"><input type="checkbox">铺满窗口并隐藏横条</label><button type="button" class="menu_button" style="width:auto">全屏打开小手机</button><small role="status"></small></div>';
    const check = box.querySelector('input');
    check.checked = enabled;
    const button = box.querySelector("button");
    const syncButton = () => {button.textContent=enabled?"全屏打开小手机":"打开小手机";};
    syncButton();
    check.onchange = () => {
      enabled = check.checked;
      syncButton();
      const f=document.querySelector('#sttts-panel iframe');
      if(!enabled && f && active()===f) toggle(f);
      try { localStorage.setItem(id,enabled?'on':'off'); } catch {}
      fit(); discover();
    };
    box.querySelector('button').onclick = () => {
      const launch = document.getElementById('sttts-open');
      if (launch) {
        launch.click();
        const f=document.querySelector('#sttts-panel iframe');
        if(!enabled)return;
        if(f) enter(f); else box.querySelector('small').textContent='请在小手机首页点日期切换全屏';
      }
      else box.querySelector('small').textContent='未找到原版入口，请检查 ST-iPhonie 是否启用。';
    };
    target.prepend(box);
  }
  const active=()=>document.fullscreenElement || document.webkitFullscreenElement;
  function note(f,msg){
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
      syncFull();
      setTimeout(()=>{
        if(!f.closest('dialog[open]'))return;
        syncFull();
        if(active()!==f && !entered.has(f)) note(f,'未进入全屏，请点首页日期重试');
      },700);
    }catch(e){note(f,'全屏请求失败 '+e.name+'，请点首页日期重试');}
  }
  const entered=new WeakSet();
  function syncFull(){
    const f=document.querySelector('#sttts-panel iframe');
    if(!f)return;
    const full=active()===f;
    if(full) entered.add(f);
    f.contentDocument?.documentElement?.toggleAttribute('data-duo-full',enabled && full);
  }
  const bound=new WeakSet();
  const seen = new WeakSet();
  function apply(frame) {
    try {
      const d = frame.contentDocument;
      if (!d?.head) return;
      syncFull();
      if(!bound.has(d)){
        bound.add(d);
        d.addEventListener('click',e=>{
          if(enabled && !active() && e.target.closest?.('.home .clock-block .home-date')) enter(frame);
        },true);
      }
      const prev = d.getElementById(id);
      if (!enabled) { prev?.remove(); return; }
      if (prev) return;
      const s = d.createElement("style");
      s.id = id;
      s.textContent = inner;
      d.head.append(s);
    } catch { /* Leave inaccessible frames untouched. */ }
  }
  function discover() {
    mount();
    const frame = document.querySelector('#sttts-panel iframe');
    if (!frame) return;
    if (seen.has(frame)) { apply(frame); return; }
    seen.add(frame);
    const dialog=frame.closest('dialog');
    if(dialog && dialog.nodeType===1){
      const onOpen=()=>{
        if(!dialog.open)return;
        settle();
        if(navigator.userActivation?.isActive)enter(frame);
      };
      new MutationObserver(onOpen).observe(dialog,{attributes:true,attributeFilter:['open']});
      onOpen();
    }
    frame.closest('dialog')?.addEventListener('close',()=>{if(active()===frame)toggle(frame);});
    frame.addEventListener("load", () => apply(frame));
    apply(frame);
  }
  function fit() {
    if (!enabled) { style.textContent = ""; return; }
    const v = window.visualViewport;
    const use = v && Math.abs(v.scale - 1) < .01 && v.width && v.height;
    const [x,y,w,h] = use ? [v.offsetLeft,v.offsetTop,v.width,v.height] : [0,0,innerWidth,innerHeight];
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
  discover(); fit();
})();
