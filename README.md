# Fruitend

Read this in: **English** | [Polski](README.pl.md)

Four fruits, one on each screen, one colour from edge to edge. Scrolling cuts the fruit: whole,
half, slices.

Live page: https://netbr3ak.github.io/fruitend/

![Six slices of a kiwi on a green page, above the word Kiwi](images/preview.png)

## How it works

- **The cut.** Every fruit is six pictures cut from photographs. Closed, they are the whole fruit.
  A CSS scroll-driven animation (`view-timeline`) moves them apart, so the cut follows the scroll
  and needs no JavaScript. On a tall screen the fruit stands, on a wide one it lies.
- **The next fruit.** Its colour rises as half a disc and pushes the last fruit out. The same
  half disc marks the place on the page, draws the files and changes the theme.
- **The skin.** Behind the slices one WebGL2 shader draws the skin of the fruit in macro: seeds,
  hair, scales or wax. It parts where the knife opens the fruit and answers to the pointer. On the
  last screen the pointer rubs the wax off the blueberry.
- **The files.** The size and load time of each file are what your browser measured on this visit.
  The area of each half disc follows the size.
- **Still.** Without scroll-driven animation, with the motion switch off, or with reduced motion in
  the system, every fruit is already sliced. Without JavaScript or WebGL2 the skin is a flat colour.
- **Light and dark.** The system decides first, the switch wins. Both switches work without
  JavaScript, which only remembers them.

There is no framework, no build step and no request to another server.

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
node .github/checks/season.cjs
```

The check opens both languages in both themes at five window sizes. It measures the text contrast
on both colours of every fruit, looks for a slice over the text at three steps of the cut, and
tries both switches with the keyboard.

## Files

```
fruitend/
├── .github/            # Browser checks and CI
├── fonts/              # Archivo, cut to the characters and widths of the page, and OFL.txt
├── images/             # Four fruits in six pieces each, and the preview above
├── pl/index.html       # The page in Polish
├── index.html          # The page
├── styles.css          # Colours, layout and the cut
├── script.js           # The skin, the file sizes and the memory of the switches
└── favicon.svg
```

## Credits

We cut seven photographs from Wikimedia Commons into the pieces. The backgrounds are gone, the
colours are adjusted, and the cut faces are fitted to the shape of each slice. The round section
of the strawberry is built from a photograph of its long section. The inside of the blueberry is
drawn.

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

## License

The code is under the MIT License. See [LICENSE](LICENSE). The pictures and the font keep the
licences listed in Credits, so `images/blueberry-*` are under CC BY-SA 3.0.
