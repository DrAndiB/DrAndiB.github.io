\version "2.24.0"

#(set-default-paper-size "a3")
#(set-global-staff-size 14)

\paper {
  top-margin = 12\mm
  bottom-margin = 12\mm
  left-margin = 14\mm
  right-margin = 12\mm
  systems-per-page = 1
  ragged-last = ##f
  ragged-last-bottom = ##f
  print-page-number = ##t
  tagline = \markup \italic "No spiders were discouraged in the making of this score."
}

hnAMusic = {
  R1. | % 1
  R1. | % 2
  d'1.\p^\markup{\italic "the tune, six times too slow; bells down (for now)"} | % 3
  d'2. d'2.~ | % 4
  d'2. e'2. | % 5
  f'1.~ | % 6
  f'2. f'2.~ | % 7
  f'2. f'2. | % 8
  e'1.\mf | % 9
  d'2. e'2.~ | % 10
  e'2. f'2. | % 11
  d'1.~\< | % 12
  d'1.~ | % 13
  d'1. | % 14
  f'2.~\fff^\markup{\italic "bells up; tutta forza"} f'4. f'4.~ | % 15
  f'4. g'4. a'2.~ | % 16
  a'4. r2. a'4. | % 17
  g'2. f'4. g'4.~ | % 18
  g'4. a'4. f'2.~ | % 19
  f'1. | % 20
  R1. | % 21
  R1. | % 22
  R1. | % 23
  R1. | % 24
  R1. | % 25
  R1. | % 26
  R1. | % 27
  R1. | % 28
  R1. | % 29
  R1. | % 30
  R1. | % 31
  R1. | % 32
  R1. | % 33
  R1. | % 34
  R1. | % 35
  R1. | % 36
  R1. | % 37
  d'1.\mf\< | % 38
  d'2. d'2.~ | % 39
  d'2. e'2. | % 40
  f'1.~ | % 41
  f'2. f'2.~ | % 42
  f'2.\fff f'2. | % 43
  R1.\fermata | % 44
}

hnBMusic = {
  R1. | % 1
  R1. | % 2
  R1. | % 3
  R1. | % 4
  R1. | % 5
  R1. | % 6
  R1. | % 7
  R1. | % 8
  e'1.\mf | % 9
  d'2. e'2.~ | % 10
  e'2. f'2. | % 11
  d'1.~\< | % 12
  d'1.~ | % 13
  d'1. | % 14
  f'2.~\fff^\markup{\italic "bells up; tutta forza"} f'4. f'4.~ | % 15
  f'4. g'4. a'2.~ | % 16
  a'4. r2. a'4. | % 17
  g'2. f'4. g'4.~ | % 18
  g'4. a'4. f'2.~ | % 19
  f'1. | % 20
  R1. | % 21
  R1. | % 22
  R1. | % 23
  R1. | % 24
  R1. | % 25
  R1. | % 26
  R1. | % 27
  R1. | % 28
  R1. | % 29
  R1. | % 30
  R1. | % 31
  R1. | % 32
  R1. | % 33
  R1. | % 34
  R1. | % 35
  R1. | % 36
  R1. | % 37
  R1. | % 38
  R1. | % 39
  R1. | % 40
  f'1.\f\<~ | % 41
  f'2. f'2.~ | % 42
  f'2.\fff f'2. | % 43
  R1.\fermata | % 44
}

tbnMusic = {
  R1. | % 1
  <a, e>2.\fp\<~^\markup{\italic "braam (there is no other word)"} <a, e>2.\mf | % 2
  R1. | % 3
  R1. | % 4
  R1. | % 5
  R1. | % 6
  R1. | % 7
  R1. | % 8
  e1.\mf | % 9
  d2. e2.~ | % 10
  e2. f2. | % 11
  d1.~\< | % 12
  d1.~ | % 13
  d1. | % 14
  f2.~\fff f4. f4.~ | % 15
  f4. g4. a2.~ | % 16
  a4. r2. a4. | % 17
  g2. f4. g4.~ | % 18
  g4. a4. f2.~ | % 19
  f1. | % 20
  R1. | % 21
  R1. | % 22
  R1. | % 23
  R1. | % 24
  R1. | % 25
  R1. | % 26
  R1. | % 27
  R1. | % 28
  R1. | % 29
  R1. | % 30
  R1. | % 31
  R1. | % 32
  R1. | % 33
  R1. | % 34
  R1. | % 35
  <a, e>2.\fp\<~ <a, e>2.\mf | % 36
  R1. | % 37
  R1. | % 38
  R1. | % 39
  R1. | % 40
  f1.\f\<~ | % 41
  f2. f2.~ | % 42
  f2.\fff f2. | % 43
  R1.\fermata | % 44
}

btbnMusic = {
  R1. | % 1
  a,2.\fp\<~ a,2.\mf | % 2
  R1. | % 3
  R1. | % 4
  R1. | % 5
  R1. | % 6
  R1. | % 7
  R1. | % 8
  f1.\mf | % 9
  e1. | % 10
  d1. | % 11
  e1.\< | % 12
  f1. | % 13
  d1. | % 14
  f1.\fff | % 15
  f1. | % 16
  g1. | % 17
  a1. | % 18
  a1. | % 19
  g1. | % 20
  R1. | % 21
  R1. | % 22
  R1. | % 23
  R1. | % 24
  R1. | % 25
  R1. | % 26
  R1. | % 27
  R1. | % 28
  R1. | % 29
  R1. | % 30
  R1. | % 31
  R1. | % 32
  R1. | % 33
  R1. | % 34
  R1. | % 35
  a,2.\fp\<~ a,2.\mf | % 36
  R1. | % 37
  R1. | % 38
  R1. | % 39
  R1. | % 40
  e1.\f\< | % 41
  f1. | % 42
  f1.\fff | % 43
  R1.\fermata | % 44
}

