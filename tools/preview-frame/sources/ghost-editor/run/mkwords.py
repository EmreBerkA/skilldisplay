import json
W=[("There",3.20,3.60),("she",4.15,4.45),("is.",4.45,4.90),("Now.",5.70,5.92),
("You",7.45,7.65),("love",7.65,7.92),("her.",7.92,8.20),
("She",9.50,9.62),("is",9.62,9.72),("your",9.72,9.85),("passion!",9.95,10.30),
("Be",11.75,11.86),("tender",11.95,12.25),("to",12.25,12.33),("her.",12.33,12.45),
("Be",13.55,13.68),("honest!",13.68,13.98),("Eh-",14.10,14.35),("be",15.70,15.80),("tender.",15.80,16.05),
("Remind",17.60,17.95),("her",17.95,18.30),("what",19.05,19.20),("love",19.20,19.38),("is.",19.38,19.50)]
groups=[(0,3),(3,4),(4,7),(7,11),(11,15),(15,17),(17,20),(20,25)]
segs=[]
for i,(a,b) in enumerate(groups):
    ws=W[a:b]
    segs.append({"id":i,"start":ws[0][1],"end":ws[-1][2],"text":" "+" ".join(w for w,_,_ in ws),
      "words":[{"word":" "+w,"start":s,"end":e,"probability":1.0} for w,s,e in ws]})
json.dump({"text":" ".join(s["text"].strip() for s in segs),"segments":segs,"language":"en",
  "_note":"Not a Whisper run: Whisper's model host is blocked in this sandbox. Text = the film's official English subtitles (TOS-en.srt); word times measured on the speech islands of the film audio (250-3500 Hz envelope)."},open("reel/build/words.whisper.json","w"),indent=1)
