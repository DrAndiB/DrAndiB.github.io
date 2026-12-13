\version "2.24.0"

#(set-default-paper-size "a3")
#(set-global-staff-size 15)

\paper {
  top-margin = 12\mm
  bottom-margin = 12\mm
  left-margin = 14\mm
  right-margin = 12\mm
  ragged-last = ##f
  ragged-last-bottom = ##t
  system-system-spacing.basic-distance = #24
  system-system-spacing.padding = #7
  print-page-number = ##t
  tagline = \markup \italic "Bitte leise umblättern."
}

flMusic = {
  R1 | % 1
  R1 | % 2
  R1 | % 3
  R1 | % 4
  R1 | % 5
  R1 | % 6
  a''4\pp a'' g'' g'' | % 7
  fis''4 fis'' e'' e'' | % 8
  a''4 a'' g'' g'' | % 9
  fis''4 fis'' e''2 | % 10
  R1 | % 11
  R1 | % 12
  R1 | % 13
  R1 | % 14
  R1 | % 15
  R1 | % 16
  R1 | % 17
  R1 | % 18
  R1 | % 19
  R1 | % 20
  R1 | % 21
  R1 | % 22
  R1 | % 23
  R1 | % 24
  R1 | % 25
  R1 | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  R1 | % 31
  R1 | % 32
  R1 | % 33
  R1 | % 34
}

obMusic = {
  R1 | % 1
  R1 | % 2
  R1 | % 3
  R1 | % 4
  R1 | % 5
  R1 | % 6
  R1 | % 7
  R1 | % 8
  R1 | % 9
  R1 | % 10
  fis''2(\pp e''4) e'' | % 11
  d''1 | % 12
  R1 | % 13
  R1 | % 14
  R1 | % 15
  R1 | % 16
  R1 | % 17
  R1 | % 18
  R1 | % 19
  R1 | % 20
  R1 | % 21
  R1 | % 22
  R1 | % 23
  R1 | % 24
  R1 | % 25
  R1 | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  R1 | % 31
  R1 | % 32
  R1 | % 33
  R1 | % 34
}

ehMusic = {
  R1 | % 1
  R1 | % 2
  R1 | % 3
  R1 | % 4
  R1 | % 5
  R1 | % 6
  R1 | % 7
  R1 | % 8
  R1 | % 9
  R1 | % 10
  R1 | % 11
  R1 | % 12
  d'2\p^\markup{\italic "1. Stimme"} cis'4 cis' | % 13
  b2 r4 b4 | % 14
  d'4 d' cis' cis' | % 15
  b2 r4 cis'4 | % 16
  fis'4 fis' e' e' | % 17
  d'4 d' cis' cis' | % 18
  fis'4 fis' e' e' | % 19
  d'4 d' cis'2 | % 20
  R1 | % 21
  R1 | % 22
  R1 | % 23
  R1 | % 24
  R1 | % 25
  R1 | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  R1 | % 31
  R1 | % 32
  R1 | % 33
  R1 | % 34
}

clMusic = {
  R1 | % 1
  R1 | % 2
  R1 | % 3
  R1 | % 4
  R1 | % 5
  R1 | % 6
  R1 | % 7
  R1 | % 8
  R1 | % 9
  R1 | % 10
  R1 | % 11
  R1 | % 12
  R1 | % 13
  R1 | % 14
  d'2\p^\markup{\italic "2. Stimme"} cis'4 cis' | % 15
  b2 r2 | % 16
  d'4 d' cis' cis' | % 17
  b2 r4 cis'4 | % 18
  fis'4 fis' e' e' | % 19
  d'4 d' cis'2 | % 20
  R1 | % 21
  R1 | % 22
  R1 | % 23
  R1 | % 24
  R1 | % 25
  R1 | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  R1 | % 31
  R1 | % 32
  R1 | % 33
  R1 | % 34
}

