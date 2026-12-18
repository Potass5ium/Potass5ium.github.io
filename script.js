// ===== Language switch (KO / EN) =====
(function langSwitch() {
    const root = document.documentElement;
    const buttons = document.querySelectorAll('.lang-switch button');
    const mark = () => buttons.forEach((b) => {
        b.classList.toggle('active', b.dataset.lang === root.lang);
        b.setAttribute('aria-pressed', String(b.dataset.lang === root.lang));
    });
    buttons.forEach((b) => b.addEventListener('click', () => {
        root.lang = b.dataset.lang;
        try { localStorage.setItem('lang', root.lang); } catch (e) { }
        mark();
        document.dispatchEvent(new Event('langchange'));
    }));
    mark();
})();

// animations always run (remote desktop sessions often report reduced motion)
const reduceMotion = false;

// type text into an element, then call done
function typeInto(el, text, speed, done) {
    if (reduceMotion) { el.textContent = text; done && done(); return; }
    let i = 0;
    el.textContent = '';
    const tick = () => {
        el.textContent = text.slice(0, ++i);
        if (i < text.length) setTimeout(tick, speed + Math.random() * speed);
        else done && done();
    };
    tick();
}

// ===== Sections =====
// On load: name types -> `cat about.md` types -> About opens
//          -> the other command lines appear one by one (typed).
// Clicking a command line opens/closes it right away (no typing).
(function sections() {
    const list = Array.from(document.querySelectorAll('section'));
    const footer = document.querySelector('footer');

    // show output with cards appearing one by one
    const reveal = (sec) => {
        const out = sec.querySelector('.out');
        sec.classList.remove('closed');
        sec.querySelector('.cmd').setAttribute('aria-expanded', 'true');
        out.querySelectorAll('.card, .skill-row, :scope > .btn')
            .forEach((el, i) => { el.style.animationDelay = (i * 0.07) + 's'; });
        out.classList.remove('reveal'); void out.offsetWidth; out.classList.add('reveal');
    };

    const close = (sec) => {
        sec.classList.add('closed');
        sec.querySelector('.cmd').setAttribute('aria-expanded', 'false');
    };

    // type a section's command line, then call done
    const typeCmd = (sec, done) => {
        const txt = sec.querySelector('.cmd-text');
        sec.classList.remove('unborn');
        txt.classList.add('typing');
        typeInto(txt, txt.dataset.cmd, 40, () => {
            txt.classList.remove('typing');
            done && done();
        });
    };

    // everything below the header starts invisible
    list.forEach((sec) => {
        sec.classList.add('closed', 'unborn');
        sec.querySelector('.cmd-text').textContent = '';
        const head = sec.querySelector('.cmd');
        const toggle = () => {
            if (sec.classList.contains('unborn')) return;
            if (sec.classList.contains('closed')) reveal(sec); else close(sec);
        };
        head.addEventListener('click', toggle);
        head.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
        });
    });
    footer && footer.classList.add('unborn');

    const [first, ...rest] = list;
    const typeRest = (i) => {
        if (i >= rest.length) { footer && footer.classList.remove('unborn'); return; }
        typeCmd(rest[i], () => setTimeout(() => typeRest(i + 1), 150));
    };

    // start after the name has finished typing
    setTimeout(() => {
        typeCmd(first, () => setTimeout(() => {
            reveal(first);
            setTimeout(() => typeRest(0), 400);
        }, 200));
    }, 1500);
})();

// ===== Header typing effect (name follows the selected language) =====
(function typeName() {
    const el = document.getElementById('typed');
    if (!el) return;
    const nameFor = () => el.dataset[document.documentElement.lang] || el.dataset.en || '';
    let typed = false;
    const finish = () => {
        typed = true;
        if (el.textContent !== nameFor()) el.textContent = nameFor(); // language changed mid-typing
    };
    setTimeout(() => typeInto(el, nameFor(), 60, finish), 300);
    // switching language: retype the name once the first typing is done
    document.addEventListener('langchange', () => {
        if (typed) { typed = false; typeInto(el, nameFor(), 60, finish); }
    });
})();

// ===== About me: more / close =====
(function aboutToggle() {
    const btn = document.getElementById('aboutToggle');
    const highschool = document.getElementById('highschoolInfo');
    const extra = document.getElementById('extraInfo');
    if (!btn || !highschool || !extra) return;
    btn.addEventListener('click', () => {
        const hidden = highschool.classList.toggle('hidden');
        extra.classList.toggle('hidden', hidden);
        btn.textContent = hidden ? '--more' : '--close';
    });
})();

// ===== Certificate: hover thumbnail, click modal =====
(function certificate() {
    const link = document.getElementById('certLink');
    const thumb = document.getElementById('thumbnailPopup');
    const modal = document.getElementById('certModal');
    const closeBtn = document.getElementById('certClose');
    if (!link || !thumb || !modal) return;

    link.addEventListener('mouseenter', () => thumb.classList.remove('hidden'));
    link.addEventListener('mouseleave', () => thumb.classList.add('hidden'));

    const open = () => {
        thumb.classList.add('hidden');
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; // scroll lock
    };
    const shut = () => {
        modal.classList.add('hidden');
        document.body.style.overflow = ''; // scroll restore
    };

    link.addEventListener('click', open);
    closeBtn && closeBtn.addEventListener('click', shut);
    modal.addEventListener('click', (e) => { if (e.target === modal) shut(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });
})();
