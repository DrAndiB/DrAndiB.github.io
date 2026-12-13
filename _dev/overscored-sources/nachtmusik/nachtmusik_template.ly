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

%%PARTS%%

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