fgMusic = {
  R1 | % 1
  R1 | % 2
  R1 | % 3
  R1 | % 4
  R1 | % 5
  R1 | % 6
  R1 | % 7
  R1 | % 8
  R1 | % 9
  R1 | % 10
  R1 | % 11
  R1 | % 12
  R1 | % 13
  R1 | % 14
  R1 | % 15
  R1 | % 16
  d2\p^\markup{\italic "3. Stimme; eine vierte tritt nicht mehr ein"} cis4 cis | % 17
  b,2 r2 | % 18
  d4 d cis cis | % 19
  b,2 r2 | % 20
  R1 | % 21
  R1 | % 22
  R1 | % 23
  R1 | % 24
  R1 | % 25
  R1 | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  R1 | % 31
  R1 | % 32
  R1 | % 33
  R1 | % 34
}

hnAMusic = {
  R1 | % 1
  R1 | % 2
  R1 | % 3
  R1 | % 4
  R1 | % 5
  R1 | % 6
  <fis a>2\pp <g b>2 | % 7
  <fis a>2 <e g>2 | % 8
  <fis a>2 <g b>2 | % 9
  <fis a>2 <e g>2 | % 10
  R1 | % 11
  R1 | % 12
  R1 | % 13
  R1 | % 14
  R1 | % 15
  R1 | % 16
  R1 | % 17
  R1 | % 18
  R1 | % 19
  r2 <ais cis'>2\pp | % 20
  R1 | % 21
  R1 | % 22
  R1 | % 23
  R1 | % 24
  R1 | % 25
  R1 | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  R1 | % 31
  R1 | % 32
  R1 | % 33
  R1 | % 34
}

hnFMusic = {
  R1 | % 1
  R1 | % 2
  R1 | % 3
  R1 | % 4
  R1 | % 5
  R1 | % 6
  R1 | % 7
  R1 | % 8
  R1 | % 9
  R1 | % 10
  R1 | % 11
  R1 | % 12
  R1 | % 13
  R1 | % 14
  R1 | % 15
  R1 | % 16
  R1 | % 17
  R1 | % 18
  R1 | % 19
  R1 | % 20
  b2\pp^\markup{\italic "in sehr weiter Entfernung aufgestellt"} a4 a | % 21
  g2. g4 | % 22
  b4 b a a | % 23
  g2. a4 | % 24
  d'4 d' c' c' | % 25
  b4 b a2 | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  R1 | % 31
  R1 | % 32
  R1 | % 33
  R1 | % 34
}

posMusic = {
  R1 | % 1
  R1 | % 2
  R1 | % 3
  R1 | % 4
  R1 | % 5
  R1 | % 6
  R1 | % 7
  R1 | % 8
  R1 | % 9
  R1 | % 10
  R1 | % 11
  R1 | % 12
  R1 | % 13
  R1 | % 14
  R1 | % 15
  R1 | % 16
  R1 | % 17
  R1 | % 18
  R1 | % 19
  R1 | % 20
  R1 | % 21
  R1 | % 22
  R1 | % 23
  R1 | % 24
  R1 | % 25
  R1 | % 26
  <b, e g>1\ppp | % 27
  <c e a>2 <b, e g>2 | % 28
  <b, e g>2 <b, dis fis>2 | % 29
  <b, e g>1 | % 30
  R1 | % 31
  R1 | % 32
  R1 | % 33
  R1 | % 34
}

timpMusic = {
  R1 | % 1
  R1 | % 2
  R1 | % 3
  R1 | % 4
  R1 | % 5
  R1 | % 6
  R1 | % 7
  R1 | % 8
  R1 | % 9
  R1 | % 10
  R1 | % 11
  R1 | % 12
  b,4\pp fis, b, fis, | % 13
  b,4 fis, b, fis, | % 14
  b,4 fis, b, fis, | % 15
  b,4 fis, b, fis, | % 16
  b,4 fis, b, fis, | % 17
  b,4 fis, b, fis, | % 18
  b,4 fis, b, fis, | % 19
  b,4 fis, b, fis, | % 20
  R1 | % 21
  R1 | % 22
  R1 | % 23
  R1 | % 24
  R1 | % 25
  R1 | % 26
  e,8\ppp^\markup{\italic "wie ein Herzschlag"} e, r4 r2 | % 27
  e,8 e, r4 r2 | % 28
  e,8 e, r4 r2 | % 29
  e,8 e, r4 r2 | % 30
  R1 | % 31
  R1 | % 32
  R1 | % 33
  R1 | % 34
}

