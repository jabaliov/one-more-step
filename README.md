# One More Step

A small website for preparing for STEP, the Saudi Standardized Test for English Proficiency. It finds your level, gives you a short daily set, brings back the questions you miss, and saves your progress in your browser.

- 180 original questions: 100 grammar, 50 reading, 30 listening
- Five steps by estimated score, a level check and a timed practice exam
- Works on phones, tablets and computers
- No accounts, no tracking, no build step

The questions are written for practice. They are not real exam questions, and the score is an uncalibrated estimate. This project is not connected to ETEC.

## Run it

Serve the folder with any static server, for example `python3 -m http.server`, and open it in a browser. Run the tests with `node test.js`.

## Add questions

Add rows at the end of `grammar.js` or `passages.js`. Write the correct answer first; the app shuffles the choices. Saved progress refers to questions by position, so never reorder or delete existing rows.
