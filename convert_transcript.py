import json

WHISPER_JSON   = "clip.json"          
OUTPUT_JSON    = "transcript_sample_001.json"
VIDEO_ID       = "sample_001"
SOURCE_VIDEO   = "sample.mp4"        

with open(WHISPER_JSON, "r", encoding="utf-8") as f:
    whisper_data = json.load(f)

all_words = []
for segment in whisper_data["segments"]:
    for w in segment.get("words", []):
        all_words.append(w)

clip_start = all_words[0]["start"]
clip_end   = all_words[-1]["end"]

words = []
for i, w in enumerate(all_words):
    word_id = f"w{str(i + 1).zfill(3)}"
    clean_word = w["word"].strip()          
    words.append({
        "id":    word_id,
        "word":  clean_word,
        "start": round(w["start"], 3),
        "end":   round(w["end"],   3)
    })

transcript = {
    "video_id":     VIDEO_ID,
    "source_video": SOURCE_VIDEO,
    "clip_start":   round(clip_start, 3),
    "clip_end":     round(clip_end,   3),
    "words":        words
}

with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
    json.dump(transcript, f, indent=2, ensure_ascii=False)

print(f" Done! {len(words)} words written to {OUTPUT_JSON}")