herdMusic = {
  R1 | % 1
  r4\pp^\markup{\italic "in der Ferne, unregelmäßig: der Vater hütet die Schafe"} g'''8 r r e'''16 g''' r4 | % 2
  R1 | % 3
  e'''8 r4 g'''16 e''' r4 r8 g''' | % 4
  R1 | % 5
  r8 e''' r4 r2 | % 6
  R1 | % 7
  R1 | % 8
  R1 | % 9
  R1 | % 10
  R1 | % 11
  g'''16 e''' r8 r4 r8 e''' r4 | % 12
  R1 | % 13
  R1 | % 14
  R1 | % 15
  R1 | % 16
  R1 | % 17
  R1 | % 18
  R1 | % 19
  R1 | % 20
  e'''8\pp r4 g'''16 e''' r4 r8 g''' | % 21
  r4 g'''8 r r e'''16 g''' r4 | % 22
  g'''16 e''' r8 r4 r8 e''' r4 | % 23
  r8 e''' r4 r2 | % 24
  r4 g'''8 r r e'''16 g''' r4 | % 25
  e'''8 r4 g'''16 e''' r4 r8 g''' | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  R1 | % 31
  R1 | % 32
  r2 r4 e'''8\ppp r | % 33
  R1 | % 34
}

celMusic = {
  R1 | % 1
  R1 | % 2
  R1 | % 3
  R1 | % 4
  R1 | % 5
  R1 | % 6
  R1 | % 7
  R1 | % 8
  a'''8\p^\markup{\italic "ein Träumelein fällt"} fis''' d''' a'' b'' g'' d'' b' | % 9
  a''8 fis'' d'' a' g' e' cis'4 | % 10
  R1 | % 11
  R1 | % 12
  R1 | % 13
  R1 | % 14
  R1 | % 15
  R1 | % 16
  R1 | % 17
  R1 | % 18
  R1 | % 19
  R1 | % 20
  R1 | % 21
  R1 | % 22
  R1 | % 23
  R1 | % 24
  R1 | % 25
  d'''8\pp b'' g'' d'' c'' a' fis' d' | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  R1 | % 31
  R1 | % 32
  a''4\pppp g'' e''2 | % 33
  R1 | % 34
}

harpRMusic = {
  R1 | % 1
  R1 | % 2
  R1 | % 3
  R1 | % 4
  R1 | % 5
  R1 | % 6
  R1 | % 7
  R1 | % 8
  R1 | % 9
  R1 | % 10
  R1 | % 11
  R1 | % 12
  R1 | % 13
  R1 | % 14
  R1 | % 15
  R1 | % 16
  R1 | % 17
  R1 | % 18
  R1 | % 19
  R1 | % 20
  <g b d' g'>1\pp\arpeggio | % 21
  R1 | % 22
  R1 | % 23
  R1 | % 24
  R1 | % 25
  R1 | % 26
  e'1\ppp\flageolet | % 27
  R1 | % 28
  R1 | % 29
  e'1\flageolet | % 30
  c'1\pppp\flageolet | % 31
  R1 | % 32
  R1 | % 33
  R1 | % 34
}

