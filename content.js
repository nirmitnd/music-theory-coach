// content.js - music theory curriculum, socratic style
// Facts verified: staff clef mnemonics, half/whole steps, major scale WWHWWWH,
// natural minor WHWWWHW, circle of 5ths, sharp/flat order, interval semitone
// counts, triad qualities, diatonic chord qualities, note values, sargam map.

const SUBSKILLS = [
{
  id: "notes", name: "Note names & the staff", prereq: [],
  intro: "The 7 letter names, where they live on the keyboard and the staff, and your sargam bridge.",
  cards: [
    {id:"n1", t:"c", txt:"Western music cycles through 7 letter names: A B C D E F G, then the cycle repeats one octave higher. Every white key on the piano is one of these 7 letters."},
    {id:"n2", t:"q", prompt:"You play F, then walk up white keys: F, G, A... What letter comes right after F going up?",
      ans:["G"], hints:["Walk the alphabet from F: F, G..."],
      why:"The 7 letters just cycle. After F comes G, and after G the whole thing starts over at A."},
    {id:"n3", t:"c", txt:"On the keyboard, C sits immediately to the LEFT of each group of 2 black keys. The C nearest the middle of the keyboard is middle C, written C4."},
    {id:"n4", t:"q", prompt:"You put your finger on the group of 2 black keys. Which white note is immediately to its left?",
      ans:["C"], hints:["Groups of black keys come in 2s and 3s. C hugs the left side of the 2-group."],
      why:"That is how pianists find any C in under a second: 2-black-key group, look left."},
    {id:"n5", t:"c", txt:"The staff has 5 lines and 4 spaces. The treble clef (the one with the curl around G) names them: lines bottom-up E G B D F (\u201cEvery Good Boy Does Fine\u201d), spaces bottom-up F A C E (spells FACE)."},
    {id:"n6", t:"q", prompt:"In treble clef, what note sits on the 3rd line from the bottom?",
      ans:["B"], hints:["Count the line mnemonic from the bottom: E is line 1, G line 2..."],
      why:"E G B D F: the 3rd line is B."},
    {id:"n7", t:"q", prompt:"In treble clef, the bottom space (between line 1 and 2) is which note?",
      ans:["F"], hints:["The four spaces spell a word."],
      why:"Spaces bottom-up spell F A C E. First space is F."},
    {id:"n8", t:"c", txt:"The bass clef (two dots around the F line) names the lower staff: lines bottom-up G B D F A (\u201cGood Boys Do Fine Always\u201d), spaces A C E G."},
    {id:"n9", t:"q", prompt:"In bass clef, what is the 4th line from the bottom? (This is the line the two dots surround.)",
      ans:["F"], hints:["Good Boys Do Fine Always, bottom-up."],
      why:"G B D F A: line 4 is F, and that is exactly why the bass clef's dots hug it."},
    {id:"n10", t:"c", txt:"Your sargam bridge, with Sa fixed on C (Bilawal thaata): C=Sa, D=Re, E=Ga, F=Ma, G=Pa, A=Dha, B=Ni. The black keys are the komal/tivra variants: C#=komal Re, D#=komal Ga, F#=tivra Ma, G#=komal Dha, A#=komal Ni."},
    {id:"n11", t:"q", prompt:"With Sa on C, which western note is Pa?",
      ans:["G"], hints:["Count up the scale from Sa: Sa Re Ga Ma Pa."],
      why:"Sa Re Ga Ma Pa = C D E F G. Pa is G. This one mapping turns every western lesson into something you can sing."},
    {id:"n12", t:"d", gen:"noteName", n:5, txt:"Name the letter of each note shown."}
  ]
},
{
  id: "steps", name: "Half steps, whole steps & accidentals", prereq: ["notes"],
  intro: "The two distances everything else is built from, plus sharps and flats.",
  cards: [
    {id:"s1", t:"c", txt:"A HALF STEP is the distance to the very next key on the keyboard, black or white. A WHOLE STEP is two half steps."},
    {id:"s2", t:"q", prompt:"From E, go up to the next white key, F. Is that a half step or a whole step?",
      ans:["half","h","semitone"], hints:["Is there any key between E and F?"],
      why:"No key sits between them, so E to F is a half step. The keyboard has no gap there."},
    {id:"s3", t:"q", prompt:"The same thing happens in one other place among the white keys. Which pair is it?",
      ans:["BC","B C"], hints:["Look at the keyboard: where do two white keys touch with no black key between them, other than E-F?"],
      why:"B to C is the other natural half step. Every other white-to-white move skips a black key, so it is a whole step."},
    {id:"s4", t:"c", txt:"A SHARP (#) raises a note one half step. A FLAT (b) lowers it one half step. So F# is the black key right above F."},
    {id:"s5", t:"q", prompt:"What note is a half step above G, spelled with a sharp?",
      ans:["G#"], hints:["Sharps raise one half step."],
      why:"G# = the black key between G and A."},
    {id:"s6", t:"c", txt:"One key can have two names: C# and Db are the same key, called ENHARMONIC notes. Same sound, different spelling, and spelling matters once you build scales."},
    {id:"s7", t:"q", prompt:"Name the key between D and E both ways (sharp name and flat name).",
      ans:["D#EB","D#/EB"], hints:["Sharp the lower one, flat the upper one."],
      why:"D# and Eb are the same key. D#=raised D, Eb=lowered E."},
    {id:"s8", t:"d", gen:"step", n:5, txt:"Half step or whole step for each pair?"}
  ]
},
{
  id: "major", name: "The major scale", prereq: ["steps"],
  intro: "One formula builds every major scale in existence.",
  cards: [
    {id:"m1", t:"c", txt:"Every major scale follows the same pattern from its first note (the tonic): W W H W W W H. Whole, whole, half, whole, whole, whole, half. The half step always falls between degrees 3-4 and 7-8."},
    {id:"m2", t:"q", prompt:"C major runs C D E F G A B C. Apply the formula: after C-D-E comes the first HALF step. Which pair of white keys gives it?",
      ans:["EF","E F"], hints:["Between which two of C D E F is there no black key?"],
      why:"E to F is the natural half step, exactly where the formula wants its first H. That is why C major uses only white keys."},
    {id:"m3", t:"q", prompt:"Now build G major: G A B C D E ... The 7th degree must sit a HALF step below the top G. What note is it?",
      ans:["F#"], hints:["A half step below G is not G. What is one half step below G?"],
      why:"F# sits a half step below G, so G major = G A B C D E F# G. One accidental: the F#. Every major scale other than C needs some accidental to force the pattern."},
    {id:"m4", t:"c", txt:"To build ANY major scale: write the 7 letters in order from your tonic, then adjust with sharps/flats so the W W H W W W H pattern holds. Never skip or repeat a letter."},
    {id:"m5", t:"q", prompt:"Build F major using that method. Which white key does F major have to flatten?",
      ans:["Bb"], hints:["Write F G A B C D E F and check where the half steps land. Between which two degrees is B?"],
      why:"In the letter skeleton, A-B is a whole step but degree 3-4 needs a HALF step, so B must drop to Bb. F major = F G A Bb C D E F."},
    {id:"m6", t:"c", txt:"Sargam check: a major scale IS Bilawal thaata with Sa on your tonic. Sing any major scale as Sa Re Ga Ma Pa Dha Ni Sa and you have sung its spelling."},
    {id:"m7", t:"d", gen:"majorScale", n:3, txt:"Build each major scale. Write all 8 notes with the right accidentals."}
  ]
},
{
  id: "keys", name: "Circle of fifths & key signatures", prereq: ["major"],
  intro: "The map that tells you which sharps or flats each key carries.",
  cards: [
    {id:"k1", t:"c", txt:"Going UP a perfect fifth (5 letter names, 7 half steps) from a major key's tonic lands on the key with ONE MORE sharp. C (0 sharps) -> G (1) -> D (2) -> A (3) -> E (4) -> B (5) -> F# (6) -> C# (7). That chain is the sharp side of the circle of fifths."},
    {id:"k2", t:"q", prompt:"G major has 1 sharp (F#). D major sits a fifth above G. How many sharps does D major have?",
      ans:["2"], hints:["Each fifth adds exactly one sharp."],
      why:"D major has 2 sharps: F# and C#."},
    {id:"k3", t:"c", txt:"Sharps always appear in the same fixed order: F# C# G# D# A# E# B# (\u201cFather Charles Goes Down And Ends Battle\u201d). D major just takes the first two of that list."},
    {id:"k4", t:"q", prompt:"A major takes the first 3 sharps from the fixed order. Name them.",
      ans:["F#C#G#","F# C# G#"], hints:["Father Charles Goes..."],
      why:"F#, C#, G#. A major = A B C# D E F# G#."},
    {id:"k5", t:"c", txt:"Shortcut: the LAST sharp in a signature is the 7th degree (leading tone) of the major key. See F# last? The key is a half step above it: G major."},
    {id:"k6", t:"q", prompt:"A key signature shows F#, C#, G#, D#. Which major key is it?",
      ans:["E"], hints:["Take the last sharp, D#, go up a half step."],
      why:"Last sharp D# + half step = E. E major, 4 sharps."},
    {id:"k7", t:"c", txt:"Flats run the circle the other way: C (0) -> F (1) -> Bb (2) -> Eb (3) -> Ab (4) -> Db (5) -> Gb (6) -> Cb (7). Flats appear in fixed order too: Bb Eb Ab Db Gb Cb Fb (the sharp order reversed)."},
    {id:"k8", t:"q", prompt:"A signature has Bb and Eb. Which major key?",
      ans:["Bb"], hints:["For flats, the SECOND-TO-LAST flat names the key."],
      why:"Second-to-last of (Bb, Eb) is Bb. Bb major has exactly those two flats."},
    {id:"k9", t:"c", txt:"One special case to memorise: F major has exactly one flat, Bb, and the second-to-last trick cannot help you with a single flat."},
    {id:"k10", t:"d", gen:"keySig", n:5, txt:"Name the major key for each signature."}
  ]
},
{
  id: "intervals", name: "Intervals", prereq: ["major"],
  intro: "The distance between any two notes, measured two ways.",
  cards: [
    {id:"i1", t:"c", txt:"An interval's NUMBER counts letter names inclusively. C up to E covers C(1) D(2) E(3): a 3rd. Same-letter pairs (C-C) are unisons or octaves."},
    {id:"i2", t:"q", prompt:"Counting letter names inclusively, what is the interval C up to G?",
      ans:["5th","5","fifth"], hints:["C D E F G - count them all, including both ends."],
      why:"C D E F G is 5 letters, so it is a 5th. Counting inclusively is the whole trick."},
    {id:"i3", t:"c", txt:"The QUALITY is set by half steps: minor 2nd=1, major 2nd=2, minor 3rd=3, major 3rd=4, perfect 4th=5, perfect 5th=7, minor 6th=8, major 6th=9, minor 7th=10, major 7th=11, octave=12."},
    {id:"i4", t:"q", prompt:"C up to E is 4 half steps. What is that interval (number + quality)?",
      ans:["M3","major3"], hints:["4 half steps with a 3-letter span."],
      why:"A major 3rd: M3."},
    {id:"i5", t:"q", prompt:"C up to Eb is 3 half steps. What is it?",
      ans:["m3","minor3"], hints:["One half step smaller than the M3."],
      why:"A minor 3rd: m3. Same letter span as M3, one semitone smaller."},
    {id:"i6", t:"c", txt:"Two families exist: PERFECT (unison, 4th, 5th, octave) and MAJOR (2nd, 3rd, 6th, 7th). Shrink a major by a semitone and it turns minor. Shrink a perfect (or minor) further and it turns DIMINISHED; stretch past major/perfect and it turns AUGMENTED."},
    {id:"i7", t:"q", prompt:"C up to Gb: letter span is still a 5th, but only 6 half steps instead of 7. What is it called?",
      ans:["d5","dim5","tritone"], hints:["A perfect 5th made one semitone smaller."],
      why:"A diminished 5th, also called a tritone (3 whole steps). It is the unstable sound that makes dominant chords pull."},
    {id:"i8", t:"d", gen:"interval", n:5, txt:"Name each interval, like M3, P5, m6."}
  ]
},
{
  id: "minor", name: "Minor scales & relatives", prereq: ["major","keys"],
  intro: "The darker sibling scale and how it shares key signatures.",
  cards: [
    {id:"mi1", t:"c", txt:"The NATURAL minor scale pattern is W H W W H W W. Notice it is the major pattern with degrees 3, 6 and 7 lowered."},
    {id:"mi2", t:"q", prompt:"A natural minor runs A B C D E F G. Check the pattern: is the step from A to B whole or half?",
      ans:["whole","w"], hints:["Any black key between A and B?"],
      why:"Whole: A-B spans two keys. The pattern starts W H, unlike major's W W H."},
    {id:"mi3", t:"c", txt:"Every major key has a RELATIVE minor that shares its exact key signature: the minor scale starting on the major's 6th degree. C major -> A minor, both with zero accidentals."},
    {id:"mi4", t:"q", prompt:"G major has 1 sharp (F#). What is its relative minor?",
      ans:["Eminor","Em","E minor"], hints:["Count to the 6th degree of G major: G A B C D E..."],
      why:"E minor. It uses the same F#, and indeed E natural minor = E F# G A B C D."},
    {id:"mi5", t:"q", prompt:"How many sharps does E natural minor have?",
      ans:["1","one"], hints:["Relative keys SHARE the signature."],
      why:"One, the F#. The signature never changes when you move from a major key to its relative minor."},
    {id:"mi6", t:"c", txt:"Shortcut: relative minor = major tonic down 3 half steps (a minor 3rd). C down 3 half steps = A. G down 3 = E."},
    {id:"mi7", t:"d", gen:"relative", n:4, txt:"Name the relative minor of each major key."}
  ]
},
{
  id: "triads", name: "Triads & basic harmony", prereq: ["intervals","minor"],
  intro: "Stacking thirds: the chords behind nearly everything you hear.",
  cards: [
    {id:"t1", t:"c", txt:"A TRIAD stacks two 3rds: root, 3rd, 5th. C-E-G is the C major triad."},
    {id:"t2", t:"q", prompt:"Stack thirds on G (in C major, using only white keys). What are the three notes?",
      ans:["GBD","G B D"], hints:["Skip one letter each time: G, then skip A..."],
      why:"G B D. Stacking 3rds = every other letter."},
    {id:"t3", t:"c", txt:"Four qualities from the two 3rds inside: MAJOR = big 3rd + small 3rd (C E G: 4 then 3 half steps). MINOR = small + big (C Eb G: 3 then 4). DIMINISHED = small + small (B D F: 3 then 3). AUGMENTED = big + big (C E G#: 4 then 4)."},
    {id:"t4", t:"q", prompt:"B D F spans 3 then 3 half steps. What quality of triad?",
      ans:["dim","diminished"], hints:["Small + small."],
      why:"Diminished. It is the tense-sounding chord built on the 7th degree of the major scale."},
    {id:"t5", t:"c", txt:"In a MAJOR scale the triads come in a fixed pattern: I major, ii minor, iii minor, IV major, V major, vi minor, vii diminished. In C: C, Dm, Em, F, G, Am, Bdim."},
    {id:"t6", t:"q", prompt:"In C major, what chord sits on the 4th degree and what quality is it?",
      ans:["Fmajor","F"], hints:["The pattern says 4th degree is uppercase Roman numeral: major."],
      why:"F major (IV). The I-IV-V are major, ii-iii-vi minor, vii diminished in every major key."},
    {id:"t7", t:"c", txt:"Two of these rule Western harmony: V pulls home to I (the G->C cadence), and IV leans to I too. Hear any pop song's \u201cfour chords\u201d and you are usually hearing I, V, vi, IV."},
    {id:"t8", t:"d", gen:"triad", n:5, txt:"What quality is each triad: major, minor, diminished, augmented?"}
  ]
},
{
  id: "rhythm", name: "Rhythm & meter", prereq: [],
  intro: "Note lengths, dots, ties, and how time signatures count.",
  cards: [
    {id:"r1", t:"c", txt:"Note values halve each time: whole note = 4 beats, half = 2, quarter = 1, eighth = half a beat, sixteenth = a quarter beat (in 4/4)."},
    {id:"r2", t:"q", prompt:"How many quarter notes fit inside one half note?",
      ans:["2","two"], hints:["Half of 4 beats."],
      why:"2. Each halving of the note value doubles the count."},
    {id:"r3", t:"c", txt:"A DOT adds half the note's value. A dotted half = 2 + 1 = 3 beats. A dotted quarter = 1.5 beats. A TIE joins two notes into one continuous sound: their values add."},
    {id:"r4", t:"q", prompt:"In 4/4, how many beats does a dotted half note last?",
      ans:["3","three"], hints:["Half note is 2 beats; the dot adds half of that."],
      why:"3 beats. Dots always add exactly half of the original value."},
    {id:"r5", t:"c", txt:"A time signature's TOP number = beats per bar; the BOTTOM = which note value counts as one beat. 4/4: four quarter-note beats. 3/4: three quarter-note beats, the waltz."},
    {id:"r6", t:"q", prompt:"In 3/4, how many quarter-note beats fill one bar?",
      ans:["3","three"], hints:["Read the top number."],
      why:"3. ONE-two-three, the waltz feel."},
    {id:"r7", t:"c", txt:"COMPOUND meter groups beats in threes: 6/8 is really TWO big beats, each a dotted quarter (3 eighth notes each), counted ONE-and-a-TWO-and-a."},
    {id:"r8", t:"q", prompt:"How many main beats does 6/8 have per bar?",
      ans:["2","two"], hints:["Group the 6 eighth notes in threes."],
      why:"2 big beats of 3 eighths each. The top 6 is eighths, not beats."},
    {id:"r9", t:"d", gen:"rhythm", n:4, txt:"Note-value math."}
  ]
}
];

// Sargam names for black keys (Sa = C)
const SARGAM = {"C":"Sa","D":"Re","E":"Ga","F":"Ma","G":"Pa","A":"Dha","B":"Ni",
"C#":"komal Re","Db":"komal Re","D#":"komal Ga","Eb":"komal Ga","F#":"tivra Ma",
"G#":"komal Dha","Ab":"komal Dha","A#":"komal Ni","Bb":"komal Ni"};

const CONTENT_VERSION = 1;
