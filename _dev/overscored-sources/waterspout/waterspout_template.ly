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

%%PARTS%%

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