harpLMusic = {
  d8\p^\markup{\italic "wiegend"} a d' a d8 a d' a | % 1
  d8 a d' a d8 a d' a | % 2
  d8 a d' a d8 a d' a | % 3
  d8 a d' a d8 a d' a | % 4
  d8 a d' a a,8 g cis' g | % 5
  d8 a d' a d8 a d' a | % 6
  d8 a d' a g,8 d b d | % 7
  fis8 a d' a a,8 g cis' g | % 8
  d8 a d' a g,8 d b d | % 9
  a,8 fis d' fis a,8 g cis' g | % 10
  d8 a d' a a,8 g cis' g | % 11
  d8 a d' a d8 a d' a | % 12
  <b,, b,>2\pp r2 | % 13
  R1 | % 14
  <b,, b,>2 r2 | % 15
  R1 | % 16
  <b,, b,>2 r2 | % 17
  R1 | % 18
  <b,, b,>2 r2 | % 19
  R1 | % 20
  R1 | % 21
  R1 | % 22
  R1 | % 23
  R1 | % 24
  R1 | % 25
  R1 | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  R1 | % 31
  R1 | % 32
  R1 | % 33
  R1 | % 34
}

mandMusic = {
  R1 | % 1
  R1 | % 2
  R1 | % 3
  R1 | % 4
  R1 | % 5
  R1 | % 6
  a'2:32\p^\markup{\italic "die Mutter schüttelt das Bäumelein"} g'2:32 | % 7
  fis'2:32 e'2:32 | % 8
  R1 | % 9
  R1 | % 10
  R1 | % 11
  R1 | % 12
  R1 | % 13
  R1 | % 14
  R1 | % 15
  R1 | % 16
  R1 | % 17
  R1 | % 18
  R1 | % 19
  R1 | % 20
  R1 | % 21
  R1 | % 22
  R1 | % 23
  R1 | % 24
  d''2:32\pp c''2:32 | % 25
  b'2:32 a'2:32 | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  R1 | % 31
  R1 | % 32
  R1 | % 33
  R1 | % 34
}

sbassMusic = {
  R1 | % 1
  R1 | % 2
  R1 | % 3
  R1 | % 4
  R1 | % 5
  R1 | % 6
  R1 | % 7
  R1 | % 8
  R1 | % 9
  R1 | % 10
  R1 | % 11
  R1 | % 12
  R1 | % 13
  R1 | % 14
  R1 | % 15
  R1 | % 16
  R1 | % 17
  R1 | % 18
  R1 | % 19
  R1 | % 20
  R1 | % 21
  R1 | % 22
  R1 | % 23
  R1 | % 24
  R1 | % 25
  R1 | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  e'2\pppp^\markup{\italic "mit Dämpfer; ersterbend"} d'4 d' | % 31
  R1^\markup{\italic "Der letzte Ton wird nicht gespielt."} | % 32
  R1 | % 33
  R1 | % 34
}

vAMusic = {
  R1 | % 1
  R1 | % 2
  fis'2(\mp^\markup{\italic "auf der G-Saite. Die Altstimme ist eingeschlafen; die Geigen singen für sie."} e'4) e' | % 3
  d'2. d'4 | % 4
  fis'4 fis' e' e' | % 5
  d'2. e'4 | % 6
  a'4 a' g' g' | % 7
  fis'4 fis' e' e' | % 8
  a'4 a' g' g' | % 9
  fis'4 fis' e'2 | % 10
  fis'2( e'4) e' | % 11
  d'1 | % 12
  R1 | % 13
  R1 | % 14
  R1 | % 15
  R1 | % 16
  R1 | % 17
  R1 | % 18
  R1 | % 19
  R1 | % 20
  d'''1:32\ppp^\markup{\italic "am Steg"} | % 21
  d'''1:32 | % 22
  d'''1:32 | % 23
  d'''1:32 | % 24
  d'''2:32 e'''2:32 | % 25
  d'''1:32 | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  g''1\pppp\flageolet^\markup{\italic "mit Dämpfer"}~ | % 31
  g''1~ | % 32
  g''1~ | % 33
  g''1\fermata | % 34
}

vBMusic = {
  R1 | % 1
  R1 | % 2
  <fis'' a''>2\ppp^\markup{\italic "wie ein Hauch"} <fis'' a''>2 | % 3
  <fis'' a''>2 <fis'' a''>2 | % 4
  <fis'' a''>2 <e'' g''>2 | % 5
  <fis'' a''>2 <fis'' a''>2 | % 6
  <fis'' a''>2 <g'' b''>2 | % 7
  <fis'' a''>2 <e'' g''>2 | % 8
  <fis'' a''>2 <g'' b''>2 | % 9
  <fis'' a''>2 <e'' g''>2 | % 10
  <fis'' a''>2 <e'' g''>2 | % 11
  <fis'' a''>2 <fis'' a''>2 | % 12
  R1 | % 13
  R1 | % 14
  R1 | % 15
  R1 | % 16
  R1 | % 17
  R1 | % 18
  R1 | % 19
  R1 | % 20
  b''1:32\ppp | % 21
  b''1:32 | % 22
  b''2:32 c'''2:32 | % 23
  b''1:32 | % 24
  b''2:32 c'''2:32 | % 25
  b''2:32 c'''2:32 | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  a'1\pppp~ | % 31
  a'1~ | % 32
  a'1~ | % 33
  a'1\fermata | % 34
}

