"""Mäter ljudmixen i Smartphone Empire (16 dec): ljudeffekterna (audio/sfx × VOL i js/core/ljud.js), musiken
(audio/music × MUSIK_VOL i js/core/musik.js) och miljöslingan (audio/miljo × MILJO_VOL i js/core/miljo.js).
Allt mäts som ljudstyrka (LUFS) efter spelets egen förstärkning, så att effekterna, musiken och slingan kan jämföras.

  python tools/ljudmix.py          tabell + skillnaderna (effekterna ska ligga klart över musiken och slingan)
  python tools/ljudmix.py --minut  dessutom en minut med musik + slinga + effekter (tools/out/ljudmix-minut.wav)
"""
import os, re, sys, glob, math, json, shutil, subprocess

ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FF = shutil.which("ffmpeg") or (r"C:\Users\palss\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft"
                               r".Winget.Source_8wekyb3d8bbwe\ffmpeg-9.0.1-full_build\bin\ffmpeg.exe")


def tabell(fil, namn):
    if not os.path.exists(os.path.join(ROT, fil)):
        return {}
    s = open(os.path.join(ROT, fil), encoding="utf-8").read()
    m = re.search(r"const " + namn + r" = \{(.*?)\};", s, re.S)
    return {k: float(v) for k, v in re.findall(r"(\w+): ([\d.]+)", m.group(1))} if m else {}


