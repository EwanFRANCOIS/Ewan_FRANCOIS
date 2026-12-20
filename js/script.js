const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if(entry.isIntersecting) {
            console.log(entry.target);
            entry.target.classList.add("show");
        } 
        else {
            entry.target.classList.remove("show");
        }
    })
}, {})

const blocTextElements = document.querySelectorAll(".blocText");
const blocTextPortofolioElements = document.querySelectorAll(".blocTextPortofolio");
const blocTextContactElements = document.querySelectorAll(".blocTextContact");
const blocImageElements = document.querySelectorAll(".image");

blocTextElements.forEach(element => observer.observe(element));
blocTextPortofolioElements.forEach(element => observer.observe(element));
blocTextContactElements.forEach(element => observer.observe(element));
blocImageElements.forEach(element => observer.observe(element));

(function () {
    const el = document.getElementById("raven");
    if (!el) return; // pas de corbeau sur cette page

    const WIDTH = 24;
    const draw = (lines) => {
        el.textContent = lines.map(l => l.padEnd(WIDTH)).join("\n");
    };

    // --- Les images -------------------------------------------------
    const idle = [
        "    __",
        "  >(o )___",
        "   (  ._> /",
        "    '---'",
        "   __|_|_____"
    ];
    const blink = [
        "    __",
        "  >(- )___",
        "   (  ._> /",
        "    '---'",
        "   __|_|_____"
    ];
    const lookAway = [
        "    __",
        "  >( o)___",
        "   (  ._> /",
        "    '---'",
        "   __|_|_____"
    ];
    const wingsMid = [
        "  \\  __  /",
        "   \\(o )/__",
        "   (  ._>  /",
        "    '---'",
        "   __|_|_____"
    ];
    const wingsUp = [
        " \\\\\\ __ ///",
        "  \\\\(o )//",
        "   (  ._>",
        "    '---'",
        "   __|_|_____"
    ];
    const cawOpen = [
        "    __",
        "  >(O )___   CROA !",
        "   (  ._> /",
        "    '---'",
        "   __|_|_____"
    ];

    // --- Utilitaires ------------------------------------------------
    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    const rand = (min, max) => min + Math.random() * (max - min);

    async function play(frames, delay) {
        for (const f of frames) {
            draw(f);
            await sleep(delay);
        }
        draw(idle);
    }

    // --- Les actions possibles (w = poids : plus il est grand, plus c'est fréquent)
    const actions = [
        { w: 5, run: () => play([blink], 140) },
        { w: 3, run: () => play([lookAway, lookAway, lookAway, idle, idle, lookAway], 350) },
        { w: 2, run: () => play([blink, idle, blink], 130) },
        { w: 2, run: () => play([wingsMid, wingsUp, wingsMid, wingsUp, wingsMid], 160) },
        { w: 1, run: () => play([cawOpen, idle, cawOpen, idle, cawOpen], 450) }
    ];
    const totalWeight = actions.reduce((sum, a) => sum + a.w, 0);

    function pickAction() {
        let r = Math.random() * totalWeight;
        for (const a of actions) {
            r -= a.w;
            if (r <= 0) return a;
        }
        return actions[0];
    }

    // --- Boucle principale -----------------------------------------
    draw(idle);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let inView = false;
    let running = false;

    async function loop() {
        if (running) return;
        running = true;
        while (inView) {
            await sleep(rand(1500, 4000));   // pause entre deux actions
            if (!inView) break;
            await pickAction().run();
        }
        running = false;
    }

    // Anime uniquement quand le corbeau est visible
    const ravenObserver = new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
        if (inView) loop();
    });
    ravenObserver.observe(el);
})();


(() => {
    const card = document.getElementById('card-sophia');
    const panel = document.getElementById('sophia-details');
    const closeBtn = document.getElementById('close-sophia');
    if (!card || !panel) return;

    const toggle = (forceState) => {
      const isOpen = typeof forceState === 'boolean' ? forceState : panel.hidden;
      panel.hidden = !isOpen;
      card.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) {
        panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    };

    card.addEventListener('click', () => toggle());
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
    closeBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggle(false);
    });
})();
