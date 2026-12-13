\version "2.24.0"

#(set-default-paper-size "a3")
#(set-global-staff-size 13.5)

\paper {
  top-margin = 12\mm
  bottom-margin = 12\mm
  left-margin = 14\mm
  right-margin = 12\mm
  ragged-last = ##f
  ragged-last-bottom = ##t
  system-system-spacing.basic-distance = #22
  system-system-spacing.padding = #6
  print-page-number = ##t
  tagline = \markup \italic "This service terminates here. Please take all your motifs with you."
}

picMusic = {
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
  R1 | % 31
  R1 | % 32
  R1 | % 33
  R1 | % 34
  R1 | % 35
  R1 | % 36
  R1 | % 37
  R1 | % 38
  R1 | % 39
  R1 | % 40
  ees''4->\fff ees''8 ees'' ees''4 g'' | % 41
  bes''4-> g'' ees''2 | % 42
  f''4-> d'' bes'2 | % 43
  bes''4-> g'' ees''2 | % 44
  ees''4-> ees''8 ees'' ees''4 g'' | % 45
  bes''4-> g'' ees''2 | % 46
  f''2-> bes'4-- bes'-- | % 47
  ees''1-> | % 48
  R1 | % 49
  R1 | % 50
  R1 | % 51
  R1 | % 52
  R1 | % 53
  R1\fermata | % 54
}

flMusic = {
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
  ees''8\p^\markup{\italic "wipers: the outline of bars 1 and 2"} g'' bes'' g'' ees''8 g'' bes'' g'' | % 22
  ees''8 g'' bes'' g'' ees''8 g'' bes'' g'' | % 23
  bes'8 d'' f'' d'' bes'8 d'' f'' d'' | % 24
  ees''8 g'' bes'' g'' ees''8 g'' bes'' g'' | % 25
  ees''8 g'' bes'' g'' ees''8 g'' bes'' g'' | % 26
  ees''8 g'' bes'' g'' ees''8 g'' bes'' g'' | % 27
  bes'8 d'' f'' d'' bes'8 d'' f'' d'' | % 28
  ees''8 g'' bes'' g'' ees''8 g'' bes'' g'' | % 29
  ees''8\mf g'' bes'' g'' ees''8 g'' bes'' g'' | % 30
  ees''8 g'' bes'' g'' ees''8 g'' bes'' g'' | % 31
  bes'8 d'' f'' d'' bes'8 d'' f'' d'' | % 32
  ees''8 g'' bes'' g'' ees''8 g'' bes'' g'' | % 33
  ees''8 g'' bes'' g'' ees''8 g'' bes'' g'' | % 34
  ees''8 g'' bes'' g'' ees''8 g'' bes'' g'' | % 35
  bes''1\mf\< | % 36
  b''1 | % 37
  c'''1 | % 38
  des'''1 | % 39
  d'''1 | % 40
  ees'''4->\fff ees'''8 ees''' ees'''4 g''' | % 41
  bes'''4-> g''' ees'''2 | % 42
  f'''4-> d''' bes''2 | % 43
  bes'''4-> g''' ees'''2 | % 44
  ees'''4-> ees'''8 ees''' ees'''4 g''' | % 45
  bes'''4-> g''' ees'''2 | % 46
  f'''2-> bes''4-- bes''-- | % 47
  ees'''1-> | % 48
  R1 | % 49
  R1 | % 50
  R1 | % 51
  R1 | % 52
  R1 | % 53
  R1\fermata | % 54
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
  ees''4--\mf ees''8-. ees''-. ees''4-- g''-- | % 22
  R1 | % 23
  R1 | % 24
  R1 | % 25
  ees''4-- ees''8-. ees''-. ees''4-- g''-- | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  ees''4--\f ees''8-. ees''-. ees''4-- g''-- | % 30
  R1 | % 31
  R1 | % 32
  R1 | % 33
  ees''4-- ees''8-. ees''-. ees''4-- g''-- | % 34
  R1 | % 35
  bes'1\mf\< | % 36
  b'1 | % 37
  c''1 | % 38
  des''1 | % 39
  d''1 | % 40
  ees''4->\fff ees''8 ees'' ees''4 g'' | % 41
  bes''4-> g'' ees''2 | % 42
  f''4-> d'' bes'2 | % 43
  bes''4-> g'' ees''2 | % 44
  ees''4-> ees''8 ees'' ees''4 g'' | % 45
  bes''4-> g'' ees''2 | % 46
  f''2-> bes'4-- bes'-- | % 47
  ees''1-> | % 48
  R1 | % 49
  R1 | % 50
  R1 | % 51
  R1 | % 52
  R1 | % 53
  R1\fermata | % 54
}

clMusic = {
  R1 | % 1
  R1 | % 2
  R1 | % 3
  R1 | % 4
  R1 | % 5
  ees'4--\p ees'8-. ees'-. ees'4-- g'-- | % 6
  R1 | % 7
  R1 | % 8
  R1 | % 9
  ees'4-- ees'8-. ees'-. ees'4-- g'-- | % 10
  R1 | % 11
  R1 | % 12
  R1 | % 13
  ees'4--\mp ees'8-. ees'-. ees'4-- g'-- | % 14
  R1 | % 15
  R1 | % 16
  R1 | % 17
  ees'4-- ees'8-. ees'-. ees'4-- g'-- | % 18
  R1 | % 19
  R1 | % 20
  R1 | % 21
  ees'4--\mf ees'8-. ees'-. ees'4-- g'-- | % 22
  R1 | % 23
  R1 | % 24
  R1 | % 25
  ees'4-- ees'8-. ees'-. ees'4-- g'-- | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  ees'4--\f ees'8-. ees'-. ees'4-- g'-- | % 30
  R1 | % 31
  R1 | % 32
  R1 | % 33
  ees'4-- ees'8-. ees'-. ees'4-- g'-- | % 34
  R1 | % 35
  bes1\mf\< | % 36
  b1 | % 37
  c'1 | % 38
  des'1 | % 39
  d'1 | % 40
  ees'4--\ff^\markup{\italic "still only bar 1"} ees'8-. ees'-. ees'4-- g'-- | % 41
  R1 | % 42
  R1 | % 43
  R1 | % 44
  ees'4-- ees'8-. ees'-. ees'4-- g'-- | % 45
  R1 | % 46
  R1 | % 47
  R1 | % 48
  R1 | % 49
  R1 | % 50
  R1 | % 51
  R1 | % 52
  R1 | % 53
  R1\fermata | % 54
}

