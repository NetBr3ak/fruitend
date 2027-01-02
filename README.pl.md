# Fruitend

[English](README.md) | **Polski**

Strona, którą kroisz kciukiem. Przewijasz, a truskawka rozpada się na pół, kiwi rozkłada się w sześć plastrów, a ananas opada w krążkach. Potem palcem ścierasz jasny nalot z borówki. Na końcu kalendarz pokazuje, kiedy w Polsce dojrzewają truskawki i borówki.

[Otwórz Fruitend](https://netbr3ak.github.io/fruitend/pl/)

To czysty HTML, CSS i JavaScript, bez frameworka i bez budowania. Owoce kroi CSS, który śledzi przewijanie, więc zacznij od pliku `styles.css`, jeśli chcesz zobaczyć, jak to zrobić.

## Jak kroić

- Przewijaj, przesuń palcem po owocu albo naciśnij przycisk. „Cofnij” składa owoc z powrotem.
- Na klawiaturze Tab prowadzi do przycisków, a Enter lub spacja tnie, obraca albo ściera.
- W kalendarzu strzałki zmieniają miesiąc, Home wybiera styczeń, a End grudzień.
- Jeśli system prosi o mniej ruchu, owoce są od razu pokrojone.

## Zbiory

Kalendarz pokazuje typowy sezon zbiorów z gruntu w Polsce. Odmiana, pogoda i uprawa pod osłonami mogą przesunąć terminy.

- **Truskawki** z gruntu zwykle zbiera się od końca maja do końca lipca. [Ministerstwo Rolnictwa i Rozwoju Wsi, s. 26 pliku PDF](https://www.gov.pl/attachment/53e3ca2b-53be-43c2-b9aa-dccd36ba05cd#page=26)
- **Borówki wysokie** zbiera się od lipca do września. W sierpniu trwa pełnia sezonu. [Dolnośląski Ośrodek Doradztwa Rolniczego, s. 3](https://www.dodr.pl/sites/default/files/userfiles/contents/publikacje/129/borowka-2020.pdf#page=3)
- **Kiwi** z owłosioną skórką i **ananasy** są w kalendarzu owocami z importu przez cały rok. Dane o handlu z [Nową Zelandią, s. 4](https://www.gov.pl/attachment/6bd58147-65f9-409a-aeed-b1996c39857d#page=4) i [Kostaryką, s. 2](https://www.gov.pl/attachment/e8fb5b5a-98d3-4a23-927d-b1fcf5ba096b#page=2).

## Jak to działa

Wszystkie owoce i kalendarz są w HTML, więc stronę przeczytasz też bez skryptu. CSS przesuwa plastry podczas przewijania i roztapia litery czcionki zmiennej Climate Crisis na jej osi YEAR. `script.js` dodaje gesty, maskę borówki na płótnie i pokrętło kalendarza. `preferences.js` ustawia zapisany motyw, zanim strona się pokaże. Strona nie łączy się z żadnym innym serwerem.

## Jak uruchomić

```bash
git clone https://github.com/NetBr3ak/fruitend.git
cd fruitend
python3 -m http.server 8000
```

Potem otwórz http://localhost:8000/pl/.

## Jak sprawdzić

```bash
npm ci --prefix .github/checks --ignore-scripts
.github/checks/node_modules/.bin/playwright install chromium
node .github/checks/budget.cjs
node .github/checks/motion-labels.cjs
node .github/checks/season.cjs
node .github/checks/blade.cjs
node .github/checks/print-online.cjs
```

Sprawdzenia z `.github/checks/` uruchamiają się przy każdym wypchnięciu: waga strony, czytelność nazw podczas cięcia, kalendarz, wydruk i prawdziwe pociągnięcia w Chromium, Firefoksie i WebKicie. Wygląd opisuje [DESIGN.md](DESIGN.md).

## Źródła

Części wycięto z siedmiu zdjęć z Wikimedia Commons. Tła usunięto, kolory poprawiono,
a przekroje dopasowano do kształtu plastrów. Okrągły przekrój truskawki powstał ze zdjęcia jej
przekroju wzdłuż. Obie borówki to jedno zdjęcie: na jednej wosk jest zabarwiony na jasny błękit,
z drugiej jest usunięty. Pociągnięcie pędzla w `images/rub.avif` powstało na potrzeby
tego projektu.

| Pliki | Zdjęcie | Autor | Licencja |
|---|---|---|---|
| `images/strawberry-*` | [Strawberry on white background](https://commons.wikimedia.org/wiki/File:Strawberry_on_white_background.jpg) | Joselodos | CC0 1.0 |
| `images/strawberry-*`, `images/face-strawberry.avif` | [Strawberry sliced detailed](https://commons.wikimedia.org/wiki/File:Strawberry_sliced_detailed.jpg) | Paolo Neo | domena publiczna |
| `images/kiwi-*` | [Kiwi](https://commons.wikimedia.org/wiki/File:Kiwi.jpg) | Renee Comet, National Cancer Institute | domena publiczna |
| `images/kiwi-*`, `images/face-kiwi.avif` | [Kiwi-halbiert](https://commons.wikimedia.org/wiki/File:Kiwi-halbiert.jpg) | MartinThoma | CC0 1.0 |
| `images/pineapple-*` | [Pineapple on white table](https://commons.wikimedia.org/wiki/File:Pineapple_on_white_table.jpg) | Julien Pianetti | CC0 1.0 |
| `images/pineapple-*`, `images/face-pineapple.avif` | [Hand slicing a pineapple into rings on a cutting board in a kitchen](https://commons.wikimedia.org/wiki/File:Hand_slicing_a_pineapple_into_rings_on_a_cutting_board_in_a_kitchen.jpg) | Shixart1985 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| `images/blueberry-*` | [Blueberry Macro 2](https://commons.wikimedia.org/wiki/File:Blueberry_Macro_2.JPG) | Jakemaheu | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |

Kroje Climate Crisis i Rethink Sans są dostępne na licencji SIL Open Font License 1.1. Mniejsze kopie AVIF w `images/small/` mają tych samych autorów i te same licencje. Zobacz [fonts/OFL.txt](fonts/OFL.txt).

Sok przy cięciu rozciąga się w krople tak jak w [Gooey](https://github.com/Jakubantalik/Libraries.dev/tree/main/packages/liquid-gooey) (Jakub Antalik, MIT). Tu robią to dwa kroki filtra SVG, bez pakietu.

## Licencja

Kod jest na licencji MIT. Zobacz [LICENSE](LICENSE) (po angielsku). Obrazy i fonty mają licencje
podane w sekcji Źródła, więc `images/blueberry-*` są na licencji CC BY-SA 3.0.
