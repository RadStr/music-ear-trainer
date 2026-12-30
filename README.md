# Learning by Ear

[View the app on GitHub Pages](https://radstr.github.io/music-ear-trainer/)

**Currently AI generated description, everything is work in progress. Except for contribution, that is written by me, since it contains interesting idea regarding recording of prompts.**

## Introduction

Learning by Ear has two purposes: learning agentic coding and learning music theory, with a focus on ear training. GitHub Pages serves the generated `dist/index.html` as a static browser app; no AI model runs or is called while using it, and the app sends no user data to AI services. Remote instruments and user-provided sample directories may download audio manifests and samples on demand. Bootstrap styles are bundled into the page, so the responsive interface does not require a runtime CDN connection.

## Content

### Playing

Play notes on a configurable 1–88-key keyboard with the mouse or computer keyboard, initially scrolled to C3. Use **A, W, S, E, D, F, T, G, Y, H, U, J, K** for C4–C5 and **X/C** to lower/raise the computer-keyboard octave. Choose a sine, square, or sawtooth waveform, a piano or guitar instrument, or your own sample directory; adjust the volume and note envelope to shape the sound. Use **Play chords** to choose a chord or return to single-note playback; pressing a key transposes the selected chord to that root.

Use **Keyboard settings** to configure the key count, sound source, and chord playback; **Edit envelope** opens the envelope controls. Both controls appear in dialogs.

Use **Visualization settings** to show the mixed audio waveform, played keys, and one sine wave per note (**Sine intersection**, regardless of the selected sound source). **Static intersection** plots all active notes and shows their closest simple cycle-count ratio, such as 1:2:3; equal-tempered notes may only align approximately.

![Musical keyboard and sound controls](readme-images/playing.png)

### Games

#### Note sequence

Listen to a sequence and play it back in the same order. Choose its length and whether note lengths are randomized.

![Note sequence game](readme-images/note-sequence.png)

#### Chord and notes

Identify a chord by sound, find its notes on the keyboard, or identify three random notes.

#### Scale guessing

Identify a scale by sound or play its notes on the keyboard in order.

#### Lower or higher

Listen to a sequence of 2–20 notes drawn from the octaves you select (or all octaves). In each row, compare the next note to the previous one: the first row compares note 2 to note 1. Choose whether the next note is lower, the same, or higher. Each comparison can be answered once, and each round scores the fraction of comparisons answered correctly. The game has no hints; use **Replay notes** to hear the sequence again, and choose the sequence length and number of rounds.

#### Guess octave

Listen to a note and click any key of the octave it belongs to; the clicked octave plays the heard pitch in that octave, so a wrong octave plays the same pitch class one or more octaves away. The clicked key turns green when its octave is right and red when it is wrong. When the round ends, the target key is highlighted even if all guesses were wrong. Choose the octave range, the number of guesses, and how many hints are allowed per round.

Games pause after each completed round. Select **Next round** to continue; after the configured final round, **End game** opens the game summary.

Use the language button in the top-right header to switch between English and Czech. Translations that are AI-generated are labeled with **(AI)**.

The **Games** button in the header opens a matrix of large cards, one per learning game; picking a card starts that game, and clicking outside the matrix closes it. While a game screen is active, the audio visualizations are hidden.

## Prompt usage and API-equivalent estimates

For the explanation and example, see [Prompt usage and API-equivalent estimates](./prompt-usage.md).

## Deployment

The GitHub Actions workflow builds and deploys `dist/` to GitHub Pages when changes are pushed to `main`. In the repository settings, set GitHub Pages' build and deployment source to **GitHub Actions**.

## Contribution

This repository is programmed mainly using free GitHub Copilot accessible within VS Code. It records prompts in `/prompts` automatically by command present in agents.md. Since it uses free models, the code quality really suffers (However I am not sure whether frontiers are really better in this regard, since I do not have experience with them, maybe they are just better in the "it just works" area and the code quality is really the same). So you can just ask a better AI model to take the prompts, take a look at the current application and create a specification and create a corresponding application, which behaves likely the same while having better code and looks. If you do so, just star this repo, reference it in your repo and put it into issues that you did so, so I can put reference to your app from here. I plan on manually adding some scales and chords and adding what I learned about them. This is mainly learning tool, that is I will focus on the music/ear learning rather than on the technical aspects, so once the program will be ergonomic enough and contain exactly what I want I will extend it only through these "learning" manual contributions that help me understand music better and the technical side will stay the same. So if you won't be happy with the technical side it will probably be better if you just fork and do what i said above, since I am not sure about accepting other contributions (I do not want to read AI generated code to check for possible malware-like behavior and I am not wealthy enough to let AI do it.)
