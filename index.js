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
  const seen = new WeakSet();
  function apply(frame) {
    try {
      const d = frame.contentDocument;
      if (!d?.head || d.getElementById(id)) return;
      const s = d.createElement("style");
      s.id = id;
      s.textContent = inner;
      d.head.append(s);
    } catch { /* Leave inaccessible frames untouched. */ }
  }
  function discover() {
    const frame = document.querySelector('#sttts-panel > iframe[title="ST-iPhonie"]');
    if (!frame || seen.has(frame)) return;
    seen.add(frame);
    frame.addEventListener("load", () => apply(frame));
    apply(frame);
  }
  function fit() {
    const v = window.visualViewport;
    const use = v && Math.abs(v.scale - 1) < .01 && v.width && v.height;
    const [x,y,w,h] = use ? [v.offsetLeft,v.offsetTop,v.width,v.height] : [0,0,innerWidth,innerHeight];
    style.textContent = `
    #sttts-panel[open]:has(>iframe[title="ST-iPhonie"]) {
      position:fixed!important;left:${x}px!important;top:${y}px!important;
      right:auto!important;bottom:auto!important;width:${w}px!important;height:${h}px!important;
      margin:0!important;padding:0!important;max-width:none!important;max-height:none!important;
      border-radius:0!important;transform:none!important;translate:none!important;
    }
    #sttts-panel[open] > iframe[title="ST-iPhonie"] {width:100%!important;height:100%!important;transform:none!important}
    `;
  }
  new MutationObserver(discover).observe(document.body,{childList:true});
  window.addEventListener("resize",fit);
  window.visualViewport?.addEventListener("resize",fit);
  window.visualViewport?.addEventListener("scroll",fit);
  discover(); fit();
})();
