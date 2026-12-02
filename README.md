# Learning by Ear

!! Currently AI generated description, everything is work in progress. Except for contribution, that is written by me, since it contains interesting idea regarding recording of prompts. !!

## Introduction

Learning by Ear has two purposes: learning agentic coding and learning music theory, with a focus on ear training. The generated `dist/index.html` runs in your browser and sends no user data; selected remote instruments download audio samples on demand. Bootstrap styles are bundled into the page, so the responsive interface does not require a runtime CDN connection.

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

Use the language button in the top-right header to switch between English and Czech. Translations that are AI-generated are labeled with **(AI)**.

## Prompt usage and API-equivalent estimates

The prompt log records usage for all model API calls made while answering a user prompt, not just the tokenized length of the user's message. Agent work can make several calls and resend conversation context on each call, so a turn's total can be much larger than the prompt itself.

For GitHub Copilot, the local `assistant_usage_events` telemetry identifies the provider and model, and includes input, cached-read, cache-write, and output counts. `input_tokens` already includes cached reads and cache writes; those two fields are subsets for the breakdown. Therefore, total tokens are `input_tokens + output_tokens`, not the sum of all four fields.

For example, the Copilot turn logged at 18:46 on December 2, 2026 used model `gpt-6-luna` across 9 API calls. The largest call had 40,557 input tokens, within the model's default context tier. It had 349,953 input tokens in total (including 344,291 cached reads and 5,635 cache writes) and 3,795 output tokens: **353,748 total tokens**. The previously logged 698,039 total was incorrect because it added cached reads a second time.

The same turn's standard short-context API-equivalent estimate is **$0.006047485 USD**:

```text
(27 uncached input × $0.10
 + 344,291 cached input × $0.01
 + 5,635 cache-write × $0.125
 + 3,795 output × $0.50) / 1,000,000
= $0.006047485
```

These are per-million-token list rates for GPT-6 Luna's standard context tier. The estimate is not necessarily the actual amount charged to a Copilot account; plan allowances, discounts, and billing rules can affect that. GitHub documents AI Credits as $0.01 USD each, so this base-rate estimate is about 0.605 AI Credits before any applicable discounts.

Pricing sources checked December 2, 2026: [OpenAI API pricing](https://developers.openai.com/api/docs/pricing), [GitHub Copilot model pricing](https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing), and [GitHub Copilot usage-based billing](https://docs.github.com/en/copilot/concepts/billing-and-usage/individuals/billing). The exact rates, formula, and periodic research procedure are maintained in [AGENTS.md](./AGENTS.md).

## Deployment

The GitHub Actions workflow builds and deploys `dist/` to GitHub Pages when changes are pushed to `main`. In the repository settings, set GitHub Pages' build and deployment source to **GitHub Actions**.

## Contribution

This repository is programmed mainly using free GitHub Copilot accessible within VS Code. It records prompts in `/prompts` automatically by command present in agents.md. Since it uses free models, the code quality really suffers (However I am not sure whether frontiers are really better in this regard, since I do not have experience with them, maybe they are just better in the "it just works" area and the code quality is really the same). So you can just ask a better AI model to take the prompts, take a look at the current application and create a specification and create a corresponding application, which behaves likely the same while having better code and looks. If you do so, just star this repo, reference it in your repo and put it into issues that you did so, so I can put reference to your app from here. I plan on manually adding some scales and chords and adding what I learned about them. This is mainly learning tool, that is I will focus on the music/ear learning rather than on the technical aspects, so once the program will be ergonomic enough and contain exactly what I want I will extend it only through these "learning" manual contributions that help me understand music better and the technical side will stay the same. So if you won't be happy with the technical side it will probably be better if you just fork and do what i said above, since I am not sure about accepting other contributions (I do not want to read AI generated code to check for possible malware-like behavior and I am not wealthy enough to let AI do it.)
