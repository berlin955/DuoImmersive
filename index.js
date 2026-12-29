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
  html body .screen .home .home-close {display:grid!important;top:calc(env(safe-area-inset-top,0px) + 8px)!important}
  html body .screen .pull-tab {display:block!important}
  html body .screen :is(.home-close,.pull-tab,.home-indicator) {opacity:0!important}
  html body .screen :is(.home-close,.pull-tab,.home-indicator):is(:active,:focus-visible) {opacity:1!important}
  `;
  let enabled = true;
  try { enabled = localStorage.getItem(id) !== 'off'; } catch {}
  function mount() {
    const target = document.querySelector('#extensions_settings');
    if (!target || document.getElementById(id+'-controls')) return;
    const box = document.createElement('div');
    box.id = id+'-controls';
    box.innerHTML = '<div style="padding:10px 4px"><b>Duo 沉浸模式 · 1.2.0</b><label class="checkbox_label"><input type="checkbox">铺满窗口并隐藏横条</label><button type="button" class="menu_button" style="width:auto">全屏打开小手机</button><small role="status"></small></div>';
    const check = box.querySelector('input');
    check.checked = enabled;
    check.onchange = () => {
      enabled = check.checked;
      try { localStorage.setItem(id,enabled?'on':'off'); } catch {}
      fit(); discover();
    };
    box.querySelector('button').onclick = () => {
      const launch = document.getElementById('sttts-open');
      if (launch) {
        launch.click();
        const f=document.querySelector('#sttts-panel iframe');
        if(f) toggle(f); else box.querySelector('small').textContent='请在小手机首页点日期切换全屏';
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
  async function toggle(f){
    try{
      if(active()===f){
        await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
        return;
      }
      if(active())return note(f,'请先退出其他全屏');
      const request=f.requestFullscreen||f.webkitRequestFullscreen;
      if(!request)return note(f,'此版本未提供元素全屏接口');
      const before=Math.round(f.getBoundingClientRect().height);
      await request.call(f);
      setTimeout(()=>{
        if(!f.closest('dialog[open]'))return;
        note(f,active()===f?'全屏已开启 · 高度 '+before+' → '+Math.round(f.getBoundingClientRect().height)+' · 点日期退出':'未进入全屏，请点首页日期重试');
      },700);
    }catch(e){note(f,'全屏请求失败 '+e.name+'，请点首页日期重试');}
  }
  const bound=new WeakSet();
  const seen = new WeakSet();
  function apply(frame) {
    try {
      const d = frame.contentDocument;
      if (!d?.head) return;
      if(!bound.has(d)){
        bound.add(d);
        d.addEventListener('click',e=>{
          if(enabled && e.target.closest?.('.home-date')) toggle(frame);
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
    #sttts-panel[open] {
      position:fixed!important;left:${x}px!important;top:${y}px!important;
      right:auto!important;bottom:auto!important;width:${w}px!important;height:${h}px!important;
      margin:0!important;padding:0!important;max-width:none!important;max-height:none!important;
      border-radius:0!important;transform:none!important;translate:none!important;
    }
    #sttts-panel[open] iframe {width:100%!important;height:100%!important;transform:none!important}
    `;
  }
  new MutationObserver(records => {
    if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1 && (n.matches('#extensions_settings,#sttts-panel,iframe') || n.querySelector('#extensions_settings,#sttts-panel'))))) discover();
  }).observe(document.body,{childList:true,subtree:true});
  window.addEventListener("resize",fit);
  window.visualViewport?.addEventListener("resize",fit);
  window.visualViewport?.addEventListener("scroll",fit);
  for(const event of ['fullscreenchange','webkitfullscreenchange']) document.addEventListener(event,fit);
  discover(); fit();
})();
