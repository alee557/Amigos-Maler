const canvas = document.getElementById("paintCanvas");
const ctx = canvas ? canvas.getContext("2d", {
    willReadFrequently: true
}) : null;

const maskCache = {};
const images = {
    room: null,
    masks: {}
};

const maskNames = [
    "front-wall",
    "left-wall",
    "right-wall",
    "ceiling"
];

const WALLPAPERS = [
    { id: "magnolia", name: "Magnolia", url: "/assets/wallpapers/wallpaper-magnolia-v2.webp" },
    { id: "art-deco", name: "Art Deco", url: "/assets/wallpapers/wallpaper-art-deco-v2.webp" },
    { id: "mineral", name: "Mineral", url: "/assets/wallpapers/wallpaper-mineral-v2.webp" },
    { id: "marble", name: "Marble", url: "/assets/wallpapers/wallpaper-marble-v2.webp" }
];

const SURFACE_TEXTURES = [
    { id: "limewash", name: "Limewash", url: "/assets/textures/texture-limewash-v3.webp" },
    { id: "venetian-plaster", name: "Venetian Plaster", url: "/assets/textures/texture-venetian-plaster-v3.webp" },
    { id: "microcement", name: "Microcement", url: "/assets/textures/texture-microcement-v3.webp" },
    { id: "travertine", name: "Travertine", url: "/assets/textures/texture-travertine-v4.webp" }
];

const SURFACE_COLORS = [
    { name: "Warm White", value: "#F5F3ED" },
    { name: "Warm Beige", value: "#D8CCB4" },
    { name: "Sage Green", value: "#A6B09A" },
    { name: "Slate Grey", value: "#8D98A4" },
    { name: "Charcoal", value: "#5C6771" }
];

const textureCache = {};
const maskLightingRatios = {};

const wallState = {
    "front-wall": WALLPAPERS[0].url,
    "left-wall": null,
    "right-wall": null,
    "ceiling": null
};

let highlightedWall = null;
let selectedPaintFinish = "textured";
let activeSurfaceMode = "wallpaper";
let selectedWall = "front-wall";

const paintFinishSettings = {
    matte: {
        shadingPreserve: 0.52,
        saturationLift: 0.95,
        highlightSoftness: 0
    },
    satin: {
        shadingPreserve: 0.78,
        saturationLift: 0.98,
        highlightSoftness: 0.075
    },
    textured: {
        shadingPreserve: 0.68,
        saturationLift: 0.92,
        highlightSoftness: 0.025
    }
};

async function loadImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
    });
}

async function init() {
    if (!canvas || !ctx) return;
    // Load room image first
    images.room = await loadImage("/assets/room.webp");

    // Set canvas size and render room immediately
    canvas.width = images.room.width;
    canvas.height = images.room.height;
    drawRoom();

    // Load & cache masks
    for (const name of maskNames) {
        try {
            const img = await loadImage(`/assets/masks/${name}.png`);
            images.masks[name] = img;

            const c = document.createElement("canvas");
            c.width = img.width;
            c.height = img.height;
            const cctx = c.getContext("2d");
            cctx.drawImage(img, 0, 0);

            maskCache[name] = cctx.getImageData(0, 0, c.width, c.height).data;
        } catch (e) {
            console.warn("Failed to load mask:", name, e);
        }
    }

    drawRoom();
    computeMaskBaseLightness();
    renderScene();
}

async function getTexture(url) {
    if (textureCache[url]) return textureCache[url];
    try {
        const tImg = await loadImage(url);
        const tc = document.createElement("canvas");
        tc.width = tImg.width;
        tc.height = tImg.height;
        const tctx = tc.getContext("2d");
        tctx.drawImage(tImg, 0, 0);
        textureCache[url] = {
            width: tImg.width,
            height: tImg.height,
            data: tctx.getImageData(0, 0, tImg.width, tImg.height).data
        };
        return textureCache[url];
    } catch (e) {
        console.warn("Failed to load wallpaper texture:", url, e);
        return null;
    }
}

let originalImageData;

function drawRoom() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(images.room, 0, 0);
    originalImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
}

function isTextureValue(val) {
    if (!val) return false;
    if (typeof val === "string") {
        return val.includes("/wall-textures/")
            || val.includes("/assets/wallpapers/")
            || val.includes("/assets/textures/");
    }
    return val && val.type === "texture";
}

