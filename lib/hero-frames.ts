const FRAME_COUNT = 180;
const FRAME_PATH = (i: number) => `/frames/ezgif-frame-${String(i).padStart(3, "0")}.jpg?v=1440`;
const HERO_IMAGE = "/frames/ezgif-frame-001.jpg?v=1440";
const STUDIO_BG = "#0c1018";
const HOME_REST_FRAME = 12;
const APP_REST_FRAME = 168;

export {
  FRAME_COUNT,
  FRAME_PATH,
  HERO_IMAGE,
  STUDIO_BG,
  HOME_REST_FRAME,
  APP_REST_FRAME,
};

export function restFrameForPath(pathname: string) {
  return pathname === "/" ? HOME_REST_FRAME : APP_REST_FRAME;
}

let imagesCache: HTMLImageElement[] | null = null;
let loadPromise: Promise<HTMLImageElement[]> | null = null;

export function preloadHeroFrames(): Promise<HTMLImageElement[]> {
  if (imagesCache) return Promise.resolve(imagesCache);
  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve) => {
    const images: HTMLImageElement[] = new Array(FRAME_COUNT);
    let loaded = 0;
    let resolved = false;

    for (let i = 1; i <= FRAME_COUNT; i++) {
      const img = new Image();
      img.decoding = "async";
      img.src = FRAME_PATH(i);
      img.onload = img.onerror = () => {
        loaded++;
        if (!resolved && loaded >= 8) {
          resolved = true;
          resolve(images);
        }
        if (loaded === FRAME_COUNT) {
          imagesCache = images;
          if (!resolved) {
            resolved = true;
            resolve(images);
          }
        }
      };
      images[i - 1] = img;
    }
  });

  return loadPromise;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
  panX: number,
  panY: number,
  zoom: number
) {
  if (!img.complete || img.naturalWidth === 0) return;
  const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight) * zoom;
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  const maxPanX = Math.max((drawW - width) / 2, 0);
  const maxPanY = Math.max((drawH - height) / 2, 0);
  const dx = (width - drawW) / 2 + panX * maxPanX;
  const dy = (height - drawH) / 2 + panY * maxPanY;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

export function drawCoverFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
  panX = 0,
  panY = 0,
  zoom = 1.12
) {
  ctx.fillStyle = STUDIO_BG;
  ctx.fillRect(0, 0, width, height);
  drawCoverImage(ctx, img, width, height, panX, panY, zoom);
}

export function drawBlendedCover(
  ctx: CanvasRenderingContext2D,
  imgA: HTMLImageElement,
  imgB: HTMLImageElement | undefined,
  mix: number,
  width: number,
  height: number,
  panX = 0,
  panY = 0,
  zoom = 1.12
) {
  ctx.fillStyle = STUDIO_BG;
  ctx.fillRect(0, 0, width, height);
  drawCoverImage(ctx, imgA, width, height, panX, panY, zoom);
  if (imgB && mix > 0.008) {
    ctx.save();
    ctx.globalAlpha = mix;
    drawCoverImage(ctx, imgB, width, height, panX, panY, zoom);
    ctx.restore();
  }
}

export const drawHeroFrame = (
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number
) => drawCoverFrame(ctx, img, width, height, 0, 0, 1.08);