tubaMusic = {
  R1. | % 1
  a,,2.\fp\<~ a,,2.\mf | % 2
  R1. | % 3
  R1. | % 4
  R1. | % 5
  R1. | % 6
  R1. | % 7
  R1. | % 8
  f,1.\mf | % 9
  e,1. | % 10
  d,1. | % 11
  e,1.\< | % 12
  f,1. | % 13
  d,1. | % 14
  f,1.\fff | % 15
  f,1. | % 16
  g,1. | % 17
  a,1. | % 18
  a,1. | % 19
  g,1. | % 20
  R1. | % 21
  R1. | % 22
  R1. | % 23
  R1. | % 24
  R1. | % 25
  R1. | % 26
  R1. | % 27
  R1. | % 28
  R1. | % 29
  R1. | % 30
  R1. | % 31
  R1. | % 32
  R1. | % 33
  R1. | % 34
  R1. | % 35
  a,,2.\fp\<~ a,,2.\mf | % 36
  R1. | % 37
  R1. | % 38
  R1. | % 39
  R1. | % 40
  e,1.\f\< | % 41
  f,1. | % 42
  f,1.\fff | % 43
  R1.\fermata | % 44
}

timpMusic = {
  R1. | % 1
  R1. | % 2
  R1. | % 3
  R1. | % 4
  R1. | % 5
  R1. | % 6
  R1. | % 7
  R1. | % 8
  R1. | % 9
  R1. | % 10
  R1. | % 11
  e1.:32\p\< | % 12
  f1.:32 | % 13
  d1.:32 | % 14
  f,1.:32\fff | % 15
  f,1.:32 | % 16
  g,1.:32 | % 17
  a,1.:32 | % 18
  a,1.:32 | % 19
  g,4.-> r4. r2. | % 20
  R1. | % 21
  R1. | % 22
  R1. | % 23
  R1. | % 24
  R1. | % 25
  R1. | % 26
  R1. | % 27
  R1. | % 28
  R1. | % 29
  R1. | % 30
  R1. | % 31
  R1. | % 32
  R1. | % 33
  R1. | % 34
  R1. | % 35
  R1. | % 36
  R1. | % 37
  R1. | % 38
  R1. | % 39
  R1. | % 40
  e1.:32\mf\< | % 41
  f1.:32 | % 42
  f1.:32\fff | % 43
  R1.\fermata | % 44
}

tickMusic = \drummode {
  wbh8-.\pp^\markup{\italic "a dripping tap, close-miked"} r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 1
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 2
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 3
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 4
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 5
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 6
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 7
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 8
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 9
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 10
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 11
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 12
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 13
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 14
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 15
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 16
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 17
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 18
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 19
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 20
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 21
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 22
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 23
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 24
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 25
  R1.^\markup{\italic "(the dripping stops)"} | % 26
  R1. | % 27
  R1. | % 28
  R1. | % 29
  R1. | % 30
  R1. | % 31
  R1. | % 32
  R1. | % 33
  R1. | % 34
  R1. | % 35
  wbh8-.\pp^\markup{\italic "(it starts again)"} r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 36
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 37
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 38
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 39
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 40
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 41
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 42
  wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4 | % 43
  wbh8-.\pp^\markup{\italic "D.C. ad infinitum"} r4 r4. r2.\fermata | % 44
}

drumsMusic = \drummode {
  R1. | % 1
  R1. | % 2
  R1. | % 3
  R1. | % 4
  R1. | % 5
  R1. | % 6
  R1. | % 7
  R1. | % 8
  bd4.->\mp^\markup{\italic "taiko and bass drum"} r4. bd4-> bd8 r4. | % 9
  bd4.-> r4. bd4-> bd8 r4. | % 10
  bd4.-> r4. bd4-> bd8 r4. | % 11
  bd4.->\f\< bd4 bd8 bd4.-> bd8 bd bd | % 12
  bd4.-> bd4 bd8 bd4.-> bd8 bd bd | % 13
  bd4.-> bd4 bd8 bd4.-> bd8 bd bd | % 14
  <bd tt>4.->\fff bd4 bd8 bd4.-> bd8 bd bd | % 15
  bd4.-> bd4 bd8 bd4.-> bd8 bd bd | % 16
  bd4.-> bd4 bd8 bd4.-> bd8 bd bd | % 17
  <bd tt>4.-> bd4 bd8 bd4.-> bd8 bd bd | % 18
  bd4.-> bd4 bd8 bd4.-> bd8 bd bd | % 19
  <bd tt>4.-> r4. r2. | % 20
  R1. | % 21
  R1. | % 22
  R1. | % 23
  R1. | % 24
  R1. | % 25
  R1. | % 26
  R1. | % 27
  R1. | % 28
  R1. | % 29
  R1. | % 30
  R1. | % 31
  R1. | % 32
  R1. | % 33
  R1. | % 34
  R1. | % 35
  R1. | % 36
  R1. | % 37
  bd4.->\p r4. bd4-> bd8 r4. | % 38
  bd4.-> r4. bd4-> bd8 r4. | % 39
  bd4.->\mf\< bd4 bd8 bd4.-> bd8 bd bd | % 40
  bd4.-> bd4 bd8 bd4.-> bd8 bd bd | % 41
  bd4.-> bd4 bd8 bd4.-> bd8 bd bd | % 42
  <bd tt>4.->\fff bd4 bd8 bd4.-> bd8 bd bd | % 43
  R1.\fermata | % 44
}