function renderScene() {
    drawRoom();

    for (const wall in wallState) {
        const val = wallState[wall];
        if (val) {
            if (isTextureValue(val)) {
                const url = typeof val === "string" ? val : val.url;
                paintTextureMaskOnly(wall, url);
            } else {
                paintMaskOnly(wall, val);
            }
        }
    }

    if (highlightedWall) {
        drawHighlight(highlightedWall);
    }
}

function hexToRgb(hex) {
    hex = hex.replace("#", "");
    const bigint = parseInt(hex, 16);
    return {
        r: (bigint >> 16) & 255,
        g: (bigint >> 8) & 255,
        b: bigint & 255
    };
}

function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);

    let h, s;
    const l = (max + min) / 2;

    if (max === min) {
        h = s = 0;
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r:
                h = (g - b) / d + (g < b ? 6 : 0);
                break;
            case g:
                h = (b - r) / d + 2;
                break;
            case b:
                h = (r - g) / d + 4;
                break;
        }
        h /= 6;
    }

    return {
        h: h * 360,
        s: s,
        l: l
    };
}

function hslToRgb(h, s, l) {
    h /= 360;
    let r, g, b;

    if (s === 0) {
        r = g = b = l;
    } else {
        const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1 / 6) return p + (q - p) * 6 * t;
            if (t < 1 / 2) return q;
            if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
            return p;
        };

        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;

        r = hue2rgb(p, q, h + 1 / 3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1 / 3);
    }

    return {
        r: r * 255,
        g: g * 255,
        b: b * 255
    };
}

function clamp01(n) {
    return Math.max(0, Math.min(1, n));
}

function pseudoRandom(x, y) {
    const noise = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return noise - Math.floor(noise);
}

function getFinishLightnessOffset(finish, x, y) {
    if (finish === "satin") {
        const diagonal = (x / canvas.width) * 1.35 + (y / canvas.height) * 0.85;
        const sheen = Math.max(0, 1 - Math.abs(diagonal - 1.05) / 0.22);
        return Math.pow(sheen, 2) * paintFinishSettings.satin.highlightSoftness;
    }
    if (finish === "textured") {
        const fineGrain = Math.sin(x * 0.85 + y * 1.15) * 0.012;
        const broadGrain = Math.sin(x * 0.12 - y * 0.18) * 0.016;
        const stipple = (pseudoRandom(x, y) - 0.5) * 0.034;
        return fineGrain + broadGrain + stipple;
    }
    return 0;
}

const maskBaseLightness = {};

function computeMaskBaseLightness() {
    for (const name of maskNames) {
        const maskPixels = maskCache[name];
        if (!maskPixels) continue;
        let total = 0;
        let count = 0;

        for (let i = 0; i < maskPixels.length; i += 16) {
            if (maskPixels[i + 3] < 10) continue;
            const r = originalImageData.data[i];
            const g = originalImageData.data[i + 1];
            const b = originalImageData.data[i + 2];
            total += (Math.max(r, g, b) + Math.min(r, g, b)) / 510;
            count++;
        }

        const baseL = count ? total / count : 0.68;
        maskBaseLightness[name] = baseL;

        const ratios = new Float32Array(canvas.width * canvas.height);
        for (let i = 0; i < maskPixels.length; i += 4) {
            if (maskPixels[i + 3] < 10) continue;
            const r = originalImageData.data[i];
            const g = originalImageData.data[i + 1];
            const b = originalImageData.data[i + 2];
            const l = (Math.max(r, g, b) + Math.min(r, g, b)) / 510;
            const pixelIdx = i / 4;
            // Photometric ratio preserves natural directional sunlight, blind shadows and ambient corner occlusion
            ratios[pixelIdx] = Math.pow(l / baseL, 0.72);
        }
        maskLightingRatios[name] = ratios;
    }
}

