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
    box.innerHTML = '<div style="padding:10px 4px"><b>Duo 沉浸模式 · 1.1.0</b><label class="checkbox_label"><input type="checkbox">启用全屏并隐藏横条</label><button type="button" class="menu_button" style="width:auto">打开小手机</button><small role="status"></small></div>';
    const check = box.querySelector('input');
    check.checked = enabled;
    check.onchange = () => {
      enabled = check.checked;
      try { localStorage.setItem(id,enabled?'on':'off'); } catch {}
      fit(); discover();
    };
    box.querySelector('button').onclick = () => {
      const launch = document.getElementById('sttts-open');
      if (launch) launch.click();
      else box.querySelector('small').textContent='未找到原版入口，请检查 ST-iPhonie 是否启用。';
    };
    target.prepend(box);
  }
  const seen = new WeakSet();
  function apply(frame) {
    try {
      const d = frame.contentDocument;
      if (!d?.head) return;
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
  discover(); fit();
})();
