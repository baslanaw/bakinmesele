# google_tts.py — Google Cloud Text-to-Speech (Chirp 3: HD) ile bölüm bölüm seslendirme.
#   python tools/google_tts.py <story> [--voice Charon] [--rate 1.0] [--chapters ch01,ch02]
# Girdi : stories/<story>/voice/chNN_google.txt  (düz metin; duraklama için [pause short] / [pause] / [pause long])
# Çıktı : stories/<story>/voice/chNN.wav (24 kHz mono LINEAR16) — ardından tools/kelime_saat.py ile kelime zamanları.
# Kimlik: GOOGLE_APPLICATION_CREDENTIALS=<servis hesabı json>  ya da  GOOGLE_API_KEY=<anahtar>
# Kurulum: .venv/bin/pip install google-cloud-texttospeech
import os, sys, glob, argparse
from google.api_core.client_options import ClientOptions
from google.cloud import texttospeech

ap = argparse.ArgumentParser()
ap.add_argument('story'); ap.add_argument('--voice', default='Charon')
ap.add_argument('--rate', type=float, default=1.0); ap.add_argument('--chapters', default='')
a = ap.parse_args()
vdir = os.path.join(os.path.dirname(__file__), '..', 'stories', a.story, 'voice')
key = os.environ.get('GOOGLE_API_KEY')
client = texttospeech.TextToSpeechClient(client_options=ClientOptions(api_key=key)) if key else texttospeech.TextToSpeechClient()
want = set(filter(None, a.chapters.split(',')))
for f in sorted(glob.glob(os.path.join(vdir, 'ch0?_google.txt'))):
    ch = os.path.basename(f)[:4]
    if want and ch not in want: continue
    text = open(f, encoding='utf-8').read().strip()
    if len(text.encode('utf-8')) > 4900: sys.exit(f'{ch}: 5000 bayt sınırı aşıldı, metni böl.')
    r = client.synthesize_speech(
        input=texttospeech.SynthesisInput(markup=text),
        voice=texttospeech.VoiceSelectionParams(language_code='tr-TR', name=f'tr-TR-Chirp3-HD-{a.voice}'),
        audio_config=texttospeech.AudioConfig(audio_encoding=texttospeech.AudioEncoding.LINEAR16, sample_rate_hertz=24000, speaking_rate=a.rate))
    out = os.path.join(vdir, f'{ch}.wav'); open(out, 'wb').write(r.audio_content); print('yazıldı', out)