async function paintTextureMaskOnly(maskName, textureUrl) {
    let tex = textureCache[textureUrl];
    if (!tex) {
        tex = await getTexture(textureUrl);
        if (!tex) return;
        renderScene();
        return;
    }

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imgData.data;
    const origPixels = originalImageData.data;
    const maskPixels = maskCache[maskName];
    const ratios = maskLightingRatios[maskName];
    if (!maskPixels) return;

    const w = canvas.width;
    const tw = tex.width;
    const th = tex.height;
    const texData = tex.data;

    const scale = 0.50;

    for (let i = 0; i < pixels.length; i += 4) {
        const alpha = maskPixels[i + 3];
        if (alpha < 10) continue;

        const pixelIdx = i / 4;
        const px = pixelIdx % w;
        const py = Math.floor(pixelIdx / w);

        let u = Math.floor(px * scale) % tw;
        let v = Math.floor(py * scale) % th;
        if (u < 0) u += tw;
        if (v < 0) v += th;

        const tidx = (v * tw + u) * 4;
        const tr = texData[tidx];
        const tg = texData[tidx + 1];
        const tb = texData[tidx + 2];

        const ratio = ratios ? ratios[pixelIdx] : 1.0;
        const sr = Math.min(255, (tr * ratio) | 0);
        const sg = Math.min(255, (tg * ratio) | 0);
        const sb = Math.min(255, (tb * ratio) | 0);

        if (alpha >= 250) {
            pixels[i] = sr;
            pixels[i + 1] = sg;
            pixels[i + 2] = sb;
        } else {
            const a = alpha / 255;
            pixels[i] = ((origPixels[i] * (1 - a)) + (sr * a)) | 0;
            pixels[i + 1] = ((origPixels[i + 1] * (1 - a)) + (sg * a)) | 0;
            pixels[i + 2] = ((origPixels[i + 2] * (1 - a)) + (sb * a)) | 0;
        }
    }

    ctx.putImageData(imgData, 0, 0);
}

function paintMaskOnly(maskName, color) {
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imgData.data;
    const maskPixels = maskCache[maskName];

    const target = hexToRgb(color);
    const targetHsl = rgbToHsl(target.r, target.g, target.b);
    const finish = paintFinishSettings[selectedPaintFinish] || paintFinishSettings.matte;

    for (let i = 0; i < pixels.length; i += 4) {
        if (maskPixels[i + 3] < 10) continue;

        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];

        const hsl = rgbToHsl(r, g, b);
        hsl.h = targetHsl.h;
        hsl.s = hsl.s * .35 + targetHsl.s * .65;
        hsl.s *= finish.saturationLift;

        const baseL = maskBaseLightness[maskName] ?? 0.5;
        const pixelIndex = i / 4;
        const x = pixelIndex % canvas.width;
        const y = Math.floor(pixelIndex / canvas.width);

        hsl.l = clamp01(
            targetHsl.l +
            (hsl.l - baseL) * finish.shadingPreserve +
            getFinishLightnessOffset(selectedPaintFinish, x, y)
        );

        const rgb = hslToRgb(hsl.h, hsl.s, hsl.l);
        pixels[i] = rgb.r;
        pixels[i + 1] = rgb.g;
        pixels[i + 2] = rgb.b;
    }

    ctx.putImageData(imgData, 0, 0);
}

function paintWall(maskName, color) {
    wallState[maskName] = color;
    renderScene();
}
window.paintWall = paintWall;

const paintIcons = document.querySelector(".paint-icons");

function syncSurfaceSelection() {
    document.querySelectorAll("[data-surface-value]").forEach((button) => {
        const active = button.dataset.surfaceValue === wallState[selectedWall];
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", active ? "true" : "false");
    });
}

