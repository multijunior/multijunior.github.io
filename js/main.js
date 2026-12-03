/* ==========================================================================
   Multi Junior – Interaktionen
   Liquid Glass, Topo-Hintergrund, Mausreaktionen, Horizontal-Scroll.
   Keine Bibliotheken, alles mit Vanilla JS.
   ========================================================================== */
(function () {
    "use strict";

    var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    var desktopJourney = window.matchMedia("(min-width: 900px) and (prefers-reduced-motion: no-preference)");

    var nav = document.getElementById("nav");
    var burger = document.getElementById("navBurger");
    var mobile = document.getElementById("navMobile");
    var toTop = document.getElementById("toTop");
    var heroArt = document.getElementById("heroArt");

    var pointerNorm = { x: 0.5, y: 0.5 };
    var pointerPixel = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    /* ---------- Scroll: Navigation, To-Top, horizontale Infos ---------- */
    function onScroll() {
        if (nav) nav.classList.toggle("nav--scrolled", window.scrollY > 8);
        if (toTop) toTop.classList.toggle("is-visible", window.scrollY > 600);
        updateJourney();
    }
    window.addEventListener("scroll", onScroll, { passive: true });

    /* ---------- Mobiles Menü ---------- */
    function closeMenu() {
        if (!mobile || !burger) return;
        mobile.classList.remove("is-open");
        burger.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
        burger.setAttribute("aria-label", "Menü öffnen");
    }
    if (burger && mobile) {
        burger.addEventListener("click", function () {
            var open = mobile.classList.toggle("is-open");
            burger.classList.toggle("is-open", open);
            burger.setAttribute("aria-expanded", String(open));
            burger.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
        });
        mobile.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", closeMenu);
        });
        window.addEventListener("resize", function () {
            if (desktopJourney.matches || window.innerWidth > 960) closeMenu();
        });
    }

    /* ---------- Nach-oben-Button ---------- */
    if (toTop) {
        toTop.addEventListener("click", function () {
            window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
        });
    }

    /* ---------- Aktive Navigation ---------- */
    var navLinks = Array.prototype.slice.call(
        document.querySelectorAll(".nav__links a, .nav__mobile-links a")
    );
    var sections = navLinks
        .map(function (link) {
            var href = link.getAttribute("href");
            if (!href || href.charAt(0) !== "#") return null;
            var el = document.querySelector(href);
            return el ? { link: link, el: el, href: href } : null;
        })
        .filter(Boolean);

    if (sections.length && "IntersectionObserver" in window) {
        var linkObserver = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    var current = null;
                    sections.forEach(function (item) {
                        if (item.el === entry.target) current = item;
                    });
                    if (!current) return;
                    navLinks.forEach(function (link) {
                        link.classList.toggle("is-active", link.getAttribute("href") === current.href);
                    });
                });
            },
            { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
        );
        sections.forEach(function (item) { linkObserver.observe(item.el); });
    }

    /* ---------- Reveal-Animation ---------- */
    if (!prefersReduced) {
        var revealSelector = [
            ".section__head", ".stat", ".journey__panel", ".pillar", ".arena__text",
            ".arena__art", ".build", ".season", ".day", ".member", ".team__join",
            ".log__item", ".prize", ".fact", ".official-link", ".fame", ".compare",
            ".faq__item", ".cta__card"
        ].join(", ");
        var reveals = document.querySelectorAll(revealSelector);
        reveals.forEach(function (el) { el.classList.add("reveal"); });

        if ("IntersectionObserver" in window) {
            var revealObserver = new IntersectionObserver(
                function (entries) {
                    entries.forEach(function (entry) {
                        if (!entry.isIntersecting) return;
                        entry.target.classList.add("is-visible");
                        revealObserver.unobserve(entry.target);
                    });
                },
                { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
            );
            reveals.forEach(function (el) { revealObserver.observe(el); });
        } else {
            reveals.forEach(function (el) { el.classList.add("is-visible"); });
        }
    }

    /* ---------- Zahlen hochzählen ---------- */
    function animateCount(el) {
        if (el.dataset.counted === "1") return;
        el.dataset.counted = "1";
        var target = parseFloat(el.dataset.count || "0");
        var suffix = el.dataset.suffix || "";
        if (prefersReduced) {
            el.textContent = target + suffix;
            return;
        }
        var duration = 1500;
        var start = null;
        function step(ts) {
            if (!start) start = ts;
            var progress = Math.min((ts - start) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(target * eased) + suffix;
            if (progress < 1) window.requestAnimationFrame(step);
            else el.textContent = target + suffix;
        }
        window.requestAnimationFrame(step);
    }
    var counters = document.querySelectorAll("[data-count]");
    if ("IntersectionObserver" in window) {
        var countObserver = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    animateCount(entry.target);
                    countObserver.unobserve(entry.target);
                });
            },
            { threshold: 0.5 }
        );
        counters.forEach(function (el) { countObserver.observe(el); });
    } else {
        counters.forEach(animateCount);
    }

    /* ---------- FAQ-Akkordeon ---------- */
    var faqItems = Array.prototype.slice.call(document.querySelectorAll(".faq__item"));
    faqItems.forEach(function (item) {
        var button = item.querySelector(".faq__q");
        if (!button) return;
        button.addEventListener("click", function () {
            var isOpen = item.classList.contains("is-open");
            faqItems.forEach(function (other) {
                other.classList.remove("is-open");
                var otherBtn = other.querySelector(".faq__q");
                if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
            });
            if (!isOpen) {
                item.classList.add("is-open");
                button.setAttribute("aria-expanded", "true");
            }
        });
    });

    /* ---------- Countdown: Saisonphasen ----------
       Termine bei Bedarf hier anpassen – die Anzeige folgt automatisch. */
    var countdown = document.getElementById("countdown");
    var tickerCountdowns = Array.prototype.slice.call(
        document.querySelectorAll(".ticker-countdown")
    );
    var seasonPhase = document.getElementById("seasonPhase");
    var phases = [
        { end: "2026-11-18T00:00:00+01:00", label: "Saisonstart in", ticker: "Saisonstart", phase: "Saisonstart am 18. November 2026" },
        { end: "2026-12-15T23:59:00+01:00", label: "Spieltag 1 endet in", ticker: "Spieltag 1", phase: "Spieltag 1 bis 15. Dezember 2026" },
        { end: "2027-02-12T23:59:00+01:00", label: "Spieltag 2 endet in", ticker: "Spieltag 2", phase: "Spieltag 2 bis 12. Februar 2027" },
        { end: "2027-04-13T23:59:00+02:00", label: "Spieltag 3 endet in", ticker: "Spieltag 3", phase: "Spieltag 3 bis 13. April 2027" },
        { end: "2027-05-25T23:59:00+02:00", label: "Spieltag 4 endet in", ticker: "Spieltag 4", phase: "Spieltag 4 bis 25. Mai 2027" },
        { end: "2027-06-26T23:59:00+02:00", label: "Finale in", ticker: "Finale", phase: "Finale am 26. Juni 2027" }
    ];

    function getActivePhase() {
        var now = Date.now();
        for (var i = 0; i < phases.length; i++) {
            var end = new Date(phases[i].end).getTime();
            if (now < end) return { phase: phases[i], end: end };
        }
        return null;
    }

    if (countdown) {
        var dEl = document.getElementById("cdD");
        var hEl = document.getElementById("cdH");
        var mEl = document.getElementById("cdM");
        var sEl = document.getElementById("cdS");
        var label = countdown.querySelector(".countdown__label");
        function pad(n) { return n < 10 ? "0" + n : String(n); }
        function setZero(labelText, tickerText, phaseText) {
            if (dEl) dEl.textContent = "0";
            if (hEl) hEl.textContent = "00";
            if (mEl) mEl.textContent = "00";
            if (sEl) sEl.textContent = "00";
            if (label) label.textContent = labelText;
            if (tickerCountdowns.length) {
                tickerCountdowns.forEach(function (el) { el.textContent = tickerText; });
            }
            if (seasonPhase) seasonPhase.textContent = phaseText;
        }
        function updateCountdown() {
            var active = getActivePhase();
            if (!active) {
                setZero("Saison beendet", "Saison beendet – danke fürs Mitfiebern.", "Aktuelle Phase: Saison beendet");
                return;
            }
            var diff = Math.max(0, active.end - Date.now());
            var days = Math.floor(diff / 86400000);
            var hours = Math.floor((diff % 86400000) / 3600000);
            var mins = Math.floor((diff % 3600000) / 60000);
            var secs = Math.floor((diff % 60000) / 1000);
            if (dEl) dEl.textContent = String(days);
            if (hEl) hEl.textContent = pad(hours);
            if (mEl) mEl.textContent = pad(mins);
            if (sEl) sEl.textContent = pad(secs);
            if (label) label.textContent = active.phase.label;
            if (tickerCountdowns.length) {
                var tickerText = active.phase.label + " " + days +
                    (days === 1 ? " Tag" : " Tagen") + " " + hours + " Std " + pad(mins) + " Min";
                tickerCountdowns.forEach(function (el) { el.textContent = tickerText; });
            }
            if (seasonPhase) seasonPhase.textContent = "Aktuelle Phase: " + active.phase.phase;
        }
        updateCountdown();
        window.setInterval(updateCountdown, 1000);
    }

    /* ---------- Saisonfortschritt: 0–5 abgeschlossene Spieltage ---------- */
    var completedDays = 0;
    var doneEl = document.getElementById("doneDays");
    var fillEl = document.getElementById("seasonFill");
    var trackEl = fillEl ? fillEl.parentElement : null;
    if (doneEl) doneEl.textContent = String(completedDays);
    if (fillEl) fillEl.style.width = Math.max(6, (completedDays / 5) * 100) + "%";
    if (trackEl) trackEl.setAttribute("aria-valuenow", String(completedDays));

    /* ---------- Schreibanimation im Hero ---------- */
    function typeText(el, delay) {
        if (!el) return;
        var text = el.getAttribute("data-text") || el.textContent;
        if (prefersReduced) {
            el.textContent = text;
            return;
        }
        el.textContent = "";
        var index = 0;
        function step() {
            if (index <= text.length) {
                el.textContent = text.slice(0, index);
                index++;
                window.setTimeout(step, 48 + Math.random() * 52);
            }
        }
        window.setTimeout(step, delay);
    }
    typeText(document.querySelector(".hero h1 .type-target"), 260);
    typeText(document.querySelector(".type-target--tagline"), 1150);

    /* ---------- Animierter Topo-Hintergrund ---------- */
    (function initTopo() {
        var canvas = document.getElementById("topoCanvas");
        var ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
        if (!ctx) return;
        var w = 0;
        var h = 0;
        var dpr = 1;
        var phase = 0;
        var centers = [
            { x: 0.13, y: 0.24 },
            { x: 0.84, y: 0.40 },
            { x: 0.52, y: 0.90 }
        ];

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            canvas.style.width = w + "px";
            canvas.style.height = h + "px";
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (prefersReduced) draw();
        }

        function draw() {
            ctx.clearRect(0, 0, w, h);
            if (!prefersReduced) phase += 0.0022;
            var px = (pointerNorm.x - 0.5) * 50;
            var py = (pointerNorm.y - 0.5) * 36;
            centers.forEach(function (center, ci) {
                var rgb = "255,255,255";
                for (var ring = 0; ring < 13; ring++) {
                    var base = 26 + ring * 25;
                    ctx.beginPath();
                    for (var angle = 0; angle <= Math.PI * 2 + 0.01; angle += 0.11) {
                        var wobble = 1 + 0.10 * Math.sin(angle * 3 + phase * 1.7 + ci * 1.3) +
                            0.06 * Math.sin(angle * 5 - phase * 0.9 + ci);
                        var radius = base * wobble;
                        var x = center.x * w + px * (ci + 1) * 0.28 + Math.cos(angle) * radius * 1.28;
                        var y = center.y * h + py * (ci + 1) * 0.28 + Math.sin(angle) * radius * 0.82;
                        if (angle === 0) ctx.moveTo(x, y);
                        else ctx.lineTo(x, y);
                    }
                    ctx.closePath();
                    ctx.strokeStyle = "rgba(" + rgb + "," + (ring % 4 === 0 ? 0.05 : 0.028) + ")";
                    ctx.lineWidth = ring % 4 === 0 ? 1 : 0.7;
                    ctx.stroke();
                }
            });
            if (!prefersReduced) window.requestAnimationFrame(draw);
        }

        resize();
        draw();
        window.addEventListener("resize", resize);
    })();

    /* ---------- Maus-Glow und Karten-Reaktionen ---------- */
    (function initPointerEffects() {
        var glow = document.getElementById("cursorGlow");
        var activeEl = null;

        function clearActive() {
            if (!activeEl) return;
            activeEl.classList.remove("is-pointed");
            ["--rx", "--ry", "--mx", "--my", "--mag-x", "--mag-y"].forEach(function (prop) {
                activeEl.style.removeProperty(prop);
            });
            activeEl = null;
        }

        document.addEventListener("pointermove", function (event) {
            pointerPixel.x = event.clientX;
            pointerPixel.y = event.clientY;
            pointerNorm.x = clamp(event.clientX / window.innerWidth, 0, 1);
            pointerNorm.y = clamp(event.clientY / window.innerHeight, 0, 1);

            /* Hero-Illustration folgt der Maus */
            if (heroArt) {
                var nx = (pointerNorm.x - 0.5) * 2;
                var ny = (pointerNorm.y - 0.5) * 2;
                heroArt.style.setProperty("--art-x", (-nx * 12).toFixed(1) + "px");
                heroArt.style.setProperty("--art-y", (-ny * 10).toFixed(1) + "px");
                heroArt.style.setProperty("--chip-x", (nx * 8).toFixed(1) + "px");
                heroArt.style.setProperty("--chip-y", (ny * 7).toFixed(1) + "px");
            }

            if (!finePointer) return;

            var target = event.target && event.target.closest
                ? event.target.closest(".tilt, .glass, .btn")
                : null;
            if (target !== activeEl) clearActive();
            if (!target) return;

            activeEl = target;
            var rect = target.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            var localX = clamp((event.clientX - rect.left) / rect.width, 0, 1);
            var localY = clamp((event.clientY - rect.top) / rect.height, 0, 1);

            target.style.setProperty("--mx", (localX * 100).toFixed(1) + "%");
            target.style.setProperty("--my", (localY * 100).toFixed(1) + "%");
            target.classList.add("is-pointed");

            if (target.classList.contains("tilt")) {
                target.style.setProperty("--rx", ((0.5 - localY) * 7).toFixed(2) + "deg");
                target.style.setProperty("--ry", ((localX - 0.5) * 9).toFixed(2) + "deg");
            }
            if (target.classList.contains("btn")) {
                target.style.setProperty("--mag-x", ((localX - 0.5) * 10).toFixed(1) + "px");
                target.style.setProperty("--mag-y", ((localY - 0.5) * 8).toFixed(1) + "px");
            }
        }, { passive: true });

        document.addEventListener("pointerout", function (event) {
            if (!event.relatedTarget) clearActive();
        });
        window.addEventListener("blur", clearActive);

        if (finePointer && glow) {
            var cx = pointerPixel.x;
            var cy = pointerPixel.y;
            function follow() {
                cx += (pointerPixel.x - cx) * 0.30;
                cy += (pointerPixel.y - cy) * 0.30;
                glow.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
                window.requestAnimationFrame(follow);
            }
            follow();
        }
    })();

    /* ---------- Horizontal scrollender Info-Teil ---------- */
    (function initJourney() {
        var journey = document.getElementById("infos");
        var viewport = document.getElementById("journeyViewport");
        var track = document.getElementById("journeyTrack");
        var bar = document.getElementById("journeyProgress");
        var count = journey && journey.querySelector(".journey__count");
        if (!journey || !viewport || !track) return;

        function setProgress(progress) {
            var p = clamp(progress, 0, 1);
            if (bar) bar.style.width = (20 + p * 80).toFixed(1) + "%";
            if (count) {
                var index = Math.min(5, Math.max(1, Math.round(p * 4) + 1));
                count.textContent = ("0" + index).slice(-2) + " / 05";
            }
        }

        function sizeJourney() {
            if (!desktopJourney.matches) {
                journey.style.height = "";
                return;
            }
            var maxScroll = Math.max(0, track.scrollWidth - viewport.clientWidth);
            journey.style.height = Math.round(window.innerHeight + maxScroll * 1.08) + "px";
        }

        function update() {
            if (desktopJourney.matches) {
                var maxScroll = Math.max(0, track.scrollWidth - viewport.clientWidth);
                var travel = Math.max(1, journey.offsetHeight - window.innerHeight);
                var rect = journey.getBoundingClientRect();
                var progress = clamp(-rect.top / travel, 0, 1);
                track.style.transform = "translate3d(" + (-maxScroll * progress).toFixed(1) + "px,0,0)";
                setProgress(progress);
            } else {
                track.style.transform = "";
                var maxLeft = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
                setProgress(viewport.scrollLeft / maxLeft);
            }
        }

        window.updateJourney = update;
        window.addEventListener("resize", function () {
            sizeJourney();
            update();
        });
        viewport.addEventListener("scroll", function () {
            if (!desktopJourney.matches) update();
        }, { passive: true });
        window.addEventListener("load", function () {
            sizeJourney();
            update();
        });
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(function () {
                sizeJourney();
                update();
            });
        }
        sizeJourney();
        update();
    })();

    function updateJourney() {
        if (typeof window.updateJourney === "function") window.updateJourney();
    }

    onScroll();
})();
