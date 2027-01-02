# Fruitend

**English** | [Polski](README.pl.md)

A page you slice with your thumb. Scroll, and a strawberry splits in two, a kiwi fans out into six slices and a pineapple drops into rings. Then rub the pale bloom off a blueberry with your finger. At the end, a calendar shows when strawberries and blueberries ripen in Poland.

[Open Fruitend](https://netbr3ak.github.io/fruitend/)

It is plain HTML, CSS and JavaScript, with no framework and no build step. CSS scroll timelines do the slicing, so open `styles.css` first if you want to see how.

## Ways to cut

- Scroll, swipe across the fruit or press its button. Undo puts the fruit back together.
- With a keyboard, Tab reaches each button and Enter or Space cuts, flips or rubs.
- In the calendar the arrow keys change the month, and Home and End go to January and December.
- When your system asks for less motion, every fruit is already cut.

## Harvest

The dial shows typical outdoor harvests in Poland. Weather, variety and growing under cover can shift the dates.

- **Strawberries** are usually picked in the field from late May through July. [Polish Ministry of Agriculture and Rural Development, PDF p. 26](https://www.gov.pl/attachment/53e3ca2b-53be-43c2-b9aa-dccd36ba05cd#page=26)
- **Highbush blueberries** are picked from July through September. August is peak season. [Dolnośląski Ośrodek Doradztwa Rolniczego, p. 3](https://www.dodr.pl/sites/default/files/userfiles/contents/publikacje/129/borowka-2020.pdf#page=3)
- The dial treats **fuzzy kiwifruit** and **pineapples** as imports year-round. Poland records imports from [New Zealand, p. 4](https://www.gov.pl/attachment/6bd58147-65f9-409a-aeed-b1996c39857d#page=4) and [Costa Rica, p. 2](https://www.gov.pl/attachment/e8fb5b5a-98d3-4a23-927d-b1fcf5ba096b#page=2).

## How it works

The HTML holds all four fruits and the calendar, so the page reads without a script. CSS view timelines move the slices and melt the letters of Climate Crisis, a variable font, along its YEAR axis. `script.js` adds the gestures, the canvas mask of the blueberry and the dial. `preferences.js` sets the saved theme before the first paint. The page asks no other server for anything.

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

The juice of a cut pulls out into drops the way [Gooey](https://github.com/Jakubantalik/Libraries.dev/tree/main/packages/liquid-gooey) does it (Jakub Antalik, MIT), written here with two SVG filter steps and no package.

## Licence

The code is under the MIT License. See [LICENSE](LICENSE). The pictures and the fonts keep the
licences listed in Credits, so `images/blueberry-*` are under CC BY-SA 3.0.
