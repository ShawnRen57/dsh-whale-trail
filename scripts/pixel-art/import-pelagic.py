"""Extract registered side and head-on paintings from the original transparent turnaround sheets."""
from pathlib import Path
import json
import sys

import numpy as np
from PIL import Image

GROUPS = [
    ['bluewhale', 'humpback'],
    ['whaleshark', 'orca'],
    ['eagleray', 'beluga', 'dolphin'],
    ['whale', 'manta', 'hammerhead'],
    ['sawfish', 'sunfish', 'oarfish'],
    ['spermwhale', 'ray', 'barracuda', 'tuna'],
]


def gutter(counts, center, radius):
    candidates = range(max(0, round(center - radius)), min(len(counts), round(center + radius)))
    return min(candidates, key=lambda i: (counts[i], abs(i - center)))


def extract(directory, source_root):
    destination = source_root / 'pelagic'
    destination.mkdir(exist_ok=True)
    sizes = json.loads((source_root / 'pelagic.json').read_text())
    for index, group in enumerate(GROUPS):
        image = Image.open(directory / f'refined-{index}.png').convert('RGBA')
        alpha = np.asarray(image)[:, :, 3] > 100
        if alpha.mean() > .80:
            raise ValueError(f'Sheet {index} requires a transparent background')
        h, w = alpha.shape
        middle = gutter(alpha.sum(axis=1), h / 2, h * .12)
        for view, top, bottom in [('side', 0, middle), ('front', middle, h)]:
            counts = alpha[top:bottom].sum(axis=0)
            divisions = [0] + [gutter(counts, w * j / len(group), w * .085)
                               for j in range(1, len(group))] + [w]
            for name, left, right in zip(group, divisions, divisions[1:]):
                cell = image.crop((left, top, right, bottom))
                bounds = cell.getchannel('A').point(lambda v: 255 if v > 100 else 0).getbbox()
                if bounds is None:
                    raise ValueError(f'Empty subject in {name} {view}')
                art = cell.crop(bounds)
                # Retain the original pre-palette colours above the target animation density.
                art.thumbnail((round(sizes[name] * 1.25), 440), Image.Resampling.LANCZOS)
                art.save(destination / f'{name}-{view}.webp', lossless=True, method=4)


if __name__ == '__main__':
    extract(Path(sys.argv[1]), Path(__file__).resolve().parent)