function setSurfaceMode(mode) {
    activeSurfaceMode = mode;
    selectedPaintFinish = mode === "color" ? "matte" : "textured";

    document.querySelectorAll(".surface-mode-btn").forEach((button) => {
        const active = button.dataset.surfaceMode === mode;
        button.classList.toggle("active", active);
        button.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".surface-options").forEach((panel) => {
        panel.hidden = panel.dataset.surfacePanel !== mode;
    });
    updateFinishMode();
}

function applySurfaceValue(value, mode) {
    wallState[selectedWall] = value;
    setSurfaceMode(mode);
    syncSurfaceSelection();
    renderScene();
}

const surfaceBannerCopy = {
    en: {
        wallpaper: ['Discover the beauty of <span id="homeHeroColorAccent" class="hero-color-accent">wallpaper.</span>', "Choose a wallpaper design and experience the room anew."],
        color: ['Discover the <span id="homeHeroColorAccent" class="hero-color-accent">power of color.</span>', "Choose a color and experience the room anew."],
        texture: ['Explore <span id="homeHeroColorAccent" class="hero-color-accent">texture</span> and depth.', "Choose a surface texture and experience the room anew."]
    },
    de: {
        wallpaper: ['Entdecken Sie die Schönheit der <span id="homeHeroColorAccent" class="hero-color-accent">Tapeten.</span>', "Wählen Sie ein Tapeten-Design und erleben Sie den Raum neu."],
        color: ['Entdecken Sie die <span id="homeHeroColorAccent" class="hero-color-accent">Kraft der Farbe.</span>', "Wählen Sie eine Farbe und erleben Sie den Raum neu."],
        texture: ['Entdecken Sie <span id="homeHeroColorAccent" class="hero-color-accent">Struktur</span> und Tiefe.', "Wählen Sie eine Oberflächenstruktur und erleben Sie den Raum neu."]
    },
    es: {
        wallpaper: ['Descubra la belleza del <span id="homeHeroColorAccent" class="hero-color-accent">papel pintado.</span>', "Elija un diseño de papel pintado y redescubra la habitación."],
        color: ['Descubra el <span id="homeHeroColorAccent" class="hero-color-accent">poder del color.</span>', "Elija un color y redescubra la habitación."],
        texture: ['Explore la <span id="homeHeroColorAccent" class="hero-color-accent">textura</span> y la profundidad.', "Elija una textura de superficie y redescubra la habitación."]
    }
};

function updateFinishMode() {
    const isTextured = activeSurfaceMode !== "color";
    if (paintIcons) {
        paintIcons.classList.toggle("is-textured-mode", isTextured);
    }
    const bannerTitle = document.querySelector(".paint-screen-banner h2");
    const bannerSub = document.querySelector(".paint-screen-banner p");
    if (bannerTitle && bannerSub) {
        const locale = document.documentElement.lang?.slice(0, 2) || "en";
        const copy = surfaceBannerCopy[locale] || surfaceBannerCopy.en;
        const [title, subtitle] = copy[activeSurfaceMode] || copy.wallpaper;
        bannerTitle.setAttribute("data-i18n-skip", "true");
        bannerSub.setAttribute("data-i18n-skip", "true");
        bannerTitle.innerHTML = title;
        bannerSub.textContent = subtitle;
    }
}

new MutationObserver(updateFinishMode).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"]
});

function createSurfacePanel() {
    if (!paintIcons || paintIcons.querySelector(".paint-finish-panel")) return;

    const panel = document.createElement("div");
    panel.className = "paint-finish-panel surface-panel";
    panel.id = "surfacePanel";
    panel.setAttribute("aria-label", "Wall finish options");

    panel.innerHTML = `
        <div class="surface-panel-header">
            <div class="surface-mode-tabs" role="tablist" aria-label="Wall finish type">
                <button class="surface-mode-btn active" type="button" role="tab" data-surface-mode="wallpaper" aria-selected="true">Wallpaper</button>
                <button class="surface-mode-btn" type="button" role="tab" data-surface-mode="color" aria-selected="false">Color</button>
                <button class="surface-mode-btn" type="button" role="tab" data-surface-mode="texture" aria-selected="false">Texture</button>
            </div>
        </div>
        <div class="surface-options surface-card-grid" data-surface-panel="wallpaper">
            ${WALLPAPERS.map((item, index) => `
                <button class="surface-card${index === 0 ? " active" : ""}" type="button" data-surface-mode="wallpaper" data-surface-value="${item.url}" aria-pressed="${index === 0 ? "true" : "false"}">
                    <span class="surface-card-preview" style="background-image:url('${item.url}')"></span>
                    <span>${item.name}</span>
                </button>
            `).join("")}
        </div>
        <div class="surface-options surface-color-grid" data-surface-panel="color" hidden>
            ${SURFACE_COLORS.map((item) => `
                <button class="surface-color" type="button" data-surface-mode="color" data-surface-value="${item.value}" aria-label="${item.name}" aria-pressed="false" style="--surface-color:${item.value}"></button>
            `).join("")}
            <label class="surface-custom-color" aria-label="Custom color">
                <input type="color" value="#D8CCB4" aria-label="Custom color">
                <span aria-hidden="true">+</span>
            </label>
        </div>
        <div class="surface-options surface-card-grid" data-surface-panel="texture" hidden>
            ${SURFACE_TEXTURES.map((item) => `
                <button class="surface-card" type="button" data-surface-mode="texture" data-surface-value="${item.url}" aria-pressed="false">
                    <span class="surface-card-preview" style="background-image:url('${item.url}')"></span>
                    <span>${item.name}</span>
                </button>
            `).join("")}
        </div>
    `;

    // The selector lives inside a GSAP-pinned hero. Browsers can try to scroll a
    // focused button back to its unpinned document position, which makes a
    // wallpaper/colour click appear to push the whole page down. Preserve the
    // current hero position for every pointer interaction while keeping normal
    // keyboard focus behaviour intact.
    let interactionScrollY = null;
    let interactionStartedAt = 0;
    let restoreFrame = 0;

    const restoreInteractionScroll = () => {
        if (interactionScrollY === null) return;
        const expectedY = interactionScrollY;
        cancelAnimationFrame(restoreFrame);
        restoreFrame = requestAnimationFrame(() => {
            if (Math.abs(window.scrollY - expectedY) > 1) {
                window.scrollTo({ top: expectedY, left: window.scrollX, behavior: "auto" });
            }
        });
    };

    panel.addEventListener("pointerdown", (event) => {
        if (!event.target.closest("button, input, label")) return;
        interactionScrollY = window.scrollY;
        interactionStartedAt = performance.now();

        // Prevent mouse clicks from moving focus to the pinned element. Keyboard
        // users can still tab to and activate every control normally.
        if (event.pointerType === "mouse") event.preventDefault();
    }, { passive: false });

    panel.addEventListener("focusin", () => {
        if (performance.now() - interactionStartedAt < 500) {
            restoreInteractionScroll();
        }
    });

    panel.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        restoreInteractionScroll();
    });

    panel.querySelectorAll(".surface-mode-btn").forEach((button) => {
        button.addEventListener("click", () => {
            setSurfaceMode(button.dataset.surfaceMode || "wallpaper");
        });
    });

    panel.querySelectorAll("[data-surface-value]").forEach((button) => {
        button.addEventListener("click", () => applySurfaceValue(button.dataset.surfaceValue, button.dataset.surfaceMode));
    });

    const customColor = panel.querySelector(".surface-custom-color input");
    customColor?.addEventListener("change", () => applySurfaceValue(customColor.value, "color"));

    paintIcons.appendChild(panel);
    setSurfaceMode("wallpaper");
    syncSurfaceSelection();
}

