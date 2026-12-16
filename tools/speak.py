"""Đọc từng dòng JSON {"text": ...} ở stdin, trả ở stdout 4 byte độ dài (big-endian) rồi tới tệp WAV.

Độ dài 0 nghĩa là đoạn này không tạo được âm thanh. Giữ tiến trình sống để chỉ nạp giọng một lần.
"""
import io
import json
import sys
import wave

from piper_tts import PiperVoice

voice = PiperVoice.load(sys.argv[1])
for line in sys.stdin.buffer:
    out = io.BytesIO()
    try:
        with wave.open(out, "wb") as wav:
            voice.synthesize_wav(json.loads(line)["text"], wav)
        data = out.getvalue()
    except Exception as e:  # Một câu hỏng không được làm tắt giọng đọc.
        print(repr(e), file=sys.stderr, flush=True)
        data = b""
    sys.stdout.buffer.write(len(data).to_bytes(4, "big") + data)
    sys.stdout.buffer.flush()
