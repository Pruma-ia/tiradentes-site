#!/usr/bin/env python3
"""
Monta o vídeo animado "Sua moto na Tiradentes: como funciona".

  python3 scripts/montar-video-jornada.py

O vídeo é código: o projeto Remotion em video-animado/ (cenas em src/cenas/,
narração em public/narracao/). Este script renderiza o mestre em 1080x1920 e
grava a versão leve do site:

  assets/video/jornada.mp4          720x1280, 30 qps, H.264 + AAC mono
  assets/img/jornada-poster.jpg     capa (primeira cena)

A narração é voz de IA (openai/gpt-audio pelo OpenRouter, voz "shimmer", pedido de
"vídeo de Instagram" com sotaque mineiro leve, acelerada 15%), escolhida pelo Gabriel
em 17 e 18/12/2026. Efeitos e trilha são o kit sintetizado da Pruma (sem licença de
terceiro). Os arquivos de fala já
estão versionados; trocar uma fala é gerar o arquivo da cena de novo e montar.
Mudou texto de cena? A versão aprovada pelo Thales é a referência
(SPEC-2026-12-17-site-videos na plataforma).
"""
import pathlib, subprocess

RAIZ = pathlib.Path(__file__).resolve().parent.parent
PROJETO = RAIZ / 'video-animado'
MESTRE = PROJETO / 'out' / 'jornada.mp4'
VIDEO = RAIZ / 'assets' / 'video' / 'jornada.mp4'
CAPA = RAIZ / 'assets' / 'img' / 'jornada-poster.jpg'


def main():
    if not (PROJETO / 'node_modules').exists():
        subprocess.run(['npm', 'ci'], cwd=PROJETO, check=True)
    subprocess.run(['npx', 'remotion', 'render', 'Jornada', str(MESTRE), '--log=error'], cwd=PROJETO, check=True)
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-i', str(MESTRE),
        '-vf', 'scale=720:1280:flags=lanczos,format=yuv420p',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-maxrate', '700k', '-bufsize', '1400k',
        '-profile:v', 'high', '-c:a', 'aac', '-ac', '1', '-b:a', '64k',
        '-movflags', '+faststart', str(VIDEO),
    ], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '2.5', '-i', str(VIDEO),
                    '-frames:v', '1', '-q:v', '4', str(CAPA)], check=True)
    for arq in (VIDEO, CAPA):
        print(f"{arq.relative_to(RAIZ)}  {arq.stat().st_size / 1e6:.2f} MB")


if __name__ == '__main__':
    main()
