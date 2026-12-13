# How even is even?

The Next.js site serves the checked-in takes.json and does not require Python or access to the datasets. Register new React stories in src/posts/index.ts. Keep client code in the interactive component and give each story a unique slug. Older Markdown posts still render on the same routes.

## Reproduce the analysis

Use an empty working directory with Python 3.11+, mido, scipy and numpy. Copy the Python files here into it. Download the [MAESTRO v3.0.0 MIDI archive](https://magenta.tensorflow.org/datasets/maestro) and extract it so maestro-v3.0.0/ contains the CSV and year directories. From [ASAP](https://github.com/fosfrancesco/asap-dataset/tree/master/Chopin/Etudes_op_10) save 1/midi_score.mid as one.mid and 4/midi_score.mid as midi_score.mid.

Run in order:

    python experiment.py
    python stats.py
    python study17.py
    python validate17.py
    python gen.py

The first two scripts save intermediate score alignments and matching variants. Study17 prints sensitivity checks and the shuffle experiment. Validate17 tests known synthetic timings. Gen prints tempo correlations (ms then percent for each piece) and writes takes.json for src/posts/chopin. Verify the numbers in the text before refreshing article data. The input CSV order determines recording labels. Keep source filenames intact for attribution.

Only matched attacks in three four-beat windows per take are exported. Clip starts count quarter pulses from the score file origin, including pickup material. Each note stores position index, offset from median attack in milliseconds, key number, velocity and physical key duration in milliseconds. Pedal is omitted. The alternative timing interpolates each beat's median attack anchors, retaining offsets.

MIDI adaptations in takes.json © respective contributors, adapted from Hawthorne et al., MAESTRO and the International Piano-e-Competition under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Keep the adapted data under that license. Check noncommercial use and source terms before publication. Score references from Franceschini et al., ASAP. No original performance audio is used.
