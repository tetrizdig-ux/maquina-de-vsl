# Recorta a pessoa do vídeo (fundo transparente) com RobustVideoMatting, rodando no computador (CPU, grátis).
# Uso: uv run --with onnxruntime --with numpy python scripts/recortar.py <entrada.mp4> <saida.webm> [previa.mp4]
# Saída: WebM VP9 com canal alfa (o Remotion lê com <OffthreadVideo transparent>).
# O modelo (15 MB) baixa sozinho na primeira vez, em midia/modelos/.
import json, os, subprocess, sys, urllib.request
import numpy as np, onnxruntime as ort

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
MODELO = os.path.join(RAIZ, "midia", "modelos", "rvm_mobilenetv3_fp32.onnx")
URL = "https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx"

ent, sai = sys.argv[1:3]
prev = sys.argv[3] if len(sys.argv) > 3 else None
if not os.path.exists(MODELO):
    os.makedirs(os.path.dirname(MODELO), exist_ok=True)
    print("baixando o modelo de recorte (15 MB)…")
    urllib.request.urlretrieve(URL, MODELO)

info = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate", "-of", "json", ent]))["streams"][0]
W, H, fps = info["width"], info["height"], info["r_frame_rate"]
ler = subprocess.Popen(["ffmpeg", "-v", "error", "-i", ent, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
cru = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-s", f"{W}x{H}", "-r", fps]
esc = subprocess.Popen(cru + ["-pix_fmt", "rgba", "-i", "-", "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "18", "-auto-alt-ref", "0", "-row-mt", "1", sai], stdin=subprocess.PIPE)
pv = subprocess.Popen(cru + ["-pix_fmt", "rgb24", "-i", "-", "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", prev], stdin=subprocess.PIPE) if prev else None

sess = ort.InferenceSession(MODELO, providers=["CPUExecutionProvider"])
rec = [np.zeros([1, 1, 1, 1], np.float32)] * 4  # estado recorrente: é o que deixa a borda estável entre quadros
ds = np.array([0.25 if max(W, H) >= 1280 else 0.4], np.float32)
fundo = np.array([40, 30, 90], np.float32)  # roxo só na prévia, pra enxergar a borda
n = 0
while True:
    buf = ler.stdout.read(W * H * 3)
    if len(buf) < W * H * 3:
        break
    img = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    src = (img.astype(np.float32) / 255).transpose(2, 0, 1)[None]
    fgr, pha, *rec = sess.run(None, {"src": src, "r1i": rec[0], "r2i": rec[1], "r3i": rec[2], "r4i": rec[3], "downsample_ratio": ds})
    a = pha[0, 0][..., None]
    f = fgr[0].transpose(1, 2, 0)
    esc.stdin.write(np.concatenate([(f * 255).clip(0, 255), a * 255], 2).astype(np.uint8).tobytes())
    if pv:
        pv.stdin.write((f * 255 * a + fundo * (1 - a)).clip(0, 255).astype(np.uint8).tobytes())
    n += 1
for p in [esc, pv]:
    if p:
        p.stdin.close()
        p.wait()
print(f"✓ {n} quadros recortados → {sai}")
