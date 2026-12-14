"""Sculpts the coin's face from an engraving: a figure with many arms, standing out from a square of lightning and a
circle of rays. Needs numpy and ffmpeg.

    python3 tools/coin/relief.py <engraving>

The engraving is 2136 x 2684. It isn't kept in this repository (see "Logo" in DESIGN.md). Two files come out:

components/coin/volume.webp, 512 x 512, lossless: the shape. Red and green say which way the surface leans, blue how
high it stands.
components/coin/lines.webp, 1024 x 1024: the engraver's own lines, darker where the light can't get in.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parents[2] / "components/coin"
# The circle of rays in the engraving, in its pixels.
CENTRE, RADIUS = (1066, 1257), 950
LINES, VOLUME, CLAY = 1024, 512, 256
# How far the figure stands out, as a part of the face's radius.
DEPTH = 0.1

# The figure, part by part from the back to the front: how high it starts, how much it swells, and its outline. The
# places are on a 1400-wide copy of the engraving whose left top corner is at (100, 280) and 1900 pixels of it wide.
PARTS = [
    (0.10, 0.12, "565,560 600,480 690,455 780,480 825,560 820,640 780,700 690,730 610,700 570,640"),
    (0.16, 0.44, "372,235 398,245 405,262 420,290 418,318 402,325 398,350 384,400 365,450 352,500 345,560 340,578 395,590 "
                 "415,615 418,650 395,690 360,695 330,680 300,650 262,610 240,580 240,530 250,480 280,440 310,400 335,360 335,310 332,275 345,250"),
    (0.14, 0.42, "1025,275 1040,290 1065,330 1068,355 1045,368 1030,400 1038,430 1030,500 1015,570 990,610 960,635 900,665 "
                 "850,680 815,655 830,630 880,605 905,585 912,545 935,500 965,440 985,400 965,360 965,315 990,305"),
    (0.20, 0.44, "1245,520 1265,530 1295,540 1302,560 1290,590 1270,615 1245,622 1215,608 1190,612 1140,655 1090,700 1040,735 "
                 "980,750 900,765 850,785 830,740 845,690 880,680 950,680 990,660 1080,625 1150,590 1175,570 1180,545 1210,525"),
    (0.14, 0.40, "150,815 185,812 210,825 215,850 270,810 310,790 350,800 350,880 280,885 230,885 215,900 205,918 175,925 "
                 "145,905 125,885 110,850 125,835"),
    (0.16, 0.42, "745,940 830,955 890,975 940,1020 990,1055 1030,1045 1060,1060 1088,1085 1085,1120 1065,1150 1035,1158 "
                 "1000,1140 975,1125 920,1095 870,1070 820,1030 780,990"),
    (0.22, 0.46, "430,640 480,620 560,615 600,640 650,660 700,680 760,645 810,650 845,690 852,740 848,790 820,815 730,900 "
                 "640,930 610,945 520,970 460,975 420,960 330,950 295,900 290,870 280,820 300,760 330,720 385,680"),
    (0.30, 0.46, "400,880 450,960 470,1030 500,1090 530,1160 580,1178 610,1195 625,1215 620,1245 595,1265 575,1285 545,1285 "
                 "515,1265 510,1225 470,1180 420,1130 375,1085 355,1040 340,1000 350,950 370,900"),
    (0.26, 0.22, "560,365 620,395 700,405 722,440 640,445 590,415"),
    (0.34, 0.26, "410,330 450,385 500,408 570,425 610,450 640,490 650,510 620,540 560,555 530,520 480,450 430,370"),
    (0.44, 0.34, "655,512 690,500 735,505 757,540 758,590 745,635 710,660 675,650 640,620 622,580 628,540"),
    (0.46, 0.40, "610,455 640,437 700,432 735,455 752,474 785,480 780,498 740,496 690,502 650,527 630,542 618,500"),
    (0.46, 0.54, "560,850 600,835 640,830 700,800 760,830 810,845 900,848 1000,850 1060,840 1095,805 1130,800 1175,818 1185,845 "
                 "1175,875 1150,900 1110,912 1060,905 1000,920 930,945 850,955 780,950 700,915 640,890 580,875"),
    (0.50, 0.34, "735,735 770,722 795,745 808,780 790,810 770,805 735,785 725,755"),
]
PANEL = "247,283 1187,283 1187,1163 247,1163"


def place(outline):
    """From the 1400-wide copy to the face, -1 to 1, y down."""
    points = np.array([[float(n) for n in pair.split(",")] for pair in outline.split()])
    return (points * 1900 / 1400 + (100, 280) - CENTRE) / RADIUS


def inside(outline, size):
    at = (np.arange(size) + 0.5) * 2 / size - 1
    x, y = np.meshgrid(at, at)
    result = np.zeros(x.shape, bool)
    for (ax, ay), (bx, by) in zip(outline, np.roll(outline, -1, 0)):
        if ay != by:
            result ^= ((ay > y) != (by > y)) & (x < ax + (y - ay) * (bx - ax) / (by - ay))
    return result


def swell(mask):
    """Blows the outline up like a balloon: round across an arm, flat nowhere."""
    height = np.zeros(mask.shape)
    for _ in range(2500):
        around = (np.roll(height, 1, 0) + np.roll(height, -1, 0) + np.roll(height, 1, 1) + np.roll(height, -1, 1)) / 4
        height = np.where(mask, around + 1, 0)
    return np.sqrt(height / height.max())


def blur(picture, sigma):
    reach = int(3 * sigma) + 1
    weights = np.exp(-np.arange(-reach, reach + 1) ** 2 / (2 * sigma * sigma))
    weights /= weights.sum()
    for axis in (0, 1):
        padded = np.pad(picture, [(reach, reach) if a == axis else (0, 0) for a in (0, 1)], "edge")
        picture = np.apply_along_axis(np.convolve, axis, padded, weights, "valid")
    return picture


def enlarge(picture, size):
    old = (np.arange(len(picture)) + 0.5) / len(picture)
    new = (np.arange(size) + 0.5) / size
    for _ in (0, 1):
        picture = np.array([np.interp(new, old, row) for row in picture]).T
    return picture


def read(engraving, size):
    side = 2 * RADIUS
    picture = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", engraving, "-vf",
         f"crop={side}:{side}:{CENTRE[0] - RADIUS}:{CENTRE[1] - RADIUS},scale={size}:{size}:flags=area,format=gray",
         "-f", "rawvideo", "-"], check=True, capture_output=True).stdout
    return np.frombuffer(picture, np.uint8).reshape(size, size) / 255


# Next.js brings sharp with it.
WEBP = """const [w, h, c, out, options] = process.argv.slice(1), parts = [];
process.stdin.on("data", (d) => parts.push(d)).on("end", () => require("sharp")(Buffer.concat(parts),
  { raw: { width: +w, height: +h, channels: +c } }).webp(JSON.parse(options)).toFile(out));"""


def save(picture, name, options):
    pixels = np.clip(np.round(picture * 255), 0, 255).astype(np.uint8)
    channels = pixels.shape[2] if pixels.ndim == 3 else 1
    subprocess.run(["node", "-e", WEBP, str(pixels.shape[1]), str(pixels.shape[0]), str(channels), str(OUT / name), options],
                   check=True, input=pixels.tobytes(), cwd=OUT)
    print(name, (OUT / name).stat().st_size, "bytes")


def main(engraving):
    clay = 0.03 * inside(place(PANEL), CLAY)
    for base, rise, outline in PARTS:
        mask = inside(place(outline), CLAY)
        clay = np.where(mask, np.maximum(clay * 0.35, base + rise * swell(mask)), clay)
    height = blur(enlarge(clay, VOLUME), 2.2)

    # Folds, muscles and the face: the engraver drew what stands out lighter than what lies behind it.
    tone = read(engraving, VOLUME)
    figure = blur((enlarge(clay, VOLUME) > 0.09).astype(float), 2)
    height += figure * (0.20 * (blur(tone, 3.5) - blur(tone, 16)) + 0.05 * (blur(tone, 1.6) - blur(tone, 4)))
    height = np.clip(height, 0, 1.1) / 1.1

    step = 2 / VOLUME
    down, right = np.gradient(height * 1.1 * DEPTH, step)
    length = np.sqrt(right ** 2 + down ** 2 + 1)
    save(np.dstack([0.5 - right / length / 2, 0.5 + down / length / 2, height]), "volume.webp", '{"lossless":true}')

    hollow = np.clip(blur(height, 9) - height, 0, 1)
    save(read(engraving, LINES) * np.clip(1 - 2.6 * enlarge(hollow, LINES), 0.25, 1), "lines.webp", '{"quality":80}')


if __name__ == "__main__":
    main(sys.argv[1])
