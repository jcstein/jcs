(() => {
    const desktop = document.querySelector('#desktop');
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

    for (const panel of desktop.querySelectorAll('section')) {
        const [close, minimize, zoom] = panel.querySelectorAll('button');
        const shortcuts = desktop.querySelectorAll('a[href="#' + panel.id + '"]');
        const dockIcon = desktop.querySelector('.dock a[href="#' + panel.id + '"]');

        function collapse(value) {
            panel.classList.toggle('collapsed', value);
            minimize.setAttribute('aria-expanded', String(!value));
            minimize.setAttribute('aria-label', value ? 'Restore' : 'Minimize');
        }
        close.onclick = () => {
            panel.hidden = true;
            dockIcon.focus();
        };
        minimize.onclick = () => collapse(!panel.classList.contains('collapsed'));
        zoom.onclick = () => {
            collapse(false);
            zoom.setAttribute('aria-pressed', String(panel.classList.toggle('zoomed')));
        };
        for (const shortcut of shortcuts) {
            shortcut.onclick = event => {
                event.preventDefault();
                panel.hidden = false;
                collapse(false);
                panel.scrollIntoView({ block: 'nearest' });
                panel.querySelector('a').focus({ preventScroll: true });
            };
        }
    }
})();
