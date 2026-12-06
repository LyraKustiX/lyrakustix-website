/* Two-click YouTube embeds: until someone clicks "play", nothing is requested from YouTube or Google.
   Videos are then loaded from youtube-nocookie.com (privacy-enhanced mode). The choice is not stored.
   Only one video plays at a time: when one starts, all others are paused. */
(function () {
  var boxes = Array.prototype.slice.call(document.querySelectorAll('.yt'));
  if (!boxes.length) return;
  var YT = 'https://www.youtube-nocookie.com';
  var all = false;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  function frames() { return Array.prototype.slice.call(document.querySelectorAll('.yt iframe')); }
  function send(f, msg) { msg.channel = 'widget'; try { f.contentWindow.postMessage(JSON.stringify(msg), YT); } catch (e) {} }
  function pauseOthers(current) {
    frames().forEach(function (f) { if (f !== current) send(f, { event: 'command', func: 'pauseVideo', args: [] }); });
  }

  /* the player reports its state; state 1 = playing */
  window.addEventListener('message', function (e) {
    if (e.origin !== YT) return;
    var d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (x) { return; }
    var playing = d && ((d.event === 'onStateChange' && d.info === 1) || (d.event === 'infoDelivery' && d.info && d.info.playerState === 1));
    if (!playing) return;
    var src = frames().filter(function (f) { return f.contentWindow === e.source; })[0];
    if (src) pauseOthers(src);
  });

  function load(box) {
    var id = box.getAttribute('data-id');
    if (!id || box.querySelector('iframe')) return;
    var f = document.createElement('iframe');
    f.src = YT + '/embed/' + encodeURIComponent(id) + '?rel=0&enablejsapi=1&origin=' + encodeURIComponent(location.origin) + (all ? '' : '&autoplay=1');
    f.title = box.getAttribute('data-title') || 'YouTube-Video';
    f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.addEventListener('load', function () { send(f, { event: 'listening', id: id }); });
    box.innerHTML = '';
    box.appendChild(f);
    if (!all) pauseOthers(f);
  }

  var hasVideo = false;
  boxes.forEach(function (box) {
    var id = (box.getAttribute('data-id') || '').trim(), title = box.getAttribute('data-title') || 'Video';
    var ph = el('div', 'yt-ph');
    if (!id) { ph.appendChild(el('p', 'yt-soon', 'Video folgt')); box.appendChild(ph); return; }
    hasVideo = true;
    var b = el('button', 'yt-play');
    b.type = 'button';
    b.setAttribute('aria-label', 'Video von YouTube laden: ' + title);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l16 9-16 9z" fill="#030045"/></svg>';
    b.addEventListener('click', function () { load(box); });
    ph.appendChild(b);
    ph.appendChild(el('p', 'yt-title', title));
    box.appendChild(ph);
  });

  /* one notice for the whole page, placed above the videos */
  var grid = document.querySelector('.videos');
  if (grid && hasVideo) {
    var c = el('div', 'yt-consent');
    var p = el('p');
    p.innerHTML = 'Die Videos werden erst nach einem Klick von YouTube (Google Ireland Ltd.) geladen. Dabei werden Daten wie die IP-Adresse an YouTube übertragen; eine Übermittlung in die USA ist möglich. <a href="datenschutz.html#youtube">Mehr in der Datenschutzerklärung</a>.';
    c.appendChild(p);
    var lab = el('label', 'yt-all'), cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.addEventListener('change', function () { if (cb.checked) { all = true; boxes.forEach(load); } });
    lab.appendChild(cb);
    lab.appendChild(document.createTextNode('Alle Videos auf dieser Seite laden'));
    c.appendChild(lab);
    grid.parentNode.insertBefore(c, grid);
  }
})();