fgMusic = {
  ees,2\pp\< ees,2 | % 1
  ees,2 ees,2 | % 2
  g,2 ees,4 ees,4 | % 3
  ees,4 ees,4 g,4 ees,8 ees, | % 4
  ees,8 ees, g, ees, ees, ees, ees, g, | % 5
  ees4--\p^\markup{\italic "a 2: bar 1 of the song"} ees8-. ees-. ees4-- g-- | % 6
  R1 | % 7
  R1 | % 8
  R1 | % 9
  ees4-- ees8-. ees-. ees4-- g-- | % 10
  R1 | % 11
  R1 | % 12
  R1 | % 13
  ees4--\mp ees8-. ees-. ees4-- g-- | % 14
  R1 | % 15
  R1 | % 16
  R1 | % 17
  ees4-- ees8-. ees-. ees4-- g-- | % 18
  R1 | % 19
  R1 | % 20
  R1 | % 21
  ees4--\mf ees8-. ees-. ees4-- g-- | % 22
  R1 | % 23
  R1 | % 24
  R1 | % 25
  ees4-- ees8-. ees-. ees4-- g-- | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  ees4--\f ees8-. ees-. ees4-- g-- | % 30
  R1 | % 31
  R1 | % 32
  R1 | % 33
  ees4-- ees8-. ees-. ees4-- g-- | % 34
  R1 | % 35
  d1\mf\< | % 36
  des1 | % 37
  c1 | % 38
  ces1 | % 39
  bes,1 | % 40
  ees4--\ff^\markup{\italic "still only bar 1"} ees8-. ees-. ees4-- g-- | % 41
  R1 | % 42
  R1 | % 43
  R1 | % 44
  ees4-- ees8-. ees-. ees4-- g-- | % 45
  R1 | % 46
  R1 | % 47
  R1 | % 48
  ees,8\mf\> ees, ees, ees, g, ees, ees, ees, | % 49
  ees,8 g, ees,4 ees,4 ees,4 | % 50
  ees,4 g, ees,2\pp | % 51
  R1 | % 52
  R1 | % 53
  R1\fermata | % 54
}

cfgMusic = {
  ees,1\pp~ | % 1
  ees,1~ | % 2
  ees,1~ | % 3
  ees,1~ | % 4
  ees,1 | % 5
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
  R1 | % 31
  R1 | % 32
  R1 | % 33
  R1 | % 34
  R1 | % 35
  d1\mf\< | % 36
  des1 | % 37
  c1 | % 38
  ces1 | % 39
  bes,1 | % 40
  ees1->\ff | % 41
  ees1 | % 42
  bes,1 | % 43
  ees1 | % 44
  ees1 | % 45
  ees1 | % 46
  des2-> bes,2-> | % 47
  ees4-> r \tuplet 3/2 { ees8-. ees-. ees-. } ees4-> | % 48
  R1 | % 49
  R1 | % 50
  R1 | % 51
  R1 | % 52
  R1 | % 53
  R1\fermata | % 54
}

hnAMusic = {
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
  bes'4->\mp^\markup{\italic "1. solo, from the next street: bar 2 of the song"} g' ees'2 | % 15
  R1 | % 16
  bes'4->\mf^\markup{\italic "a 3, nearer"} g' ees'2 | % 17
  R1 | % 18
  bes'4->\f^\markup{\italic "on board"} g' ees'2 | % 19
  R1 | % 20
  R1 | % 21
  R1 | % 22
  bes'4->\f g' ees'2 | % 23
  R1 | % 24
  bes'4-> g' ees'2 | % 25
  R1 | % 26
  bes'4-> g' ees'2 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  bes'4-> g' ees'2 | % 31
  R1 | % 32
  bes'4-> g' ees'2 | % 33
  R1 | % 34
  bes'4-> g' ees'2 | % 35
  <f' aes'>1\mf\<~^\markup{\italic "the middle stays in its seat"} | % 36
  <f' aes'>1~ | % 37
  <f' aes'>1~ | % 38
  <f' aes'>1~ | % 39
  <f' aes'>1 | % 40
  <ees' g'>1\ff | % 41
  bes'4->\fff^\markup{\italic "bells up"} g' ees'2 | % 42
  <d' f'>1 | % 43
  bes'4-> g' ees'2 | % 44
  <ees' g'>1 | % 45
  bes'4-> g' ees'2 | % 46
  <f' aes'>1 | % 47
  <ees' g' bes'>4-> r \tuplet 3/2 { <ees' g' bes'>8-. q-. q-. } q4-> | % 48
  R1 | % 49
  R1 | % 50
  R1 | % 51
  R1 | % 52
  R1 | % 53
  bes'4--\ppp^\markup{\italic "1. solo, stopped. Then the lights go out."} g'-- ees'2\fermata | % 54
}

