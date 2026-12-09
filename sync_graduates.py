"""
Auto-sync script for Kappad Ainul Huda Hasani Sanad Graduates Gallery.
Scans all subfolders inside assets/graduates/ so:
- Each subfolder name becomes a Batch Tab name automatically.
- Adding/removing/renaming subfolders updates the number & names of batches.
- Image files (.jpg, .jpeg, .png, .webp) inside each subfolder become scholar cards
  using the image filename (without extension) as the scholar's name!
"""
import os
import re
import json
import urllib.parse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
GRADUATES_DIR = os.path.join(BASE_DIR, "assets", "graduates")
OUTPUT_JS = os.path.join(BASE_DIR, "graduates-data.js")
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp"}


def natural_key(text):
    return [int(tok) if tok.isdigit() else tok.lower() for tok in re.split(r"(\d+)", text)]


def clean_scholar_name(filename):
    stem = os.path.splitext(filename)[0]
    # Replace underscores/multiple spaces with clean single spaces
    stem = re.sub(r"[_]+", " ", stem).strip()
    return stem or "Hasani Scholar"


def scan_graduates():
    if not os.path.isdir(GRADUATES_DIR):
        os.makedirs(GRADUATES_DIR, exist_ok=True)

    folders = [
        d for d in os.listdir(GRADUATES_DIR)
        if os.path.isdir(os.path.join(GRADUATES_DIR, d)) and not d.startswith(".")
    ]
    folders.sort(key=natural_key)

    batches = []
    for idx, folder in enumerate(folders, start=1):
        folder_path = os.path.join(GRADUATES_DIR, folder)
        files = [
            f for f in os.listdir(folder_path)
            if os.path.isfile(os.path.join(folder_path, f))
            and os.path.splitext(f)[1].lower() in IMAGE_EXTS
        ]
        files.sort(key=natural_key)

        scholars = []
        for f in files:
            full_f = os.path.join(folder_path, f)
            ver = int(os.path.getmtime(full_f))
            rel_url = f"assets/graduates/{urllib.parse.quote(folder)}/{urllib.parse.quote(f)}?v={ver}"
            scholars.append({
                "name": clean_scholar_name(f),
                "photo": rel_url,
                "localPath": f"assets/graduates/{folder}/{f}",
            })

        m_batch = re.fullmatch(r"batch[\s_-]*(\d+)", folder, re.IGNORECASE)
        display_label = f"BATCH {int(m_batch.group(1)):02d}" if m_batch else folder

        batches.append({
            "id": f"batch_{idx}",
            "folder": folder,
            "label": display_label,
            "scholars": scholars,
        })

    return batches


def write_graduates_data(batches):
    payload = json.dumps(batches, ensure_ascii=False, indent=2)
    js_content = (
        "// Auto-generated from assets/graduates/ folders by sync_graduates.py\n"
        "// Rename or add folders in assets/graduates/ and drop student photos named as Student Name.jpg\n"
        f"window.HASANI_BATCHES = {payload};\n"
    )
    with open(OUTPUT_JS, "w", encoding="utf-8") as f:
        f.write(js_content)
    print(f"Generated graduates-data.js with {len(batches)} batch(es):")
    for b in batches:
        print(f"  - {b['label']} ({len(b['scholars'])} uploaded photos)")


if __name__ == "__main__":
    try:
        from studio_portrait_processor import process_all
        process_all(force=False)
    except Exception as exc:
        print(f"Notice: Studio portrait processor skipped ({exc})")
    batches = scan_graduates()
    write_graduates_data(batches)