orgRMusic = {
  R1. | % 1
  R1. | % 2
  R1. | % 3
  R1. | % 4
  R1. | % 5
  R1. | % 6
  R1. | % 7
  R1. | % 8
  <f' a' c''>1.\p | % 9
  <e' g' bes'>1. | % 10
  <d' f' a'>1. | % 11
  <e' g' bes'>1.\< | % 12
  <f' a' c''>1. | % 13
  <d' f' a'>1. | % 14
  <d' f' a' d''>1.\fff^\markup{\italic "everything"} | % 15
  <d' f' a' d''>1. | % 16
  <d' g' bes' d''>1. | % 17
  <e' a' c'' e''>1. | % 18
  <f' a' d'' f''>1. | % 19
  <d' g' bes'>2.\>~ <d' g' bes'>2.\p | % 20
  R1. | % 21
  R1. | % 22
  R1. | % 23
  R1. | % 24
  R1. | % 25
  <fis' a' d''>1.\pp^\markup{\italic "flutes 8′ only"} | % 26
  <fis' a' d''>1. | % 27
  <e' a' cis''>1. | % 28
  <fis' a' d''>1. | % 29
  <fis' b' d''>1. | % 30
  <g' b' d''>1. | % 31
  <fis' a' d''>1. | % 32
  <g' a' d''>1. | % 33
  <fis' a' d''>1. | % 34
  <fis' a' d''>1. | % 35
  R1. | % 36
  R1. | % 37
  R1. | % 38
  R1. | % 39
  <d' f' a'>1.\mf\< | % 40
  <e' g' bes'>1. | % 41
  <f' a' c''>1. | % 42
  <f' a' c''>1.\fff | % 43
  R1.\fermata | % 44
}

orgLMusic = {
  R1. | % 1
  R1. | % 2
  R1. | % 3
  R1. | % 4
  R1. | % 5
  R1. | % 6
  R1. | % 7
  R1. | % 8
  R1. | % 9
  R1. | % 10
  R1. | % 11
  <e g bes>1. | % 12
  <f a c'>1. | % 13
  <d f a>1. | % 14
  <d f a d'>1. | % 15
  <d f a d'>1. | % 16
  <d g bes d'>1. | % 17
  <e a c' e'>1. | % 18
  <f a d' f'>1. | % 19
  <d g bes>1. | % 20
  R1. | % 21
  R1. | % 22
  R1. | % 23
  R1. | % 24
  R1. | % 25
  R1. | % 26
  R1. | % 27
  R1. | % 28
  R1. | % 29
  R1. | % 30
  R1. | % 31
  R1. | % 32
  R1. | % 33
  R1. | % 34
  R1. | % 35
  R1. | % 36
  R1. | % 37
  R1. | % 38
  R1. | % 39
  <d f a>1. | % 40
  <e g bes>1. | % 41
  <f a c'>1. | % 42
  <f a c'>1. | % 43
  R1.\fermata | % 44
}

orgPMusic = {
  R1. | % 1
  a,1. | % 2
  d1. | % 3
  d1. | % 4
  d1. | % 5
  e1. | % 6
  f1. | % 7
  f1. | % 8
  f1. | % 9
  e1. | % 10
  d1. | % 11
  e1. | % 12
  f1. | % 13
  d1. | % 14
  f1. | % 15
  f1. | % 16
  g1. | % 17
  a1. | % 18
  a1. | % 19
  g1. | % 20
  f1. | % 21
  g1. | % 22
  a1. | % 23
  f1. | % 24
  R1. | % 25
  d1. | % 26
  d1. | % 27
  e1. | % 28
  fis1. | % 29
  fis1. | % 30
  e1. | % 31
  d1. | % 32
  e1. | % 33
  fis1. | % 34
  d1. | % 35
  a,1. | % 36
  a,1. | % 37
  d1. | % 38
  d1. | % 39
  d1. | % 40
  e1. | % 41
  f1. | % 42
  f1. | % 43
  R1.\fermata | % 44
}

pnoRMusic = {
  R1. | % 1
  R1. | % 2
  R1. | % 3
  R1. | % 4
  R1. | % 5
  R1. | % 6
  R1. | % 7
  R1. | % 8
  R1. | % 9
  R1. | % 10
  R1. | % 11
  R1. | % 12
  R1. | % 13
  R1. | % 14
  R1. | % 15
  R1. | % 16
  R1. | % 17
  R1. | % 18
  R1. | % 19
  R1. | % 20
  R1. | % 21
  R1. | % 22
  R1. | % 23
  R1. | % 24
  R1. | % 25
  R1. | % 26
  r2. r4. r4 a'8\p^\markup{\italic "simply; as if for the first time"} | % 27
  d''4 d''8 d''4 e''8 fis''4. fis''4 fis''8 | % 28
  e''4 d''8 e''4 fis''8 d''2. | % 29
  fis''4. fis''4 g''8 a''4. r4 a''8 | % 30
  g''4 fis''8 g''4 a''8 fis''2. | % 31
  d''4. d''4 e''8 fis''4. r4 fis''8 | % 32
  e''4 d''8 e''4 fis''8 d''4. r8 a'8 a' | % 33
  d''4 d''8 d''4 e''8 fis''4. fis''4 fis''8 | % 34
  e''4 d''8 e''4 fis''8 d''2. | % 35
  R1. | % 36
  R1. | % 37
  R1. | % 38
  R1. | % 39
  R1. | % 40
  R1. | % 41
  R1. | % 42
  R1. | % 43
  R1.\fermata | % 44
}

