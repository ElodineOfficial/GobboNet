# GobboNet's Kokoro voice worker (1.8.5; internal/tts/speaker.go starts it).
#
# It reads one request a line on stdin, as JSON:
#   {"text": "...", "voice": "af_heart", "speed": 1.0, "lang": "en-us"}
# and answers each with one line of JSON on stdout, followed, when "ok" is
# true, by exactly "bytes" bytes of a WAV file (16-bit mono). The first
# line it writes, before any request, is {"ready": true, "voices": [...]}.
#
# Nothing else may reach stdout, so the real stdout is moved aside first and
# anything a library prints goes to stderr, which GobboNet keeps in
# kokoro/kokoro.log. It never opens a network connection: the model and the
# voices are files GobboNet downloaded and checked.
import io
import json
import os
import sys
import wave

_out = os.fdopen(os.dup(1), "wb")
os.dup2(2, 1)
sys.stdout = sys.stderr


def send(head, data=b""):
    _out.write(json.dumps(head).encode("utf-8") + b"\n")
    if data:
        _out.write(data)
    _out.flush()


def main():
    if len(sys.argv) != 3:
        send({"ready": False, "error": "usage: speak.py MODEL VOICES"})
        return 2
    try:
        import numpy as np
        import onnxruntime

        # GobboNet sets ORT_DISABLE_TELEMETRY=1 (setup.go), but onnxruntime's Windows build ignores it.
        onnxruntime.disable_telemetry_events()
        from kokoro_onnx import Kokoro

        kokoro = Kokoro(sys.argv[1], sys.argv[2])
        voices = sorted(kokoro.get_voices())
    except Exception as e:  # noqa: BLE001 - reported to GobboNet as it is
        send({"ready": False, "error": ("Kokoro could not load: %s" % e)[:400]})
        return 1
    send({"ready": True, "voices": voices})

    for line in sys.stdin.buffer:
        line = line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
            text = str(req.get("text") or "")
            voice = str(req.get("voice") or "")
            speed = float(req.get("speed") or 1.0)
            lang = str(req.get("lang") or "en-us")
        except Exception:  # noqa: BLE001
            send({"ok": False, "error": "not a request"})
            continue
        if not text.strip():
            send({"ok": False, "error": "nothing to say"})
            continue
        if voice not in voices:
            send({"ok": False, "error": "there is no voice called %r" % voice[:40]})
            continue
        try:
            samples, rate = kokoro.create(text, voice=voice, speed=speed, lang=lang)
            pcm = (np.clip(samples, -1.0, 1.0) * 32767.0).astype("<i2").tobytes()
            buf = io.BytesIO()
            with wave.open(buf, "wb") as w:
                w.setnchannels(1)
                w.setsampwidth(2)
                w.setframerate(int(rate))
                w.writeframes(pcm)
            data = buf.getvalue()
            send({"ok": True, "bytes": len(data), "rate": int(rate), "seconds": round(len(samples) / float(rate), 2)}, data)
        except Exception as e:  # noqa: BLE001
            send({"ok": False, "error": str(e)[:400]})
    return 0


if __name__ == "__main__":
    sys.exit(main())
