import whisper
import json
import os
import glob

model = whisper.load_model("base")
video_dir = os.path.join(os.path.dirname(__file__), "..", "public", "videos")
output = {}

files = sorted(glob.glob(os.path.join(video_dir, "*.mp4")))
for f in files:
    name = os.path.basename(f).replace(".mp4", "")
    print(f"Transcribing {name}...")
    result = model.transcribe(f, language="en")
    output[name] = result["text"].strip()

out_path = os.path.join(os.path.dirname(__file__), "..", "src", "data", "transcripts.json")
with open(out_path, "w") as fp:
    json.dump(output, fp, indent=2, ensure_ascii=False)

print(f"Done. Saved {len(output)} transcripts to {out_path}")
