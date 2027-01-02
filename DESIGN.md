# Fruitend

A cut carries from a piece of fruit into its name. Each screen is a fruit poster. The photo, a word and a produce sticker are the three layers. The controls along the top inherit the active fruit’s ground. Each fruit in the navigation has a drawn outline and a name for assistive technology.

## Composition

Climate Crisis sets the fruit names, brand and headings. Rethink Sans sets the controls, calendar and credits. Both subsets include Polish letters. The display fallback uses Arial Bold at 153%, based on measured fruit name widths. The text fallback uses Arial at 103%, with ascent and descent adjusted to the 992 and 310 unit Rethink metrics.

| Fruit | Light OKLCH | Dark OKLCH | Gesture |
| --- | --- | --- | --- |
| Strawberry | .793 .13 355 | .293 .11 2 | Two halves squash and part |
| Kiwi | .819 .17 119 | .289 .074 129 | Six slices turn through a 52° fan |
| Pineapple | .821 .149 75 | .325 .074 64 | Rings fall in order and settle in a stack |
| Blueberry | .666 .13 282 | .284 .12 281 | A continuous stroke removes the bloom |

Keep the photo clear of the word. On tall screens the first three fruits turn upright. The wave belongs to the incoming fruit and stays outside the sticky artwork. The bar is two rows on narrow portrait screens. The ink is plum in light mode and nearly white in dark mode. Only raised photos and stickers cast tinted shadows.

## Interaction

The static layout contains the finished pieces. A CSS view timeline supplies a normalised cut value for 35 small viewport height units of travel. The first strawberry starts partly open. The name starts whole at YEAR 1979 and stays legible at 2011 through the overshoot. It melts towards 2050 as the poster leaves. The visible upper half of the name is generated content with an empty alternative. The letters have one selectable source.

A press takes 700 ms and starts from the current frame. The board accepts a drag from beside the fruit. The script samples one row of alpha along the blade through the rotated photograph. Where the line meets the fruit, the two halves part along its normal over 450 ms. The exposed face spans the chord. The name splits with it, limiting the slope to keep the cut inside the letters. The footer repeats the last fruit and the angle from the button or swipe.

The kiwi closes before its 450 ms flip. Each 480 px cut face comes from the interior of slice 2 and loads on demand. If the kiwi face fails to load, the fruit returns to its slices and the sticker offers Retry. A blueberry shows one brush stroke on scroll. A soft canvas mask follows the pointer, and the button gives five overlapping strokes. Vertical gestures scroll the page.

The dial has twelve positions, 30° apart, with limited travel beyond January and December. Each label uses a flat projection of the wheel. The photographs share its angle and regain colour as they enter the harvest season. The wheel follows the pointer, estimates velocity and settles on release. A new drag takes over where the wheel is. The chevrons, keyboard and neighbouring labels offer single steps. The sun angle and ground hue change with the month. See the [harvest sources](README.md#harvest).

The motion checkbox overrides the system. With motion off, Reset restores a whole fruit and the next action cuts it instantly. The theme is applied before paint. Neither setting requires writable storage. Without script, the photographs, cut lettering, CSS scroll effects in supporting browsers, harvest ranges, language links, theme, credits and source remain available.

## Verification

Run the new [interaction check](.github/checks/fruit-interactions.js) on each page. Check a full-page still before scrolling, a swipe across the berry, the kiwi reverse, keyboard focus in the credits and the dial at both limits. Confirm that the small AVIFs remain visible when an original fails to load.

The current delivery budgets are 17 KiB of compressed HTML, CSS and JavaScript per language and 350 KB for the whole first view.