vaMusic = {
  <a d'>2\pp <a d'>2 | % 1
  <a d'>2 <a d'>2 | % 2
  <a d'>2 <a d'>2 | % 3
  <a d'>2 <a d'>2 | % 4
  <a d'>2 <g cis'>2 | % 5
  <a d'>2 <a d'>2 | % 6
  <a d'>2 <b d'>2 | % 7
  <a d'>2 <g cis'>2 | % 8
  <a d'>2 <b d'>2 | % 9
  <a d'>2 <g cis'>2 | % 10
  <a d'>2 <g cis'>2 | % 11
  <a d'>2 <a d'>2 | % 12
  R1 | % 13
  R1 | % 14
  R1 | % 15
  R1 | % 16
  R1 | % 17
  R1 | % 18
  R1 | % 19
  R1 | % 20
  g'1:32\ppp | % 21
  g'1:32 | % 22
  g'2:32 fis'2:32 | % 23
  g'1:32 | % 24
  g'1:32 | % 25
  g'2:32 fis'2:32 | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  e'1\pppp~ | % 31
  e'1~ | % 32
  e'1~ | % 33
  e'1\fermata | % 34
}

vcMusic = {
  d2\pp d2 | % 1
  d2 d2 | % 2
  d2 d2 | % 3
  d2 d2 | % 4
  d2 e2 | % 5
  d2 d2 | % 6
  d2 g,2 | % 7
  fis2 e2 | % 8
  d2 g,2 | % 9
  a,2 e2 | % 10
  d2 e2 | % 11
  d2 d2 | % 12
  R1 | % 13
  R1 | % 14
  R1 | % 15
  R1 | % 16
  R1 | % 17
  R1 | % 18
  R1 | % 19
  R1 | % 20
  g,1\ppp~ | % 21
  g,1 | % 22
  g,2 d2 | % 23
  g,1 | % 24
  g,2 c2 | % 25
  d1 | % 26
  g2\ppp^\markup{\italic "ein Cello allein"} fis4 fis | % 27
  e2. e4 | % 28
  g4 g fis fis | % 29
  e1 | % 30
  g1\pppp~ | % 31
  g1~ | % 32
  g1~ | % 33
  g1\fermata | % 34
}

kbMusic = {
  d4\pp^"pizz." r d4 r | % 1
  d4 r d4 r | % 2
  d4 r d4 r | % 3
  d4 r d4 r | % 4
  d4 r a,4 r | % 5
  d4 r d4 r | % 6
  d4 r g,4 r | % 7
  fis4 r a,4 r | % 8
  d4 r g,4 r | % 9
  a,4 r a,4 r | % 10
  d4 r a,4 r | % 11
  d4 r d4 r | % 12
  b,4\pp fis, b, fis, | % 13
  b,4 fis, b, fis, | % 14
  b,4 fis, b, fis, | % 15
  b,4 fis, b, fis, | % 16
  b,4 fis, b, fis, | % 17
  b,4 fis, b, fis, | % 18
  b,4 fis, b, fis, | % 19
  b,4 fis, b, fis, | % 20
  g,1\ppp^"arco"~ | % 21
  g,1 | % 22
  g,2 d2 | % 23
  g,1 | % 24
  g,2 c2 | % 25
  d1 | % 26
  e,1\ppp | % 27
  a,2 e,2 | % 28
  e,2 b,2 | % 29
  e,1 | % 30
  c1\pppp^\markup{\italic "die übrigen"}~ | % 31
  c1~ | % 32
  c1~ | % 33
  c1\fermata | % 34
}