hnBMusic = {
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
  bes'4->\f^\markup{\italic "a 3"} g' ees'2 | % 19
  R1 | % 20
  R1 | % 21
  R1 | % 22
  bes'4->\f g' ees'2 | % 23
  R1 | % 24
  bes'4-> g' ees'2 | % 25
  R1 | % 26
  bes'4-> g' ees'2 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  bes'4-> g' ees'2 | % 31
  R1 | % 32
  bes'4-> g' ees'2 | % 33
  R1 | % 34
  bes'4-> g' ees'2 | % 35
  <f' aes'>1\mf\<~ | % 36
  <f' aes'>1~ | % 37
  <f' aes'>1~ | % 38
  <f' aes'>1~ | % 39
  <f' aes'>1 | % 40
  <bes ees'>1\ff | % 41
  bes'4->\fff^\markup{\italic "bells up"} g' ees'2 | % 42
  <bes d'>1 | % 43
  bes'4-> g' ees'2 | % 44
  <bes ees'>1 | % 45
  bes'4-> g' ees'2 | % 46
  <aes des'>2 <aes d'>2 | % 47
  <bes ees'>4-> r \tuplet 3/2 { <bes ees'>8-. q-. q-. } q4-> | % 48
  R1 | % 49
  R1 | % 50
  R1 | % 51
  R1 | % 52
  R1 | % 53
  R1\fermata | % 54
}

tptMusic = {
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
  ees''4--\mf^\markup{\italic "1. solo, con sord."} ees''8-. ees''-. ees''4-- g''-- | % 22
  R1 | % 23
  R1 | % 24
  R1 | % 25
  ees''4-- ees''8-. ees''-. ees''4-- g''-- | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  ees''4--\f^\markup{\italic "a 2, senza sord."} ees''8-. ees''-. ees''4-- g''-- | % 30
  R1 | % 31
  R1 | % 32
  R1 | % 33
  ees''4-- ees''8-. ees''-. ees''4-- g''-- | % 34
  R1 | % 35
  bes'1\mf\<^\markup{\italic "a 4: the top line climbs"} | % 36
  b'1 | % 37
  c''1 | % 38
  des''1 | % 39
  d''1 | % 40
  ees''4->\fff^\markup{\italic "a 4: the whole song, for the first time"} ees''8 ees'' ees''4 g'' | % 41
  bes''4-> g'' ees''2 | % 42
  f''4-> d'' bes'2 | % 43
  bes''4-> g'' ees''2 | % 44
  ees''4-> ees''8 ees'' ees''4 g'' | % 45
  bes''4-> g'' ees''2 | % 46
  f''2-> bes'4-- bes'-- | % 47
  ees''1-> | % 48
  R1 | % 49
  R1 | % 50
  R1 | % 51
  R1 | % 52
  R1 | % 53
  R1\fermata | % 54
}

tbnMusic = {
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
  f4->\f^\markup{\italic "a 3: bar 3 of the song (the doors close)"} d bes,2 | % 24
  R1 | % 25
  R1 | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  R1 | % 31
  f4-> d bes,2 | % 32
  R1 | % 33
  R1 | % 34
  R1 | % 35
  <f aes>1\mf\<~ | % 36
  <f aes>1~ | % 37
  <f aes>1~ | % 38
  <f aes>1~ | % 39
  <f aes>1 | % 40
  <g bes ees'>1\ff | % 41
  <g bes ees'>1 | % 42
  f4->\ff d bes,2 | % 43
  <g bes ees'>1 | % 44
  <g bes ees'>1 | % 45
  <g bes ees'>1 | % 46
  <f aes des'>2 <f aes d'>2 | % 47
  <g bes ees'>4-> r \tuplet 3/2 { <g bes ees'>8-. q-. q-. } q4-> | % 48
  R1 | % 49
  f4--\pp^\markup{\italic "con sord.: the doors, once more"} d-- bes,2 | % 50
  R1 | % 51
  R1 | % 52
  R1 | % 53
  R1\fermata | % 54
}

tbaMusic = {
  ees,1\pp~ | % 1
  ees,1~ | % 2
  ees,1~ | % 3
  ees,1~ | % 4
  ees,1 | % 5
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
  f,4->\f d, bes,,2 | % 24
  R1 | % 25
  R1 | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  R1 | % 31
  f,4-> d, bes,,2 | % 32
  R1 | % 33
  R1 | % 34
  R1 | % 35
  d,1\mf\< | % 36
  des,1 | % 37
  c,1 | % 38
  ces,1 | % 39
  bes,,1 | % 40
  ees,1->\ff | % 41
  ees,1 | % 42
  f,4->\ff d, bes,,2 | % 43
  ees,1 | % 44
  ees,1 | % 45
  ees,1 | % 46
  des,2-> bes,,2-> | % 47
  ees,4-> r \tuplet 3/2 { ees,8-. ees,-. ees,-. } ees,4-> | % 48
  R1 | % 49
  R1 | % 50
  R1 | % 51
  R1 | % 52
  R1 | % 53
  R1\fermata | % 54
}

