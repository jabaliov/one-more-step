# One More Step

A small website for preparing for STEP, the Saudi Standardized Test for English Proficiency. It finds your level, gives you a short daily set, brings back the questions you miss, and saves your progress in your browser.

- 682 original questions: 314 grammar, 245 reading (45 texts and 18 charts), 123 listening (41 recordings)
- 18 short grammar lessons (Tenses has five pages inside it, one for each pair that people mix up) with optional Arabic help, 70 academic words, tap-to-see meanings in reading texts, and guides for reading, listening and exam day
- A short video for each lesson and guide, played from its own site only when you ask for it
- Listening uses real recordings, not computer voices. You read all the questions of a recording and hear it once; after you answer, you can replay it and jump to the words behind each answer
- Five steps by estimated score, a level check, a timed practice exam and a pace drill
- Corrects its estimate when you enter a real STEP result
- Works offline after the first visit; recordings can be saved too
- Works on phones, tablets and computers
- No accounts, no tracking, no build step

The questions are written for practice. They are not real exam questions, and the score is an uncalibrated estimate. This project is not connected to ETEC.

## Run it

Serve the folder with any static server, for example `python3 -m http.server`, and open it in a browser. Run the tests with `node test.js`.

## Add questions

Add rows at the end of `grammar.js`, `passages.js` or `listening.js`. Write the correct answer first; the app shuffles the choices. A reading item can have a `chart` in place of text; see `figure` in `app.js` for its fields. A “Sentence order” row has a ninth item, the sentences as shown; a “Tenses” row has one too, the page it belongs to (see `PARTS` in `learn.js`). A recording also needs `at`: for each question, the start second, the end second and the exact words that answer it. Saved progress refers to questions by position, so never reorder or delete existing rows. After changing any file, raise `V` in `sw.js` and every `?v=` in `index.html` to the same number, or visitors keep the old copy.

## Change a video

Open `videos.js` and replace the link between the quotes. On GitHub: open the file, tap the pencil, paste the new link, commit. Links from YouTube, Vimeo and Google Drive work as they are, and so do direct `.mp4` and `.webm` links. An empty link hides the button. No version number needs raising; the new video shows a few minutes after the commit.

The videos are not copied into this project. They play from Voice of America Learning English and from YouTube (British Council, BBC Learning English, Khan Academy and others). YouTube sees your visit only after you press Watch.

## Recordings

The clips in `audio/` are cut from programs by [Voice of America Learning English](https://learningenglish.voanews.com), which [places its texts and MP3s in the public domain](https://learningenglish.voanews.com/p/6861.html) and asks for credit. Each clip's source page is listed in `listening.js`. VOA has no connection to this project.
