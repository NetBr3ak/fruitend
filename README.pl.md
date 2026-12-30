# Fruitend

Wersje językowe: [English](README.md) | **Polski**

Strona z czterema owocami, każdy na osobnym ekranie. Przewijanie kroi na plastry truskawkę, kiwi
i ananasa, a z borówki ściera wosk. Krojenie to animacja CSS sterowana przewijaniem. Strona nie
używa frameworka i nie wymaga kompilacji.

Adres strony: https://netbr3ak.github.io/fruitend/pl/

![Sześć plastrów kiwi na zieleni, nad przeciętym słowem Kiwi](images/preview.png)

## Jak to działa

- **Krojenie.** Truskawka, kiwi i ananas to po sześć obrazów wyciętych ze zdjęć. Złożone tworzą
  cały owoc. Rozsuwa je animacja CSS sterowana przewijaniem (`view-timeline`), więc nóż idzie za
  przewijaniem i nie potrzebuje JavaScriptu. Na wysokim ekranie owoc stoi, na szerokim leży. Nóż
  przecina też słowo: górna połowa to kopia w CSS, więc czytnik ekranu czyta słowo raz, a
  zaznaczyć można je w całości.
- **Wosk.** Borówka zostaje cała. Przewijanie ściera z niej jasny wosk pięcioma pociągnięciami,
  a wskaźnik ściera go tam, gdzie wskażesz.
- **Następny owoc.** Stoi już w półkolu swojego koloru. Półkole rośnie nad poprzednim owocem, aż
  wypełni okno. To samo półkole pokazuje miejsce na stronie, rysuje pliki i zmienia motyw.
- **Skórka.** Za owocem jeden shader WebGL2 rysuje skórkę w dużym zbliżeniu: pestki, włoski, łuski
  albo wosk. Skórka rozchyla się tam, gdzie nóż otwiera owoc, i reaguje na wskaźnik.
  Wokół zdań o truskawce leży płaskie pole, o 24 px większe z każdej strony, bez pestek.
- **Pliki.** Rozmiar każdego pliku zmierzyła twoja przeglądarka podczas tej wizyty. Pole każdego
  półkola odpowiada rozmiarowi.
- **Bez ruchu.** Gdy przeglądarka nie zna animacji sterowanych przewijaniem, ruch jest wyłączony
  przełącznikiem albo system go ogranicza, każdy owoc jest od razu pokrojony, a borówka bez wosku.
  Bez JavaScriptu lub WebGL2 skórka jest jednolitym kolorem.
- **Jasny i ciemny.** Najpierw decyduje system, a przełącznik ma pierwszeństwo. Oba przełączniki
  działają bez JavaScriptu, który tylko pamięta wybrany motyw i ruch. Jest jeden wyjątek: gdy
  system ogranicza ruch, a JavaScript jest wyłączony, nic nie może włączyć ruchu, więc jego
  przełącznik znika.

Strona nie wysyła zapytań do innych serwerów.

### Dlaczego skrypt tak robi

W `script.js` nie ma komentarzy, bo strona z arkuszem stylów i skryptem ma limit 11 KiB po
kompresji gzip. Powody są zapisane tutaj.

- Zapisane wybory zaczynają się od `fruitend:`, bo inne prace mają ten sam adres źródłowy.
- Zaznaczony przełącznik motywu oznacza odwrotność ustawienia systemu.
- Suma obrazów i fontów znika, gdy któryś rozmiar wynosi 0, co Safari zgłasza dla części plików.
- Rzędy pestek truskawki obiegają czubek daleko po lewej.
- Borówka jest obrócona o 14 stopni, więc ślady wskaźnika są obracane z powrotem.
- Skórka i kolor należą do następnego owocu, gdy jego półkole jest pełne. Znacznik z boku zmienia się
  wcześniej, gdy brzeg półkola mija środek okna, a pasek staje się kryjący, gdy dotrze do niego brzeg
  ciemnego końca.
- Nowy kolor wchodzi płaski.
- Pierwsza klatka kompiluje shader, więc koszt mierzony jest na drugiej.
- Przełącznik ruchu zmienia wysokość strony, więc skrypt trzyma owoc na miejscu.
- Podczas zmiany motywu strona jest jednym obrazem i naciśnięcie trafia w jej korzeń, więc skrypt
  przekazuje je do kontrolki pod wskaźnikiem.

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

- `budget.cjs` pilnuje, żeby każda strona razem z CSS i JavaScriptem miała najwyżej 11 KiB po
  kompresji gzip. Nie potrzebuje przeglądarki.
- `motion-labels.cjs` sprawdza nazwy i stany obu przełączników, z JavaScriptem i bez niego.
- `season.cjs` otwiera obie wersje językowe w obu motywach i w pięciu rozmiarach okna. Mierzy
  kontrast tekstu na obu kolorach każdego owocu, sprawdza w trzech momentach krojenia, czy plaster
  nie zasłania tekstu, i używa obu przełączników z klawiatury.
- `blade.cjs` sprawdza przecięte słowo, półkole między owocami, wosk, ostatni ekran i drugie
  naciśnięcie podczas zmiany motywu.
- `print-online.cjs` sprawdza, czy zdjęcia wracają razem z siecią, czy drukują się cztery owoce i źródła
  zdjęć oraz czy suma plików znika, gdy któryś rozmiar jest nieznany.

## Pliki

```
fruitend/
├── .github/            # Testy w przeglądarce i CI
├── fonts/              # Archivo, okrojone do znaków i szerokości ze strony, oraz OFL.txt
├── images/             # Części trzech owoców, borówka z woskiem i bez, obraz podglądu
├── pl/index.html       # Strona po polsku
├── index.html          # Strona po angielsku
├── styles.css          # Kolory, układ i krojenie
├── script.js           # Skórka, rozmiary plików i pamięć przełączników
└── favicon.svg
```

## Źródła

Części wycięto z siedmiu zdjęć z Wikimedia Commons. Tła usunięto, kolory poprawiono,
a przekroje dopasowano do kształtu plastrów. Okrągły przekrój truskawki powstał ze zdjęcia jej
przekroju wzdłuż. Obie borówki to jedno zdjęcie: na jednej wosk jest zabarwiony na jasny błękit,
z drugiej jest usunięty. Pociągnięcie pędzla w `images/rub.avif` powstało na potrzeby
tego projektu.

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