timpMusic = {
  ees1:32\pp\<~ | % 1
  ees1:32~ | % 2
  ees1:32~ | % 3
  ees1:32~ | % 4
  ees1:32 | % 5
  ees4\p r r2 | % 6
  R1 | % 7
  bes,4 r r2 | % 8
  R1 | % 9
  ees4 r r2 | % 10
  R1 | % 11
  bes,4 r r2 | % 12
  R1 | % 13
  ees4\mp r r2 | % 14
  R1 | % 15
  bes,4 r r2 | % 16
  R1 | % 17
  ees4 r r2 | % 18
  R1 | % 19
  bes,4 r r2 | % 20
  R1 | % 21
  ees4\mf r r2 | % 22
  R1 | % 23
  bes,4 r r2 | % 24
  R1 | % 25
  ees4 r r2 | % 26
  R1 | % 27
  bes,4 r r2 | % 28
  R1 | % 29
  ees4\f r r2 | % 30
  R1 | % 31
  bes,4 r r2 | % 32
  R1 | % 33
  ees4 r r2 | % 34
  R1 | % 35
  R1 | % 36
  R1 | % 37
  R1 | % 38
  R1 | % 39
  bes,1:32\p\< | % 40
  ees4->\ff r r2 | % 41
  R1 | % 42
  bes,4-> r r2 | % 43
  R1 | % 44
  ees4-> r r2 | % 45
  R1 | % 46
  r2 bes,2:32\< | % 47
  ees4->\fff r \tuplet 3/2 { ees8 ees ees } ees4-> | % 48
  R1 | % 49
  R1 | % 50
  R1 | % 51
  R1 | % 52
  R1 | % 53
  R1\fermata | % 54
}

percMusic = \drummode {
  bd1:32\pp\<^\markup{\italic "bass drum"}~ | % 1
  bd1:32~ | % 2
  bd1:32~ | % 3
  bd1:32~ | % 4
  bd1:32\p | % 5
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
  cymc2:32\p\<^\markup{\italic "cymbal hiss, door thud"} bd2->\mf | % 24
  R1 | % 25
  R1 | % 26
  R1 | % 27
  R1 | % 28
  R1 | % 29
  R1 | % 30
  R1 | % 31
  cymc2:32\p\< bd2->\mf | % 32
  R1 | % 33
  R1 | % 34
  R1 | % 35
  R1 | % 36
  R1 | % 37
  R1 | % 38
  cymc1:32\pp\<~ | % 39
  cymc1:32 | % 40
  <cymc bd>4->\ff r r2 | % 41
  R1 | % 42
  cymc2:32\p\< bd2->\mf | % 43
  R1 | % 44
  <cymc bd>4-> r r2 | % 45
  R1 | % 46
  cymc1:32\mf\< | % 47
  <cymc bd>4->\fff r r <cymc bd>4-> | % 48
  R1 | % 49
  R1 | % 50
  R1 | % 51
  R1 | % 52
  R1 | % 53
  R1\fermata | % 54
}

glockMusic = {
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
  R1 | % 31
  R1 | % 32
  R1 | % 33
  R1 | % 34
  R1 | % 35
  R1 | % 36
  R1 | % 37
  R1 | % 38
  R1 | % 39
  R1 | % 40
  ees''4->\fff ees''8 ees'' ees''4 g'' | % 41
  bes''4-> g'' ees''2 | % 42
  f''4-> d'' bes'2 | % 43
  bes''4-> g'' ees''2 | % 44
  ees''4-> ees''8 ees'' ees''4 g'' | % 45
  bes''4-> g'' ees''2 | % 46
  f''2-> bes'4-- bes'-- | % 47
  ees''1-> | % 48
  R1 | % 49
  R1 | % 50
  R1 | % 51
  R1 | % 52
  R1 | % 53
  R1\fermata | % 54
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
  bes''8\p^\markup{\italic "the other wiper (mirror image)"} g'' ees'' g'' bes''8 g'' ees'' g'' | % 22
  bes''8 g'' ees'' g'' bes''8 g'' ees'' g'' | % 23
  f''8 d'' bes' d'' f''8 d'' bes' d'' | % 24
  bes''8 g'' ees'' g'' bes''8 g'' ees'' g'' | % 25
  bes''8 g'' ees'' g'' bes''8 g'' ees'' g'' | % 26
  bes''8 g'' ees'' g'' bes''8 g'' ees'' g'' | % 27
  f''8 d'' bes' d'' f''8 d'' bes' d'' | % 28
  bes''8 g'' ees'' g'' bes''8 g'' ees'' g'' | % 29
  bes''8\mf g'' ees'' g'' bes''8 g'' ees'' g'' | % 30
  bes''8 g'' ees'' g'' bes''8 g'' ees'' g'' | % 31
  f''8 d'' bes' d'' f''8 d'' bes' d'' | % 32
  bes''8 g'' ees'' g'' bes''8 g'' ees'' g'' | % 33
  bes''8 g'' ees'' g'' bes''8 g'' ees'' g'' | % 34
  bes''8 g'' ees'' g'' bes''8 g'' ees'' g'' | % 35
  R1 | % 36
  R1 | % 37
  R1 | % 38
  R1 | % 39
  R1 | % 40
  bes''8\f g'' ees'' g'' bes''8 g'' ees'' g'' | % 41
  bes''8 g'' ees'' g'' bes''8 g'' ees'' g'' | % 42
  f''8 d'' bes' d'' f''8 d'' bes' d'' | % 43
  bes''8 g'' ees'' g'' bes''8 g'' ees'' g'' | % 44
  bes''8 g'' ees'' g'' bes''8 g'' ees'' g'' | % 45
  bes''8 g'' ees'' g'' bes''8 g'' ees'' g'' | % 46
  aes''8 f'' des'' f'' f''8 d'' bes' d'' | % 47
  <ees'' g'' bes''>1 | % 48
  R1 | % 49
  R1 | % 50
  ees''4\pp^\markup{\italic "the wipers stop"} g'' bes'' g'' | % 51
  ees''2 g''2 | % 52
  R1 | % 53
  R1\fermata | % 54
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
  R1 | % 35
  R1 | % 36
  R1 | % 37
  R1 | % 38
  R1 | % 39
  bes2\f\glissando \ottava #1 bes'''2 \ottava #0 | % 40
  ees''8\f g'' bes'' g'' ees''8 g'' bes'' g'' | % 41
  ees''8 g'' bes'' g'' ees''8 g'' bes'' g'' | % 42
  bes'8 d'' f'' d'' bes'8 d'' f'' d'' | % 43
  ees''8 g'' bes'' g'' ees''8 g'' bes'' g'' | % 44
  ees''8 g'' bes'' g'' ees''8 g'' bes'' g'' | % 45
  ees''8 g'' bes'' g'' ees''8 g'' bes'' g'' | % 46
  des''8 f'' aes'' f'' bes'8 d'' f'' d'' | % 47
  <ees' g' bes' ees''>1\arpeggio | % 48
  R1 | % 49
  R1 | % 50
  R1 | % 51
  R1 | % 52
  R1 | % 53
  R1\fermata | % 54
}

