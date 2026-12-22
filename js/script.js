const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
        } else {
            entry.target.classList.remove("show");
        }
    });
}, { threshold: 0.1 });

document
    .querySelectorAll(".blocText, .blocTextPortofolio, .blocTextContact, .image")
    .forEach((element) => observer.observe(element));

(function () {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        ["raven", "raven-2"].forEach((id) => {
            const el = document.getElementById(id);
            if (el) {
                el.textContent = [
                    "    __",
                    "  >(o )___",
                    "   (  ._> /",
                    "    '---'",
                    "   __|_|_____"
                ].join("\n");
            }
        });
        return;
    }

    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const rand = (min, max) => min + Math.random() * (max - min);

    function mirrorLine(line) {
        const swap = { "<": ">", ">": "<", "(": ")", ")": "(", "/": "\\", "\\": "/" };
        return [...line]
            .reverse()
            .map((ch) => swap[ch] ?? ch)
            .join("");
    }

    const FRAMES = {
        idle: [
            "    __",
            "  >(o )___",
            "   (  ._> /",
            "    '---'",
            "   __|_|_____"
        ],
        blink: [
            "    __",
            "  >(- )___",
            "   (  ._> /",
            "    '---'",
            "   __|_|_____"
        ],
        lookAway: [
            "    __",
            "  >( o)___",
            "   (  ._> /",
            "    '---'",
            "   __|_|_____"
        ],
        tilt: [
            "     __",
            "  > (o )__",
            "   (  ._> /",
            "    '---'",
            "   __|_|_____"
        ],
        hop: [
            "    __",
            "  >(o )___",
            "   (  ._> /",
            "    '---'",
            "    _|_|____"
        ],
        wingsMid: [
            "  \\  __  /",
            "   \\(o )/__",
            "   (  ._>  /",
            "    '---'",
            "   __|_|_____"
        ],
        wingsUp: [
            " \\\\\\ __ ///",
            "  \\\\(o )//",
            "   (  ._>",
            "    '---'",
            "   __|_|_____"
        ],
        cawOpen: [
            "    __",
            "  >(O )___   CROA !",
            "   (  ._> /",
            "    '---'",
            "   __|_|_____"
        ],
        cawSoft: [
            "    __",
            "  >(o )___   croa...",
            "   (  ._> /",
            "    '---'",
            "   __|_|_____"
        ]
    };

    function createRaven(el, options = {}) {
        if (!el) return null;

        const {
            flip = false,
            minPause = 1400,
            maxPause = 3800,
            onCaw = null
        } = options;

        const formatFrames = (frames) =>
            frames.map((lines) => {
                const transformed = flip ? lines.map(mirrorLine) : lines;
                const width = Math.max(24, ...transformed.map((l) => l.length));
                return transformed.map((l) => l.padEnd(width)).join("\n");
            });

        const idleText = formatFrames([FRAMES.idle])[0];
        let inView = false;
        let running = false;
        let animToken = 0;

        const drawFrame = (frameText) => {
            el.textContent = frameText;
        };

        async function play(frameKeys, delay, token) {
            const sequence = formatFrames(frameKeys.map((k) => FRAMES[k]));
            for (const frame of sequence) {
                if (token !== animToken) return;
                drawFrame(frame);
                await sleep(delay);
            }
            if (token === animToken) {
                drawFrame(idleText);
            }
        }

        const actions = [
            { w: 5, run: (t) => play(["blink"], 130, t) },
            { w: 2, run: (t) => play(["blink", "idle", "blink"], 120, t) },
            { w: 3, run: (t) => play(["lookAway", "lookAway", "idle", "tilt", "tilt", "idle"], 280, t) },
            { w: 2, run: (t) => play(["hop", "wingsMid", "hop", "idle"], 150, t) },
            { w: 2, run: (t) => play(["wingsMid", "wingsUp", "wingsMid", "wingsUp", "wingsMid"], 145, t) },
            {
                w: 1.4,
                run: async (t) => {
                    await play(["cawOpen", "idle", "cawOpen", "idle"], 340, t);
                    if (t === animToken && typeof onCaw === "function") {
                        onCaw();
                    }
                }
            }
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

        async function triggerReaction(style = "cawSoft") {
            const token = ++animToken;
            await play([style, "idle", "blink"], 240, token);
        }

        async function loop() {
            if (running) return;
            running = true;
            const token = animToken;

            while (inView && token === animToken) {
                await sleep(rand(minPause, maxPause));
                if (!inView || token !== animToken) break;
                await pickAction().run(token);
            }

            if (token === animToken) {
                running = false;
            }
        }

        drawFrame(idleText);

        el.style.cursor = "pointer";
        el.addEventListener("click", () => {
            triggerReaction("cawOpen");
            if (typeof onCaw === "function") {
                setTimeout(() => onCaw(), 450);
            }
        });

        const ravenObserver = new IntersectionObserver((entries) => {
            inView = entries[0].isIntersecting;
            if (inView) {
                animToken++;
                running = false;
                loop();
            } else {
                animToken++;
                running = false;
                drawFrame(idleText);
            }
        }, { threshold: 0.2 });

        ravenObserver.observe(el);

        return { triggerReaction };
    }

    const raven1El = document.getElementById("raven");
    const raven2El = document.getElementById("raven-2");

    let raven1 = null;
    let raven2 = null;

    raven1 = createRaven(raven1El, {
        flip: false,
        minPause: 1500,
        maxPause: 3800,
        onCaw: () => {
            if (raven2 && Math.random() < 0.7) {
                setTimeout(() => raven2.triggerReaction("cawSoft"), 320);
            }
        }
    });

    raven2 = createRaven(raven2El, {
        flip: true,
        minPause: 1900,
        maxPause: 4500,
        onCaw: () => {
            if (raven1 && Math.random() < 0.7) {
                setTimeout(() => raven1.triggerReaction("cawSoft"), 320);
            }
        }
    });
})();
