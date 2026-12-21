"""Whisper-format word file for the raw take (tos-05-vertical.mp4, clip seconds).
Text: the film's official English subtitles (TOS-en.srt, lines 30-32). Times: measured on the speech islands of the
clip's audio (250-3500 Hz, 20 ms RMS + zero-crossing rate for the /st/ of "honest") and checked against the mouth."""
import json, sys
W = [("Be", 1.01, 1.10), ("tender", 1.18, 1.34), ("to", 1.34, 1.40), ("her.", 1.40, 1.58),
     ("Be", 2.80, 2.90), ("honest!", 2.90, 3.25), ("Eh-", 3.34, 3.62),
     ("be", 4.97, 5.05), ("tender.", 5.13, 5.35),
     ("Remind", 6.83, 7.25), ("her", 7.29, 7.52), ("what", 8.33, 8.46), ("love", 8.47, 8.62), ("is.", 8.62, 8.78)]
groups = [(0, 4), (4, 7), (7, 9), (9, 14)]
segs = []
for i, (a, b) in enumerate(groups):
    ws = W[a:b]
    segs.append({"id": i, "start": ws[0][1], "end": ws[-1][2], "text": " " + " ".join(w for w, _, _ in ws),
                 "words": [{"word": " " + w, "start": s, "end": e, "probability": 1.0} for w, s, e in ws]})
json.dump({"text": " ".join(s["text"].strip() for s in segs), "segments": segs, "language": "en",
           "_note": "Not a Whisper run: Whisper's model host is blocked in this sandbox. Text = the film's official English "
                    "subtitles (TOS-en.srt); word times measured on the speech islands of the clip audio."},
          open(sys.argv[1], "w"), indent=1)
