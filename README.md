# Fruitend

**English** | [Polski](README.pl.md)

[Open Fruitend](https://netbr3ak.github.io/fruitend/). Scroll, press a fruit or swipe across it. The strawberry splits in two, six kiwi slices fan apart and pineapple rings drop into a stack. Flip the kiwi to see its cut side. Rub the bloom off the blueberry.

Tab to a button and press Enter or Space to cut, flip or rub in five strokes. When motion is off, each scene starts in its finished state. Choose Reset to put the fruit back together. In the calendar, the arrow keys change month. Home and End take you to January and December.

## Harvest

The dial shows typical Polish outdoor harvests. Weather, cultivar and growing under cover can shift the dates. Import records cover fruit types. The origins of the photographed specimens are unknown.

- **Strawberries** are usually picked in the field from late May through July. [Polish Ministry of Agriculture and Rural Development, PDF p. 26](https://www.gov.pl/attachment/53e3ca2b-53be-43c2-b9aa-dccd36ba05cd#page=26)
- **Highbush blueberries** are picked from July through September. August is peak season. [Dolnośląski Ośrodek Doradztwa Rolniczego, p. 3](https://www.dodr.pl/sites/default/files/userfiles/contents/publikacje/129/borowka-2020.pdf#page=3)
- The dial treats **fuzzy kiwifruit** and **pineapples** as imports year-round. Poland records imports from [New Zealand, p. 4](https://www.gov.pl/attachment/6bd58147-65f9-409a-aeed-b1996c39857d#page=4) and [Costa Rica, p. 2](https://www.gov.pl/attachment/e8fb5b5a-98d3-4a23-927d-b1fcf5ba096b#page=2).

## How it works

The HTML contains all four fruits and a static harvest calendar. CSS view timelines control the slices and the YEAR axis of Climate Crisis. A tiny preferences.js restores the palette before paint. The deferred script.js handles gestures, the canvas mask and the dial. Full-size photographs replace small copies only after decoding. There is no build step or external runtime service.

## Run it

```bash
git clone https://github.com/NetBr3ak/fruitend.git
cd fruitend
python3 -m http.server 8000
```

Then open http://localhost:8000/.

## Check it

```bash
npm ci --prefix .github/checks --ignore-scripts
.github/checks/node_modules/.bin/playwright install chromium
node .github/checks/budget.cjs
node .github/checks/motion-labels.cjs
node .github/checks/season.cjs
node .github/checks/blade.cjs
node .github/checks/print-online.cjs
```

The checks in `.github/checks/` run on every push: page weight, names that stay readable while they are cut, the calendar, print, and real strokes in Chromium, Firefox and WebKit. The design is described in [DESIGN.md](DESIGN.md).

## Credits

The pieces are cut from seven photographs from Wikimedia Commons. The backgrounds are gone, the
colours are adjusted, and the cut faces are fitted to the shape of each slice. The round section
of the strawberry is built from a photograph of its long section. The two blueberries are one
photograph: the wax is coloured pale blue on one and removed from the other. The brush stroke in
`images/rub.avif` was made for this project.

| Files | Photograph | Author | Licence |
|---|---|---|---|
| `images/strawberry-*` | [Strawberry on white background](https://commons.wikimedia.org/wiki/File:Strawberry_on_white_background.jpg) | Joselodos | CC0 1.0 |
| `images/strawberry-*`, `images/face-strawberry.avif` | [Strawberry sliced detailed](https://commons.wikimedia.org/wiki/File:Strawberry_sliced_detailed.jpg) | Paolo Neo | Public domain |
| `images/kiwi-*` | [Kiwi](https://commons.wikimedia.org/wiki/File:Kiwi.jpg) | Renee Comet, National Cancer Institute | Public domain |
| `images/kiwi-*`, `images/face-kiwi.avif` | [Kiwi-halbiert](https://commons.wikimedia.org/wiki/File:Kiwi-halbiert.jpg) | MartinThoma | CC0 1.0 |
| `images/pineapple-*` | [Pineapple on white table](https://commons.wikimedia.org/wiki/File:Pineapple_on_white_table.jpg) | Julien Pianetti | CC0 1.0 |
| `images/pineapple-*`, `images/face-pineapple.avif` | [Hand slicing a pineapple into rings on a cutting board in a kitchen](https://commons.wikimedia.org/wiki/File:Hand_slicing_a_pineapple_into_rings_on_a_cutting_board_in_a_kitchen.jpg) | Shixart1985 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| `images/blueberry-*` | [Blueberry Macro 2](https://commons.wikimedia.org/wiki/File:Blueberry_Macro_2.JPG) | Jakemaheu | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |

Climate Crisis and Rethink Sans use the SIL Open Font License 1.1. The smaller AVIF copies in `images/small/` keep the same credits and licences. See [fonts/OFL.txt](fonts/OFL.txt).

## Licence

The code is under the MIT License. See [LICENSE](LICENSE). The pictures and the fonts keep the
licences listed in Credits, so `images/blueberry-*` are under CC BY-SA 3.0.
