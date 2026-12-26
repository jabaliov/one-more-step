# One More Step

A small website for preparing for STEP, the Saudi Standardized Test for English Proficiency. It finds your level, gives you a short daily set, brings back the questions you miss, and saves your progress in your browser.

- 223 original questions: 125 grammar, 50 reading, 48 listening
- 16 short grammar lessons, 70 academic words, and guides for reading, listening and exam day
- Listening uses real recordings, not computer voices
- Five steps by estimated score, a level check and a timed practice exam
- Works on phones, tablets and computers
- No accounts, no tracking, no build step

The questions are written for practice. They are not real exam questions, and the score is an uncalibrated estimate. This project is not connected to ETEC.

## Run it

Serve the folder with any static server, for example `python3 -m http.server`, and open it in a browser. Run the tests with `node test.js`.

## Add questions

Add rows at the end of `grammar.js`, `passages.js` or `listening.js`. Write the correct answer first; the app shuffles the choices. Saved progress refers to questions by position, so never reorder or delete existing rows.

## Recordings

The clips in `audio/` are cut from programs by [Voice of America Learning English](https://learningenglish.voanews.com), which [places its texts and MP3s in the public domain](https://learningenglish.voanews.com/p/6861.html) and asks for credit. Each clip's source page is listed in `listening.js`. VOA has no connection to this project.
