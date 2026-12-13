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

%%PARTS%%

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
