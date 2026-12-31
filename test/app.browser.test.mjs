/**
 * Browser end-to-end test methodology:
 *
 * 1. Real bundle under test: Each run builds `dist/index.html` once via `build.mjs` and serves
 *    it over an ephemeral local HTTP server, testing the exact production HTML bundle.
 * 2. Real Web Audio with lightweight observation: Chromium runs headless with `--mute-audio`.
 *    An `addInitScript` hook wraps `window.AudioContext.prototype.createOscillator` to record
 *    scheduled oscillator types, frequencies, and `stop()` calls while delegating to the real
 *    Web Audio nodes.
 * 3. Per-test isolation: The HTTP server and Chromium browser are shared across the suite for
 *    speed, while every `test()` runs in its own `BrowserContext` (clean `localStorage`, DOM,
 *    and JS globals) and asserts zero uncaught `pageerror` events on teardown.
 * 4. One behavior per test: Each `test()` targets a single feature, dialog, input mode, game
 *    workflow, or persistence flow so failures pinpoint the broken behavior immediately.
 */

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, resolve } from "node:path";
import { after, afterEach, before, beforeEach, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** Opens a game from the Games dialog matrix in the header. */
async function openGame(page, name) {
  await page.getByRole("button", { name: "Games", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Learning games" });
  await dialog.getByRole("button", { name }).click();
  const homeButton = page.getByRole("button", { name: "Go to home page" });
  await homeButton.waitFor();
  assert.equal(await homeButton.textContent(), "Home");
}

async function returnHome(page) {
  await page.getByRole("button", { name: "Go to home page" }).click();
  await page.getByRole("heading", { name: "Musical keyboard" }).waitFor();
}

describe("learning-by-ear browser app", { timeout: 60_000 }, () => {
  let server;
  let baseUrl;
  let browser;
  let context;
  let page;
  let pageErrors;

  before(async () => {
    execFileSync(process.execPath, ["build.mjs"], {
      cwd: projectRoot,
      stdio: "inherit",
    });
    const html = await readFile(resolve(projectRoot, "dist", "index.html"));
    server = createServer((_request, response) => {
      response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      response.end(html);
    });
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    baseUrl = `http://127.0.0.1:${address.port}/`;
    browser = await chromium.launch({
      headless: true,
      args: ["--mute-audio"],
    });
  });

  after(async () => {
    await browser?.close();
    server?.close();
  });

  beforeEach(async () => {
    context = await browser.newContext();
    page = await context.newPage();
    pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.addInitScript(() => {
      // Observe frequencies sent to real oscillators without needing a microphone.
      window.__scheduledOscillators = [];
      window.__stoppedOscillators = [];
      const NativeAudioContext = window.AudioContext;
      window.AudioContext = class extends NativeAudioContext {
        createOscillator() {
          const oscillator = super.createOscillator();
          let scheduledFrequency;
          const setValueAtTime = oscillator.frequency.setValueAtTime.bind(
            oscillator.frequency,
          );
          oscillator.frequency.setValueAtTime = (value, time) => {
            scheduledFrequency = value;
            window.__scheduledOscillators.push({
              type: oscillator.type,
              frequency: value,
            });
            return setValueAtTime(value, time);
          };
          const stop = oscillator.stop.bind(oscillator);
          oscillator.stop = (...args) => {
            window.__stoppedOscillators.push(scheduledFrequency);
            return stop(...args);
          };
          return oscillator;
        }
      };
    });
    await page.goto(baseUrl);
    await page.getByRole("heading", { name: "Musical keyboard" }).waitFor();
  });

  afterEach(async () => {
    try {
      assert.deepEqual(pageErrors, []);
    } finally {
      await context?.close();
    }
  });

  test("initial layout renders header actions, visualization panels, toolbar, and 88-key keyboard", async () => {
    assert.equal(await page.locator("#guess-feedback-styles").count(), 1);
    const headerActions = page.locator(".app-header-actions");
    assert.equal(
      await headerActions.evaluate((element) => getComputedStyle(element).display),
      "flex",
    );
    assert.equal(
      await headerActions.getByRole("button").count(),
      2,
      "visualization and language buttons should share the header",
    );
    const header = page.locator(".app-header");
    const identity = header.locator(".app-header-identity");
    const gamesButton = identity.getByRole("button", { name: "Games" });
    const controls = header.locator(".app-header-controls");
    assert.deepEqual(
      await header.evaluate((element) =>
        Array.from(element.children, (child) => child.className),
      ),
      ["app-header-identity", "app-header-controls"],
    );
    assert.deepEqual(
      await identity.evaluate((element) =>
        Array.from(element.children, (child) => child.className),
      ),
      ["app-brand", "btn app-games-button"],
      "the title and Games button should be grouped on the left",
    );
    assert.deepEqual(
      await controls.evaluate((element) =>
        Array.from(element.children, (child) => child.className),
      ),
      ["app-volume-control", "app-header-actions"],
      "volume should be grouped with the settings buttons",
    );
    const gamesButtonStyle = await gamesButton.evaluate((button) => {
      const style = getComputedStyle(button);
      const bounds = button.getBoundingClientRect();
      return {
        width: bounds.width,
        height: bounds.height,
        backgroundImage: style.backgroundImage,
        backgroundColor: style.backgroundColor,
        borderRadius: style.borderRadius,
        identityGap: getComputedStyle(button.parentElement).gap,
      };
    });
    assert.ok(gamesButtonStyle.width > 95 && gamesButtonStyle.height > 50);
    assert.equal(gamesButtonStyle.backgroundImage, "none");
    assert.equal(gamesButtonStyle.backgroundColor, "rgb(15, 118, 110)");
    assert.ok(Number.parseFloat(gamesButtonStyle.borderRadius) <= 12);
    const identityGap = Number.parseFloat(gamesButtonStyle.identityGap);
    assert.ok(identityGap > 0 && identityGap <= 16);
    await gamesButton.hover();
    await page.waitForFunction(() => {
      const button = document.querySelector(".app-games-button");
      if (button === null) {
        return false;
      }
      const style = getComputedStyle(button);
      return style.backgroundColor === "rgb(11, 92, 84)" &&
        style.borderColor === "rgb(6, 78, 59)" &&
        style.boxShadow.includes("rgb(4, 61, 53)");
    });
    const hoverStyles = await gamesButton.evaluate((button) => {
      const style = getComputedStyle(button);
      return {
        backgroundColor: style.backgroundColor,
        borderColor: style.borderColor,
        boxShadow: style.boxShadow,
      };
    });
    assert.equal(hoverStyles.backgroundColor, "rgb(11, 92, 84)");
    assert.equal(hoverStyles.borderColor, "rgb(6, 78, 59)");
    assert.match(hoverStyles.boxShadow, /rgb\(4, 61, 53\)/);
    await gamesButton.focus();
    assert.equal(
      await gamesButton.evaluate((button) => getComputedStyle(button).outlineStyle),
      "solid",
    );

    assert.equal(await page.locator("#audio-wave-panel").isVisible(), true);
    assert.equal(await page.locator("#played-keys-panel").isVisible(), true);
    assert.equal(await page.locator("#sine-intersection-panel").isVisible(), true);
    assert.equal(await page.locator("#static-intersection-panel").isVisible(), true);
    assert.equal(await page.locator("#intersection-panel").count(), 0);
    assert.match(
      await page.locator("#static-intersection-explanation").textContent(),
      /Play one or more notes/,
    );

    const keyboardToolbar = page.locator(".keyboard-toolbar");
    const keyboardSettingsButton = page.getByRole("button", { name: "Keyboard settings" });
    assert.equal(
      await keyboardToolbar.evaluate((element) => getComputedStyle(element).display),
      "flex",
    );
    assert.equal(
      await keyboardSettingsButton.evaluate(
        (button) =>
          button.getBoundingClientRect().top ===
          button.parentElement.querySelector(".envelope-editor").getBoundingClientRect().top,
      ),
      true,
    );
    assert.equal(await keyboardSettingsButton.locator("svg").count(), 1);

    const keyboard = page.locator("main > section").first();
    assert.equal(await keyboard.locator(".piano-key").count(), 88);
    const c3Key = keyboard.getByRole("button", { name: "C3", exact: true });
    const c3Left = await c3Key.evaluate((key) => key.getBoundingClientRect().left);
    const viewportLeft = await keyboard.locator(".keyboard-viewport").evaluate((viewport) => {
      const style = getComputedStyle(viewport);
      return (
        viewport.getBoundingClientRect().left +
        viewport.clientLeft +
        Number.parseFloat(style.paddingLeft)
      );
    });
    assert.ok(Math.abs(c3Left - viewportLeft) < 1, "C3 should start at the viewport's left edge");
  });

  test("number inputs have larger styled increment and decrement buttons", async () => {
    await page.getByRole("button", { name: "Keyboard settings" }).click();
    const keyCountInput = page.locator("#key-count");
    assert.equal(
      await keyCountInput.evaluate((input) => getComputedStyle(input).appearance),
      "textfield",
    );
    const stepperButtons = keyCountInput.locator("xpath=..").getByRole("button");
    assert.equal(await stepperButtons.count(), 2);
    const dimensions = await stepperButtons.evaluateAll((buttons) =>
      buttons.map((button) => {
        const bounds = button.getBoundingClientRect();
        const style = getComputedStyle(button);
        return {
          width: bounds.width,
          height: bounds.height,
          backgroundColor: style.backgroundColor,
          borderRadius: style.borderRadius,
        };
      }),
    );
    for (const buttonStyle of dimensions) {
      assert.ok(buttonStyle.width >= 36);
      assert.ok(buttonStyle.height >= 42);
      assert.equal(buttonStyle.backgroundColor, "rgb(240, 239, 250)");
      assert.ok(Number.parseFloat(buttonStyle.borderRadius) >= 8);
    }

    await page.getByRole("button", { name: "Decrease Number of keys (1–88)" }).click();
    assert.equal(await keyCountInput.inputValue(), "87");
    await page.getByRole("button", { name: "Increase Number of keys (1–88)" }).click();
    assert.equal(await keyCountInput.inputValue(), "88");
    await page.getByRole("button", { name: "Increase Number of keys (1–88)" }).click();
    assert.equal(await keyCountInput.inputValue(), "88", "the maximum should be respected");

    await page.getByRole("dialog", { name: "Keyboard settings" })
      .getByRole("button", { name: "Close" })
      .click();
    await page.getByRole("button", { name: "Edit envelope" }).click();
    await page.getByRole("button", { name: "Increase Attack (seconds)" }).click();
    assert.equal(await page.locator("#envelope-attack").inputValue(), "0.05");
    assert.equal(await page.locator("#envelope-attack-slider").inputValue(), "0.05");
  });

  test("games menu opens a matrix of game buttons and closes on backdrop click", async () => {
    const gamesDialog = page.getByRole("dialog", { name: "Learning games" });
    assert.equal(await gamesDialog.isVisible(), false);

    await page.getByRole("button", { name: "Games", exact: true }).click();
    assert.equal(await gamesDialog.isVisible(), true);
    const cards = gamesDialog.locator(".games-menu-card");
    assert.deepEqual(
      (await cards.allTextContents()).sort(),
      [
        "Chord and notes game",
        "Guess octave game",
        "Lower or higher game",
        "Note sequence game",
        "Scale guessing game",
      ].sort(),
    );
    assert.equal(
      await gamesDialog.locator(".games-menu-grid").evaluate(
        (element) => getComputedStyle(element).display,
      ),
      "grid",
    );
    const columnCount = await gamesDialog.locator(".games-menu-grid").evaluate(
      (element) => getComputedStyle(element).gridTemplateColumns.split(" ").length,
    );
    assert.equal(columnCount, 3, "the games matrix should have three columns");
    const rowOfFirstThree = await gamesDialog
      .locator(".games-menu-card")
      .evaluateAll((cards) => {
        const tops = cards.slice(0, 3).map((card) => card.getBoundingClientRect().top);
        return Math.max(...tops) - Math.min(...tops) < 1;
      });
    assert.equal(rowOfFirstThree, true, "each matrix line should contain three games");
    for (const card of await cards.all()) {
      const box = await card.boundingBox();
      assert.ok(box && box.width >= 100 && box.height >= 100, "game cards should be big");
    }

    await page.mouse.click(4, 4);
    assert.equal(await gamesDialog.isVisible(), false);

    await openGame(page, "Note sequence game");
    assert.equal(
      await page.locator(".note-sequence-view").isVisible(),
      true,
    );
  });

  test("game hint and guess counters are right-aligned above the keyboard", async () => {
    const gameLayouts = [
      {
        name: "Guess octave game",
        panel: ".octave-game-panel",
        keyboardClass: "octave-game-keyboard",
        guessLabel: "Guesses used",
      },
      {
        name: "Note sequence game",
        panel: ".note-sequence-game-panel",
        keyboardClass: null,
        guessLabel: "Failed guesses",
      },
      {
        name: "Chord and notes game",
        panel: ".pitch-game-view--chords .pitch-game-panel",
        keyboardClass: "pitch-game-keyboard",
        guessLabel: "Failed guesses",
      },
      {
        name: "Scale guessing game",
        panel: ".pitch-game-view--scales .pitch-game-panel",
        keyboardClass: "pitch-game-keyboard",
        guessLabel: "Failed guesses",
      },
    ];

    for (const gameLayout of gameLayouts) {
      await openGame(page, gameLayout.name);
      const panel = page.locator(gameLayout.panel);
      const counters = panel.locator(".game-counters");
      assert.equal(await counters.count(), 1);

      const outputs = await counters.locator(":scope > output").allTextContents();
      assert.equal(outputs.length, 2);
      assert.match(outputs[0], new RegExp(`^${gameLayout.guessLabel}: 0 / \\d+$`));
      assert.match(outputs[1], /^Hints used: 0 \/ \d+$/);
      const alignment = await counters.evaluate((element) => {
        const style = getComputedStyle(element);
        return { justifyContent: style.justifyContent, textAlign: style.textAlign };
      });
      assert.ok(
        ["flex-end", "flow-end", "end"].includes(alignment.justifyContent),
      );
      assert.equal(alignment.textAlign, "right");
      assert.equal(
        await counters.evaluate((element) => element.nextElementSibling?.tagName),
        "DIV",
      );
      if (gameLayout.keyboardClass) {
        assert.equal(
          await counters.evaluate((element) => element.nextElementSibling?.className),
          gameLayout.keyboardClass,
        );
      }

      await returnHome(page);
    }
  });

  test("keyboard settings dialog reverts unsaved changes on Close and closes on backdrop click", async () => {
    const keyboardSettingsButton = page.getByRole("button", { name: "Keyboard settings" });
    const keyboardSettingsDialog = page.getByRole("dialog", { name: "Keyboard settings" });
    assert.equal(await keyboardSettingsDialog.isVisible(), false);
    assert.equal(await page.locator("#key-count").isVisible(), false);

    await keyboardSettingsButton.click();
    assert.equal(await keyboardSettingsDialog.isVisible(), true);
    assert.equal(await keyboardSettingsDialog.locator("#key-count").isVisible(), true);
    assert.equal(
      await keyboardSettingsDialog.getByText("Play chords", { exact: true }).isVisible(),
      true,
    );
    assert.equal(
      await keyboardSettingsDialog.getByRole("button", { name: "Play chords" }).isVisible(),
      true,
    );
    assert.equal(
      await keyboardSettingsDialog.getByRole("button", { name: "Play chords" }).textContent(),
      "Single note",
    );
    assert.equal(await keyboardSettingsDialog.locator(".app-controls output").count(), 0);

    const originalKeyCount = await keyboardSettingsDialog.locator("#key-count").inputValue();
    const originalSource = await keyboardSettingsDialog.locator("#sound-source").inputValue();
    await keyboardSettingsDialog.locator("#key-count").fill("49");
    await keyboardSettingsDialog.locator("#sound-source").selectOption("square");
    assert.equal(await keyboardSettingsDialog.locator("#sound-source").inputValue(), "square");

    await keyboardSettingsDialog.getByRole("button", { name: "Close" }).click();
    assert.equal(await keyboardSettingsDialog.isVisible(), false);
    await page.waitForFunction(
      (keyCount) => document.querySelector("#key-count")?.value === keyCount,
      originalKeyCount,
    );
    assert.equal(await page.locator("#key-count").inputValue(), originalKeyCount);
    assert.equal(await page.locator("#sound-source").inputValue(), originalSource);
    const storedKeyboardSettings = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("radstr-learning-by-ear.settings"))?.keyboard,
    );
    if (storedKeyboardSettings !== undefined) {
      assert.equal(storedKeyboardSettings.keyCount, Number(originalKeyCount));
      assert.equal(storedKeyboardSettings.audioSource, originalSource);
    }

    await keyboardSettingsButton.click();
    await keyboardSettingsDialog.getByRole("heading", { name: "Keyboard settings" }).click();
    assert.equal(await keyboardSettingsDialog.isVisible(), true);
    await page.mouse.click(0, 0);
    assert.equal(await keyboardSettingsDialog.isVisible(), false);
  });

  test("ADSR envelope dialog opens and closes on backdrop click", async () => {
    const envelopeDialog = page.getByRole("dialog", { name: "ADSR envelope" });
    assert.equal(await envelopeDialog.isVisible(), false);

    await page.getByRole("button", { name: "Edit envelope" }).click();
    assert.equal(await envelopeDialog.isVisible(), true);
    assert.equal(await envelopeDialog.locator("#envelope-controls").isVisible(), true);

    await envelopeDialog.getByRole("heading", { name: "ADSR envelope" }).click();
    assert.equal(await envelopeDialog.isVisible(), true);

    await page.mouse.click(0, 0);
    assert.equal(await envelopeDialog.isVisible(), false);
  });

  test("visualization settings dialog toggles panels and renders audio wave canvas", async () => {
    const settingsButton = page.getByRole("button", { name: "Visualization settings" });
    const settingsDialog = page.getByRole("dialog", { name: "Visualization settings" });
    assert.equal(await settingsDialog.isVisible(), false);

    await settingsButton.click();
    assert.equal(await settingsDialog.isVisible(), true);
    await settingsDialog.getByRole("heading", { name: "Visualization settings" }).click();
    assert.equal(await settingsDialog.isVisible(), true);
    await page.mouse.click(0, 0);
    assert.equal(await settingsDialog.isVisible(), false);

    await settingsButton.click();
    const audioWaveCheckbox = settingsDialog.getByRole("checkbox", { name: "Audio wave" });
    const playedKeysCheckbox = settingsDialog.getByRole("checkbox", { name: "Played keys" });
    const sineIntersectionCheckbox = settingsDialog.getByRole("checkbox", {
      name: "Sine intersection",
    });
    const staticIntersectionCheckbox = settingsDialog.getByRole("checkbox", {
      name: "Static intersection",
    });
    assert.equal(await audioWaveCheckbox.isChecked(), true);
    assert.equal(await playedKeysCheckbox.isChecked(), true);
    assert.equal(await sineIntersectionCheckbox.isChecked(), true);
    assert.equal(await staticIntersectionCheckbox.isChecked(), true);

    await audioWaveCheckbox.uncheck();
    assert.equal(await page.locator("#audio-wave-panel").isVisible(), false);
    await audioWaveCheckbox.check();
    assert.equal(await page.locator("#audio-wave-panel").isVisible(), true);
    assert.equal(await page.locator("#played-keys-panel").isVisible(), true);

    const waveformPixel = await page.locator("#audio-wave-canvas").evaluate((canvas) => {
      const context = canvas.getContext("2d");
      return Array.from(context.getImageData(320, 100, 1, 1).data);
    });
    assert.deepEqual(waveformPixel, [40, 120, 208, 255]);

    const visualizationBounds = await page.locator("#audio-wave-panel").evaluate((panel) => {
      const bounds = panel.getBoundingClientRect();
      return { right: bounds.right, top: bounds.top };
    });
    assert.ok(visualizationBounds.right <= (await page.evaluate(() => window.innerWidth)));
    assert.ok(visualizationBounds.top < 200, "visualization appears at the top of the window");

    await settingsDialog.getByRole("button", { name: "Done" }).click();
    assert.equal(await settingsDialog.isVisible(), false);
  });

  test("computer keyboard input plays notes, shifts octaves, and ignores focused inputs", async () => {
    const keyboard = page.locator("main > section").first();
    const computerC4Key = keyboard.getByRole("button", { name: "C4", exact: true });
    const oscillatorCountBefore = await page.evaluate(
      () => window.__scheduledOscillators.length,
    );

    await page.keyboard.down("a");
    assert.equal(
      await computerC4Key.evaluate((key) => key.classList.contains("piano-key--pressed")),
      true,
      "A should press and highlight C4",
    );
    const c4Frequency = await page.evaluate(
      () => window.__scheduledOscillators.at(-1)?.frequency,
    );
    assert.ok(
      Math.abs(c4Frequency - 261.6255653005986) < 1e-9,
      `A should play C4 at 261.63 Hz, got ${c4Frequency} Hz`,
    );
    await page.keyboard.up("a");
    assert.equal(
      await computerC4Key.evaluate((key) => key.classList.contains("piano-key--pressed")),
      false,
      "C4 highlight should clear when A is released",
    );

    await page.keyboard.press("w");
    const cSharpFrequency = await page.evaluate(
      () => window.__scheduledOscillators.at(-1)?.frequency,
    );
    assert.ok(
      Math.abs(cSharpFrequency - 277.1826309768721) < 1e-9,
      `W should play C♯4 at 277.18 Hz, got ${cSharpFrequency} Hz`,
    );

    await page.keyboard.down("x");
    await page.keyboard.press("a");
    await page.keyboard.up("x");
    const lowerOctaveFrequency = await page.evaluate(
      () => window.__scheduledOscillators.at(-1)?.frequency,
    );
    assert.ok(
      Math.abs(lowerOctaveFrequency - 130.8127826502993) < 1e-9,
      `X should shift A down to C3, got ${lowerOctaveFrequency} Hz`,
    );

    await page.keyboard.down("c");
    await page.keyboard.press("a");
    await page.keyboard.up("c");
    const restoredOctaveFrequency = await page.evaluate(
      () => window.__scheduledOscillators.at(-1)?.frequency,
    );
    assert.ok(
      Math.abs(restoredOctaveFrequency - 261.6255653005986) < 1e-9,
      `C should shift A back up to C4, got ${restoredOctaveFrequency} Hz`,
    );

    await page.keyboard.down("c");
    await page.keyboard.press("a");
    await page.keyboard.up("c");
    const upperOctaveFrequency = await page.evaluate(
      () => window.__scheduledOscillators.at(-1)?.frequency,
    );
    assert.ok(
      Math.abs(upperOctaveFrequency - 523.2511306011972) < 1e-9,
      `C should shift A up to C5, got ${upperOctaveFrequency} Hz`,
    );

    await page.keyboard.down("x");
    await page.keyboard.press("a");
    await page.keyboard.up("x");

    const scheduledBeforeFocusedField = await page.evaluate(
      () => window.__scheduledOscillators.length,
    );
    await page.getByRole("button", { name: "Keyboard settings" }).click();
    await page.locator("#key-count").focus();
    await page.keyboard.press("a");
    assert.equal(
      await page.evaluate(() => window.__scheduledOscillators.length),
      scheduledBeforeFocusedField,
      "computer-keyboard notes should not intercept typing in form fields",
    );

    await page.locator("#key-count").blur();
    await page
      .getByRole("dialog", { name: "Keyboard settings" })
      .getByRole("button", { name: "Apply" })
      .click();

    await page.keyboard.down("a");
    await computerC4Key.hover();
    await page.mouse.down();
    await page.mouse.up();
    assert.equal(
      await computerC4Key.evaluate((key) => key.classList.contains("piano-key--pressed")),
      true,
      "releasing the mouse should not release a note still held on the computer keyboard",
    );
    await page.keyboard.up("a");
    assert.equal(
      await computerC4Key.evaluate((key) => key.classList.contains("piano-key--pressed")),
      false,
      "C4 highlight should clear after the computer key is released",
    );
    assert.ok(
      (await page.evaluate(() => window.__scheduledOscillators.length)) > oscillatorCountBefore,
      "computer-keyboard input should reach the audio playback path",
    );
  });

  test("mouse clicks on piano keys play C4 through C5 at equal-tempered sine frequencies", async () => {
    const keyboard = page.locator("main > section").first();
    const notes = [
      ["C4", 261.6255653005986],
      ["C♯4", 277.1826309768721],
      ["D4", 293.6647679174076],
      ["D♯4", 311.1269837220809],
      ["E4", 329.6275569128699],
      ["F4", 349.2282314330039],
      ["F♯4", 369.9944227116344],
      ["G4", 391.99543598174927],
      ["G♯4", 415.3046975799451],
      ["A4", 440],
      ["A♯4", 466.1637615180899],
      ["B4", 493.8833012561241],
      ["C5", 523.2511306011972],
    ];

    const oscillatorCountBefore = await page.evaluate(
      () => window.__scheduledOscillators.length,
    );
    for (const [note] of notes) {
      await keyboard.getByRole("button", { name: note, exact: true }).click();
    }

    const captured = await page.evaluate(() => window.__scheduledOscillators);
    const mouseInputOscillators = captured.slice(oscillatorCountBefore);
    assert.equal(mouseInputOscillators.length, notes.length);
    for (const [index, [note, expectedFrequency]] of notes.entries()) {
      assert.equal(mouseInputOscillators[index].type, "sine", `${note} oscillator type`);
      assert.ok(
        Math.abs(mouseInputOscillators[index].frequency - expectedFrequency) < 1e-9,
        `${note}: expected ${expectedFrequency} Hz, got ${mouseInputOscillators[index].frequency} Hz`,
      );
    }
  });

  test("chord playback mode plays and stops triads and switches back to single-note mode", async () => {
    const keyboard = page.locator("main > section").first();
    const keyboardSettingsButton = page.getByRole("button", { name: "Keyboard settings" });
    const keyboardSettingsDialog = page.getByRole("dialog", { name: "Keyboard settings" });
    const chordButton = page.getByRole("button", { name: "Play chords" });
    const chordDialog = page.getByRole("dialog", { name: "Keyboard playback" });

    await keyboardSettingsButton.click();
    await chordButton.click();
    assert.equal(await chordDialog.isVisible(), true);
    await chordDialog.getByRole("heading", { name: "Keyboard playback" }).click();
    assert.equal(await chordDialog.isVisible(), true);
    await page.mouse.click(0, 0);
    assert.equal(await chordDialog.isVisible(), false);

    await chordButton.click();
    const chordSelect = chordDialog.getByRole("combobox", { name: "Play" });
    await chordSelect.selectOption("c-major");
    await chordDialog.getByRole("button", { name: "Done" }).click();
    await keyboardSettingsDialog.getByRole("button", { name: "Apply" }).click();

    const stoppedBeforeChord = await page.evaluate(
      () => window.__stoppedOscillators.length,
    );
    await keyboard.getByRole("button", { name: "D4", exact: true }).hover();
    await page.mouse.down();
    for (const note of ["D4", "F♯4", "A4"]) {
      assert.equal(
        await keyboard
          .getByRole("button", { name: note, exact: true })
          .evaluate((key) => key.classList.contains("piano-key--pressed")),
        true,
        `${note} should be highlighted while the chord is held`,
      );
    }
    const chordFrequencies = await page.evaluate(() =>
      window.__scheduledOscillators.slice(-3).map((oscillator) => oscillator.frequency),
    );
    assert.deepEqual(
      chordFrequencies.map((frequency) => Math.round(frequency * 100) / 100),
      [293.66, 369.99, 440],
    );
    await page.waitForFunction(() => {
      const explanation = document.querySelector("#static-intersection-explanation");
      return (
        explanation?.textContent?.includes("D4:") === true &&
        explanation.textContent.includes("F♯4:") &&
        explanation.textContent.includes("A4:")
      );
    });
    const cycleExplanation = await page
      .locator("#static-intersection-explanation")
      .textContent();
    assert.match(cycleExplanation, /Cycle ratio/);
    assert.doesNotMatch(cycleExplanation, /seconds/);

    await page.mouse.up();
    for (const note of ["D4", "F♯4", "A4"]) {
      assert.equal(
        await keyboard
          .getByRole("button", { name: note, exact: true })
          .evaluate((key) => key.classList.contains("piano-key--pressed")),
        false,
        `${note} highlight should clear when the chord is released`,
      );
    }
    const releasedChordVoices = await page.evaluate(() =>
      window.__stoppedOscillators.slice(-3),
    );
    assert.equal(
      await page.evaluate(() => window.__stoppedOscillators.length),
      stoppedBeforeChord + 3,
    );
    assert.deepEqual(
      releasedChordVoices.map((frequency) => Math.round(frequency * 100) / 100),
      [293.66, 369.99, 440],
    );

    await keyboardSettingsButton.click();
    assert.equal(await chordButton.textContent(), "C major triad");
    assert.equal(await page.locator(".app-controls output").count(), 0);
    await chordButton.click();
    await chordSelect.selectOption("single-note");
    await chordDialog.getByRole("button", { name: "Done" }).click();
    await keyboardSettingsDialog.getByRole("button", { name: "Apply" }).click();

    const scheduledBeforeSingleNote = await page.evaluate(
      () => window.__scheduledOscillators.length,
    );
    const stoppedBeforeSingleNote = await page.evaluate(
      () => window.__stoppedOscillators.length,
    );
    await keyboard.getByRole("button", { name: "D4", exact: true }).click();
    const singleNotePlayback = await page.evaluate(() => ({
      frequencies: window.__scheduledOscillators.map((oscillator) => oscillator.frequency),
      stoppedCount: window.__stoppedOscillators.length,
    }));
    assert.equal(singleNotePlayback.frequencies.length, scheduledBeforeSingleNote + 1);
    assert.equal(singleNotePlayback.stoppedCount, stoppedBeforeSingleNote + 1);
    assert.ok(
      Math.abs(singleNotePlayback.frequencies.at(-1) - 293.6647679174076) < 1e-9,
      "single-note mode should play only the pressed key",
    );
    assert.equal(await page.locator("#chord-settings-button").textContent(), "Single note");
  });

  test("note sequence game evaluates guesses, shows celebration effects, and resets", async () => {
    await openGame(page, "Note sequence game");
    const sequenceGame = page.locator(".note-sequence-view");
    const sequenceNavigation = sequenceGame.locator(".note-sequence-navigation");
    assert.deepEqual(await sequenceNavigation.locator("button").allTextContents(), [
      "Start a new game",
    ]);
    assert.equal(await sequenceGame.getByRole("button", { name: "Back to keyboard" }).count(), 0);
    assert.equal(
      await sequenceNavigation.evaluate((element) => getComputedStyle(element).display),
      "flex",
    );
    assert.equal(await sequenceGame.locator(".note-sequence-controls").isVisible(), true);
    assert.equal(await sequenceGame.locator(".note-sequence-game-panel").isVisible(), false);
    assert.equal(
      await sequenceGame.getByRole("button", { name: "Start a new game" }).isVisible(),
      false,
    );

    await page.locator("#sequence-note-count").fill("1");
    await page.locator("#sequence-round-limit").fill("2");
    assert.equal(
      await page
        .locator(".note-sequence-randomize")
        .evaluate((label) => getComputedStyle(label).alignSelf),
      "center",
    );
    await page.evaluate(() => {
      Math.random = () => 0;
    });
    await page.getByRole("button", { name: "Start new game" }).click();
    assert.equal(
      await sequenceGame.getByRole("button", { name: "Start a new game" }).isVisible(),
      true,
    );
    assert.equal(await sequenceGame.locator(".note-sequence-settings-toggle").count(), 0);
    assert.equal(await sequenceGame.locator(".note-sequence-controls").isVisible(), false);

    const sequenceFinishButton = page.getByRole("button", { name: "Finish guess" });
    assert.equal(
      await sequenceFinishButton.evaluate((button) => getComputedStyle(button).color),
      "rgb(47, 109, 67)",
    );

    await sequenceGame.getByRole("button", { name: "D4", exact: true }).click();
    await sequenceFinishButton.click();
    const incorrectSequenceGuess = page.locator(
      ".note-sequence-guess .guess-feedback--incorrect",
    );
    assert.equal(await incorrectSequenceGuess.textContent(), "1. D4");
    assert.equal(
      await incorrectSequenceGuess.evaluate((button) => getComputedStyle(button).backgroundColor),
      "rgb(252, 232, 230)",
    );

    await page.getByRole("button", { name: "Reset keys" }).click();
    await sequenceGame.getByRole("button", { name: "C4", exact: true }).click();
    await sequenceFinishButton.click();
    const correctSequenceGuess = page.locator(
      ".note-sequence-guess .guess-feedback--correct",
    );
    assert.equal(await correctSequenceGuess.textContent(), "1. C4");
    assert.equal(
      await correctSequenceGuess.evaluate((button) => getComputedStyle(button).backgroundColor),
      "rgb(230, 244, 234)",
    );

    const confettiEffect = page.locator(".confetti-effect");
    assert.equal(await confettiEffect.count(), 1);
    const firstConfettiPiece = confettiEffect.locator("span").first();
    assert.equal(
      await firstConfettiPiece.evaluate((piece) => getComputedStyle(piece).bottom),
      "0px",
    );
    assert.match(
      await firstConfettiPiece.evaluate(
        (piece) => piece.getAnimations()[0].effect.getKeyframes().at(-1).transform,
      ),
      /translate\([^,]+px, -/,
    );
    assert.equal(await page.locator(".exploding-text-effect").textContent(), "Correct!");

    assert.equal(await sequenceGame.getByRole("button", { name: "Next round" }).isVisible(), true);
    assert.equal(await sequenceGame.locator(".end-game-stats").count(), 0);
    await sequenceGame.getByRole("button", { name: "Next round" }).click();
    await sequenceGame.getByRole("button", { name: "C4", exact: true }).click();
    await sequenceFinishButton.click();
    assert.equal(await sequenceGame.getByRole("button", { name: "End game" }).isVisible(), true);
    assert.equal(await sequenceGame.locator(".end-game-stats").count(), 0);
    await sequenceGame.getByRole("button", { name: "End game" }).click();
    assert.equal(await sequenceGame.locator(".end-game-stats").count(), 1);
    assert.equal(await sequenceGame.locator(".note-sequence-game-panel").isVisible(), false);
    await returnHome(page);
    assert.equal(await sequenceGame.isVisible(), false);
    assert.equal(await sequenceGame.locator(".note-sequence-guess").textContent(), "");
    await openGame(page, "Note sequence game");
    assert.equal(await sequenceGame.locator(".note-sequence-controls").isVisible(), true);
    assert.equal(await sequenceGame.locator(".note-sequence-game-panel").isVisible(), false);
  });

  test("chord and notes game and scale guessing game show modes, evaluate guesses, and reset", async () => {
    await openGame(page, "Chord and notes game");
    const pitchGame = page.locator(".pitch-game-view--chords");
    const pitchNavigation = pitchGame.locator(".pitch-game-navigation");
    assert.deepEqual(await pitchNavigation.locator("button").allTextContents(), [
      "Start a new game",
    ]);
    assert.equal(await pitchGame.getByRole("button", { name: "Back to keyboard" }).count(), 0);
    assert.equal(
      await pitchNavigation.evaluate((element) => getComputedStyle(element).display),
      "flex",
    );
    assert.equal(await pitchGame.locator(".pitch-game-mode-card").count(), 3);
    assert.equal(await pitchGame.locator(".pitch-game-controls").isVisible(), false);
    assert.equal(await pitchGame.locator(".pitch-game-panel").isVisible(), false);

    await pitchGame.getByRole("button", { name: "Identify 3 random notes" }).click();
    assert.equal(await pitchGame.locator(".pitch-game-controls").isVisible(), true);
    await pitchGame.locator("#chords-failure-limit").fill("1");
    await pitchGame.locator("#chords-round-limit").fill("1");
    await page.evaluate(() => {
      Math.random = () => 0.999999;
    });
    await page.getByRole("button", { name: "Start new game" }).click();
    assert.equal(
      await pitchGame.getByRole("button", { name: "Start a new game" }).isVisible(),
      true,
    );
    assert.equal(await pitchGame.locator(".pitch-game-settings-toggle").count(), 0);

    const pitchFinishButton = page.getByRole("button", { name: "Finish guess" });
    assert.equal(
      await pitchFinishButton.evaluate((button) => getComputedStyle(button).color),
      "rgb(47, 109, 67)",
    );
    for (const note of ["C4", "D4", "E4"]) {
      await pitchGame.getByRole("button", { name: note, exact: true }).click();
    }
    await pitchFinishButton.click();
    assert.deepEqual(
      await page.locator(".pitch-game-guess button").evaluateAll((buttons) =>
        buttons.map((button) => ({
          text: button.textContent,
          correct: button.classList.contains("guess-feedback--correct"),
          incorrect: button.classList.contains("guess-feedback--incorrect"),
          background: getComputedStyle(button).backgroundColor,
        })),
      ),
      [
        {
          text: "C4",
          correct: true,
          incorrect: false,
          background: "rgb(230, 244, 234)",
        },
        {
          text: "D4",
          correct: true,
          incorrect: false,
          background: "rgb(230, 244, 234)",
        },
        {
          text: "E4",
          correct: false,
          incorrect: true,
          background: "rgb(252, 232, 230)",
        },
      ],
    );

    assert.equal(await pitchGame.getByRole("button", { name: "End game" }).isVisible(), true);
    assert.equal(await pitchGame.locator(".end-game-stats").count(), 0);
    await pitchGame.getByRole("button", { name: "End game" }).click();
    assert.equal(await pitchGame.locator(".end-game-stats").count(), 1);
    await returnHome(page);
    await openGame(page, "Chord and notes game");
    assert.equal(await pitchGame.locator(".pitch-game-mode-card").count(), 3);
    assert.equal(await pitchGame.locator(".pitch-game-controls").isVisible(), false);
    assert.equal(await pitchGame.locator(".pitch-game-panel").isVisible(), false);
    assert.equal(await pitchGame.locator(".pitch-game-guess").textContent(), "");

    await returnHome(page);
    await openGame(page, "Scale guessing game");
    const scaleGame = page.locator(".pitch-game-view--scales");
    assert.deepEqual(
      await scaleGame.locator(".pitch-game-navigation button").allTextContents(),
      ["Start a new game"],
    );
    assert.equal(await scaleGame.locator(".pitch-game-mode-card").count(), 2);
    await scaleGame.getByRole("button", { name: "Identify a scale" }).click();
    assert.equal(await scaleGame.locator(".pitch-game-controls").isVisible(), true);
    await scaleGame.locator("#scales-failure-limit").fill("1");
    await scaleGame.locator("#scales-round-limit").fill("1");
    await page.evaluate(() => {
      Math.random = () => 0;
    });
    await page.getByRole("button", { name: "Start new game" }).click();
    await scaleGame.locator(".pitch-game-answer-options input[type='radio']").last().check();
    await scaleGame.getByRole("button", { name: "Finish guess" }).click();
    assert.equal(await scaleGame.getByRole("button", { name: "End game" }).isVisible(), true);
    await scaleGame.getByRole("button", { name: "End game" }).click();
    assert.equal(await scaleGame.locator(".end-game-stats").count(), 1);
  });

  test("lower or higher game compares a note sequence and scores the correct ratio", async () => {
    await openGame(page, "Lower or higher game");
    const game = page.locator(".lower-higher-view");
    assert.equal(await game.locator(".lower-higher-panel").isVisible(), false);
    assert.equal(
      await game.getByRole("button", { name: "Replay notes" }).isVisible(),
      false,
    );

    assert.equal(await game.locator("#lower-higher-failure-limit").count(), 0);
    assert.equal(await game.locator("#lower-higher-note-count").inputValue(), "2");
    assert.equal(await game.locator("#lower-higher-note-count").getAttribute("min"), "2");
    assert.equal(await game.locator("#lower-higher-note-count").getAttribute("max"), "20");
    assert.equal(await game.locator("#lower-higher-round-limit").inputValue(), "5");
    assert.equal(
      await game.locator(".lower-higher-settings p").textContent(),
      "Listen to the sequence. For each row, decide whether the next note is lower than, the same as, or higher than the previous note. Row 1 compares note 2 to note 1.",
    );
    await game.locator("#lower-higher-note-count").fill("11");
    await game.locator("#lower-higher-round-limit").fill("1");
    for (const octave of [3, 4, 5, 6]) {
      await game.locator(`#lower-higher-octave-${octave}`).uncheck();
    }

    // The sequence produces 10 comparisons, of which the first 7 are answered correctly.
    await page.evaluate(() => {
      const pitchClasses = [0, 2, 1, 3, 5, 7, 9, 11, 10, 8, 6];
      const values = [
        (pitchClasses[0] + 0.25) / 12,
        ...pitchClasses.slice(1).flatMap((pitchClass) => [
          (pitchClass + 0.25) / 12,
          0,
        ]),
      ];
      let index = 0;
      Math.random = () => values[index++ % values.length];
    });
    await game.getByRole("button", { name: "Start new game" }).click();
    assert.equal(await game.locator(".lower-higher-panel").isVisible(), true);
    const replayButton = game.getByRole("button", { name: "Replay notes" });
    assert.equal(await replayButton.isDisabled(), false);
    const answerRows = game.locator(".lower-higher-answer-rows fieldset");
    assert.equal(await answerRows.count(), 10);
    assert.equal(
      await answerRows.first().locator("legend").textContent(),
      "Compare note 2 to note 1",
    );
    await game.getByText("Your turn. Compare each next note with the previous one.", {
      exact: true,
    }).waitFor();

    const answers = [
      "Higher",
      "Lower",
      "Higher",
      "Higher",
      "Higher",
      "Higher",
      "Higher",
      "Higher",
      "Higher",
      "Higher",
    ];
    for (const [index, answer] of answers.entries()) {
      await answerRows.nth(index).getByRole("button", { name: answer }).click();
    }
    const correctFeedback = await answerRows
      .first()
      .locator("button")
      .nth(2)
      .evaluate((button) => ({
        correct: button.classList.contains("guess-feedback--correct"),
        incorrect: button.classList.contains("guess-feedback--incorrect"),
        background: getComputedStyle(button).backgroundColor,
      }));
    assert.deepEqual(correctFeedback, {
      correct: true,
      incorrect: false,
      background: "rgb(25, 135, 84)",
    });
    await page.waitForFunction(() => {
      const button = document.querySelectorAll(".lower-higher-answer-rows button")[29];
      return button !== undefined &&
        getComputedStyle(button).backgroundColor === "rgb(220, 53, 69)";
    });
    const incorrectFeedback = await answerRows
      .nth(9)
      .locator("button")
      .nth(2)
      .evaluate((button) => ({
        correct: button.classList.contains("guess-feedback--correct"),
        incorrect: button.classList.contains("guess-feedback--incorrect"),
        background: getComputedStyle(button).backgroundColor,
      }));
    assert.deepEqual(incorrectFeedback, {
      correct: false,
      incorrect: true,
      background: "rgb(220, 53, 69)",
    });
    assert.match(await game.locator(".lower-higher-score").textContent(), /Score: 0\.7/);
    assert.match(await game.locator(".lower-higher-round").textContent(), /Round: 1 \/ 1/);
    assert.equal(await game.getByRole("button", { name: "End game" }).isVisible(), true);
    assert.equal(await game.locator(".end-game-stats").count(), 0);
    assert.equal(await game.locator(".lower-higher-panel").isVisible(), true);
    assert.match(await game.locator(".lower-higher-details").textContent(), /C2, D2, C♯2/);
    assert.deepEqual(
      (await game.locator(".lower-higher-details ol li").allTextContents()).slice(0, 2),
      ["Note 2 is higher than note 1.", "Note 3 is lower than note 2."],
    );
    await game.getByRole("button", { name: "End game" }).click();
    assert.equal(await game.locator(".lower-higher-panel").isVisible(), false);
    assert.equal(await game.locator(".lower-higher-settings").isVisible(), false);
    assert.equal(await game.locator(".lower-higher-details").textContent(), "");
    assert.deepEqual(
      await game.locator(".end-game-stats").evaluate((list) =>
        Array.from(list.querySelectorAll("div")).map((row) => [
          row.querySelector("dt").textContent,
          row.querySelector("dd").textContent,
        ]),
      ),
      [
        ["Wrong guesses", "3"],
        ["Correct guesses", "7"],
        ["Points", "0.7"],
        ["Total guesses", "10"],
        ["Average score per round", "0.70"],
        ["Maximum score", "0.7"],
        ["Rounds", "1"],
      ],
    );

    await returnHome(page);
    assert.equal(await game.locator(".lower-higher-panel").isVisible(), false);
    assert.equal(await game.locator(".lower-higher-details").textContent(), "");
    assert.equal(await game.locator(".lower-higher-answer-rows fieldset").count(), 0);
    await openGame(page, "Lower or higher game");
    assert.equal(await game.locator(".lower-higher-panel").isVisible(), false);
    assert.equal(
      await game.getByRole("button", { name: "Start new game" }).isVisible(),
      true,
    );
  });

  test("guess octave game plays a note, evaluates octave clicks, and resets on navigation", async () => {
    await openGame(page, "Guess octave game");
    const game = page.locator(".octave-game-view");
    assert.equal(await game.locator(".octave-game-panel").isVisible(), false);
    assert.equal(await game.locator("#octave-game-guess-limit").isVisible(), true);
    assert.equal(await game.locator("#octave-game-round-limit").inputValue(), "5");
    assert.equal(await game.locator("#octave-game-hint-limit").inputValue(), "1");
    assert.equal(await game.locator("#octave-game-guess-limit").inputValue(), "1");
    assert.equal(await game.locator("#octave-game-octave-2").isChecked(), true);
    assert.equal(await game.locator("#octave-game-octave-3").isChecked(), true);
    assert.equal(await game.locator("#octave-game-octave-4").isChecked(), true);
    assert.equal(await game.locator("#octave-game-octave-5").isChecked(), false);
    assert.equal(await game.locator("#octave-game-octave-6").isChecked(), false);
    await game.locator("#octave-game-all-octaves").check();
    assert.equal(await game.locator("#octave-game-octave-2").isDisabled(), true);
    assert.equal(await game.locator("#octave-game-octave-6").isDisabled(), true);
    await game.locator("#octave-game-all-octaves").uncheck();
    assert.equal(await game.locator("#octave-game-octave-2").isDisabled(), false);
    assert.equal(await game.locator("#octave-game-octave-2").isChecked(), true);
    assert.equal(await game.locator("#octave-game-octave-3").isChecked(), true);
    assert.equal(await game.locator("#octave-game-octave-4").isChecked(), true);
    assert.equal(await game.locator("#octave-game-octave-5").isChecked(), false);
    assert.equal(await game.locator("#octave-game-octave-6").isChecked(), false);
    await game.locator("#octave-game-octave-5").check();
    await game.locator("#octave-game-octave-6").check();
    await game.locator("#octave-game-hint-limit").fill("0");
    await game.locator("#octave-game-guess-limit").fill("3");
    await game.locator("#octave-game-round-limit").fill("2");

    // Deterministic target: octave 6, pitch class 6 -> F♯6 (MIDI 95).
    await page.evaluate(() => {
      const values = [0.999999, 0.5];
      let index = 0;
      Math.random = () => values[index++ % values.length];
    });
    await game.getByRole("button", { name: "Start new game" }).click();
    assert.equal(await game.locator(".octave-game-panel").isVisible(), true);
    const gameKeyboard = game.locator(".octave-game-keyboard");
    assert.equal(await gameKeyboard.locator(".piano-key").count(), 61);
    assert.equal(await game.getByRole("button", { name: "Replay" }).isDisabled(), false);

    await gameKeyboard.getByRole("button", { name: "C5", exact: true }).click();
    assert.deepEqual(
      await gameKeyboard
        .getByRole("button", { name: "C5", exact: true })
        .evaluate((button) => ({
          correct: button.classList.contains("guess-feedback--correct"),
          incorrect: button.classList.contains("guess-feedback--incorrect"),
          background: getComputedStyle(button).backgroundColor,
        })),
      { correct: false, incorrect: true, background: "rgb(217, 48, 37)" },
      "a wrong-octave key should turn red",
    );
    assert.deepEqual(
      await game.locator(".octave-game-guess button").evaluateAll((buttons) =>
        buttons.map((button) => ({
          text: button.textContent,
          correct: button.classList.contains("guess-feedback--correct"),
          incorrect: button.classList.contains("guess-feedback--incorrect"),
        })),
      ),
      [{ text: "F♯5", correct: false, incorrect: true }],
    );
    assert.match(
      await game.locator(".octave-game-panel .octave-game-status").textContent(),
      /Not quite\. 2 guesses remaining\./,
    );

    await gameKeyboard.getByRole("button", { name: "C6", exact: true }).click();
    assert.deepEqual(
      await gameKeyboard
        .getByRole("button", { name: "C6", exact: true })
        .evaluate((button) => ({
          correct: button.classList.contains("guess-feedback--correct"),
          incorrect: button.classList.contains("guess-feedback--incorrect"),
          background: getComputedStyle(button).backgroundColor,
        })),
      { correct: true, incorrect: false, background: "rgb(24, 128, 56)" },
      "the correct-octave key should turn green",
    );
    assert.deepEqual(
      await gameKeyboard
        .getByRole("button", { name: "F♯6", exact: true })
        .evaluate((button) => ({
          target: button.classList.contains("octave-target-key"),
          guessed: button.classList.contains("guess-feedback--correct"),
        })),
      { target: true, guessed: false },
      "the corresponding target key should be marked separately from the guessed key",
    );
    assert.deepEqual(
      await game.locator(".octave-game-guess button").evaluateAll((buttons) =>
        buttons.map((button) => ({
          text: button.textContent,
          correct: button.classList.contains("guess-feedback--correct"),
          incorrect: button.classList.contains("guess-feedback--incorrect"),
        })),
      ),
      [
        { text: "F♯5", correct: false, incorrect: true },
        { text: "F♯6", correct: true, incorrect: false },
      ],
    );
    assert.match(
      await game.locator(".octave-game-panel .octave-game-status").textContent(),
      /Correct! The note was F♯6\./,
    );
    assert.match(
      await game.locator(".octave-game-details").textContent(),
      /The note was F♯6 in octave 6\./,
    );
    assert.equal(
      await game.getByRole("button", { name: "Next round" }).isVisible(),
      true,
    );
    assert.equal(await game.locator(".octave-game-keyboard .octave-target-key").count(), 1);
    await game.getByRole("button", { name: "Next round" }).click();
    await gameKeyboard.getByRole("button", { name: "F♯6", exact: true }).click();
    assert.match(
      await game.locator(".octave-game-round").textContent(),
      /Round: 2 \/ 2/,
    );
    assert.match(
      await game.locator(".octave-game-score").textContent(),
      /Score: 3/,
    );
    assert.equal(await game.getByRole("button", { name: "End game" }).isVisible(), true);
    assert.equal(await game.locator(".end-game-stats").count(), 0);
    assert.equal(await game.locator(".octave-game-panel").isVisible(), true);
    await game.getByRole("button", { name: "End game" }).click();
    assert.equal(await game.locator(".octave-game-panel").isVisible(), false);
    assert.equal(await game.locator(".octave-game-settings").isVisible(), false);
    assert.deepEqual(
      await game.locator(".end-game-stats").evaluate((list) =>
        Array.from(list.querySelectorAll("div")).map((row) => [
          row.querySelector("dt")?.textContent,
          row.querySelector("dd")?.textContent,
        ]),
      ),
      [
        ["Wrong guesses", "1"],
        ["Correct guesses", "2"],
        ["Points", "3"],
        ["Total guesses", "3"],
        ["Average score per round", "1.50"],
        ["Maximum score", "2"],
        ["Rounds", "2"],
      ],
    );

    await returnHome(page);
    assert.equal(await game.locator(".octave-game-panel").isVisible(), false);
    assert.equal(await game.locator(".octave-game-guess").textContent(), "");
    await openGame(page, "Guess octave game");
    assert.equal(await game.locator(".octave-game-panel").isVisible(), false);
    await game.locator("#octave-game-guess-limit").fill("1");
    await game.locator("#octave-game-round-limit").fill("1");
    await page.evaluate(() => {
      const values = [0.999999, 0.5];
      let index = 0;
      Math.random = () => values[index++ % values.length];
    });
    await page.getByRole("button", { name: "Start new game" }).click();
    await game
      .locator(".octave-game-keyboard")
      .getByRole("button", { name: "F♯5", exact: true })
      .click();
    assert.equal(
      await game
        .locator(".octave-game-keyboard")
        .getByRole("button", { name: "F♯6", exact: true })
        .evaluate((key) => key.classList.contains("octave-target-key")),
      true,
    );
    assert.equal(await game.getByRole("button", { name: "End game" }).isVisible(), true);
    assert.equal(await game.locator(".end-game-stats").count(), 0);
    await game.getByRole("button", { name: "End game" }).click();
    assert.equal(await game.locator(".end-game-stats").count(), 1);
  });

  test("guess octave hint removes a wrong octave and keeps the target octave", async () => {
    await openGame(page, "Guess octave game");
    const game = page.locator(".octave-game-view");
    await game.locator("#octave-game-octave-5").check();
    await game.locator("#octave-game-octave-6").check();
    await game.locator("#octave-game-hint-limit").fill("1");

    await page.evaluate(() => {
      const values = [0.999999, 0.5, 0.999999];
      let index = 0;
      Math.random = () => values[index++ % values.length];
    });
    await game.getByRole("button", { name: "Start new game" }).click();
    await game.getByRole("button", { name: "Hint" }).click();

    const gameKeyboard = game.locator(".octave-game-keyboard");
    assert.equal(
      await gameKeyboard.getByRole("button", { name: "C5", exact: true }).isHidden(),
      true,
      "the hint should remove one wrong octave",
    );
    assert.equal(
      await gameKeyboard.getByRole("button", { name: "C6", exact: true }).isVisible(),
      true,
      "the target octave should remain available",
    );
  });

  test("guess octave hides octaves not chosen in settings", async () => {
    await openGame(page, "Guess octave game");
    const game = page.locator(".octave-game-view");
    await game.locator("#octave-game-octave-3").uncheck();
    await game.getByRole("button", { name: "Start new game" }).click();

    const gameKeyboard = game.locator(".octave-game-keyboard");
    assert.equal(
      await gameKeyboard.getByRole("button", { name: "C3", exact: true }).isHidden(),
      true,
      "an octave not chosen in settings should be hidden",
    );
    assert.equal(
      await gameKeyboard.getByRole("button", { name: "C4", exact: true }).isVisible(),
      true,
    );
  });

  test("live visualizations update played keys and audio wave canvases while holding a note", async () => {
    const keyboard = page.locator("main > section").first();
    await keyboard.getByRole("button", { name: "C4", exact: true }).hover();
    await page.mouse.down();
    await page.waitForTimeout(150);

    const playedKeyPixel = await page.locator("#played-keys-canvas").evaluate((canvas) => {
      const context = canvas.getContext("2d");
      return Array.from(context.getImageData(160, 10, 1, 1).data);
    });
    assert.ok(playedKeyPixel[3] > 0, "currently played keys should be drawn");

    const hasOscillatingWave = await page.locator("#audio-wave-canvas").evaluate((canvas) => {
      const context = canvas.getContext("2d");
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      for (let y = 0; y < canvas.height; y += 1) {
        if (Math.abs(y - canvas.height / 2) <= 3) {
          continue;
        }
        for (let x = 0; x < canvas.width; x += 4) {
          const offset = (y * canvas.width + x) * 4;
          if (pixels[offset] === 40 && pixels[offset + 1] === 120 && pixels[offset + 2] === 208) {
            return true;
          }
        }
      }
      return false;
    });
    assert.equal(hasOscillatingWave, true, "audio wave should update while a note is held");
    await page.mouse.up();
  });

  test("settings persist across reload and reset to default in keyboard and envelope dialogs", async () => {
    const settingsButton = page.getByRole("button", { name: "Visualization settings" });
    const settingsDialog = page.getByRole("dialog", { name: "Visualization settings" });
    await settingsButton.click();
    await settingsDialog.getByRole("checkbox", { name: "Audio wave" }).uncheck();
    await settingsDialog.getByRole("button", { name: "Done" }).click();

    await page.getByRole("button", { name: "Edit envelope" }).click();
    await page.locator("#envelope-attack").fill("0.42");
    await page
      .getByRole("dialog", { name: "ADSR envelope" })
      .getByRole("button", { name: "Done" })
      .click();

    await page.getByRole("button", { name: "Keyboard settings" }).click();
    await page.locator("#sound-source").selectOption("square");
    await page.getByRole("button", { name: "Play chords" }).click();
    const chordDialog = page.getByRole("dialog", { name: "Keyboard playback" });
    await chordDialog.getByRole("combobox", { name: "Play" }).selectOption("c-major");
    await chordDialog.getByRole("button", { name: "Done" }).click();
    await page.locator("#key-count").fill("36");
    await page.locator("#app-volume").fill("55");
    await page.getByRole("button", { name: "Apply" }).click();

    await page.reload();
    assert.equal(await page.locator("#audio-wave-panel").isVisible(), false);
    assert.equal(
      await page.evaluate(
        () => localStorage.getItem("radstr-learning-by-ear.settings") !== null,
      ),
      true,
    );
    assert.equal(await page.locator("#sound-source").inputValue(), "square");
    assert.equal(await page.locator("#chord-settings-button").textContent(), "C major triad");

    await page.getByRole("button", { name: "Keyboard settings" }).click();
    assert.equal(await page.locator("#key-count").inputValue(), "36");
    assert.equal(await page.locator("#app-volume").inputValue(), "55");

    const keyboardDialog = page.getByRole("dialog", { name: "Keyboard settings" });
    await keyboardDialog.getByRole("button", { name: "Reset to default" }).click();
    assert.equal(await page.locator("#key-count").inputValue(), "88");
    assert.equal(await page.locator("#sound-source").inputValue(), "sine");
    assert.equal(await page.locator("#chord-settings-button").textContent(), "Single note");

    await keyboardDialog.getByRole("button", { name: "Close" }).click();
    await page.waitForFunction(
      () => document.querySelector("#sound-source")?.value === "square",
    );
    assert.equal(await page.locator("#sound-source").inputValue(), "square");
    assert.equal(await page.locator("#chord-settings-button").textContent(), "C major triad");

    await page.getByRole("button", { name: "Keyboard settings" }).click();
    await keyboardDialog.getByRole("button", { name: "Reset to default" }).click();
    await keyboardDialog.getByRole("button", { name: "Apply" }).click();
    const keyboard = page.locator("main > section").first();
    assert.equal(await keyboard.locator(".piano-key").count(), 88);
    assert.deepEqual(
      await page.evaluate(
        () => JSON.parse(localStorage.getItem("radstr-learning-by-ear.settings")).keyboard,
      ),
      {
        keyCount: 88,
        playbackSelection: "single-note",
        audioSource: "sine",
        customSampleDirectoryUrl: "",
      },
    );

    await page.getByRole("button", { name: "Edit envelope" }).click();
    assert.equal(await page.locator("#envelope-attack").inputValue(), "0.42");
    await page.locator("#envelope-decay").fill("0.5");
    await page.locator("#envelope-sustain").fill("0.4");
    await page.locator("#envelope-release").fill("1.2");
    const envelopeDialog = page.getByRole("dialog", { name: "ADSR envelope" });
    await envelopeDialog.getByRole("button", { name: "Reset to default" }).click();
    assert.equal(await page.locator("#envelope-attack").inputValue(), "0.04");
    assert.equal(await page.locator("#envelope-decay").inputValue(), "0");
    assert.equal(await page.locator("#envelope-sustain").inputValue(), "1");
    assert.equal(await page.locator("#envelope-release").inputValue(), "3.95");
    await envelopeDialog.getByRole("button", { name: "Done" }).click();
  });

  test("language switcher translates UI to Czech and persists locale across reload", async () => {
    await page.getByRole("button", { name: "Language: English" }).click();
    await page
      .getByRole("dialog", { name: "Select language" })
      .getByRole("combobox", { name: "Language" })
      .selectOption("cs");
    await page.waitForLoadState("domcontentloaded");

    assert.equal(await page.locator("html").getAttribute("lang"), "cs");
    await page.getByRole("heading", { name: "Hudební klaviatura" }).waitFor();
    assert.equal(
      await page.getByRole("button", { name: "Nastavení vizualizací" }).count(),
      1,
    );
    assert.equal(await page.getByRole("button", { name: "Jazyk: CZ (AI)" }).count(), 1);
    const savedBeforeReload = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("radstr-learning-by-ear.settings")),
    );
    assert.equal(savedBeforeReload.locale, "cs");
    assert.equal(savedBeforeReload.version, 1);

    await page.getByRole("button", { name: "Hry", exact: true }).click();
    await page
      .getByRole("dialog", { name: "Hudební hry" })
      .getByRole("button", { name: "Hra: posloupnost tónů" })
      .click();
    await page.getByRole("heading", { name: "Posloupnost tónů" }).waitFor();
    await page.locator("#sequence-note-count").fill("1");
    await page
      .locator("#note-sequence-controls")
      .evaluate((form) => form.requestSubmit());
    await page
      .locator(".note-sequence-game-panel output")
      .filter({ hasText: "Chybné pokusy: 0 / 3" })
      .waitFor();

    await page.reload();
    assert.equal(await page.locator("html").getAttribute("lang"), "cs");
    const savedAfterReload = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("radstr-learning-by-ear.settings")),
    );
    assert.equal(savedAfterReload.version, 1);
    assert.equal(savedAfterReload.locale, "cs");
  });

  test("sound source combobox includes meta audio and custom samples and shows their options only when chosen", async () => {
    await page.getByRole("button", { name: "Keyboard settings" }).click();
    const dialog = page.getByRole("dialog", { name: "Keyboard settings" });
    const sourceSelect = dialog.locator("#sound-source");
    const metaPanel = dialog.locator(".meta-audio-panel");
    const customPanel = dialog.locator(".custom-sample-panel");

    assert.deepEqual(
      await sourceSelect.locator("option").evaluateAll((options) =>
        options.map((option) => option.value),
      ),
      ["sine", "square", "sawtooth", "meta", "custom"],
    );
    assert.equal(await sourceSelect.inputValue(), "sine");
    assert.equal(await metaPanel.isVisible(), false);
    assert.equal(await customPanel.isVisible(), false);
    assert.equal(
      await customPanel.getByRole("button", { name: "Use sample directory" }).count(),
      0,
    );

    await sourceSelect.selectOption("meta");
    assert.equal(await metaPanel.isVisible(), true);
    assert.equal(await customPanel.isVisible(), false);
    const nylonGuitarButton = metaPanel.getByRole("button", { name: "Nylon guitar" });
    await nylonGuitarButton.click();
    assert.equal(await nylonGuitarButton.getAttribute("aria-pressed"), "true");

    await sourceSelect.selectOption("custom");
    assert.equal(await metaPanel.isVisible(), false);
    assert.equal(await customPanel.isVisible(), true);

    await dialog.locator("#custom-sample-url").fill("https://example.com/samples/");
    await dialog.getByRole("button", { name: "Apply" }).click();
    assert.equal(await dialog.isVisible(), false);
    const savedCustom = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("radstr-learning-by-ear.settings"))?.keyboard,
    );
    assert.equal(savedCustom.audioSource, "custom");
    assert.equal(savedCustom.customSampleDirectoryUrl, "https://example.com/samples/");

    await page.getByRole("button", { name: "Keyboard settings" }).click();
    await sourceSelect.selectOption("square");
    assert.equal(await metaPanel.isVisible(), false);
    assert.equal(await customPanel.isVisible(), false);

    await sourceSelect.selectOption("meta");
    assert.equal(await nylonGuitarButton.getAttribute("aria-pressed"), "true");
    await dialog.getByRole("button", { name: "Apply" }).click();

    await page.reload();
    await page.getByRole("button", { name: "Keyboard settings" }).click();
    assert.equal(await sourceSelect.inputValue(), "meta");
    assert.equal(await metaPanel.isVisible(), true);
    assert.equal(await customPanel.isVisible(), false);
    assert.equal(await nylonGuitarButton.getAttribute("aria-pressed"), "true");
  });
});