createSurfacePanel();

const points = document.querySelectorAll(".paint-point");

function getSurfaceMode(value) {
    if (WALLPAPERS.some((item) => item.url === value)) return "wallpaper";
    if (SURFACE_TEXTURES.some((item) => item.url === value)) return "texture";
    if (typeof value === "string" && value.startsWith("#")) return "color";
    return null;
}

function selectWall(point) {
    if (!point) return;

    selectedWall = point.dataset.wall || "front-wall";
    points.forEach((candidate) => {
        const active = candidate === point;
        candidate.classList.toggle("active", active);
        candidate.querySelector(".paint-trigger")?.setAttribute("aria-pressed", active ? "true" : "false");
    });

    paintIcons?.classList.add("editing");
    highlightedWall = selectedWall;
    if (images.room && images.masks[selectedWall]) renderScene();

    const wallMode = getSurfaceMode(wallState[selectedWall]);
    if (wallMode) setSurfaceMode(wallMode);
    syncSurfaceSelection();
}

points.forEach(point => {
    const trigger = point.querySelector(".paint-trigger");

    // Add wallpaper icon if not present
    if (trigger) {
        const existingFa = trigger.querySelector("i");
        if (existingFa) existingFa.classList.add("paint-icon");
        if (!trigger.querySelector(".wallpaper-icon")) {
            const wpSpan = document.createElement("span");
            wpSpan.className = "wallpaper-icon";
            wpSpan.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" width="22" height="22" aria-hidden="true">
                <rect x="3" y="5" width="13" height="6" rx="1.5"></rect>
                <path d="M16 8h2.5a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H12"></path>
                <path d="M12 14v3"></path>
                <rect x="10" y="17" width="4" height="4" rx="1"></rect>
            </svg>`;
            trigger.appendChild(wpSpan);
        }
    }

    trigger.onclick = (e) => {
        e.stopPropagation();
        selectWall(point);
    };
});

selectWall(document.querySelector('.paint-point[data-wall="front-wall"]'));

function highlightWall(maskName) {
    highlightedWall = maskName;
    renderScene();
}

function drawHighlight(maskName) {
    if (!images.masks[maskName]) return;
    ctx.save();
    ctx.globalAlpha = .14;
    ctx.filter = "blur(8px)";
    ctx.drawImage(
        images.masks[maskName],
        0,
        0
    );
    ctx.restore();
}

init();