vAWords = \lyricmode { \skip 1*2 Schlaf,2 Kind4 -- lein, schlaf!2. Der4 Va -- ter hüt’ die Schaf,2. die4 Mut -- ter schüt -- telt’s Bäu -- me -- lein, da fällt he -- rab ein Träu -- me -- lein.2 Schlaf,2 Kind4 -- lein, schlaf!1 \skip 1*22 }

ehWords = \lyricmode { \skip 1*12 Schlaf,2 Kind4 -- lein, schlaf!2 \skip 4 Der4 Va -- ter hüt’ die Schaf,2 \skip 4 die4 Mut -- ter schüt -- telt’s Bäu -- me -- lein, da fällt he -- rab ein Träu -- me -- lein.2 \skip 1*14 }

hnFWords = \lyricmode { \skip 1*20 Schlaf,2 Kind4 -- lein, schlaf!2. Der4 Va -- ter hüt’ die Schaf,2. die4 Mut -- ter schüt -- telt’s Bäu -- me -- lein.2 \skip 1*8 }

vcWords = \lyricmode { \skip 1*26 Schlaf,2 Kind4 -- lein, schlaf!2. Der4 Va -- ter hüt’ die Schaf.1 \skip 1*4 }

sbassWords = \lyricmode { \skip 1*30 Schlaf,2 Kind4 -- lein, \skip 1*3 }


