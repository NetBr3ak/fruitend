# Fruitend

Czytaj w: [English](README.md) | **Polski**

Cztery owoce, każdy na osobnym ekranie, w jednym kolorze od brzegu do brzegu. Przewijanie kroi
owoc: cały, połówki, plastry.

Strona na żywo: https://netbr3ak.github.io/fruitend/pl/

![Sześć plastrów kiwi na zielonej stronie, nad słowem Kiwi](images/preview.png)

## Jak to działa

- **Krojenie.** Każdy owoc to sześć obrazów wyciętych ze zdjęć. Złożone tworzą cały owoc. Rozsuwa
  je animacja CSS sterowana przewijaniem (`view-timeline`), więc nóż idzie za przewijaniem i nie
  potrzebuje JavaScriptu. Na wysokim ekranie owoc stoi, na szerokim leży.
- **Następny owoc.** Jego kolor wschodzi jako pół koła i wypycha poprzedni owoc. To samo pół koła
  pokazuje miejsce na stronie, rysuje pliki i zmienia motyw.
- **Skórka.** Za plastrami jeden shader WebGL2 rysuje skórkę owocu w dużym zbliżeniu: pestki,
  włoski, łuski albo wosk. Skórka rozchyla się tam, gdzie nóż otwiera owoc, i reaguje na wskaźnik.
  Na ostatnim ekranie wskaźnik ściera wosk z borówki.
- **Pliki.** Rozmiar i czas ładowania każdego pliku zmierzyła twoja przeglądarka podczas tej
  wizyty. Pole każdego półkola odpowiada rozmiarowi.
- **Bez ruchu.** Gdy przeglądarka nie zna animacji sterowanych przewijaniem, ruch jest wyłączony
  przełącznikiem albo system go ogranicza, każdy owoc jest od razu pokrojony. Bez JavaScriptu lub
  WebGL2 skórka jest jednolitym kolorem.
- **Jasny i ciemny.** Najpierw decyduje system, a przełącznik ma pierwszeństwo. Oba przełączniki
  działają bez JavaScriptu, który tylko pamięta wybór.

Nie ma frameworka, kompilacji ani zapytań do innego serwera.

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
node .github/checks/season.cjs
```

Test otwiera obie wersje językowe w obu motywach i w pięciu rozmiarach okna. Mierzy kontrast
tekstu na obu kolorach każdego owocu, sprawdza w trzech momentach krojenia, czy plaster nie
zasłania tekstu, i używa obu przełączników z klawiatury.

## Pliki

```
fruitend/
├── .github/            # Testy w przeglądarce i CI
├── fonts/              # Archivo, okrojone do znaków i szerokości ze strony, oraz OFL.txt
├── images/             # Cztery owoce po sześć części i obraz podglądu powyżej
├── pl/index.html       # Strona po polsku
├── index.html          # Strona po angielsku
├── styles.css          # Kolory, układ i krojenie
├── script.js           # Skórka, rozmiary plików i pamięć przełączników
└── favicon.svg
```

## Źródła

Części powstały z siedmiu zdjęć z Wikimedia Commons. Usunęliśmy tła, poprawiliśmy kolory
i dopasowaliśmy przekroje do kształtu plastrów. Okrągły przekrój truskawki powstał ze zdjęcia jej
przekroju wzdłuż. Wnętrze borówki jest narysowane.

| Pliki | Zdjęcie | Autor | Licencja |
|---|---|---|---|
| `images/strawberry-*` | [Strawberry on white background](https://commons.wikimedia.org/wiki/File:Strawberry_on_white_background.jpg) | Joselodos | CC0 1.0 |
| `images/strawberry-*` | [Strawberry sliced detailed](https://commons.wikimedia.org/wiki/File:Strawberry_sliced_detailed.jpg) | Paolo Neo | domena publiczna |
| `images/kiwi-*` | [Kiwi](https://commons.wikimedia.org/wiki/File:Kiwi.jpg) | Renee Comet, National Cancer Institute | domena publiczna |
| `images/kiwi-*` | [Kiwi-halbiert](https://commons.wikimedia.org/wiki/File:Kiwi-halbiert.jpg) | MartinThoma | CC0 1.0 |
| `images/pineapple-*` | [Pineapple on white table](https://commons.wikimedia.org/wiki/File:Pineapple_on_white_table.jpg) | Julien Pianetti | CC0 1.0 |
| `images/pineapple-*` | [Hand slicing a pineapple into rings on a cutting board in a kitchen](https://commons.wikimedia.org/wiki/File:Hand_slicing_a_pineapple_into_rings_on_a_cutting_board_in_a_kitchen.jpg) | Shixart1985 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| `images/blueberry-*` | [Blueberry Macro 2](https://commons.wikimedia.org/wiki/File:Blueberry_Macro_2.JPG) | Jakemaheu | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |

Font to Archivo na licencji SIL Open Font License. Zobacz [fonts/OFL.txt](fonts/OFL.txt).

## Licencja

Kod jest na licencji MIT. Zobacz [LICENSE](LICENSE) (po angielsku). Obrazy i font mają licencje
podane w sekcji Źródła, więc `images/blueberry-*` są na licencji CC BY-SA 3.0.
