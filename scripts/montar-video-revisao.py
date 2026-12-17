#!/usr/bin/env python3
"""
Adapta para o site o vídeo da revisão que a loja fez para o Instagram.

  python3 scripts/montar-video-revisao.py

Lê assets/incoming/tiradentes-video-01.mov (não versionado; original no Drive
compartilhado, "Tiradentes vídeo 01.mov") e grava:

  assets/video/revisao-loja.mp4        720x1280, 30 qps, H.264 + AAC mono
  assets/img/revisao-loja-poster.jpg   capa (o título do próprio vídeo)

O que sai do original (pedido do Gabriel, 17/12/2026; SPEC-2026-12-17-site-videos
na plataforma):

- o trecho falado "por 320": o vídeo explica a jornada, não fala preço, e o valor
  não existe na tabela de revisões do site;
- a chamada "Clique no link e agende sua revisão" (só faz sentido no Instagram);
- a placa legível de uma moto parada ao fundo, na chegada (desfoque).

Os pontos de corte foram achados ouvindo pela transcrição: com eles a frase fica
"São mais de 50 itens checados e em até 3 dias sua moto está pronta para voltar
a rodar", sem sílaba solta. Mexeu num número? Transcreva o resultado de novo.
"""
import pathlib, subprocess

RAIZ = pathlib.Path(__file__).resolve().parent.parent
BRUTO = RAIZ / 'assets' / 'incoming' / 'tiradentes-video-01.mov'
VIDEO = RAIZ / 'assets' / 'video' / 'revisao-loja.mp4'
CAPA = RAIZ / 'assets' / 'img' / 'revisao-loja-poster.jpg'

# Trechos do original que ficam, em segundos.
TRECHOS = [
    (0.0, 25.74),    # abertura até "...50 itens checados"
    (26.76, 29.95),  # "e em até 3 dias ... voltar a rodar." (pula "por 320")
    (33.0, None),    # logo do fim (pula "Clique no link e agende")
]
# Placa ao fundo: caixa (x, y, largura, altura) no quadro original 1080x1920, e quando.
PLACA = (850, 975, 140, 95)
PLACA_DE, PLACA_ATE = 6.8, 9.5


def filtro():
    x, y, w, h = PLACA
    n = len(TRECHOS)
    partes = [
        f"[0:v]split[vb][vc];[vc]crop={w}:{h}:{x}:{y},boxblur=12:3[bl];"
        f"[vb][bl]overlay={x}:{y}:enable='between(t,{PLACA_DE},{PLACA_ATE})'[vp]",
        f"[vp]split={n}" + ''.join(f"[v{i}]" for i in range(n)),
        f"[0:a]asplit={n}" + ''.join(f"[a{i}]" for i in range(n)),
    ]
    for i, (ini, fim) in enumerate(TRECHOS):
        fim_v = f":{fim}" if fim is not None else ''
        partes.append(f"[v{i}]trim={ini}{fim_v},setpts=PTS-STARTPTS[s{i}]")
        partes.append(f"[a{i}]atrim={ini}{fim_v},asetpts=N/SR/TB[t{i}]")
    partes.append(''.join(f"[s{i}]" for i in range(n)) +
                  f"concat=n={n}:v=1:a=0,fps=30,scale=720:1280:flags=lanczos,format=yuv420p[v]")
    # emenda de áudio com 20-30 ms de cruzamento, para não estalar
    atual = 't0'
    for i in range(1, n):
        saida = 'a' if i == n - 1 else f"m{i}"
        extra = ',aresample=48000' if i == n - 1 else ''
        partes.append(f"[{atual}][t{i}]acrossfade=d=0.03{extra}[{saida}]")
        atual = saida
    return ';'.join(partes)


def main():
    if not BRUTO.exists():
        raise SystemExit(f"falta o original: {BRUTO.relative_to(RAIZ)} (baixe do Drive)")
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-i', str(BRUTO), '-filter_complex', filtro(),
        '-map', '[v]', '-map', '[a]',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-maxrate', '900k', '-bufsize', '1800k',
        '-profile:v', 'high', '-c:a', 'aac', '-ac', '1', '-b:a', '64k',
        '-movflags', '+faststart', str(VIDEO),
    ], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '0.6', '-i', str(VIDEO),
                    '-frames:v', '1', '-q:v', '4', str(CAPA)], check=True)
    for arq in (VIDEO, CAPA):
        print(f"{arq.relative_to(RAIZ)}  {arq.stat().st_size / 1e6:.2f} MB")


if __name__ == '__main__':
    main()
