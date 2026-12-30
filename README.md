# Fruitend

Read this in: **English** | [Polski](README.pl.md)

A web page with four fruits, one on each screen. Scrolling cuts a strawberry, a kiwi and a
pineapple into slices and rubs the wax off a blueberry. The cut is a CSS scroll-driven
animation. The page has no framework and no build step.

Live page: https://netbr3ak.github.io/fruitend/

![Six slices of a kiwi on green, above the word Kiwi cut in two](images/preview.png)

## How it works

- **The cut.** The strawberry, the kiwi and the pineapple are six pictures each, cut from
  photographs. Closed, they are the whole fruit. A CSS scroll-driven animation (`view-timeline`)
  moves them apart, so the cut follows the scroll and needs no JavaScript. On a tall screen the
  fruit stands, on a wide one it lies. The knife cuts the word too: the upper half is a copy in
  CSS, so a screen reader reads the word once and you can select all of it.
- **The wax.** The blueberry stays whole. The scroll rubs the pale wax off it in five strokes, and
  the pointer rubs it off where you point.
- **The next fruit.** It already stands inside a half disc of its own colour. The half disc grows
  over the last fruit until it fills the window. The same half disc marks the place on the page,
  draws the files and changes the theme.
- **The skin.** Behind the fruit one WebGL2 shader draws the skin in macro: seeds, hair, scales or
  wax. It parts where the knife opens the fruit and answers to the pointer.
  Around the words about the strawberry lies a flat box, 24 px wider on every side, without seeds.
- **The files.** The size of each file is what your browser measured on this visit. The area of
  each half disc follows the size.
- **Still.** Without scroll-driven animation, with the motion switch off, or with reduced motion in
  the system, every fruit is already sliced and the blueberry is bare. Without JavaScript or WebGL2
  the skin is a flat colour.
- **Light and dark.** The system decides first, the switch wins. Both switches work without
  JavaScript, which only remembers the chosen theme and motion. One exception: when the system asks
  for reduced motion and JavaScript is off, nothing can start the motion, so its switch is hidden.

The page sends no request to another server.

### Why the script does it

`script.js` carries no comments, because the page with its style sheet and script has a budget of
11 KiB after gzip. The reasons stand here.

- The stored choices start with `fruitend:`, because other works share this origin.
- A checked theme switch means the opposite of the system.
- The sum of the images and fonts stays hidden when a size is 0, which Safari reports for some files.
- The rows of strawberry seeds turn around a tip far to the left.
- The blueberry is turned by 14 degrees, so the pointer marks are turned back.
- The skin and the colour belong to the next fruit once its half disc is full. The marker at the side
  changes earlier, when the edge of the half disc crosses the middle of the window, and the bar turns
  opaque when the edge of the dark end reaches it.
- A new colour comes in flat.
- The first frame compiles the shader, so the cost is measured on the second.
- The motion switch changes the height of the page, so the script keeps the fruit in place.
- During a change of theme the page is one picture and a press lands on the root, so the script hands it
  to the control under the pointer.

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

- `budget.cjs` holds each page with its CSS and JavaScript to 11 KiB after gzip. It needs no browser.
- `motion-labels.cjs` checks the names and states of both switches, with and without JavaScript.
- `season.cjs` opens both languages in both themes at five window sizes. It measures the text contrast
  on both colours of every fruit, looks for a slice over the text at three steps of the cut, and
  tries both switches with the keyboard.
- `blade.cjs` checks the cut word, the half disc between two fruits, the wax, the last screen and a
  second press during the change of theme.
- `print-online.cjs` checks that lost pictures return with the network, that four fruits and the credits
  print, and that the sum of the files stays hidden when a size is unknown.

## Files

```
fruitend/
├── .github/            # Browser checks and CI
├── fonts/              # Archivo, cut to the characters and widths of the page, and OFL.txt
├── images/             # The pieces of three fruits, the blueberry with and without wax, the preview
├── pl/index.html       # The page in Polish
├── index.html          # The page in English
├── styles.css          # Colours, layout and the cut
├── script.js           # The skin, the file sizes and the memory of the switches
└── favicon.svg
```

## Credits

The pieces are cut from seven photographs from Wikimedia Commons. The backgrounds are gone, the
colours are adjusted, and the cut faces are fitted to the shape of each slice. The round section
of the strawberry is built from a photograph of its long section. The two blueberries are one
photograph: the wax is coloured pale blue on one and removed from the other. The brush stroke in
`images/rub.avif` was made for this project.

| Files | Photograph | Author | Licence |
|---|---|---|---|
| `images/strawberry-*` | [Strawberry on white background](https://commons.wikimedia.org/wiki/File:Strawberry_on_white_background.jpg) | Joselodos | CC0 1.0 |
| `images/strawberry-*` | [Strawberry sliced detailed](https://commons.wikimedia.org/wiki/File:Strawberry_sliced_detailed.jpg) | Paolo Neo | Public domain |
| `images/kiwi-*` | [Kiwi](https://commons.wikimedia.org/wiki/File:Kiwi.jpg) | Renee Comet, National Cancer Institute | Public domain |
| `images/kiwi-*` | [Kiwi-halbiert](https://commons.wikimedia.org/wiki/File:Kiwi-halbiert.jpg) | MartinThoma | CC0 1.0 |
| `images/pineapple-*` | [Pineapple on white table](https://commons.wikimedia.org/wiki/File:Pineapple_on_white_table.jpg) | Julien Pianetti | CC0 1.0 |
| `images/pineapple-*` | [Hand slicing a pineapple into rings on a cutting board in a kitchen](https://commons.wikimedia.org/wiki/File:Hand_slicing_a_pineapple_into_rings_on_a_cutting_board_in_a_kitchen.jpg) | Shixart1985 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| `images/blueberry-*` | [Blueberry Macro 2](https://commons.wikimedia.org/wiki/File:Blueberry_Macro_2.JPG) | Jakemaheu | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |

The font is Archivo, under the SIL Open Font License. See [fonts/OFL.txt](fonts/OFL.txt).

## Licence

The code is under the MIT License. See [LICENSE](LICENSE). The pictures and the font keep the
licences listed in Credits, so `images/blueberry-*` are under CC BY-SA 3.0.
