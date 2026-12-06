/* Two-click YouTube embeds: until someone clicks "play", nothing is requested from YouTube or Google.
   Videos are then loaded from youtube-nocookie.com (privacy-enhanced mode). The choice is not stored. */
(function () {
  var boxes = Array.prototype.slice.call(document.querySelectorAll('.yt'));
  if (!boxes.length) return;
  var all = false;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  function load(box) {
    var id = box.getAttribute('data-id');
    if (!id || box.querySelector('iframe')) return;
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?rel=0' + (all ? '' : '&autoplay=1');
    f.title = box.getAttribute('data-title') || 'YouTube-Video';
    f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.loading = 'lazy';
    box.innerHTML = '';
    box.appendChild(f);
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
