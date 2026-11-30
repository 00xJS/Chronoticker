// Colour theme toggle, shared by index.html and guide.html.
//
// Three states: auto (follow the OS), light, dark. The choice lives in
// localStorage under "theme" and on <html data-theme>; "auto" removes both.
// An inline script in <head> applies a saved choice before first paint, so
// this file only has to wire the button and announce changes.
//
// Anything that bakes colours in at draw time (the canvas charts) listens for
// the "themechange" event on window, fired on a click and when the OS setting
// flips while on auto.
(function () {
    var root = document.documentElement;
    var btn = document.getElementById('themeToggle');
    var meta = document.querySelector('meta[name="theme-color"]');

    function mode() {
        var t = root.getAttribute('data-theme');
        return t === 'light' || t === 'dark' ? t : 'auto';
    }

    function paint() {
        var m = mode();
        if (btn) {
            btn.textContent = m;
            btn.setAttribute('aria-label', 'Colour theme: ' + m + '. Click to change');
        }
        if (meta) {
            var bg = getComputedStyle(root).getPropertyValue('--bg').trim();
            if (bg) meta.setAttribute('content', bg);
        }
    }

    function announce() {
        paint();
        window.dispatchEvent(new CustomEvent('themechange', { detail: { mode: mode() } }));
    }

    if (btn) {
        btn.addEventListener('click', function () {
            var next = { auto: 'light', light: 'dark', dark: 'auto' }[mode()];
            if (next === 'auto') root.removeAttribute('data-theme');
            else root.setAttribute('data-theme', next);
            try {
                if (next === 'auto') localStorage.removeItem('theme');
                else localStorage.setItem('theme', next);
            } catch (e) { /* private mode: the choice lasts for this page only */ }
            announce();
        });
    }

    if (typeof window.matchMedia === 'function') {
        var mq = window.matchMedia('(prefers-color-scheme: light)');
        var onChange = function () { if (mode() === 'auto') announce(); };
        if (mq.addEventListener) mq.addEventListener('change', onChange);
        else if (mq.addListener) mq.addListener(onChange);
    }

    paint();
})();
