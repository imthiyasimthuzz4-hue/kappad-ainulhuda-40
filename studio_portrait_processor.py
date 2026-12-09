"""
Studio Portrait Processor for Kappad Ainul Huda Hasani Graduates Gallery.
- Preserves 100% of each scholar's real face and attire (never generative AI).
- Safely backs up unedited originals to assets/graduates_originals/.
- Uses rembg human segmentation to remove cluttered backgrounds & stray bystanders.
- Composites cleanly onto a uniform Soft Studio Ice-Blue (#DCE7F5) plain background.
- Auto-frames every scholar identically to a tight 3:4 yearbook portrait (600x800).
"""
import os
import json
import shutil
import numpy as np
from PIL import Image, ImageOps, ImageFilter, ImageEnhance, ImageStat
from scipy import ndimage
import rembg

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
GRADUATES_DIR = os.path.join(BASE_DIR, "assets", "graduates")
ORIGINALS_DIR = os.path.join(BASE_DIR, "assets", "graduates_originals")
MANIFEST_PATH = os.path.join(GRADUATES_DIR, ".studio_processed.json")

# Real Kerala Photo Studio soft low-gradient neutral pearl-white paper backdrop
STUDIO_TOP_COLOR = (245, 247, 249)
STUDIO_BOTTOM_COLOR = (233, 237, 242)
TARGET_W, TARGET_H = 600, 800
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp"}


def keep_largest_person_component(rgba_img):
    arr = np.array(rgba_img)
    alpha = arr[:, :, 3]
    binary = alpha > 60
    labeled, num_features = ndimage.label(binary)
    if num_features <= 1:
        return rgba_img

    sizes = ndimage.sum(binary, labeled, range(1, num_features + 1))
    largest_label = int(np.argmax(sizes)) + 1
    keep_mask = labeled == largest_label

    # Dilate slightly so anti-aliased edge pixels around the main person remain intact
    keep_mask = ndimage.binary_dilation(keep_mask, iterations=4)
    arr[~keep_mask, 3] = 0
    return Image.fromarray(arr, "RGBA")


def compute_yearbook_crop_box(rgba_img):
    arr = np.array(rgba_img)
    h, w = arr.shape[:2]
    alpha = arr[:, :, 3] > 80

    ys, xs = np.where(alpha)
    if len(ys) == 0:
        return 0, 0, w, h

    top_y = int(ys.min())
    bottom_y = int(ys.max())
    person_h = max(1, bottom_y - top_y)

    # Measure head region width and horizontal center in upper head band
    band_start = top_y + int(0.05 * person_h)
    band_end = min(bottom_y, top_y + int(0.18 * person_h))
    row_widths = []
    row_centers = []
    for y in range(band_start, max(band_start + 1, band_end)):
        row_xs = np.where(alpha[y])[0]
        if len(row_xs) > 5:
            rw = int(row_xs.max() - row_xs.min())
            rc = float((row_xs.max() + row_xs.min()) / 2.0)
            row_widths.append(rw)
            row_centers.append(rc)

    if not row_widths:
        head_cx = float((xs.min() + xs.max()) / 2.0)
        head_w = float(xs.max() - xs.min()) * 0.4
    else:
        head_w = float(np.median(row_widths))
        head_cx = float(np.median(row_centers))

    # Find collar/shoulder flare where silhouette width widens past 1.5x head width
    shoulder_y = top_y + int(head_w * 1.45)
    for y in range(band_end, bottom_y):
        row_xs = np.where(alpha[y])[0]
        if len(row_xs) > 10 and (row_xs.max() - row_xs.min()) > head_w * 1.52:
            shoulder_y = y
            break

    neck_h = shoulder_y - top_y
    head_size = max(head_w * 1.25, min(head_w * 1.65, float(neck_h)))

    # Standard passport studio portrait proportions: balanced headroom (~22%), crisp chest framing
    crop_top = int(round(top_y - 0.22 * head_size))
    crop_bottom = int(round(top_y + 1.92 * head_size))

    # Never go below bottom edge of torso (avoid floating empty space under chest)
    if crop_bottom > h:
        shift = crop_bottom - h
        crop_bottom = h
        crop_top = crop_top - shift // 2

    crop_h = max(100, crop_bottom - crop_top)
    crop_w = int(round(crop_h * 0.75))
    crop_left = int(round(head_cx - crop_w / 2.0))
    crop_right = crop_left + crop_w

    # Keep horizontal crop inside image bounds when person reaches side edges (no clipped sleeve gap)
    if crop_w <= w:
        if crop_left < 0:
            crop_left = 0
            crop_right = crop_w
        elif crop_right > w:
            crop_right = w
            crop_left = w - crop_w

    return crop_left, crop_top, crop_right, crop_bottom