pnoLMusic = {
  R1. | % 1
  R1. | % 2
  <d, d>1.\pp^\markup{\italic "like a door closing, far away"} | % 3
  <d, d>1. | % 4
  <d, d>1. | % 5
  <e, e>1.\p | % 6
  <f, f>1. | % 7
  <f, f>1. | % 8
  <f, f>1.\mf | % 9
  <e, e>1. | % 10
  <d, d>1. | % 11
  <e, e>1.\f\< | % 12
  <f, f>1. | % 13
  <d, d>1. | % 14
  <f, f>1.\fff | % 15
  <f, f>1. | % 16
  <g, g>1. | % 17
  <a, a>1. | % 18
  <a, a>1. | % 19
  <g, g>1.\ff\> | % 20
  <f, f>1. | % 21
  <g, g>1. | % 22
  <a, a>1. | % 23
  <f, f>1.\pp | % 24
  R1. | % 25
  R1. | % 26
  R1. | % 27
  e1. | % 28
  fis1. | % 29
  fis1. | % 30
  e1. | % 31
  d1. | % 32
  e1. | % 33
  fis1. | % 34
  <d, d>1. | % 35
  R1. | % 36
  R1. | % 37
  <d, d>1.\p\< | % 38
  <d, d>1. | % 39
  <d, d>1. | % 40
  <e, e>1. | % 41
  <f, f>1. | % 42
  <f, f>1.\fff | % 43
  R1.\fermata | % 44
}

synthMusic = {
  R1. | % 1
  a,,1.\pp^\markup{\italic "sub-bass: felt, not heard"} | % 2
  d,1. | % 3
  d,1. | % 4
  d,1. | % 5
  e,1.\p | % 6
  f,1. | % 7
  f,1. | % 8
  f,1.\mf | % 9
  e,1. | % 10
  d,1. | % 11
  e,1.\f\< | % 12
  f,1. | % 13
  d,1. | % 14
  f,1.\fff | % 15
  f,1. | % 16
  g,1. | % 17
  a,1. | % 18
  a,1. | % 19
  g,1.\ff\> | % 20
  f,1. | % 21
  g,1. | % 22
  a,1. | % 23
  f,1.\pp | % 24
  R1. | % 25
  d,1.\pp | % 26
  d,1. | % 27
  e,1. | % 28
  fis,1. | % 29
  fis,1. | % 30
  e,1. | % 31
  d,1. | % 32
  e,1. | % 33
  fis,1. | % 34
  d,1. | % 35
  a,,1.\pp | % 36
  a,,1. | % 37
  d,1.\p\< | % 38
  d,1. | % 39
  d,1. | % 40
  e,1. | % 41
  f,1. | % 42
  f,1.\fff | % 43
  R1.\fermata | % 44
}

