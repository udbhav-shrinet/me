// Neko: Cursor chasing cat for Udbhav's portfolio (adryd325/oneko.js ported & styled)
(function nekoInit() {
    // Only run on devices with fine pointer (mouse/trackpad), not touch screens
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const nekoEl = document.createElement("div");
    let nekoPosX = 64;
    let nekoPosY = 64;
    let mousePosX = 64;
    let mousePosY = 64;
    let mouseInWindow = false;

    let frameCount = 0;
    let idleTime = 0;
    let idleAnimation = null;
    let idleAnimationFrame = 0;

    const nekoSpeed = 11;
    const spriteSets = {
        idle: [[-3, -3]],
        alert: [[-7, -3]],
        scratchSelf: [[-5, 0], [-6, 0], [-7, 0]],
        scratchWallN: [[0, 0], [0, -1]],
        scratchWallS: [[-7, -1], [-6, -2]],
        scratchWallE: [[-2, -2], [-2, -3]],
        scratchWallW: [[-4, 0], [-4, -1]],
        tired: [[-3, -2]],
        sleeping: [[-2, 0], [-2, -1]],
        N: [[-1, -2], [-1, -3]],
        NE: [[0, -2], [0, -3]],
        E: [[-3, 0], [-3, -1]],
        SE: [[-5, -1], [-5, -2]],
        S: [[-6, -3], [-7, -2]],
        SW: [[-5, -3], [-6, -1]],
        W: [[-4, -2], [-4, -3]],
        NW: [[-1, 0], [-1, -1]],
    };

    function setSprite(name, frame) {
        const sprite = spriteSets[name][frame % spriteSets[name].length];
        nekoEl.style.backgroundPosition = `${sprite[0] * 32}px ${sprite[1] * 32}px`;
    }

    function resetIdle() {
        idleAnimation = null;
        idleAnimationFrame = 0;
    }

    function idle() {
        idleTime += 1;

        if (idleTime > 10 && Math.floor(Math.random() * 150) === 0 && idleAnimation == null) {
            let available = ["sleeping", "scratchSelf"];
            if (nekoPosX < 32) available.push("scratchWallW");
            if (nekoPosY < 32) available.push("scratchWallN");
            if (nekoPosX > window.innerWidth - 32) available.push("scratchWallE");
            if (nekoPosY > window.innerHeight - 32) available.push("scratchWallS");
            idleAnimation = available[Math.floor(Math.random() * available.length)];
        }

        switch (idleAnimation) {
            case "sleeping":
                if (idleAnimationFrame < 8) {
                    setSprite("tired", 0);
                    break;
                }
                setSprite("sleeping", Math.floor(idleAnimationFrame / 4));
                if (idleAnimationFrame > 200) {
                    resetIdle();
                }
                break;
            case "scratchWallN":
            case "scratchWallS":
            case "scratchWallE":
            case "scratchWallW":
            case "scratchSelf":
                setSprite(idleAnimation, idleAnimationFrame);
                if (idleAnimationFrame > 9) {
                    resetIdle();
                }
                break;
            default:
                setSprite("idle", 0);
                return;
        }
        idleAnimationFrame += 1;
    }

    function frame() {
        frameCount += 1;

        // If pointer is not inside the website window, cat rests
        if (!mouseInWindow) {
            idle();
            return;
        }

        const diffX = nekoPosX - mousePosX;
        const diffY = nekoPosY - mousePosY;
        const distance = Math.sqrt(diffX ** 2 + diffY ** 2);

        // Within catching distance -> idle
        if (distance < nekoSpeed || distance < 48) {
            idle();
            return;
        }

        idleAnimation = null;
        idleAnimationFrame = 0;

        // Brief alert state before sprinting
        if (idleTime > 1) {
            setSprite("alert", 0);
            idleTime = Math.min(idleTime, 6);
            idleTime -= 1;
            return;
        }

        let direction = diffY / distance > 0.5 ? "N" : "";
        direction += diffY / distance < -0.5 ? "S" : "";
        direction += diffX / distance > 0.5 ? "W" : "";
        direction += diffX / distance < -0.5 ? "E" : "";
        setSprite(direction, frameCount);

        nekoPosX -= (diffX / distance) * nekoSpeed;
        nekoPosY -= (diffY / distance) * nekoSpeed;

        nekoPosX = Math.min(Math.max(16, nekoPosX), window.innerWidth - 16);
        nekoPosY = Math.min(Math.max(16, nekoPosY), window.innerHeight - 16);

        nekoEl.style.left = `${nekoPosX - 16}px`;
        nekoEl.style.top = `${nekoPosY - 16}px`;
    }

    function init() {
        nekoEl.id = "oneko";
        nekoEl.setAttribute("aria-hidden", "true");
        nekoEl.style.width = "32px";
        nekoEl.style.height = "32px";
        nekoEl.style.position = "fixed";
        nekoEl.style.pointerEvents = "none";
        nekoEl.style.imageRendering = "pixelated";
        nekoEl.style.left = `${nekoPosX - 16}px`;
        nekoEl.style.top = `${nekoPosY - 16}px`;
        nekoEl.style.zIndex = "999999";
        nekoEl.style.backgroundImage = "url('img/oneko.gif')";
        nekoEl.style.filter = "drop-shadow(0 0 6px rgba(192, 132, 252, 0.75))";
        nekoEl.style.transform = "scale(0.9)";
        nekoEl.style.transition = "opacity 0.3s ease";
        nekoEl.style.opacity = "0.95";

        document.body.appendChild(nekoEl);

        window.addEventListener("mousemove", (e) => {
            mousePosX = e.clientX;
            mousePosY = e.clientY;
            mouseInWindow = true;
        }, { passive: true });

        document.addEventListener("mouseleave", () => {
            mouseInWindow = false;
        });

        document.addEventListener("mouseenter", (e) => {
            mousePosX = e.clientX;
            mousePosY = e.clientY;
            mouseInWindow = true;
        });

        setInterval(frame, 90);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
