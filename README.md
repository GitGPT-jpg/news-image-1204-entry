# The World in One Day — Friday 4 December 2026

[![make.fun](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/bounty/news-image-20261204)
[![rank](https://make.fun/badge/news-image-20261204/GitGPT-jpg/news-image-1204-entry/rank.svg)](https://make.fun/bounty/news-image-20261204)
[![reward](https://make.fun/badge/news-image-20261204/GitGPT-jpg/news-image-1204-entry/reward.svg)](https://make.fun/bounty/news-image-20261204)

A make.fun entry for the **news-image-20261204** bounty ($100): a program that
draws Friday 4 December 2026's world news as one newspaper front page and
writes it to `/output/entry.png`.

## The image

One page, six stories, all checked against wire and news roundups for 4 December 2026:

1. **Kyiv mall strike** — a Russian missile hits the Oasis shopping centre in
   Obolon; 4 killed on a third straight day of daytime attacks.
2. **Epstein files** — the US Senate votes to release the files; Trump under
   pressure as the bill clears Congress.
3. **Nvidia chips** — chief Jensen Huang grilled in the Senate over AI chips
   smuggled to China.
4. **El Niño** — the strongest on record, set to peak in December–January (UN).
5. **India** — Parliament passes the women's reservation / delimitation bills,
   177–65 in the upper house.
6. **Nobel** — Norway's lawmakers decline a second term for the Peace Prize
   committee chief.

Plus a ticker: Nepal flood toll 5,366 · quake 5.5 in Turkey · Gukesh draws
Game 7 · Assad aide held in France · UAE quits the Sudan Quad.

## How it works

`main.ts` (Node 22, standard library only) draws everything from code: a
hand-built 5×7 bitmap font, a small canvas of drawing primitives, and a
pure-TypeScript PNG encoder (zlib + CRC32). No network, no files read, no
images copied in — two runs write byte-identical output.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# wrote entry.png: 24009 bytes, 1024x1024
```

## License

MIT — see [LICENSE](LICENSE).