chWMusic = {
  R1. | % 1
  R1. | % 2
  R1. | % 3
  R1. | % 4
  R1. | % 5
  R1. | % 6
  R1. | % 7
  R1. | % 8
  R1. | % 9
  R1. | % 10
  R1. | % 11
  <g' bes'>1.\p\<( | % 12
  <a' c''>1. | % 13
  <a' d''>1.) | % 14
  <a' d''>1.\fff( | % 15
  <a' d''>1. | % 16
  <bes' d''>1. | % 17
  <a' e''>1. | % 18
  <a' f''>1. | % 19
  <bes' d''>2.\>~ <bes' d''>2.\p) | % 20
  R1. | % 21
  R1. | % 22
  R1. | % 23
  R1. | % 24
  R1. | % 25
  R1. | % 26
  R1. | % 27
  R1. | % 28
  R1. | % 29
  R1. | % 30
  R1. | % 31
  <fis' a'>1.\p( | % 32
  <g' a'>1. | % 33
  <fis' a'>1. | % 34
  <fis' a'>1.) | % 35
  R1. | % 36
  R1. | % 37
  R1. | % 38
  R1. | % 39
  R1. | % 40
  <g' bes'>1.\mf\<( | % 41
  <a' c''>1. | % 42
  <a' c''>1.\fff) | % 43
  R1.\fermata | % 44
}

chMMusic = {
  R1. | % 1
  R1. | % 2
  R1. | % 3
  R1. | % 4
  R1. | % 5
  R1. | % 6
  R1. | % 7
  R1. | % 8
  R1. | % 9
  R1. | % 10
  R1. | % 11
  <e bes>1.\p\<( | % 12
  <f c'>1. | % 13
  <d a>1.) | % 14
  <f d'>1.\fff( | % 15
  <f d'>1. | % 16
  <g d'>1. | % 17
  <a e'>1. | % 18
  <a f'>1. | % 19
  <g d'>2.~ <g d'>2.) | % 20
  R1. | % 21
  R1. | % 22
  R1. | % 23
  R1. | % 24
  R1. | % 25
  R1. | % 26
  R1. | % 27
  R1. | % 28
  R1. | % 29
  R1. | % 30
  R1. | % 31
  <d a>1.\p( | % 32
  <e a>1. | % 33
  <fis a>1. | % 34
  <d a>1.) | % 35
  R1. | % 36
  R1. | % 37
  R1. | % 38
  R1. | % 39
  R1. | % 40
  <e bes>1.\mf\<( | % 41
  <f c'>1. | % 42
  <f c'>1.\fff) | % 43
  R1.\fermata | % 44
}

soloMusic = {
  R1. | % 1
  R1. | % 2
  R1. | % 3
  R1. | % 4
  R1. | % 5
  R1. | % 6
  R1. | % 7
  R1. | % 8
  R1. | % 9
  R1. | % 10
  R1. | % 11
  R1. | % 12
  R1. | % 13
  R1. | % 14
  R1. | % 15
  R1. | % 16
  R1. | % 17
  R1. | % 18
  R1. | % 19
  R1. | % 20
  R1. | % 21
  R1. | % 22
  R1. | % 23
  R1. | % 24
  R1. | % 25
  d'2.~\mp(^\markup{\italic "senza vibrato; then, slowly, with all of it"} d'4. d'4.~ | % 26
  d'4. e'4. fis'2.~ | % 27
  fis'4. r2. fis'4. | % 28
  e'2. d'4. e'4.~ | % 29
  e'4. fis'4. d'2.~ | % 30
  d'1.) | % 31
  R1. | % 32
  R1. | % 33
  R1. | % 34
  R1. | % 35
  a1.\pp^\markup{\italic "the memory of it"}~ | % 36
  a1. | % 37
  R1. | % 38
  R1. | % 39
  R1. | % 40
  R1. | % 41
  R1. | % 42
  R1. | % 43
  R1.\fermata | % 44
}

vAMusic = {
  R1. | % 1
  a'''1.\ppp\flageolet^\markup{\italic "a single thread"}~ | % 2
  a'''1.~ | % 3
  a'''1.~ | % 4
  a'''1.~ | % 5
  a'''1.~ | % 6
  a'''1.~ | % 7
  a'''1.~ | % 8
  a'''1.~ | % 9
  a'''1.~ | % 10
  a'''1. | % 11
  e''8\mf\<^\markup{\italic "spicc."} e'' e'' f'' g'' g'' g'' f'' e'' f'' g'' e'' | % 12
  f''8 f'' f'' g'' a'' a'' a'' g'' f'' g'' a'' f'' | % 13
  d''8 d'' d'' e'' f'' f'' f'' e'' d'' e'' f'' d'' | % 14
  d''8\fff d'' d'' e'' f'' f'' f'' e'' d'' e'' f'' d'' | % 15
  d''8 d'' d'' e'' f'' f'' f'' e'' d'' e'' f'' d'' | % 16
  g''8 g'' g'' a'' bes'' bes'' bes'' a'' g'' a'' bes'' g'' | % 17
  a''8 a'' a'' bes'' c''' c''' c''' bes'' a'' bes'' c''' a'' | % 18
  d'''8 d''' d''' e''' f''' f''' f''' e''' d''' e''' f''' d''' | % 19
  a'''16\ff^\markup{\italic "rain"} g''' f''' e''' d''' c''' bes'' a'' g'' f'' e'' d'' f'''16 e''' d''' c''' bes'' a'' g'' f'' e'' d'' c'' bes' | % 20
  d'''16\f c''' bes'' a'' g'' f'' e'' d'' c'' bes' a' g' a''16 g'' f'' e'' d'' c'' bes' a' g' f' e' d' | % 21
  a''8\mf\> g'' f'' e'' d'' c'' bes' a' g' f' e' d' | % 22
  a'4.\p^"pizz." f'4. d'4. a4. | % 23
  d'4.\pp r4. r2. | % 24
  R1. | % 25
  a''1.\pp^\markup{\italic "arco, like light through a window"} | % 26
  a''1. | % 27
  a''1. | % 28
  a''1. | % 29
  b''1. | % 30
  b''1. | % 31
  a''1.\mp\< | % 32
  a''1. | % 33
  a''1.\mf | % 34
  a''2.\>~ a''2.\pp | % 35
  a'''1.\ppp\flageolet~ | % 36
  a'''1. | % 37
  R1. | % 38
  R1. | % 39
  R1. | % 40
  e''8\mf\<^\markup{\italic "spicc."} e'' e'' f'' g'' g'' g'' f'' e'' f'' g'' e'' | % 41
  f''8 f'' f'' g'' a'' a'' a'' g'' f'' g'' a'' f'' | % 42
  f''8\fff f'' f'' g'' a'' a'' a'' g'' f'' g'' a'' f'' | % 43
  R1.\fermata | % 44
}

vBMusic = {
  R1. | % 1
  R1. | % 2
  R1. | % 3
  R1. | % 4
  R1. | % 5
  R1. | % 6
  R1. | % 7
  R1. | % 8
  a'8\mp^\markup{\italic "spicc."} a' a' bes' c'' c'' c'' bes' a' bes' c'' a' | % 9
  g'8 g' g' a' bes' bes' bes' a' g' a' bes' g' | % 10
  f'8 f' f' g' a' a' a' g' f' g' a' f' | % 11
  g'8\f\< g' g' a' bes' bes' bes' a' g' a' bes' g' | % 12
  a'8 a' a' bes' c'' c'' c'' bes' a' bes' c'' a' | % 13
  f'8 f' f' g' a' a' a' g' f' g' a' f' | % 14
  f'8\fff f' f' g' a' a' a' g' f' g' a' f' | % 15
  f'8 f' f' g' a' a' a' g' f' g' a' f' | % 16
  bes'8 bes' bes' c'' d'' d'' d'' c'' bes' c'' d'' bes' | % 17
  c''8 c'' c'' d'' e'' e'' e'' d'' c'' d'' e'' c'' | % 18
  f''8 f'' f'' g'' a'' a'' a'' g'' f'' g'' a'' f'' | % 19
  r4. d'''16\ff^\markup{\italic "rain"} c''' bes'' a'' g'' f'' e'' d'' c'' bes' a' g' r4. | % 20
  r4. a''16\f g'' f'' e'' d'' c'' bes' a' g' f' e' d' r4. | % 21
  f''8\mf\> e'' d'' c'' bes' a' g' f' e' d' c' bes | % 22
  r4. f'4.\p^"pizz." d'4. a4. | % 23
  R1. | % 24
  R1. | % 25
  fis'1.\pp^\markup{\italic "arco"} | % 26
  fis'1. | % 27
  e'1. | % 28
  fis'1. | % 29
  fis'1. | % 30
  g'1. | % 31
  fis'1.\mp\< | % 32
  g'1. | % 33
  fis'1.\mf | % 34
  fis'2.\>~ fis'2.\pp | % 35
  R1. | % 36
  R1. | % 37
  R1. | % 38
  R1. | % 39
  f'8\mp\<^\markup{\italic "spicc."} f' f' g' a' a' a' g' f' g' a' f' | % 40
  g'8 g' g' a' bes' bes' bes' a' g' a' bes' g' | % 41
  a'8 a' a' bes' c'' c'' c'' bes' a' bes' c'' a' | % 42
  a'8\fff a' a' bes' c'' c'' c'' bes' a' bes' c'' a' | % 43
  R1.\fermata | % 44
}

vaMusic = {
  R1. | % 1
  R1. | % 2
  R1. | % 3
  R1. | % 4
  R1. | % 5
  bes8\p^\markup{\italic "spicc."} bes bes c' d' d' d' c' bes c' d' bes | % 6
  c'8 c' c' d' e' e' e' d' c' d' e' c' | % 7
  c'8 c' c' d' e' e' e' d' c' d' e' c' | % 8
  c'8\mf c' c' d' e' e' e' d' c' d' e' c' | % 9
  bes8 bes bes c' d' d' d' c' bes c' d' bes | % 10
  a8 a a bes c' c' c' bes a bes c' a | % 11
  bes8\f\< bes bes c' d' d' d' c' bes c' d' bes | % 12
  c'8 c' c' d' e' e' e' d' c' d' e' c' | % 13
  a8 a a bes c' c' c' bes a bes c' a | % 14
  a8\fff a a bes c' c' c' bes a bes c' a | % 15
  a8 a a bes c' c' c' bes a bes c' a | % 16
  d'8 d' d' e' f' f' f' e' d' e' f' d' | % 17
  e'8 e' e' f' g' g' g' f' e' f' g' e' | % 18
  a'8 a' a' bes' c'' c'' c'' bes' a' bes' c'' a' | % 19
  r2. a''16\ff^\markup{\italic "rain"} g'' f'' e'' d'' c'' bes' a' g' f' e' d' | % 20
  d''16\f c'' bes' a' g' f' e' d' c' bes a g r2. | % 21
  a'8\mf\> g' f' e' d' c' bes a g f e d | % 22
  d'4.\p^"pizz." a4. f4. d4. | % 23
  R1. | % 24
  R1. | % 25
  d'1.\pp^\markup{\italic "arco"} | % 26
  d'1. | % 27
  cis'1. | % 28
  d'1. | % 29
  d'1. | % 30
  d'1. | % 31
  d'1.\mp\< | % 32
  d'1. | % 33
  d'1.\mf | % 34
  d'2.\>~ d'2.\pp | % 35
  R1. | % 36
  R1. | % 37
  R1. | % 38
  a8\p\<^\markup{\italic "spicc."} a a bes c' c' c' bes a bes c' a | % 39
  a8 a a bes c' c' c' bes a bes c' a | % 40
  bes8 bes bes c' d' d' d' c' bes c' d' bes | % 41
  c'8 c' c' d' e' e' e' d' c' d' e' c' | % 42
  c'8\fff c' c' d' e' e' e' d' c' d' e' c' | % 43
  R1.\fermata | % 44
}

vcMusic = {
  R1. | % 1
  R1. | % 2
  d8\pp^\markup{\italic "spicc., at the tip: eight legs"} d d e f f f e d e f d | % 3
  d8 d d e f f f e d e f d | % 4
  d8 d d e f f f e d e f d | % 5
  e8\p e e f g g g f e f g e | % 6
  f8 f f g a a a g f g a f | % 7
  f8 f f g a a a g f g a f | % 8
  f8\mf f f g a a a g f g a f | % 9
  e8 e e f g g g f e f g e | % 10
  d8 d d e f f f e d e f d | % 11
  e8\f\< e e f g g g f e f g e | % 12
  f8 f f g a a a g f g a f | % 13
  d8 d d e f f f e d e f d | % 14
  d8\fff d d e f f f e d e f d | % 15
  d8 d d e f f f e d e f d | % 16
  g8 g g a bes bes bes a g a bes g | % 17
  a8 a a bes c' c' c' bes a bes c' a | % 18
  d'8 d' d' e' f' f' f' e' d' e' f' d' | % 19
  g8\f g g a bes bes bes a g a bes g | % 20
  d8\mf d d e f f f e d e f d | % 21
  g8\mp\> g g a bes bes bes a g a bes g | % 22
  a4.\p^"pizz." r4. e4. r4. | % 23
  R1. | % 24
  R1. | % 25
  a1.\pp^\markup{\italic "arco"} | % 26
  a1. | % 27
  a1. | % 28
  a1. | % 29
  b1. | % 30
  b1. | % 31
  a1.\mp\< | % 32
  a1. | % 33
  a1.\mf | % 34
  a2.\>~ a2.\pp | % 35
  R1. | % 36
  R1. | % 37
  d8\p\<^\markup{\italic "spicc."} d d e f f f e d e f d | % 38
  d8 d d e f f f e d e f d | % 39
  d8 d d e f f f e d e f d | % 40
  e8 e e f g g g f e f g e | % 41
  f8 f f g a a a g f g a f | % 42
  f8\fff f f g a a a g f g a f | % 43
  R1.\fermata | % 44
}

dbMusic = {
  R1. | % 1
  a,1.\pp^\markup{\italic "senza vibrato, forever"} | % 2
  d1. | % 3
  d1. | % 4
  d1. | % 5
  e1.\p | % 6
  f1. | % 7
  f1. | % 8
  f1.\mf | % 9
  e1. | % 10
  d1. | % 11
  e1.\f\< | % 12
  f1. | % 13
  d1. | % 14
  f1.\fff | % 15
  f1. | % 16
  g1. | % 17
  a1. | % 18
  a1. | % 19
  g1.\ff\> | % 20
  f1. | % 21
  g1. | % 22
  a1. | % 23
  f1.\pp | % 24
  R1. | % 25
  d1.\pp | % 26
  d1. | % 27
  e1. | % 28
  fis1. | % 29
  fis1. | % 30
  e1. | % 31
  d1. | % 32
  e1. | % 33
  fis1. | % 34
  d1. | % 35
  a,1.\pp | % 36
  a,1. | % 37
  d1.\p\< | % 38
  d1. | % 39
  d1. | % 40
  e1. | % 41
  f1. | % 42
  f1.\fff | % 43
  R1.\fermata | % 44
}


marks = {
  \tempo "Inexorably" 4. = 72
  s1.*2
  \tempo \markup { \box \bold \fontsize #2 "A" \hspace #1 "The Climb" }
  s1.*6 \break
  s1.*6 \bar "||" \break
  \tempo \markup { \box \bold \fontsize #2 "B" \hspace #1 "The Rain" }
  s1.*5 \break
  s1.*5 \bar "||"
  \tempo "G. P. (only the dripping remains)"
  s1. \bar "||" \break
  \tempo \markup { \box \bold \fontsize #2 "C" \hspace #1 "The Sun. Weightless" } 4. = 60
  s1.*6 \break
  s1.*4 \bar "||"
  \tempo \markup { \box \bold \fontsize #2 "D" \hspace #1 "Again" } 4. = 72
  s1.*2 \break
  s1.*6 \bar "||"
  \tempo "Cut to black."
  s1. \bar "|."
}

keys = { \time 12/8 \key d \minor s1.*25 \key d \major s1.*10 \key d \minor s1.*9 }
times = { \time 12/8 s1.*44 }

choirWords = \lyricmode { Ah __ Ah __ Ah __ Ah __ }

\book {
  \bookpart {
    \paper { systems-per-page = ##f print-page-number = ##f tagline = ##f }
    \markup \fill-line { \center-column {
      \vspace #4
      \abs-fontsize #16 \italic "To the same patron, a third time"
      \vspace #4
      \abs-fontsize #64 \bold "WATERSPOUT"
      \vspace #2.5
      \abs-fontsize #22 "after the nursery rhyme of the very small spider"
      \vspace #1
      \abs-fontsize #16 "for low brass, organ, piano, wordless chorus, strings, synthesizer and one dripping tap"
      \vspace #3
      \abs-fontsize #15 "The traditional tune, at four speeds at once · op. 3"
      \vspace #1
      \abs-fontsize #15 \bold "SCORE IN C"
      \vspace #4
    } }
    \markup \fill-line {
      \hspace #6
      \override #'(baseline-skip . 3.6) \abs-fontsize #13 \column {
        \bold \abs-fontsize #15 "On the form"
        \vspace #0.6
        "Nothing in this piece is a variation. The tune is"
        "played as written, at four speeds, simultaneously."
        \vspace #0.6
        \bold "One note per bar."
        "The basses, organ pedal and synthesizer play the"
        "tune so slowly that it becomes the harmony. Every"
        "chord change in the piece is the next note of the song."
        \vspace #0.6
        \bold "Six times too slow."
        "The horns play the first line across twelve bars."
        "In the rain and the sun: three times too slow."
        \vspace #0.6
        \bold "Twelve notes per bar."
        "The strings play the entire first line in every bar,"
        "starting on whichever note the basses have reached."
        "The tune is climbing itself."
        \vspace #0.6
        \bold "As sung."
        "The piano plays it once, at letter C, when the sun"
        "comes out. It is the only time anyone will recognise it."
        \vspace #0.6
        "Then the rain is forgotten, and the spider starts again."
        \vspace #2
        \bold \abs-fontsize #15 "Sections"
        \vspace #0.6
        "A  The Climb"
        "B  The Rain"
        "C  The Sun"
        "D  Again"
      }
      \hspace #2
      \override #'(baseline-skip . 3.6) \abs-fontsize #13 \column {
        \bold \abs-fontsize #15 "Instrumentation"
        \vspace #0.6
        "Woodwinds: none. They were not asked."
        "Trumpets: none. Too cheerful."
        "8 Horns"
        "6 Trombones (3 tenor, 3 bass)"
        "2 Tubas"
        "Timpani"
        "Taiko, bass drum, tam-tam"
        "Tick: woodblocks, or a dripping tap, close-miked"
        "Organ"
        "Piano, felt-muted"
        "Synthesizer (sub-bass)"
        "Wordless chorus"
        "Solo cello"
        "Strings: sixty, or six and a great deal of reverb"
        \vspace #2
        \bold \abs-fontsize #15 "Performance notes"
        \vspace #0.6
        "1. Duration: about 2½ minutes, then indefinitely."
        "2. The tick never rushes and never stops, except"
        "    at letter C, where it stops."
        "3. Bar 6: the horns reach F one bar before the basses."
        "    This is not a mistake. They are impatient."
        "4. Letter B: all of the brass, all of the time."
        "5. Bars 20–24: the rain is played by the violins,"
        "    the woodwinds having not been asked."
        "6. Letter C: the pianist plays as if nobody had ever"
        "    thought of this tune before."
        "7. Letter D is not a recapitulation. It is a relapse."
        "8. The last bar is cut off, not ended. No ritardando."
        "    Do not look at the audience."
        "9. D.C. ad infinitum. The spider does not learn."
        "    Nor should it."
      }
      \hspace #1
    }
  }

  \bookpart {
    \header {
      title = "Waterspout"
      subtitle = "after the nursery rhyme of the very small spider"
      composer = "Traditional tune"
      arranger = "at four speeds at once"
      opus = "op. 3"
    }
    \score {
      <<
        \new StaffGroup <<
          \new Staff \with { instrumentName = "Horns 1–4" shortInstrumentName = "Hn. 1–4" midiInstrument = "french horn" }
            << \marks \keys \hnAMusic >>
          \new Staff \with { instrumentName = "Horns 5–8" shortInstrumentName = "Hn. 5–8" midiInstrument = "french horn" }
            << \keys \hnBMusic >>
          \new Staff \with { instrumentName = "Trombones 1–3" shortInstrumentName = "Tbn." midiInstrument = "trombone" }
            << \keys { \clef bass \tbnMusic } >>
          \new Staff \with { instrumentName = "Bass Trombones" shortInstrumentName = "B. Tbn." midiInstrument = "trombone" }
            << \keys { \clef bass \btbnMusic } >>
          \new Staff \with { instrumentName = "2 Tubas" shortInstrumentName = "Tba." midiInstrument = "tuba" }
            << \keys { \clef bass \tubaMusic } >>
        >>
        \new Staff \with { instrumentName = "Timpani" shortInstrumentName = "Timp." midiInstrument = "timpani" }
          << \keys { \clef bass \timpMusic } >>
        \new DrumStaff \with { instrumentName = \markup \bold "Tick" shortInstrumentName = \markup \bold "Tick" }
          << \times \tickMusic >>
        \new DrumStaff \with { instrumentName = "Drums" shortInstrumentName = "Dr." }
          << \times \drumsMusic >>
        \new PianoStaff \with { instrumentName = "Organ" shortInstrumentName = "Org." midiInstrument = "church organ" } <<
          \new Staff << \keys \orgRMusic >>
          \new Staff << \keys { \clef bass \orgLMusic } >>
          \new Staff \with { instrumentName = "Ped." shortInstrumentName = "Ped." } << \keys { \clef bass \orgPMusic } >>
        >>
        \new PianoStaff \with { instrumentName = "Piano" shortInstrumentName = "Pno." midiInstrument = "acoustic grand" } <<
          \new Staff << \keys \pnoRMusic >>
          \new Staff << \keys { \clef bass \pnoLMusic } >>
        >>
        \new Staff \with { instrumentName = "Synthesizer" shortInstrumentName = "Synth." midiInstrument = "synth bass 1" }
          << \keys { \clef bass \synthMusic } >>
        \new ChoirStaff <<
          \new Staff \with { instrumentName = \markup \center-column { "Soprano" "Alto" } shortInstrumentName = \markup \center-column { "S." "A." } midiInstrument = "choir aahs" }
            << \keys \new Voice = "women" \chWMusic >>
          \new Lyrics \lyricsto "women" \choirWords
          \new Staff \with { instrumentName = \markup \center-column { "Tenor" "Bass" } shortInstrumentName = \markup \center-column { "T." "B." } midiInstrument = "choir aahs" }
            << \keys { \clef bass \chMMusic } >>
        >>
        \new Staff \with { instrumentName = "Solo Cello" shortInstrumentName = "Solo Vc." midiInstrument = "cello" }
          << \keys { \clef tenor \soloMusic } >>
        \new StaffGroup <<
          \new Staff \with { instrumentName = "Violins I" shortInstrumentName = "Vn. I" midiInstrument = "string ensemble 1" }
            << \keys \vAMusic >>
          \new Staff \with { instrumentName = "Violins II" shortInstrumentName = "Vn. II" midiInstrument = "string ensemble 1" }
            << \keys \vBMusic >>
          \new Staff \with { instrumentName = "Violas" shortInstrumentName = "Va." midiInstrument = "string ensemble 1" }
            << \keys { \clef alto \vaMusic } >>
          \new Staff \with { instrumentName = "Cellos" shortInstrumentName = "Vc." midiInstrument = "string ensemble 1" }
            << \keys { \clef bass \vcMusic } >>
          \new Staff \with { instrumentName = "Double Basses" shortInstrumentName = "Db." midiInstrument = "string ensemble 1" }
            << \keys { \clef bass \dbMusic } >>
        >>
      >>
      \layout {
        indent = 30\mm
        short-indent = 18\mm
        \context {
          \Score
          \override BarNumber.break-visibility = ##(#f #t #t)
          \override MetronomeMark.font-size = #3
        }
        \context { \Staff \override InstrumentName.font-size = #1 }
        \context { \Lyrics \override LyricText.font-size = #1 }
      }
      \midi { \context { \Score midiChannelMapping = #'instrument } }
    }
  }
}