def build_studio_backdrop(width, height):
    """Create a realistic matte studio paper backdrop with ultra-subtle natural lighting falloff."""
    y = np.linspace(0.0, 1.0, height, dtype=np.float32)[:, None, None]
    top_rgb = np.array(STUDIO_TOP_COLOR, dtype=np.float32)[None, None, :]
    bot_rgb = np.array(STUDIO_BOTTOM_COLOR, dtype=np.float32)[None, None, :]
    bg = top_rgb * (1.0 - y) + bot_rgb * y

    # Gentle radial studio center-light falloff (barely 3% subtle depth, zero harsh gradient)
    xs = np.linspace(-1.0, 1.0, width, dtype=np.float32)[None, :, None]
    ys = (np.linspace(-1.0, 1.0, height, dtype=np.float32)[:, None, None] + 0.2)
    radial = np.clip((xs ** 2 * 0.45 + ys ** 2 * 0.25), 0.0, 1.0)
    bg = np.clip(bg - radial * 5.0, 0, 255).astype(np.uint8)
    return Image.fromarray(bg, "RGB")


def harmonize_studio_lighting(cutout_rgba):
    """Give indoor/outdoor mobile photos clean, balanced studio softbox exposure while preserving skin realism."""
    arr = np.array(cutout_rgba)
    alpha = arr[:, :, 3]
    fg_mask = alpha > 200
    rgb = Image.fromarray(arr[:, :, :3], "RGB")

    # Gentle studio exposure lift only if subject is slightly underexposed
    if np.any(fg_mask):
        fg_luma = np.mean(0.299 * arr[:, :, 0][fg_mask] + 0.587 * arr[:, :, 1][fg_mask] + 0.114 * arr[:, :, 2][fg_mask])
        if fg_luma < 118:
            lift = min(1.18, 122.0 / max(60.0, fg_luma))
            rgb = ImageEnhance.Brightness(rgb).enhance(lift)

    rgb = ImageEnhance.Contrast(rgb).enhance(1.03)
    rgb = rgb.filter(ImageFilter.UnsharpMask(radius=1.0, percent=30, threshold=3))

    r, g, b = rgb.split()
    return Image.merge("RGBA", (r, g, b, cutout_rgba.split()[3]))


def soften_and_defringe_alpha(cutout_rgba):
    """Smooth outer edges slightly and neutralize stray dark outdoor fringe pixels along borders."""
    arr = np.array(cutout_rgba, dtype=np.float32)
    alpha = arr[:, :, 3]

    # Shrink solid matte slightly by ~1px only along extreme boundary, then smooth
    eroded = ndimage.grey_erosion(alpha, size=(3, 3))
    blended_alpha = 0.65 * alpha + 0.35 * eroded
    a_img = Image.fromarray(np.clip(blended_alpha, 0, 255).astype(np.uint8), "L")
    a_img = a_img.filter(ImageFilter.GaussianBlur(radius=0.75))

    # Neutralize semi-transparent edge pixels toward bright studio paper luminance so zero dark halo shows
    new_alpha = np.array(a_img, dtype=np.float32)
    edge_band = (new_alpha > 4) & (new_alpha < 210)
    if np.any(edge_band):
        blend = (1.0 - new_alpha[edge_band] / 210.0)[:, None] * 0.48
        studio_rgb = np.array(STUDIO_TOP_COLOR, dtype=np.float32)[None, :]
        arr[:, :, :3][edge_band] = arr[:, :, :3][edge_band] * (1.0 - blend) + studio_rgb * blend

    arr[:, :, 3] = new_alpha
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA")


