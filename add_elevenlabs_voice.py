"""Generate ElevenLabs Urdu/English voiceovers and merge them onto the Pixelytics explainer MP4s."""
import os
import subprocess
import urllib.request
import json

ROOT = os.path.dirname(os.path.abspath(__file__))
ENV_PATH = os.path.join(ROOT, ".env")
VIDEO_DIR = os.path.join(ROOT, "videos")
VOICED_DIR = os.path.join(VIDEO_DIR, "voiced")
os.makedirs(VOICED_DIR, exist_ok=True)

def load_api_key():
    key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if not key and os.path.exists(ENV_PATH):
        with open(ENV_PATH, "r", encoding="utf-8") as f:
            for line in f:
                if line.strip().startswith("ELEVENLABS_API_KEY="):
                    key = line.strip().split("=", 1)[1].strip().strip('"').strip("'")
    return key

# Default multilingual voice (Rachel / Adam / or replace with your cloned voice ID from ElevenLabs)
VOICE_ID = os.environ.get("ELEVENLABS_VOICE_ID", "pNInz6obpgDQGcFmaJgB")

SCRIPTS = {
    "01_owner_sales_dashboard": (
        "Har business owner ka sab se bara masla: din ke end pe asli net profit pata hi nahi chalta. "
        "Pixelytics aapke POS, Shopify, Daraz aur couriers ko auto-connect karta hai. "
        "Expenses aur returns minus karke raat 10 baje WhatsApp par aapko exact net profit report milti hai, sirf 20 hazar rupay mein."
    ),
    "02_smart_qr_menu_booking": (
        "Hotel, salon, cafe ya gaming zone chalate hain? Baar baar menu print karwane ka kharcha chhor dein. "
        "Customer table ya room ka QR code scan karega, live menu dekhega aur direct WhatsApp par order ya slot book karega. "
        "Prices 30 second mein update karein, sirf 10 hazar rupay mein."
    ),
    "03_whatsapp_ai_sales_bot": (
        "Raat ko customer WhatsApp par message kare ya Urdu voice note bheje, slow reply se order zaya ho jata hai. "
        "Pixelytics AI Bot 2 second mein Urdu, Roman Urdu aur English mein reply karta hai, voice note samajhta hai aur order log karta hai, sirf 22 hazar rupay mein."
    ),
    "04_cod_confirmation_rto_filter": (
        "Cash on Delivery mein 25 percent fake orders wapis aate hain aur courier charges profit kha jate hain. "
        "Hamara automation har order ko dispatch se pehle WhatsApp par confirm karta hai aur TCS, PostEx ya Leopards se sync karta hai, sirf 22 hazar rupay mein."
    ),
    "05_payment_reconciliation": (
        "WhatsApp par Raast, JazzCash aur Easypaisa ke screenshots check karne mein ghanton lagte hain. "
        "Pixelytics AI screenshot se TID aur amount read karke aapke bank aur orders se auto-match karta hai, sirf 15 hazar rupay mein."
    ),
    "06_clinics_labs_schools": (
        "Clinics, labs, schools aur real estate ke liye complete WhatsApp automation. "
        "Lab PDF reports, fee challans aur property buyer qualification sab automatic. Aaj hi Pixelytics ko WhatsApp karein, sirf 15 hazar rupay se."
    ),
    "07_hr_attendance_fbr": (
        "Staff ki biometric attendance, overtime, advances aur FBR tax sheets manually banana band karein. "
        "Pixelytics aapke biometric logs ko seedha monthly payroll aur tax-ready reports mein badal deta hai, sirf 18 hazar rupay mein."
    ),
}

def synthesize(api_key, text, out_mp3):
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}"
    payload = json.dumps({
        "text": text,
        "model_id": "eleven_multilingual_v2",
        "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}
    }).encode("utf-8")
    req = urllib.request.Request(
        url, data=payload,
        headers={"xi-api-key": api_key, "Content-Type": "application/json", "Accept": "audio/mpeg"},
        method="POST"
    )
    with urllib.request.urlopen(req) as resp, open(out_mp3, "wb") as f:
        f.write(resp.read())

def mux(mp4_in, mp3_in, mp4_out):
    subprocess.run([
        "ffmpeg", "-y", "-i", mp4_in, "-i", mp3_in,
        "-c:v", "copy", "-c:a", "aac", "-map", "0:v:0", "-map", "1:a:0",
        "-shortest", mp4_out
    ], check=True)

if __name__ == "__main__":
    key = load_api_key()
    if not key:
        raise SystemExit("Missing ELEVENLABS_API_KEY in environment or .env file.")
    for slug, script in SCRIPTS.items():
        mp4_in = os.path.join(VIDEO_DIR, f"{slug}.mp4")
        mp3_tmp = os.path.join(VOICED_DIR, f"{slug}.mp3")
        mp4_out = os.path.join(VOICED_DIR, f"{slug}_voiced.mp4")
        print(f"Generating voiceover for {slug}...")
        synthesize(key, script, mp3_tmp)
        mux(mp4_in, mp3_tmp, mp4_out)
        print(f"Saved {mp4_out}")
