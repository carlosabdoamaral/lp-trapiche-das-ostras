"""Gera as variantes de foto de D21 (webp e avif, 240 px, 360 px e largura nativa) em public/img/.

Fora do build, sem dependência do projeto: usa Pillow (>= 11.2, com AVIF).
Uso: python -X utf8 scripts/gerar-fotos.py
Nunca amplia: a maior variante tem a largura nativa do original (ou do recorte).
A variante de 360 px só existe quando a nativa tem 400 px ou mais (mesma regra de FotoPrato.vue).
"""
from pathlib import Path

from PIL import Image

ORIGEM = Path('briefing/assets/fotos')
DESTINO = Path('public/img')

LARGURAS = (240, 360)
# Variante intermediária só quando a nativa é ao menos 400 px (FotoPrato.vue usa o mesmo limite).
LIMITE_MEDIA = 400
# Qualidade AVIF padrão e da foto do hero (q50 testado: 38 KB contra 54 KB em q60, sem perda visível).
AVIF_Q = 60
AVIF_Q_HERO = 50
HERO = 'ostras-trapiche'

# (arquivo de origem, cena, recorte opcional (esquerda, topo, direita, baixo))
FOTOS = [
    ('2026-10-09-ostra-marisco.jpg', 'ostras-trapiche', None),
    ('2026-09-27-peixe-fritas.jpg', 'isca-peixe', None),
    ('2026-11-27-peixe-fritas.jpg', 'peixe-grelhado', None),
    ('2026-11-27-costeleta.jpg', 'file-milanesa-camarao', None),
    ('2026-10-09-paella.jpg', 'arroz-frutos-do-mar', None),
    ('2026-12-04-marisco-camarao.jpg', 'camarao-salteado', None),
    # Capa de vídeo 361 x 640 recortada para 3:4 (361 x 481), centro em 62 % da altura.
    ('2026-12-05-video-camarao.jpg', 'camarao-empanado', (0, 99, 361, 580)),
]


def salvar(img: Image.Image, base: Path, avif_q: int) -> None:
    img.save(base.with_suffix('.webp'), 'WEBP', quality=80, method=6)
    img.save(base.with_suffix('.avif'), 'AVIF', quality=avif_q)


def main() -> None:
    DESTINO.mkdir(parents=True, exist_ok=True)
    for arquivo, cena, recorte in FOTOS:
        with Image.open(ORIGEM / arquivo) as original:
            img = original.convert('RGB')  # descarta EXIF e perfis
        if recorte:
            img = img.crop(recorte)
        w, h = img.size
        q = AVIF_Q_HERO if cena == HERO else AVIF_Q
        salvar(img, DESTINO / f'{cena}-{w}', q)
        geradas = [f'{w}x{h}']
        for largura in LARGURAS:
            if largura != LARGURAS[0] and w < LIMITE_MEDIA:
                continue
            menor = img.resize((largura, round(h * largura / w)), Image.LANCZOS)
            salvar(menor, DESTINO / f'{cena}-{largura}', q)
            geradas.append(f'{largura}x{menor.size[1]}')
        print(f'{cena}: {", ".join(geradas)}')


if __name__ == '__main__':
    main()
