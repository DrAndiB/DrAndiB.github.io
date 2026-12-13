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
  tagline = \markup \italic "Ende des Vorspiels. Es folgen vier Abende."
}

%%PARTS%%

marks = {
  \tempo "Ruhig heitere Schwimmbewegung" 4 = 66
  s2*8 \break s2*8 \bar "||" \break
  \tempo \markup { \box \bold \fontsize #2 "A" \hspace #1 "Unter Wasser. Grünliche Dämmerung" }
  \repeat unfold 7 { s2*8 \break }
  s2*4 \bar "||"
  \tempo \markup { \box \bold \fontsize #2 "B" \hspace #1 "Auftauchen. Eine nach der anderen richtet sich auf" }
  s2*4 \break s2*6 \bar "||"
  \tempo \markup { \box \bold \fontsize #2 "C" \hspace #1 "An der Oberfläche. Helles Tageslicht" }
  s2*2 \break s2*8 \break s2*8 \break s2*2 \bar "||"
  \tempo \markup { \box \bold \fontsize #2 "D" \hspace #1 "Sehr breit" }
  s2*6 \break s2*8 \break s2*6 \bar "||"
  \tempo \markup { \box \bold \fontsize #2 "E" \hspace #1 "Schwänzchen in die Höh’" }
  s2*2 \break s2*4 \bar "||"
  \tempo "Der Vorhang hebt sich"
  s2*4 \bar "|."
}

keys = { \time 2/4 \key ees \major s2*136 }
times = { \time 2/4 s2*136 }

\book {
  \bookpart {
    \paper { print-page-number = ##f tagline = ##f }
    \markup \fill-line { \center-column {
      \vspace #3
      \abs-fontsize #15 \italic "Demselben Auftraggeber, der es größer wollte"
      \vspace #3
      \abs-fontsize #46 \bold "DER RING DES ENTCHENS"
      \vspace #1.5
      \abs-fontsize #18 "Ein Bühnenfestspiel für drei Tage und einen Vorabend"
      \vspace #2.5
      \abs-fontsize #26 "Vorabend: Das Seegold"
      \vspace #1
      \abs-fontsize #34 \bold "VORSPIEL"
      \vspace #1.5
      \abs-fontsize #15 "136 Takte über einem einzigen Es · Partitur in C · op. 7"
      \vspace #3
    } }
    \markup \fill-line {
      \hspace #5
      \override #'(baseline-skip . 3.5) \abs-fontsize #12.5 \column {
        \bold \abs-fontsize #15 "On the form"
        \vspace #0.6
        "The model is the prelude to Das Rheingold: 136 bars"
        "over one low E-flat, rising from the bed of the river."
        "This prelude has the same number of bars and the same"
        "bass note, and it never moves either."
        \vspace #0.5
        \bold "The song is a round."
        "Sung by five voices two bars apart, “Alle meine"
        "Entchen” makes exactly two chords, in alternation:"
        "one bar leaning, one bar at rest. It can therefore"
        "sit on a single bass note for as long as anyone likes."
        \vspace #0.5
        \bold "So is its reflection."
        "Under water (letter A) you hear the tune upside down,"
        "as found in the mirror fugue. It is also a round, and"
        "it comes to rest on the same chord. It enters at the"
        "bottom of the orchestra and climbs."
        \vspace #0.5
        \bold "Surfacing."
        "From bar 77 each voice, as it finishes a line, starts"
        "the next one the right way up. Because both rounds"
        "rest on the same chord, there is no seam."
        \vspace #0.5
        \bold "The surface."
        "At bar 87, eight horns, two bars apart, in a row."
        "At bar 107 the brass play the tune at half speed."
        "The waves throughout are its first five notes."
        \vspace #0.5
        "Then the curtain rises. The four evenings that follow"
        "last about fifteen hours and are not included."
        \vspace #2
        \bold \abs-fontsize #15 "Forces"
        \vspace #0.6
        "3 flutes, 3 oboes, English horn, 3 clarinets, bass"
        "clarinet, 3 bassoons · 8 horns, 3 trumpets, 4 trombones,"
        "contrabass tuba · timpani, cymbals · 6 harps ·"
        "strings (16, 16, 12, 12, 8) · one duck"
      }
      \hspace #3
      \override #'(baseline-skip . 3.5) \abs-fontsize #12.5 \column {
        \bold \abs-fontsize #15 "Leitmotive"
        \vspace #1
        \line { \pad-to-box #'(0 . 30) #'(-2 . 2) \center-column { \bold "See-Motiv" \italic \abs-fontsize #9 "der See" } \hspace #2 \score { \new Staff \with { \omit TimeSignature } { \clef bass \key ees \major \time 2/4 <ees, bes,>2\fermata \bar "" } \layout { indent = 0 ragged-right = ##t \context { \Score \omit BarNumber } } } }
        \vspace #0.8
        \line { \pad-to-box #'(0 . 30) #'(-2 . 2) \center-column { \bold "Wellen-Motiv" \italic \abs-fontsize #9 "die Wellen" } \hspace #2 \score { \new Staff \with { \omit TimeSignature } { \clef treble \key ees \major \time 2/4 ees'8 f' g' aes' bes' aes' g' f' \bar "" } \layout { indent = 0 ragged-right = ##t \context { \Score \omit BarNumber } } } }
        \vspace #0.8
        \line { \pad-to-box #'(0 . 30) #'(-2 . 2) \center-column { \bold "Entchen-Motiv" \italic \abs-fontsize #9 "über Wasser" } \hspace #2 \score { \new Staff \with { \omit TimeSignature } { \clef treble \key ees \major \time 2/4 ees'8 f' g' aes' bes'4 bes' c''8 c'' c'' c'' bes'2 \bar "" } \layout { indent = 0 ragged-right = ##t \context { \Score \omit BarNumber } } } }
        \vspace #0.8
        \line { \pad-to-box #'(0 . 30) #'(-2 . 2) \center-column { \bold "Köpfchen-Motiv" \italic \abs-fontsize #9 "dasselbe, von unten" } \hspace #2 \score { \new Staff \with { \omit TimeSignature } { \clef treble \key ees \major \time 2/4 bes'8 aes' g' f' ees'4 ees' d'8 d' d' d' ees'2 \bar "" } \layout { indent = 0 ragged-right = ##t \context { \Score \omit BarNumber } } } }
        \vspace #0.8
        \line { \pad-to-box #'(0 . 30) #'(-2 . 2) \center-column { \bold "Schwänzchen-Motiv" \italic \abs-fontsize #9 "in die Höh’" } \hspace #2 \score { \new Staff \with { \omit TimeSignature } { \clef treble \key ees \major \time 2/4 d'8-> d' d' d' ees'2 \bar "" } \layout { indent = 0 ragged-right = ##t \context { \Score \omit BarNumber } } } }
        \vspace #2.5
        \bold \abs-fontsize #15 "Performance notes"
        \vspace #0.6
        "1. Duration: about four minutes. Harmonic analysis: I."
        "2. Half the double basses tune the E string down to"
        "    E-flat, as in the model. They may tune it back in 1876."
        "3. Staves are printed only once their instrument has"
        "    entered. The first page is therefore mostly lake."
        "4. The eight horns are to stand in a row."
        "5. All six harps are required. Five will not do."
        "6. The audience is not to applaud after the prelude."
        "    There are fifteen hours to go."
        "7. The duck has one note. It is the first line of the"
        "    libretto, and the only one so far written."
      }
      \hspace #1
    }
  }

  \bookpart {
    \header {
      title = "Der Ring des Entchens"
      subtitle = "Vorabend: Das Seegold · Vorspiel"
      composer = "über »Alle meine Entchen«"
      arranger = "136 Takte über einem Es"
      opus = "op. 7"
    }
    \score {
      <<
        \new StaffGroup <<
          \new Staff \with { instrumentName = "3 Flöten" shortInstrumentName = "Fl." midiInstrument = "flute" }
            << \marks \keys \flMusic >>
          \new Staff \with { instrumentName = "3 Oboen" shortInstrumentName = "Ob." midiInstrument = "oboe" }
            << \keys \obMusic >>
          \new Staff \with { instrumentName = "Englischhorn" shortInstrumentName = "Eh." midiInstrument = "oboe" }
            << \keys \ehMusic >>
          \new Staff \with { instrumentName = "3 Klarinetten" shortInstrumentName = "Kl." midiInstrument = "clarinet" }
            << \keys \clMusic >>
          \new Staff \with { instrumentName = "Bassklarinette" shortInstrumentName = "Bkl." midiInstrument = "clarinet" }
            << \keys { \clef bass \bklMusic } >>
          \new Staff \with { instrumentName = "3 Fagotte" shortInstrumentName = "Fg." midiInstrument = "bassoon" }
            << \keys { \clef bass \fgMusic } >>
        >>
        \new StaffGroup <<
          \new Staff \with { instrumentName = "1. Horn" shortInstrumentName = "1. Hr." midiInstrument = "french horn" }
            << \keys \hnAMusic >>
          \new Staff \with { instrumentName = "2. Horn" shortInstrumentName = "2. Hr." midiInstrument = "french horn" }
            << \keys { \clef bass \hnBMusic } >>
          \new Staff \with { instrumentName = "3. Horn" shortInstrumentName = "3. Hr." midiInstrument = "french horn" }
            << \keys \hnCMusic >>
          \new Staff \with { instrumentName = "4. Horn" shortInstrumentName = "4. Hr." midiInstrument = "french horn" }
            << \keys { \clef bass \hnDMusic } >>
          \new Staff \with { instrumentName = "5. Horn" shortInstrumentName = "5. Hr." midiInstrument = "french horn" }
            << \keys \hnEMusic >>
          \new Staff \with { instrumentName = "6. Horn" shortInstrumentName = "6. Hr." midiInstrument = "french horn" }
            << \keys { \clef bass \hnFMusic } >>
          \new Staff \with { instrumentName = "7. Horn" shortInstrumentName = "7. Hr." midiInstrument = "french horn" }
            << \keys \hnGMusic >>
          \new Staff \with { instrumentName = "8. Horn" shortInstrumentName = "8. Hr." midiInstrument = "french horn" }
            << \keys { \clef bass \hnHMusic } >>
        >>
        \new StaffGroup <<
          \new Staff \with { instrumentName = "3 Trompeten" shortInstrumentName = "Trp." midiInstrument = "trumpet" }
            << \keys \tptMusic >>
          \new Staff \with { instrumentName = "4 Posaunen" shortInstrumentName = "Pos." midiInstrument = "trombone" }
            << \keys { \clef bass \posMusic } >>
          \new Staff \with { instrumentName = "Kontrabasstuba" shortInstrumentName = "Kbtb." midiInstrument = "tuba" }
            << \keys { \clef bass \tbaMusic } >>
        >>
        \new Staff \with { instrumentName = "Pauken" shortInstrumentName = "Pk." midiInstrument = "timpani" }
          << \keys { \clef bass \timpMusic } >>
        \new DrumStaff \with { instrumentName = "Becken" shortInstrumentName = "Bck." }
          << \times \percMusic >>
        \new PianoStaff \with { instrumentName = "6 Harfen" shortInstrumentName = "Hf." midiInstrument = "orchestral harp" } <<
          \new Staff << \keys \harpRMusic >>
          \new Staff << \keys { \clef bass \harpLMusic } >>
        >>
        \new RhythmicStaff \with { instrumentName = \markup \bold "Ente" shortInstrumentName = \markup \bold "Ente" midiInstrument = "bird tweet" }
          << \times \new Voice = "duck" \duckMusic >>
        \new Lyrics \lyricsto "duck" { "Quak." }
        \new StaffGroup <<
          \new Staff \with { instrumentName = "1. Violinen" shortInstrumentName = "1. Vl." midiInstrument = "string ensemble 1" }
            << \keys \vAMusic >>
          \new Staff \with { instrumentName = "2. Violinen" shortInstrumentName = "2. Vl." midiInstrument = "string ensemble 1" }
            << \keys \vBMusic >>
          \new Staff \with { instrumentName = "Bratschen" shortInstrumentName = "Br." midiInstrument = "string ensemble 1" }
            << \keys { \clef alto \vaMusic } >>
          \new Staff \with { instrumentName = "Violoncelli" shortInstrumentName = "Vc." midiInstrument = "string ensemble 1" }
            << \keys { \clef bass \vcMusic } >>
          \new Staff \with { instrumentName = "Kontrabässe" shortInstrumentName = "Kb." midiInstrument = "string ensemble 1" }
            << \keys { \clef bass \kbMusic } >>
        >>
      >>
      \layout {
        indent = 28\mm
        short-indent = 16\mm
        \context {
          \Score
          \override BarNumber.break-visibility = ##(#f #t #t)
          \override MetronomeMark.font-size = #3
        }
        \context { \Staff \RemoveAllEmptyStaves \override InstrumentName.font-size = #1 }
        \context { \DrumStaff \RemoveAllEmptyStaves }
        \context { \RhythmicStaff \RemoveAllEmptyStaves }
        \context { \Lyrics \override LyricText.font-size = #1 }
      }
      \midi { \context { \Score midiChannelMapping = #'instrument } }
    }
  }
}