def ebur(path, gain):
    db = 20 * math.log10(gain)
    p = subprocess.run([FF, "-hide_banner", "-nostats", "-i", path, "-af", f"apad=pad_dur=0.5,volume={db:.2f}dB,ebur128=peak=true:metadata=0",
                        "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    M = [float(x) for x in re.findall(r" M:\s*(-?[\d.]+)", p) if float(x) > -70]
    S = [float(x) for x in re.findall(r" S:\s*(-?[\d.]+)", p) if float(x) > -70]
    tail = p[p.rfind("Summary:"):]
    g = lambda k: float(re.search(k + r":\s*(-?[\d.]+)", tail).group(1))
    return {"I": g("I"), "M_max": max(M) if M else None, "S_max": max(S) if S else None, "topp": g("Peak")}


def main():
    ut = {"sfx": {}, "musik": {}, "miljo": {}}
    vol = tabell("js/core/ljud.js", "VOL")
    for n, v in vol.items():
        p = os.path.join(ROT, "audio", "sfx", n + ".m4a")
        if os.path.exists(p):
            ut["sfx"][n] = ebur(p, v)
    mv = tabell("js/core/musik.js", "MUSIK_VOL")
    for n, v in mv.items():
        p = os.path.join(ROT, "audio", "music", n + ".m4a")
        if os.path.exists(p):
            ut["musik"][n] = ebur(p, v)
    lv = tabell("js/core/miljo.js", "MILJO_VOL")
    # slingorna i spelet, annars de som väntar på Carls OK i det delade biblioteket (mäts med samma nivå)
    miljo = sorted(glob.glob(os.path.join(ROT, "audio", "miljo", "*.m4a"))) or \
        sorted(glob.glob(r"D:\GamesProjects\miljoljud\inspelat\kontor-*.m4a"))
    for p in miljo:
        n = os.path.basename(p)[:-4]
        ut["miljo"][n] = ebur(p, lv.get(re.sub(r"-\d+$", "", n), 0.3))
    # effekternas styrka: högsta momentana ljudstyrka (400 ms) per effekt; medianen = en typisk effekt
    sm = sorted(d["M_max"] for d in ut["sfx"].values() if d["M_max"] is not None)
    med = sm[len(sm) // 2] if sm else None
    for grupp, d in ut.items():
        print(f"== {grupp}")
        for n, x in d.items():
            print(f"  {n:12s} I {x['I']:6.1f}  M max {x['M_max'] if x['M_max'] is not None else float('nan'):6.1f}  "
                  f"S max {x['S_max'] if x['S_max'] is not None else float('nan'):6.1f}  topp {x['topp']:6.1f} dBFS")
    print(f"\nEffekterna: median av högsta momentana {med:.1f} LUFS (lägsta {sm[0]:.1f}, högsta {sm[-1]:.1f})")
    for grupp in ("musik", "miljo"):
        for n, x in ut[grupp].items():
            print(f"  {grupp}/{n}: I {x['I']:.1f} LUFS = {med - x['I']:.1f} dB under en typisk effekt, "
                  f"{sm[0] - x['I']:.1f} dB under den svagaste (S max {x['S_max']:.1f})")
    if ut["musik"] and ut["miljo"]:
        mi = min(x["I"] for x in ut["musik"].values()); li = max(x["I"] for x in ut["miljo"].values())
        print(f"  miljöslingan ligger {mi - li:.1f} dB under den svagaste låten")
    ut["typisk_effekt"] = med
    os.makedirs(os.path.join(ROT, "tools", "out"), exist_ok=True)
    json.dump(ut, open(os.path.join(ROT, "tools", "out", "ljudmix.json"), "w"), indent=1)


def las(path, sr=44100):
    import numpy as np
    r = subprocess.run([FF, "-v", "error", "-i", path, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()


def minut(lat="arbete", slinga=r"D:\GamesProjects\miljoljud\inspelat\kontor-1.m4a"):
    """En minut som i spelet: låten (MUSIK_VOL) + kontorsslingan (MILJO_VOL) + en effekt var 2,5:e s. För varje effekt:
    hur många dB effekten ligger över bakgrunden (musik + slinga) i effektens starkaste 100 ms, och över slingan ensam.
    Skriver också mixen till tools/out/ljudmix-minut.wav så att den går att lyssna på."""
    import numpy as np
    sr = 44100
    mv = tabell("js/core/musik.js", "MUSIK_VOL"); lv = tabell("js/core/miljo.js", "MILJO_VOL"); vol = tabell("js/core/ljud.js", "VOL")
    N = sr * 60
    m = np.resize(las(os.path.join(ROT, "audio", "music", lat + ".m4a")), N) * mv.get(lat, 0.2)
    k = np.resize(las(slinga)[sr * 30:], N) * lv.get("kontor", 0.22)
    e = np.zeros(N, np.float32)
    namn = [n for n in vol if os.path.exists(os.path.join(ROT, "audio", "sfx", n + ".m4a"))]
    rad = []
    for i, t in enumerate(np.arange(1.0, 59.0, 2.5)):
        n = namn[i % len(namn)]
        x = las(os.path.join(ROT, "audio", "sfx", n + ".m4a")) * vol[n]
        a = int(t * sr); x = x[: N - a]; e[a:a + len(x)] += x
        w = int((0.02 if len(x) < 0.3 * sr else 0.1) * sr)
        # effektens starkaste 100 ms (20 ms för korta tickljud som klick, prick, pip)
        en = np.convolve(x ** 2, np.ones(w) / w, "valid"); j = int(np.argmax(en)); s = slice(a + j, a + j + w)
        db = lambda y: 10 * np.log10(np.mean(y[s] ** 2) + 1e-12)
        rad.append((n, db(e) - db(m + k), db(e) - db(k)))
    mix = m + k + e
    import soundfile as sf
    sf.write(os.path.join(ROT, "tools", "out", "ljudmix-minut.wav"), mix, sr, subtype="PCM_16")
    print(f"\nMinutprovet ({lat} + {os.path.basename(slinga)} + {len(rad)} effekter), effekten över bakgrunden i sina starkaste 100 ms (korta: 20 ms):")
    for n, ob, ok in rad:
        print(f"  {n:11s} {ob:+6.1f} dB över musik+slinga   {ok:+6.1f} dB över slingan")
    ob = sorted(r[1] for r in rad); ok = sorted(r[2] for r in rad)
    print(f"  median {ob[len(ob)//2]:+.1f} dB över musik+slinga (lägst {ob[0]:+.1f}), median {ok[len(ok)//2]:+.1f} dB över slingan (lägst {ok[0]:+.1f})")
    return rad


if __name__ == "__main__":
    main()
    if "--minut" in sys.argv:
        minut()
