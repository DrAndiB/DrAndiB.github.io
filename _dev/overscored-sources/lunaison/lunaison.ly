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
  \tempo \markup { \raise #0.7 { \draw-circle #1.25 #0.13 ##t } \hspace #1.6 \bold "Nouvelle lune." \hspace #1 \normal-text \italic "Sans chandelle. La mélodie n’est pas encore levée; ne la cherchez pas." } \dark c''4_\markup{\italic \tiny "notes grises: dans l’ombre. Ne pas les jouer; les penser."} c''4 c''4 d''4 | e''2 d''2 | c''4 e''4 d''4 d''4 | c''1 | \lit \bar "||" \break
  \tempo \markup { \raise #0.7 { \combine \draw-circle #1.25 #0.13 ##f \override #'(filled . #t) \path #0.02 #'((moveto 0.000 1.250) (lineto -0.217 1.231) (lineto -0.428 1.175) (lineto -0.625 1.083) (lineto -0.803 0.958) (lineto -0.958 0.803) (lineto -1.083 0.625) (lineto -1.175 0.428) (lineto -1.231 0.217) (lineto -1.250 0.000) (lineto -1.231 -0.217) (lineto -1.175 -0.428) (lineto -1.083 -0.625) (lineto -0.958 -0.803) (lineto -0.803 -0.958) (lineto -0.625 -1.083) (lineto -0.428 -1.175) (lineto -0.217 -1.231) (lineto -0.000 -1.250) (lineto 0.000 -1.250) (lineto 0.109 -1.231) (lineto 0.214 -1.175) (lineto 0.313 -1.083) (lineto 0.402 -0.958) (lineto 0.479 -0.803) (lineto 0.541 -0.625) (lineto 0.587 -0.428) (lineto 0.616 -0.217) (lineto 0.625 0.000) (lineto 0.616 0.217) (lineto 0.587 0.428) (lineto 0.541 0.625) (lineto 0.479 0.803) (lineto 0.402 0.958) (lineto 0.313 1.083) (lineto 0.214 1.175) (lineto 0.109 1.231) (lineto 0.000 1.250) (closepath)) } \hspace #1.6 \bold "Premier croissant." \hspace #1 \normal-text \italic "Du bout de la plume (que vous n’avez pas)." } \dark c''4 c''4 c''4 d''4 | e''2 d''2 | c''4 e''4 \lit d''4 d''4 | c''1 | \bar "||" \break
  \tempo \markup { \raise #0.7 { \combine \draw-circle #1.25 #0.13 ##f \override #'(filled . #t) \path #0.02 #'((moveto 0.000 1.250) (lineto -0.217 1.231) (lineto -0.428 1.175) (lineto -0.625 1.083) (lineto -0.803 0.958) (lineto -0.958 0.803) (lineto -1.083 0.625) (lineto -1.175 0.428) (lineto -1.231 0.217) (lineto -1.250 0.000) (lineto -1.231 -0.217) (lineto -1.175 -0.428) (lineto -1.083 -0.625) (lineto -0.958 -0.803) (lineto -0.803 -0.958) (lineto -0.625 -1.083) (lineto -0.428 -1.175) (lineto -0.217 -1.231) (lineto -0.000 -1.250) (lineto 0.000 -1.250) (lineto 0.000 -1.231) (lineto 0.000 -1.175) (lineto 0.000 -1.083) (lineto 0.000 -0.958) (lineto 0.000 -0.803) (lineto 0.000 -0.625) (lineto 0.000 -0.428) (lineto 0.000 -0.217) (lineto 0.000 0.000) (lineto 0.000 0.217) (lineto 0.000 0.428) (lineto 0.000 0.625) (lineto 0.000 0.803) (lineto 0.000 0.958) (lineto 0.000 1.083) (lineto 0.000 1.175) (lineto 0.000 1.231) (lineto 0.000 1.250) (closepath)) } \hspace #1.6 \bold "Premier quartier." \hspace #1 \normal-text \italic "Frappez poliment." } \dark c''4 c''4 c''4 d''4 | e''2 d''2 | \lit c''4 e''4 d''4 d''4 | c''1 | \bar "||" \break
  \tempo \markup { \raise #0.7 { \combine \draw-circle #1.25 #0.13 ##f \override #'(filled . #t) \path #0.02 #'((moveto 0.000 1.250) (lineto -0.217 1.231) (lineto -0.428 1.175) (lineto -0.625 1.083) (lineto -0.803 0.958) (lineto -0.958 0.803) (lineto -1.083 0.625) (lineto -1.175 0.428) (lineto -1.231 0.217) (lineto -1.250 0.000) (lineto -1.231 -0.217) (lineto -1.175 -0.428) (lineto -1.083 -0.625) (lineto -0.958 -0.803) (lineto -0.803 -0.958) (lineto -0.625 -1.083) (lineto -0.428 -1.175) (lineto -0.217 -1.231) (lineto -0.000 -1.250) (lineto -0.000 -1.250) (lineto -0.109 -1.231) (lineto -0.214 -1.175) (lineto -0.313 -1.083) (lineto -0.402 -0.958) (lineto -0.479 -0.803) (lineto -0.541 -0.625) (lineto -0.587 -0.428) (lineto -0.616 -0.217) (lineto -0.625 0.000) (lineto -0.616 0.217) (lineto -0.587 0.428) (lineto -0.541 0.625) (lineto -0.479 0.803) (lineto -0.402 0.958) (lineto -0.313 1.083) (lineto -0.214 1.175) (lineto -0.109 1.231) (lineto -0.000 1.250) (closepath)) } \hspace #1.6 \bold "Gibbeuse croissante." \hspace #1 \normal-text \italic "Presque. Ne vous réjouissez pas trop tôt." } \dark c''4 c''4 c''4 \lit d''4 | e''2 d''2 | c''4 e''4 d''4 d''4 | c''1 | \bar "||" \break
  \tempo \markup { \raise #0.7 { \draw-circle #1.25 #0.13 ##f } \hspace #1.6 \bold "Pleine lune." \hspace #1 \normal-text \italic "Très éclairé; comme si l’on vous avait ouvert." } c''4 c''4 c''4 d''4 | e''2 d''2 | c''4 e''4 d''4 d''4 | c''1 | \break
  c''4 c''4 c''4 d''4 | e''2 d''2 | c''4 e''4 d''4 d''4 | c''1 | \break
  d''4^\markup{\italic "Un peu sombre, par honnêteté."} d''4 d''4 d''4 | a'2 a'2 | d''4 c''4 b'4 a'4 | g'1 | \break
  c''4^\markup{\italic "De nouveau éclairé, mais vous n’y croyez plus."} c''4 c''4 d''4 | e''2 d''2 | c''4 e''4 d''4 d''4 | c''1 | \bar "||" \break
  \tempo \markup { \raise #0.7 { \combine \draw-circle #1.25 #0.13 ##f \override #'(filled . #t) \path #0.02 #'((moveto -0.000 1.250) (lineto 0.217 1.231) (lineto 0.428 1.175) (lineto 0.625 1.083) (lineto 0.803 0.958) (lineto 0.958 0.803) (lineto 1.083 0.625) (lineto 1.175 0.428) (lineto 1.231 0.217) (lineto 1.250 0.000) (lineto 1.231 -0.217) (lineto 1.175 -0.428) (lineto 1.083 -0.625) (lineto 0.958 -0.803) (lineto 0.803 -0.958) (lineto 0.625 -1.083) (lineto 0.428 -1.175) (lineto 0.217 -1.231) (lineto 0.000 -1.250) (lineto 0.000 -1.250) (lineto 0.109 -1.231) (lineto 0.214 -1.175) (lineto 0.313 -1.083) (lineto 0.402 -0.958) (lineto 0.479 -0.803) (lineto 0.541 -0.625) (lineto 0.587 -0.428) (lineto 0.616 -0.217) (lineto 0.625 0.000) (lineto 0.616 0.217) (lineto 0.587 0.428) (lineto 0.541 0.625) (lineto 0.479 0.803) (lineto 0.402 0.958) (lineto 0.313 1.083) (lineto 0.214 1.175) (lineto 0.109 1.231) (lineto 0.000 1.250) (closepath)) } \hspace #1.6 \bold "Gibbeuse décroissante." \hspace #1 \normal-text \italic "On vous a prêté quelque chose; rendez-le." } c''4 c''4 c''4 d''4 | e''2 d''2 | c''4 e''4 \dark d''4 d''4 | c''1 | \lit \bar "||" \break
  \tempo \markup { \raise #0.7 { \combine \draw-circle #1.25 #0.13 ##f \override #'(filled . #t) \path #0.02 #'((moveto -0.000 1.250) (lineto 0.217 1.231) (lineto 0.428 1.175) (lineto 0.625 1.083) (lineto 0.803 0.958) (lineto 0.958 0.803) (lineto 1.083 0.625) (lineto 1.175 0.428) (lineto 1.231 0.217) (lineto 1.250 0.000) (lineto 1.231 -0.217) (lineto 1.175 -0.428) (lineto 1.083 -0.625) (lineto 0.958 -0.803) (lineto 0.803 -0.958) (lineto 0.625 -1.083) (lineto 0.428 -1.175) (lineto 0.217 -1.231) (lineto 0.000 -1.250) (lineto -0.000 -1.250) (lineto -0.000 -1.231) (lineto -0.000 -1.175) (lineto -0.000 -1.083) (lineto -0.000 -0.958) (lineto -0.000 -0.803) (lineto -0.000 -0.625) (lineto -0.000 -0.428) (lineto -0.000 -0.217) (lineto -0.000 0.000) (lineto -0.000 0.217) (lineto -0.000 0.428) (lineto -0.000 0.625) (lineto -0.000 0.803) (lineto -0.000 0.958) (lineto -0.000 1.083) (lineto -0.000 1.175) (lineto -0.000 1.231) (lineto -0.000 1.250) (closepath)) } \hspace #1.6 \bold "Dernier quartier." \hspace #1 \normal-text \italic "En chemise de nuit." } c''4 c''4 c''4 d''4 | e''2 d''2 | \dark c''4 e''4 d''4 d''4 | c''1 | \lit \bar "||" \break
  \tempo \markup { \raise #0.7 { \combine \draw-circle #1.25 #0.13 ##f \override #'(filled . #t) \path #0.02 #'((moveto -0.000 1.250) (lineto 0.217 1.231) (lineto 0.428 1.175) (lineto 0.625 1.083) (lineto 0.803 0.958) (lineto 0.958 0.803) (lineto 1.083 0.625) (lineto 1.175 0.428) (lineto 1.231 0.217) (lineto 1.250 0.000) (lineto 1.231 -0.217) (lineto 1.175 -0.428) (lineto 1.083 -0.625) (lineto 0.958 -0.803) (lineto 0.803 -0.958) (lineto 0.625 -1.083) (lineto 0.428 -1.175) (lineto 0.217 -1.231) (lineto 0.000 -1.250) (lineto -0.000 -1.250) (lineto -0.109 -1.231) (lineto -0.214 -1.175) (lineto -0.313 -1.083) (lineto -0.402 -0.958) (lineto -0.479 -0.803) (lineto -0.541 -0.625) (lineto -0.587 -0.428) (lineto -0.616 -0.217) (lineto -0.625 0.000) (lineto -0.616 0.217) (lineto -0.587 0.428) (lineto -0.541 0.625) (lineto -0.479 0.803) (lineto -0.402 0.958) (lineto -0.313 1.083) (lineto -0.214 1.175) (lineto -0.109 1.231) (lineto -0.000 1.250) (closepath)) } \hspace #1.6 \bold "Dernier croissant." \hspace #1 \normal-text \italic "Vous savez comment cela commence." } c''4 c''4 c''4 \dark d''4 | e''2 d''2 | c''4 e''4 d''4 d''4 | c''1 | \lit \bar "||" \break
  \tempo \markup { \raise #0.7 { \draw-circle #1.25 #0.13 ##t } \hspace #1.6 \bold "Nouvelle lune." \hspace #1 \normal-text \italic "De mémoire." } \dark c''4 c''4 c''4 d''4 | e''2 d''2 | c''4 e''4 d''4 d''4 | c''1 | \lit \bar "|."
}

rightSound = {
  r4 r4 r4 r4 | r2 r2 | r4 r4 r4 r4 | r1 |
  r4 r4 r4 r4 | r2 r2 | r4 r4 d''4 d''4 | c''1 |
  r4 r4 r4 r4 | r2 r2 | c''4 e''4 d''4 d''4 | c''1 |
  r4 r4 r4 d''4 | e''2 d''2 | c''4 e''4 d''4 d''4 | c''1 |
  c''4 c''4 c''4 d''4 | e''2 d''2 | c''4 e''4 d''4 d''4 | c''1 |
  c''4 c''4 c''4 d''4 | e''2 d''2 | c''4 e''4 d''4 d''4 | c''1 |
  d''4 d''4 d''4 d''4 | a'2 a'2 | d''4 c''4 b'4 a'4 | g'1 |
  c''4 c''4 c''4 d''4 | e''2 d''2 | c''4 e''4 d''4 d''4 | c''1 |
  c''4 c''4 c''4 d''4 | e''2 d''2 | c''4 e''4 r4 r4 | r1 |
  c''4 c''4 c''4 d''4 | e''2 d''2 | r4 r4 r4 r4 | r1 |
  c''4 c''4 c''4 r4 | r2 r2 | r4 r4 r4 r4 | r1 |
  r4 r4 r4 r4 | r2 r2 | r4 r4 r4 r4 | r1 |
}

left = {
  \clef bass \key c \major
  f,1\ppp | e,1 | d,1 | c,1 |
  << { \voiceOne r4 e'2. } \new Voice { \voiceTwo f,1\pp } >> \oneVoice | << { \voiceOne r4 d'2. } \new Voice { \voiceTwo e,1 } >> \oneVoice | << { \voiceOne r4 c'2. } \new Voice { \voiceTwo d,1 } >> \oneVoice | << { \voiceOne r4 d'2. } \new Voice { \voiceTwo c,1 } >> \oneVoice |
  << { \voiceOne r4 <c' e'>2. } \new Voice { \voiceTwo f,1\p } >> \oneVoice | << { \voiceOne r4 <b d'>2. } \new Voice { \voiceTwo e,1 } >> \oneVoice | << { \voiceOne r4 <a c'>2. } \new Voice { \voiceTwo d,1 } >> \oneVoice | << { \voiceOne r4 <a d'>2. } \new Voice { \voiceTwo c,1 } >> \oneVoice |
  << { \voiceOne r4 <a c' e'>2. } \new Voice { \voiceTwo f,1\mp } >> \oneVoice | << { \voiceOne r4 <g b d'>2. } \new Voice { \voiceTwo e,1 } >> \oneVoice | << { \voiceOne r4 <f a c'>2. } \new Voice { \voiceTwo d,1 } >> \oneVoice | << { \voiceOne r4 <e a d'>2. } \new Voice { \voiceTwo c,1 } >> \oneVoice |
  << { \voiceOne r4 <f a c' e'>2. } \new Voice { \voiceTwo f,1\mf } >> \oneVoice | << { \voiceOne r4 <e g b d'>2. } \new Voice { \voiceTwo e,1 } >> \oneVoice | << { \voiceOne r4 <f a c' e'>2. } \new Voice { \voiceTwo d,1 } >> \oneVoice | << { \voiceOne r4 <e g a d'>2. } \new Voice { \voiceTwo c,1 } >> \oneVoice |
  << { \voiceOne r4 <f a c' e'>2. } \new Voice { \voiceTwo f,1 } >> \oneVoice | << { \voiceOne r4 <e g b d'>2. } \new Voice { \voiceTwo e,1 } >> \oneVoice | << { \voiceOne r4 <f a c' e'>2. } \new Voice { \voiceTwo d,1 } >> \oneVoice | << { \voiceOne r4 <e g a d'>2. } \new Voice { \voiceTwo c,1 } >> \oneVoice |
  << { \voiceOne r4 <f a d'>2. } \new Voice { \voiceTwo bes,,1\mp } >> \oneVoice | << { \voiceOne r4 <e a c'>2. } \new Voice { \voiceTwo f,1 } >> \oneVoice | << { \voiceOne r4 <d g b>2. } \new Voice { \voiceTwo e,1 } >> \oneVoice | << { \voiceOne r4 <f a c'>2. } \new Voice { \voiceTwo g,,1 } >> \oneVoice |
  << { \voiceOne r4 <f a c' e'>2. } \new Voice { \voiceTwo f,1\mf } >> \oneVoice | << { \voiceOne r4 <e g b d'>2. } \new Voice { \voiceTwo e,1 } >> \oneVoice | << { \voiceOne r4 <f a c' e'>2. } \new Voice { \voiceTwo d,1 } >> \oneVoice | << { \voiceOne r4 <e g a d'>2. } \new Voice { \voiceTwo c,1 } >> \oneVoice |
  << { \voiceOne r4 <a c' e'>2. } \new Voice { \voiceTwo f,1\mp } >> \oneVoice | << { \voiceOne r4 <g b d'>2. } \new Voice { \voiceTwo e,1 } >> \oneVoice | << { \voiceOne r4 <f a c'>2. } \new Voice { \voiceTwo d,1 } >> \oneVoice | << { \voiceOne r4 <e a d'>2. } \new Voice { \voiceTwo c,1 } >> \oneVoice |
  << { \voiceOne r4 <c' e'>2. } \new Voice { \voiceTwo f,1\p } >> \oneVoice | << { \voiceOne r4 <b d'>2. } \new Voice { \voiceTwo e,1 } >> \oneVoice | << { \voiceOne r4 <a c'>2. } \new Voice { \voiceTwo d,1 } >> \oneVoice | << { \voiceOne r4 <a d'>2. } \new Voice { \voiceTwo c,1 } >> \oneVoice |
  << { \voiceOne r4 e'2. } \new Voice { \voiceTwo f,1\pp } >> \oneVoice | << { \voiceOne r4 d'2. } \new Voice { \voiceTwo e,1 } >> \oneVoice | << { \voiceOne r4 c'2. } \new Voice { \voiceTwo d,1 } >> \oneVoice | << { \voiceOne r4 d'2. } \new Voice { \voiceTwo c,1 } >> \oneVoice |
  f,1\ppp | e,1 | d,1 | c,1\fermata |
}

motsDefendus = \lyricmode {
  _ _ _ _ _ _ _ _ _ _ _
  _ _ _ _ _ _ _ _ "-mi" "Pier" -- "rot,"
  _ _ _ _ _ _ "mon" "a" -- "mi" "Pier" -- "rot,"
  _ _ _ "la" "lu" -- "ne," "mon" "a" -- "mi" "Pier" -- "rot,"
  "Au" "clair" "de" "la" "lu" -- "ne," "mon" "a" -- "mi" "Pier" -- "rot,"
  "Prê" -- "te" -- "moi" "ta" "plu" -- "me" "pour" "é" -- "crire" "un" "mot."
  "Ma" "chan" -- "delle" "est" "mor" -- "te," "je" "n’ai" "plus" "de" "feu."
  "Ou" -- "vre" -- "moi" "ta" "por" -- "te" "pour" "l’a" -- "mour" "de" "Dieu."
  "Mais" "je" "sais" "qu’la" "por" -- "te" "sur" "eux…" _ _ _
  "Mais" "je" "sais" "qu’la" "por" -- "te…" _ _ _ _ _
  "Mais" "je" "sais…" _ _ _ _ _ _ _ _
  _ _ _ _ _ _ _ _ _ _ _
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
      \scale #'(1.5 . 1.5) \line { { \draw-circle #1.25 #0.13 ##t } \hspace #1.2 { \combine \draw-circle #1.25 #0.13 ##f \override #'(filled . #t) \path #0.02 #'((moveto 0.000 1.250) (lineto -0.217 1.231) (lineto -0.428 1.175) (lineto -0.625 1.083) (lineto -0.803 0.958) (lineto -0.958 0.803) (lineto -1.083 0.625) (lineto -1.175 0.428) (lineto -1.231 0.217) (lineto -1.250 0.000) (lineto -1.231 -0.217) (lineto -1.175 -0.428) (lineto -1.083 -0.625) (lineto -0.958 -0.803) (lineto -0.803 -0.958) (lineto -0.625 -1.083) (lineto -0.428 -1.175) (lineto -0.217 -1.231) (lineto -0.000 -1.250) (lineto 0.000 -1.250) (lineto 0.109 -1.231) (lineto 0.214 -1.175) (lineto 0.313 -1.083) (lineto 0.402 -0.958) (lineto 0.479 -0.803) (lineto 0.541 -0.625) (lineto 0.587 -0.428) (lineto 0.616 -0.217) (lineto 0.625 0.000) (lineto 0.616 0.217) (lineto 0.587 0.428) (lineto 0.541 0.625) (lineto 0.479 0.803) (lineto 0.402 0.958) (lineto 0.313 1.083) (lineto 0.214 1.175) (lineto 0.109 1.231) (lineto 0.000 1.250) (closepath)) } \hspace #1.2 { \combine \draw-circle #1.25 #0.13 ##f \override #'(filled . #t) \path #0.02 #'((moveto 0.000 1.250) (lineto -0.217 1.231) (lineto -0.428 1.175) (lineto -0.625 1.083) (lineto -0.803 0.958) (lineto -0.958 0.803) (lineto -1.083 0.625) (lineto -1.175 0.428) (lineto -1.231 0.217) (lineto -1.250 0.000) (lineto -1.231 -0.217) (lineto -1.175 -0.428) (lineto -1.083 -0.625) (lineto -0.958 -0.803) (lineto -0.803 -0.958) (lineto -0.625 -1.083) (lineto -0.428 -1.175) (lineto -0.217 -1.231) (lineto -0.000 -1.250) (lineto 0.000 -1.250) (lineto 0.000 -1.231) (lineto 0.000 -1.175) (lineto 0.000 -1.083) (lineto 0.000 -0.958) (lineto 0.000 -0.803) (lineto 0.000 -0.625) (lineto 0.000 -0.428) (lineto 0.000 -0.217) (lineto 0.000 0.000) (lineto 0.000 0.217) (lineto 0.000 0.428) (lineto 0.000 0.625) (lineto 0.000 0.803) (lineto 0.000 0.958) (lineto 0.000 1.083) (lineto 0.000 1.175) (lineto 0.000 1.231) (lineto 0.000 1.250) (closepath)) } \hspace #1.2 { \combine \draw-circle #1.25 #0.13 ##f \override #'(filled . #t) \path #0.02 #'((moveto 0.000 1.250) (lineto -0.217 1.231) (lineto -0.428 1.175) (lineto -0.625 1.083) (lineto -0.803 0.958) (lineto -0.958 0.803) (lineto -1.083 0.625) (lineto -1.175 0.428) (lineto -1.231 0.217) (lineto -1.250 0.000) (lineto -1.231 -0.217) (lineto -1.175 -0.428) (lineto -1.083 -0.625) (lineto -0.958 -0.803) (lineto -0.803 -0.958) (lineto -0.625 -1.083) (lineto -0.428 -1.175) (lineto -0.217 -1.231) (lineto -0.000 -1.250) (lineto -0.000 -1.250) (lineto -0.109 -1.231) (lineto -0.214 -1.175) (lineto -0.313 -1.083) (lineto -0.402 -0.958) (lineto -0.479 -0.803) (lineto -0.541 -0.625) (lineto -0.587 -0.428) (lineto -0.616 -0.217) (lineto -0.625 0.000) (lineto -0.616 0.217) (lineto -0.587 0.428) (lineto -0.541 0.625) (lineto -0.479 0.803) (lineto -0.402 0.958) (lineto -0.313 1.083) (lineto -0.214 1.175) (lineto -0.109 1.231) (lineto -0.000 1.250) (closepath)) } \hspace #1.2 { \draw-circle #1.25 #0.13 ##f } \hspace #1.2 { \combine \draw-circle #1.25 #0.13 ##f \override #'(filled . #t) \path #0.02 #'((moveto -0.000 1.250) (lineto 0.217 1.231) (lineto 0.428 1.175) (lineto 0.625 1.083) (lineto 0.803 0.958) (lineto 0.958 0.803) (lineto 1.083 0.625) (lineto 1.175 0.428) (lineto 1.231 0.217) (lineto 1.250 0.000) (lineto 1.231 -0.217) (lineto 1.175 -0.428) (lineto 1.083 -0.625) (lineto 0.958 -0.803) (lineto 0.803 -0.958) (lineto 0.625 -1.083) (lineto 0.428 -1.175) (lineto 0.217 -1.231) (lineto 0.000 -1.250) (lineto 0.000 -1.250) (lineto 0.109 -1.231) (lineto 0.214 -1.175) (lineto 0.313 -1.083) (lineto 0.402 -0.958) (lineto 0.479 -0.803) (lineto 0.541 -0.625) (lineto 0.587 -0.428) (lineto 0.616 -0.217) (lineto 0.625 0.000) (lineto 0.616 0.217) (lineto 0.587 0.428) (lineto 0.541 0.625) (lineto 0.479 0.803) (lineto 0.402 0.958) (lineto 0.313 1.083) (lineto 0.214 1.175) (lineto 0.109 1.231) (lineto 0.000 1.250) (closepath)) } \hspace #1.2 { \combine \draw-circle #1.25 #0.13 ##f \override #'(filled . #t) \path #0.02 #'((moveto -0.000 1.250) (lineto 0.217 1.231) (lineto 0.428 1.175) (lineto 0.625 1.083) (lineto 0.803 0.958) (lineto 0.958 0.803) (lineto 1.083 0.625) (lineto 1.175 0.428) (lineto 1.231 0.217) (lineto 1.250 0.000) (lineto 1.231 -0.217) (lineto 1.175 -0.428) (lineto 1.083 -0.625) (lineto 0.958 -0.803) (lineto 0.803 -0.958) (lineto 0.625 -1.083) (lineto 0.428 -1.175) (lineto 0.217 -1.231) (lineto 0.000 -1.250) (lineto -0.000 -1.250) (lineto -0.000 -1.231) (lineto -0.000 -1.175) (lineto -0.000 -1.083) (lineto -0.000 -0.958) (lineto -0.000 -0.803) (lineto -0.000 -0.625) (lineto -0.000 -0.428) (lineto -0.000 -0.217) (lineto -0.000 0.000) (lineto -0.000 0.217) (lineto -0.000 0.428) (lineto -0.000 0.625) (lineto -0.000 0.803) (lineto -0.000 0.958) (lineto -0.000 1.083) (lineto -0.000 1.175) (lineto -0.000 1.231) (lineto -0.000 1.250) (closepath)) } \hspace #1.2 { \combine \draw-circle #1.25 #0.13 ##f \override #'(filled . #t) \path #0.02 #'((moveto -0.000 1.250) (lineto 0.217 1.231) (lineto 0.428 1.175) (lineto 0.625 1.083) (lineto 0.803 0.958) (lineto 0.958 0.803) (lineto 1.083 0.625) (lineto 1.175 0.428) (lineto 1.231 0.217) (lineto 1.250 0.000) (lineto 1.231 -0.217) (lineto 1.175 -0.428) (lineto 1.083 -0.625) (lineto 0.958 -0.803) (lineto 0.803 -0.958) (lineto 0.625 -1.083) (lineto 0.428 -1.175) (lineto 0.217 -1.231) (lineto 0.000 -1.250) (lineto -0.000 -1.250) (lineto -0.109 -1.231) (lineto -0.214 -1.175) (lineto -0.313 -1.083) (lineto -0.402 -0.958) (lineto -0.479 -0.803) (lineto -0.541 -0.625) (lineto -0.587 -0.428) (lineto -0.616 -0.217) (lineto -0.625 0.000) (lineto -0.616 0.217) (lineto -0.587 0.428) (lineto -0.541 0.625) (lineto -0.479 0.803) (lineto -0.402 0.958) (lineto -0.313 1.083) (lineto -0.214 1.175) (lineto -0.109 1.231) (lineto -0.000 1.250) (closepath)) } \hspace #1.2 { \draw-circle #1.25 #0.13 ##t } }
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
