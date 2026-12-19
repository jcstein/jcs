(() => {
    const desktop = document.querySelector('#desktop');
    if (!desktop) return;

    const root = document.documentElement;
    const appearance = desktop.querySelector('.appearance');
    const system = matchMedia('(prefers-color-scheme: dark)');
    function updateMode() {
        const dark = root.style.colorScheme ? root.style.colorScheme === 'dark' : system.matches;
        appearance.setAttribute('aria-pressed', String(dark));
    }
    appearance.onclick = () => {
        const mode = appearance.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
        root.style.colorScheme = mode;
        try { localStorage.setItem('aqua-mode', mode); } catch {}
        updateMode();
    };
    system.addEventListener('change', updateMode);
    updateMode();

    const clock = desktop.querySelector('time');
    const format = new Intl.DateTimeFormat('en-US', {
        weekday: 'short', hour: 'numeric', minute: '2-digit'
    });
    function tick() {
        clock.textContent = format.format(new Date());
    }
    tick();
    setTimeout(() => {
        tick();
        setInterval(tick, 60000);
    }, 60000 - Date.now() % 60000);

    const chapter = document.querySelector('#chapter-bar');
    const content = document.querySelector('.content');
    if (chapter) {
        content.prepend(chapter.content);
        content.querySelector('main').tabIndex = 0;
    }

    for (const panel of chapter ? [content] : content.querySelectorAll('.windows > section')) {
        const [close, minimize, zoom] = panel.querySelectorAll('.controls button');
        const shortcuts = chapter
            ? desktop.querySelectorAll('[aria-current="page"]')
            : desktop.querySelectorAll('a[href="#' + panel.id + '"]');

        function collapse(value) {
            panel.classList.toggle('collapsed', value);
            minimize.setAttribute('aria-expanded', String(!value));
            minimize.setAttribute('aria-label', value ? 'Restore' : 'Minimize');
        }
        function maximize(value) {
            panel.classList.toggle('zoomed', value);
            zoom.setAttribute('aria-pressed', String(value));
        }
        collapse(false);
        maximize(false);
        close.onclick = () => {
            if (chapter) {
                location.href = desktop.querySelector('.brand').href;
                return;
            }
            maximize(false);
            panel.hidden = true;
            desktop.querySelector('.dock a[href="#' + panel.id + '"]').focus();
        };
        minimize.onclick = () => {
            maximize(false);
            collapse(!panel.classList.contains('collapsed'));
        };
        zoom.onclick = () => {
            collapse(false);
            maximize(!panel.classList.contains('zoomed'));
        };
        for (const shortcut of shortcuts) {
            shortcut.onclick = event => {
                event.preventDefault();
                const zoomed = content.querySelector('.zoomed');
                if (zoomed && zoomed !== panel) zoomed.querySelector('[aria-pressed]').click();
                panel.hidden = false;
                collapse(false);
                const body = panel.querySelector('main, .bio, .list');
                body.scrollTop = 0;
                (chapter ? panel.querySelector('main') : panel.querySelector('a')).focus({ preventScroll: true });
            };
        }
    }
})();