marks = {
  \tempo "Ruhig wiegend" 4 = 72
  s1*2 \bar "||"
  \tempo \markup { \box \bold \fontsize #2 "1" \hspace #1 "Erste Strophe. Fünf Zeilen" }
  s1*4 \break s1*6 \bar "||" \break
  \tempo \markup { \box \bold \fontsize #2 "2" \hspace #1 "Zweite Strophe. Vier Zeilen. Wie ein Kanon, den niemand zu Ende singt" } 4 = 58
  s1*4 \break s1*4 \bar "||" \break
  \tempo \markup { \box \bold \fontsize #2 "3" \hspace #1 "Dritte Strophe. Drei Zeilen. Wie aus weiter Ferne" } 4 = 43
  s1*6 \bar "||" \break
  \tempo \markup { \box \bold \fontsize #2 "4" \hspace #1 "Vierte Strophe. Zwei Zeilen. Kaum noch wach" } 4 = 29
  s1*4 \bar "||" \break
  \tempo \markup { \box \bold \fontsize #2 "5" \hspace #1 "Fünfte Strophe. Eine Zeile. Äußerst langsam, ersterbend" } 4 = 14
  s1*2 \bar "||" \break
  \tempo "Keine Zeile. (Niemand ist mehr wach.)"
  s1*2 \bar "|."
}

keys = { \time 4/4 \key d \major s1*20 \key g \major s1*10 \key c \major s1*4 }
times = { \time 4/4 s1*34 }

\book {
  \bookpart {
    \paper { print-page-number = ##f tagline = ##f }
    \markup \fill-line { \center-column {
      \vspace #3
      \abs-fontsize #15 \italic "Dem Kindlein gewidmet, das trotzdem nicht schläft"
      \vspace #3
      \abs-fontsize #54 \bold "DRITTE NACHTMUSIK"
      \vspace #1.5
      \abs-fontsize #22 "»Schlaf, Kindlein, schlaf«"
      \vspace #1
      \abs-fontsize #16 "Wiegenlied für sehr großes Orchester, das nicht zu Ende gesungen wird"
      \vspace #2.5
      \abs-fontsize #15 "Weise von J. F. Reichardt (1781) · Worte aus »Des Knaben Wunderhorn« · Partitur in C · op. 8"
      \vspace #4
    } }
    \markup \fill-line {
      \hspace #5
      \override #'(baseline-skip . 3.5) \abs-fontsize #12.5 \column {
        \bold \abs-fontsize #15 "On the form"
        \vspace #0.6
        "Everything in this piece falls."
        \vspace #0.5
        \bold "Five verses, each one line shorter."
        "The song has five lines. The first verse sings all of"
        "them, the second four, then three, two, one."
        \vspace #0.5
        \bold "Each as much slower as it is shorter."
        "The tempi stand in the ratio 5 : 4 : 3 : 2 : 1. So every"
        "verse lasts the same 33 seconds, like breathing that"
        "keeps its rhythm while less and less happens in it."
        \vspace #0.5
        \bold "Each a third lower."
        "D major, B minor, G major, E minor, C major. The"
        "verses begin on F sharp, D, B, G and E, each sung by"
        "a lower instrument and marked one dynamic softer:"
        "mp, p, pp, ppp, pppp."
        \vspace #0.5
        \bold "One note is missing."
        "The fifth verse is a single line, “Schlaf, Kindlein, …”,"
        "and stops before its last word. The note it would have"
        "landed on is C: the end of the tune, and the next step"
        "down the chain of thirds. It is never played."
        \vspace #0.5
        \bold "A sixth verse with no lines at all."
        "Thirty-three more seconds of the chord left over."
        \vspace #0.5
        "The second verse is a canon, which is what Mahler did"
        "with a nursery tune in his First Symphony. Here the"
        "voices give up one after another, and the fourth never"
        "comes in."
      }
      \hspace #3
      \override #'(baseline-skip . 3.5) \abs-fontsize #12.5 \column {
        \bold \abs-fontsize #15 "Forces"
        \vspace #0.6
        "4 flutes, 4 oboes, English horn, 4 clarinets, 4 bassoons"
        "8 horns, and one more as far away as the building allows"
        "4 trumpets, who are asleep before the piece begins"
        "3 trombones, tuba"
        "Timpani"
        "Herd bells, in the distance: the father minding the sheep"
        "Mandolin: the mother shaking the little tree"
        "Celesta: the dream that falls out of it"
        "2 harps"
        "Alto solo, who has also fallen asleep. Her words are"
        "    printed under whichever instrument has taken them over."
        "Strings, with one double bass alone at the end"
        \vspace #2
        \bold \abs-fontsize #15 "Performance notes"
        \vspace #0.6
        "1. Duration: about three and a half minutes."
        "2. Herd bells: irregular, far away and never in time."
        "    The printed rhythm is a suggestion to be ignored."
        "3. Staves are printed only while their players are"
        "    awake. The page empties as the piece goes on."
        "4. Fifth verse, quarter note = 14: this is not a misprint."
        "5. Solo double bass: do not play the last note."
        "    Do not think it either."
        "6. Note for the conductor: should the audience fall"
        "    asleep, that is no reason to stop. Should the"
        "    orchestra, it is."
      }
      \hspace #1
    }
  }

  \bookpart {
    \header {
      title = "Dritte Nachtmusik"
      subtitle = "»Schlaf, Kindlein, schlaf«"
      composer = "Weise: J. F. Reichardt · Worte: Des Knaben Wunderhorn"
      opus = "op. 8"
    }
    \score {
      <<
        \new StaffGroup <<
          \new Staff \with { instrumentName = "4 Flöten" shortInstrumentName = "Fl." midiInstrument = "flute" }
            << \marks \keys \flMusic >>
          \new Staff \with { instrumentName = "4 Oboen" shortInstrumentName = "Ob." midiInstrument = "oboe" }
            << \keys \obMusic >>
          \new Staff \with { instrumentName = "Englischhorn" shortInstrumentName = "Eh." midiInstrument = "english horn" }
            << \keys \ehMusic >>
          \new Lyrics \ehWords
          \new Staff \with { instrumentName = "4 Klarinetten" shortInstrumentName = "Kl." midiInstrument = "clarinet" }
            << \keys \clMusic >>
          \new Staff \with { instrumentName = "4 Fagotte" shortInstrumentName = "Fg." midiInstrument = "bassoon" }
            << \keys { \clef bass \fgMusic } >>
        >>
        \new StaffGroup <<
          \new Staff \with { instrumentName = "8 Hörner" shortInstrumentName = "Hr." midiInstrument = "french horn" }
            << \keys { \clef bass \hnAMusic } >>
          \new Staff \with { instrumentName = "Horn in der Ferne" shortInstrumentName = "Hr. i. d. F." midiInstrument = "french horn" }
            << \keys \hnFMusic >>
          \new Lyrics \hnFWords
          \new Staff \with { instrumentName = "3 Posaunen, Tuba" shortInstrumentName = "Pos." midiInstrument = "trombone" midiMaximumVolume = #0.4 }
            << \keys { \clef bass \posMusic } >>
        >>
        \new Staff \with { instrumentName = "Pauken" shortInstrumentName = "Pk." midiInstrument = "timpani" }
          << \keys { \clef bass \timpMusic } >>
        \new RhythmicStaff \with { instrumentName = "Herdenglocken" shortInstrumentName = "Hgl." midiInstrument = "tinkle bell" }
          << \times \herdMusic >>
        \new Staff \with { instrumentName = "Celesta" shortInstrumentName = "Cel." midiInstrument = "celesta" }
          << \keys \celMusic >>
        \new PianoStaff \with { instrumentName = "2 Harfen" shortInstrumentName = "Hf." midiInstrument = "orchestral harp" } <<
          \new Staff << \keys \harpRMusic >>
          \new Staff << \keys { \clef bass \harpLMusic } >>
        >>
        \new Staff \with { instrumentName = "Mandoline" shortInstrumentName = "Mand." midiInstrument = "acoustic guitar (nylon)" }
          << \keys \mandMusic >>
        \new Staff \with { instrumentName = "Solo-Kontrabass" shortInstrumentName = "Solo-Kb." midiInstrument = "contrabass" }
          << \keys { \clef bass \transposition c \sbassMusic } >>
        \new Lyrics \sbassWords
        \new StaffGroup <<
          \new Staff \with { instrumentName = "1. Violinen" shortInstrumentName = "1. Vl." midiInstrument = "string ensemble 1" }
            << \keys \vAMusic >>
          \new Lyrics \vAWords
          \new Staff \with { instrumentName = "2. Violinen" shortInstrumentName = "2. Vl." midiInstrument = "string ensemble 1" }
            << \keys \vBMusic >>
          \new Staff \with { instrumentName = "Bratschen" shortInstrumentName = "Br." midiInstrument = "string ensemble 1" }
            << \keys { \clef alto \vaMusic } >>
          \new Staff \with { instrumentName = "Violoncelli" shortInstrumentName = "Vc." midiInstrument = "string ensemble 1" }
            << \keys { \clef bass \vcMusic } >>
          \new Lyrics \vcWords
          \new Staff \with { instrumentName = "Kontrabässe" shortInstrumentName = "Kb." midiInstrument = "string ensemble 1" }
            << \keys { \clef bass \transposition c \kbMusic } >>
        >>
      >>
      \layout {
        indent = 30\mm
        short-indent = 20\mm
        \context {
          \Score
          \override BarNumber.break-visibility = ##(#f #t #t)
          \override MetronomeMark.font-size = #2
          \override MetronomeMark.padding = #2.6
        }
        \context { \Staff \RemoveAllEmptyStaves \override InstrumentName.font-size = #0 }
        \context { \RhythmicStaff \RemoveAllEmptyStaves }
        \context { \Lyrics \override LyricText.font-size = #0 \override LyricText.font-shape = #'italic }
      }
      \midi { \context { \Score midiChannelMapping = #'instrument } }
    }
  }
}