harpLMusic = {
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
  ees4\mp r bes, r | % 14
  ees4 r bes, r | % 15
  bes,4 r f r | % 16
  ees4 r bes, r | % 17
  ees4 r bes, r | % 18
  ees4 r bes, r | % 19
  bes,4 r f r | % 20
  ees4 r bes, r | % 21
  ees4 r bes, r | % 22
  ees4 r bes, r | % 23
  bes,4 r f r | % 24
  ees4 r bes, r | % 25
  ees4 r bes, r | % 26
  ees4 r bes, r | % 27
  bes,4 r f r | % 28
  ees4 r bes, r | % 29
  ees4 r bes, r | % 30
  ees4 r bes, r | % 31
  bes,4 r f r | % 32
  ees4 r bes, r | % 33
  ees4 r bes, r | % 34
  ees4 r bes, r | % 35
  R1 | % 36
  R1 | % 37
  R1 | % 38
  R1 | % 39
  R1 | % 40
  R1 | % 41
  R1 | % 42
  R1 | % 43
  R1 | % 44
  R1 | % 45
  R1 | % 46
  R1 | % 47
  R1 | % 48
  R1 | % 49
  R1 | % 50
  R1 | % 51
  R1 | % 52
  R1 | % 53
  R1\fermata | % 54
}

