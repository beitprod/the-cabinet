// The Cabinet, opened from inside Future Nostalgia. Two lines are all the room needs:
//   <script src="https://cabinet.beitprod.com/room.js" defer></script>
//   BeitCabinet.open({ onOpen(){ /* pause the room and its sound */ }, onClose(){ /* carry on */ } })
(() => {
  const HOME = new URL('.', document.currentScript.src), CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let el = null, frame = null, opt = {}, last = null;
  addEventListener('message', e => {
    if (!frame || e.source !== frame.contentWindow || e.origin !== HOME.origin || !e.data) return;
    if (e.data.cabinet === 'ready') { frame.style.opacity = 1; frame.focus(); }
    if (e.data.cabinet === 'close') close();
  });
  function open(o = {}) {
    if (el) return;
    opt = o; last = document.activeElement;
    if (document.pointerLockElement) document.exitPointerLock();
    el = document.createElement('div');
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'The Cabinet');
    el.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#0d0206;opacity:0;transition:opacity ' + (CALM ? 0 : .4) + 's';
    frame = document.createElement('iframe');
    frame.title = 'The Cabinet'; frame.allow = 'autoplay; fullscreen';
    frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0;transition:opacity .4s';
    frame.src = new URL('?room', HOME).href;
    el.append(frame); document.body.append(el);
    // if it can't load (no connection), don't leave anyone in the dark
    const f = frame; setTimeout(() => { if (frame === f && f.style.opacity === '0') close(); }, 20000);
    el.offsetWidth; el.style.opacity = 1;
    opt.onOpen && opt.onOpen();
  }
  function close() {
    if (!el) return;
    const e = el; el = frame = null; e.style.opacity = 0; e.style.pointerEvents = 'none';
    setTimeout(() => e.remove(), CALM ? 0 : 420);
    last && last.focus && last.focus();
    opt.onClose && opt.onClose();
  }
  window.BeitCabinet = { open, close, get isOpen() { return !!el; } };
})();
