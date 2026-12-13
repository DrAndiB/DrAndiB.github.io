\version "2.24.0"

#(set-default-paper-size "a4")
#(set-global-staff-size 18)

\paper {
  top-margin = 14\mm
  bottom-margin = 14\mm
  left-margin = 18\mm
  right-margin = 18\mm
  indent = 0
  ragged-last = ##f
  ragged-last-bottom = ##t
  system-system-spacing.basic-distance = #19
  system-system-spacing.padding = #5
  print-page-number = ##t
  tagline = \markup \italic "Éteignez en sortant."
}

dark = {
  \override NoteHead.color = #(x11-color 'grey70)
  \override Stem.color = #(x11-color 'grey70)
  \override Dots.color = #(x11-color 'grey70)
}
lit = {
  \revert NoteHead.color
  \revert Stem.color
  \revert Dots.color
}

rightPrint = {
  \clef treble \key c \major
%%RH%%
}

rightSound = {
%%RHM%%
}

left = {
  \clef bass \key c \major
%%LH%%
}

motsDefendus = \lyricmode {
%%LY%%
}

\book {
  \bookpart {
    \paper { print-page-number = ##f tagline = ##f }
    \markup \fill-line { \center-column {
      \vspace #3
      \abs-fontsize #11 \italic "À la même personne, qui n’a toujours pas de plume"
      \vspace #3
      \abs-fontsize #44 \bold "LUNAISON"
      \vspace #1
      \abs-fontsize #17 \italic "(en forme de porte fermée)"
      \vspace #2
      \abs-fontsize #12 "pour piano, une plume (absente), une chandelle (morte) et une porte"
      \vspace #0.6
      \abs-fontsize #11 "d’après « Au clair de la lune » · op. 5"
      \vspace #2.5
      \scale #'(1.5 . 1.5) \line { %%MOONS%% }
      \vspace #3
    } }
    \markup \fill-line {
      \hspace #1
      \override #'(baseline-skip . 2.75) \abs-fontsize #9.5 \column {
        \bold \abs-fontsize #11 "On the form"
        \vspace #0.5
        "The tune is not varied. It is lit."
        \vspace #0.4
        "The piece is one lunar month in nine phases. Every"
        "phase is the first line of the song over the same"
        "four chords. The only thing that changes is how"
        "much of the line is in the light. Notes in shadow"
        "are printed grey and are not played."
        \vspace #0.4
        "The moon waxes from the right. So the tune appears"
        "from its last note backwards: first “-mi Pierrot”,"
        "then “mon ami Pierrot”, and so on. It is complete"
        "only at full moon, where the whole song is heard"
        "once, including the part about the candle."
        \vspace #0.4
        "It also wanes from the right, so the end goes dark"
        "first. The last thing left in the light is the three"
        "notes everybody knows. Then those go as well."
        \vspace #0.4
        "The left hand is the amount of light: one bare"
        "note at new moon, a full chord at full moon."
        \vspace #0.4
        "The words under the waning moon are the last line"
        "of the last verse. They stop at “Mais je sais…”."
        "What the singer knows is that the door closed."
      }
      \hspace #2
      \override #'(baseline-skip . 2.75) \abs-fontsize #9.5 \column {
        \bold \abs-fontsize #11 "Forces"
        \vspace #0.5
        "Piano."
        "A pen. It is absent; its staff is not printed."
        "A candle. It is dead; its staff is not printed either."
        "A door. It has one note, at the end."
        \vspace #1.2
        \bold \abs-fontsize #11 "Performance notes"
        \vspace #0.5
        "1. Duration: about three minutes, or one month."
        "2. Grey notes are in shadow. Do not play them."
        "    Think them, at the correct pitch."
        "3. There are no bar lines and no time signature."
        "    The left hand knows where it is."
        "4. The words are printed. It is forbidden to sing"
        "    them, or to read them aloud to the audience."
        "5. In the southern hemisphere the moon is lit from"
        "    the other side. Play each line from right to left."
        "6. The door: any door will do. Close it; do not slam"
        "    it. The audience may be let out afterwards."
        "7. To be played once a night for twenty-nine and"
        "    a half nights. The half is the difficult one."
        "8. Do not ask the neighbour."
      }
      \hspace #1
    }
  }

  \bookpart {
    \paper { systems-per-page = 4 ragged-last-bottom = ##f }
    \header {
      title = "Lunaison"
      subtitle = \markup \italic "(en forme de porte fermée)"
      composer = "d’après « Au clair de la lune »"
      opus = "op. 5"
    }
    \score {
      <<
        \new PianoStaff <<
          \new Staff = "md" << \new Voice = "mel" \rightPrint >>
          \new Lyrics \lyricsto "mel" \motsDefendus
          \new Staff = "mg" \left
        >>
        \new RhythmicStaff {
          R1*47
          r2 c4->^\markup \italic "La porte se ferma." r4
        }
      >>
      \layout {
        \context {
          \Score
          measureBarType = ""
          \omit BarNumber
          \override MetronomeMark.font-size = #0.5
          \override MetronomeMark.padding = #2.2
        }
        \context { \Staff \omit TimeSignature }
        \context { \RhythmicStaff \omit TimeSignature \RemoveAllEmptyStaves }
        \context { \Lyrics \override LyricText.font-size = #0 \override LyricText.font-shape = #'italic }
      }
    }
    \score {
      <<
        \new PianoStaff \with { midiInstrument = "acoustic grand" } <<
          \new Staff { \tempo 4 = 58 \rightSound }
          \new Staff \left
        >>
        \new DrumStaff \drummode { R1*47 r2 bd4-> r4 }
      >>
      \midi { }
    }
  }
}