vAMusic = {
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
  R1 | % 31
  R1 | % 32
  R1 | % 33
  R1 | % 34
  R1 | % 35
  f''1\p\<^\markup{\italic "bar 7 of the song, at last; this passenger has waited since the depot"}~ | % 36
  f''1~ | % 37
  f''1~ | % 38
  f''1~ | % 39
  f''2 bes'4-- bes'-- | % 40
  ees'''4->\fff ees'''8 ees''' ees'''4 g''' | % 41
  bes'''4-> g''' ees'''2 | % 42
  f'''4-> d''' bes''2 | % 43
  bes'''4-> g''' ees'''2 | % 44
  ees'''4-> ees'''8 ees''' ees'''4 g''' | % 45
  bes'''4-> g''' ees'''2 | % 46
  f'''2-> bes''4-- bes''-- | % 47
  ees'''1-> | % 48
  ees'''1\pp^\markup{\italic "a street lamp"}~ | % 49
  ees'''1~ | % 50
  ees'''1~ | % 51
  ees'''1~ | % 52
  ees'''1~ | % 53
  ees'''1\fermata | % 54
}

vBMusic = {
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
  ees'4--\mp^\markup{\italic "arco"} ees'8-. ees'-. ees'4-- g'-- | % 14
  R1 | % 15
  R1 | % 16
  R1 | % 17
  ees'4-- ees'8-. ees'-. ees'4-- g'-- | % 18
  R1 | % 19
  R1 | % 20
  R1 | % 21
  ees''16\mf ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' | % 22
  ees''16 ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' | % 23
  d''16 f'' d''-> d'' d'' d'' f'' d''-> d'' d'' d'' f'' d''-> d'' d'' d'' | % 24
  g''16 ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' | % 25
  ees''16-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> | % 26
  ees''16 ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' | % 27
  d''16 d'' f'' d''-> d'' d'' d'' f'' d''-> d'' d'' d'' f'' d''-> d'' d'' | % 28
  ees''16 g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' | % 29
  g''16\f ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' | % 30
  ees''16-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> | % 31
  d''16 d'' d'' f'' d''-> d'' d'' d'' f'' d''-> d'' d'' d'' f'' d''-> d'' | % 32
  ees''16 ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' | % 33
  ees''16 g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' | % 34
  g''16 ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' | % 35
  f''16->\< f'' f'' f'' aes'' f''-> f'' f'' f'' aes'' f''-> f'' f'' f'' aes'' f''-> | % 36
  f''16 f'' f'' aes'' f''-> f'' f'' f'' aes'' f''-> f'' f'' f'' aes'' f''-> f'' | % 37
  f''16 f'' aes'' f''-> f'' f'' f'' aes'' f''-> f'' f'' f'' aes'' f''-> f'' f'' | % 38
  f''16 aes'' f''-> f'' f'' f'' aes'' f''-> f'' f'' f'' aes'' f''-> f'' f'' f'' | % 39
  aes''16 f''-> f'' f'' f'' aes'' f''-> f'' f'' f'' aes'' f''-> f'' f'' f'' aes'' | % 40
  ees''16->\fff ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> | % 41
  ees''16 ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' | % 42
  d''16 d'' f'' d''-> d'' d'' d'' f'' d''-> d'' d'' d'' f'' d''-> d'' d'' | % 43
  ees''16 g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' | % 44
  g''16 ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' | % 45
  ees''16-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> | % 46
  f''16 f'' f'' aes'' f''-> f'' f'' f'' aes'' f''-> f'' f'' f'' aes'' f''-> f'' | % 47
  ees''16 ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' ees'' g'' ees''-> ees'' ees'' | % 48
  R1 | % 49
  R1 | % 50
  R1 | % 51
  R1 | % 52
  R1 | % 53
  R1\fermata | % 54
}

vaMusic = {
  R1 | % 1
  R1 | % 2
  R1 | % 3
  R1 | % 4
  R1 | % 5
  ees'16->\p^\markup{\italic "the accent is the valve coming round"} ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> | % 6
  ees'16 ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' | % 7
  d'16 d' f' d'-> d' d' d' f' d'-> d' d' d' f' d'-> d' d' | % 8
  ees'16 g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' | % 9
  g'16 ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' | % 10
  ees'16-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> | % 11
  d'16 d' d' f' d'-> d' d' d' f' d'-> d' d' d' f' d'-> d' | % 12
  ees'16 ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' | % 13
  ees'16\mp g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' | % 14
  g'16 ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' | % 15
  d'16-> d' d' d' f' d'-> d' d' d' f' d'-> d' d' d' f' d'-> | % 16
  ees'16 ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' | % 17
  ees'16 ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' | % 18
  ees'16 g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' | % 19
  f'16 d'-> d' d' d' f' d'-> d' d' d' f' d'-> d' d' d' f' | % 20
  ees'16-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> | % 21
  ees'16\mf ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' | % 22
  ees'16 ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' | % 23
  d'16 f' d'-> d' d' d' f' d'-> d' d' d' f' d'-> d' d' d' | % 24
  g'16 ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' | % 25
  ees'16-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> | % 26
  ees'16 ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' | % 27
  d'16 d' f' d'-> d' d' d' f' d'-> d' d' d' f' d'-> d' d' | % 28
  ees'16 g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' | % 29
  g'16\f ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' | % 30
  ees'16-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> | % 31
  d'16 d' d' f' d'-> d' d' d' f' d'-> d' d' d' f' d'-> d' | % 32
  ees'16 ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' | % 33
  ees'16 g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' | % 34
  g'16 ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' | % 35
  f'16->\< f' f' f' aes' f'-> f' f' f' aes' f'-> f' f' f' aes' f'-> | % 36
  f'16 f' f' aes' f'-> f' f' f' aes' f'-> f' f' f' aes' f'-> f' | % 37
  f'16 f' aes' f'-> f' f' f' aes' f'-> f' f' f' aes' f'-> f' f' | % 38
  f'16 aes' f'-> f' f' f' aes' f'-> f' f' f' aes' f'-> f' f' f' | % 39
  aes'16 f'-> f' f' f' aes' f'-> f' f' f' aes' f'-> f' f' f' aes' | % 40
  ees'16->\fff ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> | % 41
  ees'16 ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' | % 42
  d'16 d' f' d'-> d' d' d' f' d'-> d' d' d' f' d'-> d' d' | % 43
  ees'16 g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' | % 44
  g'16 ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' | % 45
  ees'16-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> | % 46
  f'16 f' f' aes' f'-> f' f' f' aes' f'-> f' f' f' aes' f'-> f' | % 47
  ees'16 ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' ees' g' ees'-> ees' ees' | % 48
  R1 | % 49
  R1 | % 50
  R1 | % 51
  R1 | % 52
  R1 | % 53
  R1\fermata | % 54
}

vcMusic = {
  ees,2\pp\<^\markup{\italic "the engine turns over"} ees,2 | % 1
  ees,2 ees,2 | % 2
  g,2 ees,4 ees,4 | % 3
  ees,4 ees,4 g,4 ees,8 ees, | % 4
  ees,8 ees, g, ees, ees, ees, ees, g, | % 5
  ees4\p^"pizz." r bes, r | % 6
  ees4 r bes, r | % 7
  bes,4 r f r | % 8
  ees4 r bes, r | % 9
  ees4 r bes, r | % 10
  ees4 r bes, r | % 11
  bes,4 r f r | % 12
  ees4 r bes, r | % 13
  ees4\mp r bes, r | % 14
  ees4 r bes, r | % 15
  bes,4 r f r | % 16
  ees4 r bes, r | % 17
  ees4 r bes, r | % 18
  ees4 r bes, r | % 19
  bes,4 r f r | % 20
  ees4 r bes, r | % 21
  ees4\mf r bes, r | % 22
  ees4 r bes, r | % 23
  bes,4 r f r | % 24
  ees4 r bes, r | % 25
  ees4 r bes, r | % 26
  ees4 r bes, r | % 27
  bes,4 r f r | % 28
  ees4 r bes, r | % 29
  ees4\f r bes, r | % 30
  ees4 r bes, r | % 31
  bes,4 r f r | % 32
  ees4 r bes, r | % 33
  ees4 r bes, r | % 34
  ees4 r bes, r | % 35
  d1\mf\<^"arco" | % 36
  des1 | % 37
  c1 | % 38
  ces1 | % 39
  bes,1 | % 40
  ees4->\ff bes, ees bes, | % 41
  ees4-> bes, ees bes, | % 42
  bes,4-> f bes, f | % 43
  ees4-> bes, ees bes, | % 44
  ees4-> bes, ees bes, | % 45
  ees4-> bes, ees bes, | % 46
  des2-> bes,2-> | % 47
  ees4-> r \tuplet 3/2 { ees8-. ees-. ees-. } ees4-> | % 48
  ees,8\f\> ees, ees, ees, g, ees, ees, ees, | % 49
  ees,8 g, ees,4 ees,4 ees,4 | % 50
  ees,4 g,4 ees,2 | % 51
  ees,2\pp ees,2 | % 52
  ees,2 g,2 | % 53
  ees,4\pp^"pizz." r r2\fermata | % 54
}

kbMusic = {
  ees2\pp\<^\markup{\italic "the engine turns over"} ees2 | % 1
  ees2 ees2 | % 2
  g2 ees4 ees4 | % 3
  ees4 ees4 g4 ees8 ees | % 4
  ees8 ees g ees ees ees ees g | % 5
  ees4\p^"pizz." r bes, r | % 6
  ees4 r bes, r | % 7
  bes,4 r f r | % 8
  ees4 r bes, r | % 9
  ees4 r bes, r | % 10
  ees4 r bes, r | % 11
  bes,4 r f r | % 12
  ees4 r bes, r | % 13
  ees4\mp r bes, r | % 14
  ees4 r bes, r | % 15
  bes,4 r f r | % 16
  ees4 r bes, r | % 17
  ees4 r bes, r | % 18
  ees4 r bes, r | % 19
  bes,4 r f r | % 20
  ees4 r bes, r | % 21
  ees4\mf r bes, r | % 22
  ees4 r bes, r | % 23
  bes,4 r f r | % 24
  ees4 r bes, r | % 25
  ees4 r bes, r | % 26
  ees4 r bes, r | % 27
  bes,4 r f r | % 28
  ees4 r bes, r | % 29
  ees4\f r bes, r | % 30
  ees4 r bes, r | % 31
  bes,4 r f r | % 32
  ees4 r bes, r | % 33
  ees4 r bes, r | % 34
  ees4 r bes, r | % 35
  d1\mf\<^"arco"^\markup{\italic "the bass sinks"} | % 36
  des1 | % 37
  c1 | % 38
  ces1 | % 39
  bes,1 | % 40
  ees4->\ff bes, ees bes, | % 41
  ees4-> bes, ees bes, | % 42
  bes,4-> f bes, f | % 43
  ees4-> bes, ees bes, | % 44
  ees4-> bes, ees bes, | % 45
  ees4-> bes, ees bes, | % 46
  des2-> bes,2-> | % 47
  ees4-> r \tuplet 3/2 { ees8-. ees-. ees-. } ees4-> | % 48
  ees8\f\> ees ees ees g ees ees ees | % 49
  ees8 g ees4 ees4 ees4 | % 50
  ees4 g4 ees2 | % 51
  ees2\pp ees2 | % 52
  ees2 g2 | % 53
  ees4\pp^"pizz." r r2\fermata | % 54
}


marks = {
  \tempo "Depot. Before dawn" 4 = 126
  s1*5 \bar "||" \break
  \tempo \markup { \box \bold \fontsize #2 "A" \hspace #1 "First run. The wheels" }
  s1*4 \break s1*4 \bar "||" \break
  \tempo \markup { \box \bold \fontsize #2 "B" \hspace #1 "First stop. The horn boards" }
  s1*4 \break s1*4 \bar "||" \break
  \tempo \markup { \box \bold \fontsize #2 "C" \hspace #1 "Second stop. The doors" }
  s1*4 \break s1*4 \bar "||" \break
  \tempo \markup { \box \bold \fontsize #2 "D" \hspace #1 "Third run. Nearly full" }
  s1*3 \break s1*3 \bar "||" \break
  \pageBreak
  \tempo "Up the hill, broadening (an omnibus progression, naturally)" 4 = 96
  s1*5 \bar "||" \break
  \tempo \markup { \box \bold \fontsize #2 "E" \hspace #1 "Terminus. Every seat taken" } 4 = 120
  s1*4 \break s1*4 \bar "||" \break
  \tempo \markup { \box \bold \fontsize #2 "F" \hspace #1 "Depot. After dark" }
  s1*6 \bar "|."
}

keys = { \time 4/4 \key ees \major s1*54 }
times = { \time 4/4 s1*54 }

\book {
  \bookpart {
    \paper { print-page-number = ##f tagline = ##f }
    \markup \fill-line { \center-column {
      \vspace #2
      \abs-fontsize #16 \italic "To the same patron, who asked for this one twice"
      \vspace #3
      \abs-fontsize #64 \bold "OMNIBUS"
      \vspace #2.5
      \abs-fontsize #22 "a cumulative overture after the nursery rhyme of the bus"
      \vspace #1
      \abs-fontsize #16 "for large orchestra, boarding one section at a time"
      \vspace #3
      \abs-fontsize #15 "The traditional tune, taken apart and put back · op. 4"
      \vspace #1
      \abs-fontsize #15 \bold "SCORE IN C"
      \vspace #3
    } }
    \markup \fill-line {
      \hspace #6
      \override #'(baseline-skip . 3.2) \abs-fontsize #12 \column {
        \bold \abs-fontsize #15 "On the form"
        \vspace #0.6
        "Omnibus: Latin, “for everyone”. Also the long word"
        "for bus. Also, in harmony textbooks, a progression"
        "in which the outer voices move apart while the middle"
        "ones stay in their seats. All three meanings apply."
        \vspace #0.6
        "Nothing here is a variation. The tune has been taken"
        "apart into passengers. Each plays only its own bars"
        "of the song, unaltered, and only when they come round."
        \vspace #0.6
        \bold "The Wheels: bars 1 and 5."
        "Bassoons and clarinets. Underneath, the violas loop"
        "the same five notes in sixteenths: five against"
        "sixteen, so the accent travels round the bar like"
        "the valve on a tyre."
        \vspace #0.6
        \bold "The Horn: bars 2, 4 and 6."
        "Played, inevitably, by the horns."
        \vspace #0.6
        \bold "The Doors: bar 3."
        "Trombones."
        \vspace #0.6
        \bold "The Last Passenger: bars 7 and 8."
        "First violins, who wait 35 bars to play five notes."
        \vspace #0.6
        \bold "The Wipers: the outline of bars 1 and 2."
        "Flutes, with the celesta in mirror image."
        \vspace #0.6
        "The route is the tune's own eight bars of harmony,"
        "driven five times. One passenger boards per run, so"
        "the song begins full of holes and fills up stop by stop."
        "On the fourth run the last two bars are stretched over"
        "an omnibus progression; the note held in the middle"
        "of it is the tune's next note. On the fifth run every"
        "seat is taken and the song is heard whole for the first"
        "time. Then everyone gets off."
      }
      \hspace #2
      \override #'(baseline-skip . 3.2) \abs-fontsize #12 \column {
        \bold \abs-fontsize #15 "Instrumentation"
        \vspace #0.6
        "Piccolo"
        "2 Flutes"
        "2 Oboes"
        "2 Clarinets"
        "2 Bassoons"
        "Contrabassoon"
        \vspace #0.6
        "6 Horns"
        "4 Trumpets"
        "3 Trombones"
        "Tuba"
        \vspace #0.6
        "Timpani"
        "Percussion: bass drum, cymbals"
        "Glockenspiel"
        "Celesta"
        "Harp"
        \vspace #0.6
        "Strings"
        \vspace #2
        \bold \abs-fontsize #15 "Performance notes"
        \vspace #0.6
        "1. Duration: about 2 minutes."
        "2. Written at concert pitch."
        "3. Nobody plays a bar that is not theirs. The rests"
        "    are the piece; please count them with conviction."
        "4. Violas, letter A onwards: accent every fifth"
        "    sixteenth, wherever it falls. It will feel wrong."
        "    It comes home every five bars."
        "5. Horns at letter B: the first call from off-stage,"
        "    the second from the wings, the third seated."
        "6. Bars 36–40: outer voices move, inner voices hold."
        "    The first violins' F is not an accompaniment."
        "    It is bar 7, and they have earned it."
        "7. Letter E: everyone continues to play only their"
        "    own bars. The trumpets are the exception;"
        "    someone had to be."
        "8. The staves board one at a time as well: an empty"
        "    staff is not printed. Watch the page fill up."
        "9. Last bar: the wheels stop on bar 1 and the horn"
        "    answers with bar 2. The song is starting again."
        "    Do not let it."
      }
      \hspace #1
    }
  }

  \bookpart {
    \header {
      title = "Omnibus"
      subtitle = "a cumulative overture after the nursery rhyme of the bus"
      composer = "Traditional tune"
      arranger = "taken apart and put back"
      opus = "op. 4"
    }
    \score {
      <<
        \new StaffGroup <<
          \new Staff \with { instrumentName = "Piccolo" shortInstrumentName = "Picc." midiInstrument = "flute" }
            << \marks \keys \picMusic >>
          \new Staff \with { instrumentName = "2 Flutes" shortInstrumentName = "Fl." midiInstrument = "flute" }
            << \keys \flMusic >>
          \new Staff \with { instrumentName = "2 Oboes" shortInstrumentName = "Ob." midiInstrument = "oboe" }
            << \keys \obMusic >>
          \new Staff \with { instrumentName = "2 Clarinets" shortInstrumentName = "Cl." midiInstrument = "clarinet" }
            << \keys \clMusic >>
          \new Staff \with { instrumentName = "2 Bassoons" shortInstrumentName = "Bsn." midiInstrument = "bassoon" }
            << \keys { \clef bass \fgMusic } >>
          \new Staff \with { instrumentName = "Contrabassoon" shortInstrumentName = "Cbsn." midiInstrument = "bassoon" }
            << \keys { \clef bass \cfgMusic } >>
        >>
        \new StaffGroup <<
          \new Staff \with { instrumentName = "Horns 1–3" shortInstrumentName = "Hn. 1–3" midiInstrument = "french horn" }
            << \keys \hnAMusic >>
          \new Staff \with { instrumentName = "Horns 4–6" shortInstrumentName = "Hn. 4–6" midiInstrument = "french horn" }
            << \keys \hnBMusic >>
          \new Staff \with { instrumentName = "4 Trumpets" shortInstrumentName = "Tpt." midiInstrument = "trumpet" }
            << \keys \tptMusic >>
          \new Staff \with { instrumentName = "3 Trombones" shortInstrumentName = "Tbn." midiInstrument = "trombone" }
            << \keys { \clef bass \tbnMusic } >>
          \new Staff \with { instrumentName = "Tuba" shortInstrumentName = "Tba." midiInstrument = "tuba" }
            << \keys { \clef bass \tbaMusic } >>
        >>
        \new Staff \with { instrumentName = "Timpani" shortInstrumentName = "Timp." midiInstrument = "timpani" }
          << \keys { \clef bass \timpMusic } >>
        \new DrumStaff \with { instrumentName = "Percussion" shortInstrumentName = "Perc." }
          << \times \percMusic >>
        \new Staff \with { instrumentName = "Glockenspiel" shortInstrumentName = "Glock." midiInstrument = "glockenspiel" }
          << \keys \glockMusic >>
        \new Staff \with { instrumentName = "Celesta" shortInstrumentName = "Cel." midiInstrument = "celesta" }
          << \keys \celMusic >>
        \new PianoStaff \with { instrumentName = "Harp" shortInstrumentName = "Hp." midiInstrument = "orchestral harp" } <<
          \new Staff << \keys \harpRMusic >>
          \new Staff << \keys { \clef bass \harpLMusic } >>
        >>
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
            << \keys { \clef bass \kbMusic } >>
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
        \context { \Staff \RemoveAllEmptyStaves \override InstrumentName.font-size = #1 }
        \context { \DrumStaff \RemoveAllEmptyStaves }
        \context { \Lyrics \override LyricText.font-size = #1 }
      }
      \midi { \context { \Score midiChannelMapping = #'instrument } }
    }
  }
}
