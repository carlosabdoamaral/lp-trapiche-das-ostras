"""Gera public/img/og-trapiche.jpg (1200 x 630) sem ampliar nenhuma imagem.

A foto do hero (480 x 640) entra em pixels nativos, recortada para 480 x 630, à direita; o logo
circular (128 px) à esquerda, sobre o marinho profundo do design (secundariaProfunda). Sem texto.
Uso: python -X utf8 scripts/gerar-og.py
"""
from pathlib import Path

from PIL import Image

FUNDO = (0x08, 0x1A, 0x30)  # design/tokens.json, cores.secundariaProfunda
LARGURA, ALTURA = 1200, 630

foto = Image.open('briefing/assets/fotos/2026-10-09-ostra-marisco.jpg').convert('RGB')
w, h = foto.size
topo = (h - ALTURA) // 2
foto = foto.crop((0, topo, w, topo + ALTURA))
logo = Image.open('public/img/logo-circulo-128.png').convert('RGBA')

og = Image.new('RGB', (LARGURA, ALTURA), FUNDO)
og.paste(foto, (LARGURA - w - 96, 0))
area_esq = LARGURA - w - 96
og.paste(logo, ((area_esq - logo.width) // 2, (ALTURA - logo.height) // 2), logo)
destino = Path('public/img/og-trapiche.jpg')
og.save(destino, 'JPEG', quality=85, optimize=True, progressive=True)
print(destino, og.size)