def render_studio_portrait(src_path, dst_path, session):
    im = Image.open(src_path)
    im = ImageOps.exif_transpose(im).convert("RGBA")

    # High-precision alpha-matting cutout so hair, beard & cap edges look natural
    try:
        cutout = rembg.remove(
            im,
            session=session,
            alpha_matting=True,
            alpha_matting_foreground_threshold=240,
            alpha_matting_background_threshold=15,
            alpha_matting_erode_size=6,
        )
    except Exception:
        cutout = rembg.remove(im, session=session)

    cutout = keep_largest_person_component(cutout)
    cutout = soften_and_defringe_alpha(cutout)
    cutout = harmonize_studio_lighting(cutout)

    # Frame to clean studio passport dimensions
    left, top, right, bottom = compute_yearbook_crop_box(cutout)
    cw, ch = right - left, bottom - top

    canvas = build_studio_backdrop(cw, ch)
    paste_x = -left
    paste_y = -top

    # Add subtle natural studio backdrop shadow behind subject (~9% cool grey soft falloff)
    shadow_layer = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    alpha_mask = cutout.split()[3].point(lambda p: int(p * 0.11))
    solid_shadow = Image.new("RGBA", cutout.size, (95, 108, 124, 255))
    solid_shadow.putalpha(alpha_mask)
    shadow_offset_x = paste_x + max(4, int(round(cw * 0.012)))
    shadow_offset_y = paste_y + max(8, int(round(ch * 0.018)))
    shadow_layer.paste(solid_shadow, (shadow_offset_x, shadow_offset_y), solid_shadow)
    shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(radius=max(18, int(round(cw * 0.045)))))
    canvas_rgba = canvas.convert("RGBA")
    canvas_rgba = Image.alpha_composite(canvas_rgba, shadow_layer)

    # Composite person onto studio paper
    fg_layer = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    fg_layer.paste(cutout, (paste_x, paste_y), cutout)
    final_rgba = Image.alpha_composite(canvas_rgba, fg_layer)

    # Resize crisply to uniform 600x800 studio passport portrait
    final_img = final_rgba.convert("RGB").resize((TARGET_W, TARGET_H), Image.Resampling.LANCZOS)
    final_img.save(dst_path, format="JPEG", quality=93, optimize=True)


def process_all(force=False):
    os.makedirs(ORIGINALS_DIR, exist_ok=True)
    processed = {}
    if os.path.exists(MANIFEST_PATH) and not force:
        try:
            with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
                processed = json.load(f)
        except Exception:
            processed = {}

    session = None

    for root, _, files in os.walk(GRADUATES_DIR):
        rel_dir = os.path.relpath(root, GRADUATES_DIR)
        if rel_dir.startswith("."):
            continue
        for fn in sorted(files):
            ext = os.path.splitext(fn)[1].lower()
            if ext not in IMAGE_EXTS:
                continue

            live_path = os.path.join(root, fn)
            rel_key = os.path.relpath(live_path, GRADUATES_DIR).replace("\\", "/")

            # Always preserve untouched original in graduates_originals/
            orig_dir = os.path.join(ORIGINALS_DIR, rel_dir) if rel_dir != "." else ORIGINALS_DIR
            os.makedirs(orig_dir, exist_ok=True)
            orig_path = os.path.join(orig_dir, fn)
            if not os.path.exists(orig_path):
                shutil.copy2(live_path, orig_path)

            orig_mtime = os.path.getmtime(orig_path)
            if not force and processed.get(rel_key) == orig_mtime:
                continue

            if session is None:
                print("Loading studio portrait segmentation model (u2net_human_seg)...", flush=True)
                try:
                    session = rembg.new_session("u2net_human_seg")
                except Exception:
                    session = rembg.new_session("u2net")

            print(f"Processing studio portrait: {rel_key} ...", flush=True)
            render_studio_portrait(orig_path, live_path, session)
            processed[rel_key] = orig_mtime

    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(processed, f, indent=2)
    print("All studio portraits processed cleanly!")


if __name__ == "__main__":
    import sys
    process_all(force=("--force" in sys.argv))
