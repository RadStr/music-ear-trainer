import { CHORDS } from "../games/pitchGameData";
import { LOCALE_CHOICES, type Locale } from "../settings/language-settings";
import { addBackdropClickListener } from "./dialog";
import type { EnvelopeView } from "./envelopeView";
import { localize } from "../localization";

export interface AppView {
  readonly element: HTMLElement;
  readonly keyboardScreen: HTMLElement;
  readonly gamesButton: HTMLButtonElement;
  readonly gameButton: HTMLButtonElement;
  readonly chordGameButton: HTMLButtonElement;
  readonly scaleGameButton: HTMLButtonElement;
  readonly lowerHigherGameButton: HTMLButtonElement;
  readonly guessOctaveGameButton: HTMLButtonElement;
  readonly gamesDialog: HTMLDialogElement;
  readonly volumeInput: HTMLInputElement;
  readonly volumeOutput: HTMLOutputElement;
  readonly visualizationSettingsButton: HTMLButtonElement;
  readonly visualizationDialog: HTMLDialogElement;
  readonly keyboardSettingsButton: HTMLButtonElement;
  readonly keyboardSettingsDialog: HTMLDialogElement;
  readonly resetKeyboardSettingsButton: HTMLButtonElement;
  readonly audioWaveCheckbox: HTMLInputElement;
  readonly playedKeysCheckbox: HTMLInputElement;
  readonly sineIntersectionCheckbox: HTMLInputElement;
  readonly staticIntersectionCheckbox: HTMLInputElement;
  readonly audioWavePanel: HTMLElement;
  readonly playedKeysPanel: HTMLElement;
  readonly sineIntersectionPanel: HTMLElement;
  readonly staticIntersectionPanel: HTMLElement;
  readonly audioWaveCanvas: HTMLCanvasElement;
  readonly playedKeysCanvas: HTMLCanvasElement;
  readonly sineIntersectionCanvas: HTMLCanvasElement;
  readonly staticIntersectionCanvas: HTMLCanvasElement;
  readonly staticIntersectionExplanation: HTMLOutputElement;
  readonly form: HTMLFormElement;
  readonly keyCountInput: HTMLInputElement;
  readonly sourceSelect: HTMLSelectElement;
  readonly metaAudioButtons: readonly HTMLButtonElement[];
  readonly customSourceButton: HTMLButtonElement;
  readonly customSamplePanel: HTMLDivElement;
  readonly customSampleUrlInput: HTMLInputElement;
  readonly loadCustomSamplesButton: HTMLButtonElement;
  readonly soundStatus: HTMLOutputElement;
  readonly frequencyOutput: HTMLOutputElement;
  readonly keyboardContainer: HTMLDivElement;
  readonly chordDialog: HTMLDialogElement;
  readonly chordSelect: HTMLSelectElement;
  readonly chordButton: HTMLButtonElement;
  readonly languageSelect: HTMLSelectElement;
  readonly visualizationsAside: HTMLElement;
}

interface VisualizationPanelView {
  readonly panel: HTMLElement;
  readonly canvas: HTMLCanvasElement;
}

interface VolumeControlView {
  readonly element: HTMLDivElement;
  readonly input: HTMLInputElement;
  readonly output: HTMLOutputElement;
}

interface VisualizationSettingsView {
  readonly button: HTMLButtonElement;
  readonly dialog: HTMLDialogElement;
  readonly audioWaveCheckbox: HTMLInputElement;
  readonly playedKeysCheckbox: HTMLInputElement;
  readonly sineIntersectionCheckbox: HTMLInputElement;
  readonly staticIntersectionCheckbox: HTMLInputElement;
}

interface AppHeaderView extends VisualizationSettingsView {
  readonly element: HTMLElement;
  readonly volumeInput: HTMLInputElement;
  readonly volumeOutput: HTMLOutputElement;
  readonly gamesMenu: GamesMenuView;
  readonly languageDialog: HTMLDialogElement;
  readonly languageSelect: HTMLSelectElement;
}

interface LanguageControlView {
  readonly button: HTMLButtonElement;
  readonly dialog: HTMLDialogElement;
  readonly select: HTMLSelectElement;
}

interface GamesMenuView {
  readonly button: HTMLButtonElement;
  readonly dialog: HTMLDialogElement;
  readonly noteSequenceButton: HTMLButtonElement;
  readonly chordButton: HTMLButtonElement;
  readonly scaleButton: HTMLButtonElement;
  readonly lowerHigherButton: HTMLButtonElement;
  readonly guessOctaveButton: HTMLButtonElement;
}

interface KeyboardSizeControlView {
  readonly element: HTMLLabelElement;
  readonly input: HTMLInputElement;
}

interface MetaAudioMenuView {
  readonly element: HTMLDetailsElement;
  readonly buttons: readonly HTMLButtonElement[];
}

interface CustomSamplePanelView {
  readonly element: HTMLDivElement;
  readonly urlInput: HTMLInputElement;
  readonly loadButton: HTMLButtonElement;
}

interface AudioSourceControlsView {
  readonly sourceLabel: HTMLLabelElement;
  readonly sourceSelect: HTMLSelectElement;
  readonly metaAudioMenu: MetaAudioMenuView;
  readonly customSourceButton: HTMLButtonElement;
  readonly customSamplePanel: CustomSamplePanelView;
}

interface KeyboardControlsView {
  readonly settingsButton: HTMLButtonElement;
  readonly settingsDialog: HTMLDialogElement;
  readonly resetButton: HTMLButtonElement;
  readonly form: HTMLFormElement;
  readonly keyCountInput: HTMLInputElement;
  readonly sourceSelect: HTMLSelectElement;
  readonly metaAudioButtons: readonly HTMLButtonElement[];
  readonly customSourceButton: HTMLButtonElement;
  readonly customSamplePanel: HTMLDivElement;
  readonly customSampleUrlInput: HTMLInputElement;
  readonly loadCustomSamplesButton: HTMLButtonElement;
  readonly chordDialog: HTMLDialogElement;
  readonly chordSelect: HTMLSelectElement;
  readonly chordButton: HTMLButtonElement;
}

interface KeyboardStatusView {
  readonly instructions: HTMLParagraphElement;
  readonly frequencyOutput: HTMLOutputElement;
  readonly soundStatus: HTMLOutputElement;
}

interface KeyboardScreenView extends KeyboardControlsView, KeyboardStatusView {
  readonly element: HTMLElement;
  readonly keyboardContainer: HTMLDivElement;
}

interface ChordSettingsView {
  readonly label: HTMLSpanElement;
  readonly button: HTMLButtonElement;
  readonly dialog: HTMLDialogElement;
  readonly select: HTMLSelectElement;
}

interface AppVisualizationsView {
  readonly element: HTMLElement;
  readonly audioWave: VisualizationPanelView;
  readonly playedKeys: VisualizationPanelView;
  readonly sineIntersection: VisualizationPanelView;
  readonly staticIntersection: StaticIntersectionPanelView;
}

interface StaticIntersectionPanelView extends VisualizationPanelView {
  readonly explanation: HTMLOutputElement;
}

interface VisualizationOptionView {
  readonly label: HTMLLabelElement;
  readonly checkbox: HTMLInputElement;
}

interface MetaAudioSubmenuView {
  readonly element: HTMLDivElement;
  readonly buttons: readonly HTMLButtonElement[];
}

function createStyleElement(): HTMLStyleElement {
  const styles: HTMLStyleElement = document.createElement("style");
  styles.textContent = APP_VIEW_STYLES;
  return styles;
}

function createAppRoot(): HTMLElement {
  const app: HTMLElement = document.createElement("main");
  app.className = "container app-shell";
  return app;
}

function createBrandLabel(): HTMLSpanElement {
  const brandLabel: HTMLSpanElement = document.createElement("span");
  brandLabel.textContent = "LISTEN · LEARN · PLAY";
  return brandLabel;
}

function createBrandName(): HTMLElement {
  const brandName: HTMLElement = document.createElement("strong");
  brandName.textContent = "Learning by Ear";
  return brandName;
}

function createBrand(): HTMLDivElement {
  const brand: HTMLDivElement = document.createElement("div");
  brand.className = "app-brand";
  brand.append(createBrandLabel(), createBrandName());
  return brand;
}

function createVolumeInput(): HTMLInputElement {
  const input: HTMLInputElement = document.createElement("input");
  input.id = "app-volume";
  input.type = "range";
  input.min = "0";
  input.max = "100";
  input.step = "1";
  input.value = "70";
  input.className = "form-range";
  input.setAttribute("aria-label", "Volume");
  return input;
}

function createVolumeOutput(initialValue: string): HTMLOutputElement {
  const output: HTMLOutputElement = document.createElement("output");
  output.textContent = `${initialValue}%`;
  return output;
}

function createVolumeLabel(
  input: HTMLInputElement,
  output: HTMLOutputElement,
): HTMLLabelElement {
  const label: HTMLLabelElement = document.createElement("label");
  label.htmlFor = input.id;
  label.textContent = "Volume";
  label.append(input, output);
  return label;
}

/**
 * Creates the master volume slider control and its percentage readout.
 * @returns The volume container element, range input, and output readout.
 */
function createVolumeControl(): VolumeControlView {
  const element: HTMLDivElement = document.createElement("div");
  element.className = "app-volume-control";
  const input: HTMLInputElement = createVolumeInput();
  const output: HTMLOutputElement = createVolumeOutput(input.value);
  const label: HTMLLabelElement = createVolumeLabel(input, output);
  element.append(label);
  return { element, input, output };
}

function createDialogTitle(id: string, text: string): HTMLHeadingElement {
  const title: HTMLHeadingElement = document.createElement("h2");
  title.id = id;
  title.textContent = text;
  return title;
}

function createDialogActions(buttons: readonly HTMLButtonElement[]): HTMLDivElement {
  const actions: HTMLDivElement = document.createElement("div");
  actions.className = "visualization-settings-actions";
  actions.append(...buttons);
  return actions;
}

function createSelectOption(value: string, text: string): HTMLOptionElement {
  const option: HTMLOptionElement = document.createElement("option");
  option.value = value;
  option.textContent = text;
  return option;
}

function createVisualizationSettingsButton(): HTMLButtonElement {
  const button: HTMLButtonElement = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-outline-secondary";
  button.textContent = "Visualization settings";
  return button;
}

function createVisualizationCheckbox(labelText: string): HTMLInputElement {
  const checkbox: HTMLInputElement = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = true;
  checkbox.className = "form-check-input";
  checkbox.setAttribute("aria-label", labelText);
  return checkbox;
}

function createVisualizationOption(labelText: string): VisualizationOptionView {
  const label: HTMLLabelElement = document.createElement("label");
  label.className = "visualization-option";
  const checkbox: HTMLInputElement = createVisualizationCheckbox(labelText);
  label.append(checkbox, document.createTextNode(labelText));
  return { label, checkbox };
}

function createVisualizationCloseButton(): HTMLButtonElement {
  const closeButton: HTMLButtonElement = document.createElement("button");
  closeButton.type = "submit";
  closeButton.className = "btn btn-primary";
  closeButton.textContent = "Done";
  return closeButton;
}

function createVisualizationSettingsForm(
  options: readonly HTMLLabelElement[],
  actions: HTMLDivElement,
): HTMLFormElement {
  const form: HTMLFormElement = document.createElement("form");
  form.method = "dialog";
  form.append(...options, actions);
  return form;
}

function createVisualizationSettingsDialog(
  title: HTMLHeadingElement,
  form: HTMLFormElement,
): HTMLDialogElement {
  const dialog: HTMLDialogElement = document.createElement("dialog");
  dialog.className = "visualization-settings-dialog";
  addBackdropClickListener(dialog);
  dialog.setAttribute("aria-labelledby", title.id);
  dialog.append(title, form);
  return dialog;
}

/**
 * Creates the visualization settings button, modal dialog, and visibility checkboxes.
 * @returns The trigger button, dialog, and checkbox elements.
 */
function createVisualizationSettings(): VisualizationSettingsView {
  const button: HTMLButtonElement = createVisualizationSettingsButton();
  const title: HTMLHeadingElement = createDialogTitle(
    "visualization-settings-title",
    "Visualization settings",
  );
  const audioWaveOption: VisualizationOptionView =
    createVisualizationOption("Audio wave");
  const playedKeysOption: VisualizationOptionView =
    createVisualizationOption("Played keys");
  const sineIntersectionOption: VisualizationOptionView =
    createVisualizationOption("Sine intersection");
  const staticIntersectionOption: VisualizationOptionView =
    createVisualizationOption("Static intersection");
  const actions: HTMLDivElement = createDialogActions([
    createVisualizationCloseButton(),
  ]);
  const form: HTMLFormElement = createVisualizationSettingsForm(
    [
      audioWaveOption.label,
      playedKeysOption.label,
      sineIntersectionOption.label,
      staticIntersectionOption.label,
    ],
    actions,
  );
  const dialog: HTMLDialogElement = createVisualizationSettingsDialog(title, form);
  button.addEventListener("click", (): void => dialog.showModal());
  return {
    button,
    dialog,
    audioWaveCheckbox: audioWaveOption.checkbox,
    playedKeysCheckbox: playedKeysOption.checkbox,
    sineIntersectionCheckbox: sineIntersectionOption.checkbox,
    staticIntersectionCheckbox: staticIntersectionOption.checkbox,
  };
}

function createChordSettingsLabel(): HTMLSpanElement {
  const label: HTMLSpanElement = document.createElement("span");
  label.id = "chord-settings-label";
  label.className = "keyboard-settings-group-title";
  label.textContent = "Play chords";
  return label;
}

function createChordSettingsButton(
  dialogId: string,
  labelId: string,
): HTMLButtonElement {
  const button: HTMLButtonElement = document.createElement("button");
  button.id = "chord-settings-button";
  button.type = "button";
  button.className = "btn btn-outline-secondary";
  button.textContent = "Single note";
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-controls", dialogId);
  button.setAttribute("aria-labelledby", `${labelId} ${button.id}`);
  return button;
}

function createChordSelect(): HTMLSelectElement {
  const select: HTMLSelectElement = document.createElement("select");
  select.id = "keyboard-chord-select";
  select.className = "form-select";
  select.append(createSelectOption("single-note", "Single note"));
  for (const chord of CHORDS) {
    select.append(createSelectOption(chord.id, chord.name));
  }
  return select;
}

function createChordSelectLabel(select: HTMLSelectElement): HTMLLabelElement {
  const label: HTMLLabelElement = document.createElement("label");
  label.htmlFor = select.id;
  label.textContent = "Play";
  label.append(select);
  return label;
}

function createChordDoneButton(): HTMLButtonElement {
  const doneButton: HTMLButtonElement = document.createElement("button");
  doneButton.type = "submit";
  doneButton.value = "apply";
  doneButton.className = "btn btn-primary";
  doneButton.textContent = "Done";
  return doneButton;
}

function createChordSettingsForm(
  label: HTMLLabelElement,
  actions: HTMLDivElement,
): HTMLFormElement {
  const form: HTMLFormElement = document.createElement("form");
  form.method = "dialog";
  form.append(label, actions);
  return form;
}

function createChordSettingsDialog(
  title: HTMLHeadingElement,
  form: HTMLFormElement,
): HTMLDialogElement {
  const dialog: HTMLDialogElement = document.createElement("dialog");
  dialog.id = "chord-settings-dialog";
  dialog.className = "chord-settings-dialog";
  addBackdropClickListener(dialog);
  dialog.setAttribute("aria-labelledby", title.id);
  dialog.append(title, form);
  return dialog;
}

/**
 * Creates the chord playback group label, trigger button, and selection dialog.
 * @returns The group label, trigger button, dialog, and chord select.
 */
function createChordSettings(): ChordSettingsView {
  const labelElement: HTMLSpanElement = createChordSettingsLabel();
  const title: HTMLHeadingElement = createDialogTitle(
    "chord-settings-title",
    "Keyboard playback",
  );
  const select: HTMLSelectElement = createChordSelect();
  const label: HTMLLabelElement = createChordSelectLabel(select);
  const actions: HTMLDivElement = createDialogActions([createChordDoneButton()]);
  const form: HTMLFormElement = createChordSettingsForm(label, actions);
  const dialog: HTMLDialogElement = createChordSettingsDialog(title, form);
  const button: HTMLButtonElement = createChordSettingsButton(
    dialog.id,
    labelElement.id,
  );
  button.addEventListener("click", (): void => {
    dialog.returnValue = "";
    dialog.showModal();
  });
  return { label: labelElement, button, dialog, select };
}

function createLanguageButton(
  selectedLabel: string,
  dialogId: string,
): HTMLButtonElement {
  const button: HTMLButtonElement = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-outline-secondary";
  button.textContent = `${localize("Language")}: ${selectedLabel}`;
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-controls", dialogId);
  return button;
}

function createLanguageSelect(locale: Locale): HTMLSelectElement {
  const select: HTMLSelectElement = document.createElement("select");
  select.id = "language-select";
  select.className = "form-select";
  select.setAttribute("aria-label", localize("Language"));
  for (const choice of LOCALE_CHOICES) {
    select.append(createSelectOption(choice.locale, choice.label));
  }
  select.value = locale;
  return select;
}

function createLanguageLabel(select: HTMLSelectElement): HTMLLabelElement {
  const label: HTMLLabelElement = document.createElement("label");
  label.htmlFor = select.id;
  label.textContent = localize("Language");
  label.append(select);
  return label;
}

function createLanguageDoneButton(): HTMLButtonElement {
  const doneButton: HTMLButtonElement = document.createElement("button");
  doneButton.type = "submit";
  doneButton.className = "btn btn-primary";
  doneButton.textContent = localize("Done");
  return doneButton;
}

function createLanguageForm(
  label: HTMLLabelElement,
  actions: HTMLDivElement,
): HTMLFormElement {
  const form: HTMLFormElement = document.createElement("form");
  form.method = "dialog";
  form.append(label, actions);
  return form;
}

function createLanguageDialog(
  title: HTMLHeadingElement,
  form: HTMLFormElement,
): HTMLDialogElement {
  const dialog: HTMLDialogElement = document.createElement("dialog");
  dialog.id = "language-settings-dialog";
  dialog.className = "language-settings-dialog";
  dialog.setAttribute("aria-labelledby", title.id);
  addBackdropClickListener(dialog);
  dialog.append(title, form);
  return dialog;
}

/**
 * Creates a language button and its accessible locale-selection dialog.
 * @param locale The locale currently selected in application settings.
 * @returns The language button, dialog, and selector.
 */
function createLanguageControl(locale: Locale): LanguageControlView {
  const selectedChoice = LOCALE_CHOICES.find(
    (choice): boolean => choice.locale === locale,
  );
  if (!selectedChoice) {
    throw new Error(`Unsupported language selection: ${locale}`);
  }
  const title: HTMLHeadingElement = createDialogTitle(
    "language-settings-title",
    localize("Select language"),
  );
  const select: HTMLSelectElement = createLanguageSelect(locale);
  const label: HTMLLabelElement = createLanguageLabel(select);
  const actions: HTMLDivElement = createDialogActions([createLanguageDoneButton()]);
  const form: HTMLFormElement = createLanguageForm(label, actions);
  const dialog: HTMLDialogElement = createLanguageDialog(title, form);
  const button: HTMLButtonElement = createLanguageButton(
    selectedChoice.label,
    dialog.id,
  );
  button.addEventListener("click", (): void => dialog.showModal());
  return { button, dialog, select };
}

function createAppHeaderActions(
  gamesButton: HTMLButtonElement,
  visualizationButton: HTMLButtonElement,
  languageButton: HTMLButtonElement,
): HTMLDivElement {
  const actions: HTMLDivElement = document.createElement("div");
  actions.className = "app-header-actions";
  actions.append(
    gamesButton,
    visualizationButton,
    languageButton,
  );
  return actions;
}

/**
 * Creates the application header with games, visualization, and language controls.
 * @param gamesMenu The games menu with its trigger button and selection dialog.
 * @param locale The locale currently selected in application settings.
 * @returns Header elements and controls used by the app view and controller.
 */
function createAppHeader(
  gamesMenu: GamesMenuView,
  locale: Locale,
): AppHeaderView {
  const element: HTMLElement = document.createElement("header");
  element.className = "app-header";
  const brand: HTMLDivElement = createBrand();
  const volumeControl: VolumeControlView = createVolumeControl();
  const visualizationSettings: VisualizationSettingsView = createVisualizationSettings();
  const languageControl: LanguageControlView = createLanguageControl(locale);
  const actions: HTMLDivElement = createAppHeaderActions(
    gamesMenu.button,
    visualizationSettings.button,
    languageControl.button,
  );
  element.append(brand, volumeControl.element, actions);
  return {
    element,
    volumeInput: volumeControl.input,
    volumeOutput: volumeControl.output,
    gamesMenu,
    languageDialog: languageControl.dialog,
    languageSelect: languageControl.select,
    ...visualizationSettings,
  };
}

function createGameCardButton(labelText: string): HTMLButtonElement {
  const button: HTMLButtonElement = document.createElement("button");
  button.type = "button";
  button.className = "games-menu-card";
  button.textContent = labelText;
  return button;
}

function createGamesMenuGrid(
  buttons: readonly HTMLButtonElement[],
): HTMLElement {
  const element: HTMLElement = document.createElement("div");
  element.className = "games-menu-grid";
  element.setAttribute("role", "group");
  element.setAttribute("aria-label", "Learning games");
  element.append(...buttons);
  return element;
}

function createGamesMenuDialog(
  title: HTMLHeadingElement,
  grid: HTMLElement,
): HTMLDialogElement {
  const dialog: HTMLDialogElement = document.createElement("dialog");
  dialog.id = "games-menu-dialog";
  dialog.className = "games-menu-dialog";
  addBackdropClickListener(dialog);
  dialog.setAttribute("aria-labelledby", title.id);
  dialog.append(title, grid);
  return dialog;
}

/**
 * Creates the Games button and its dialog with a matrix of game choices.
 * @returns The trigger button, the dialog, and the individual game buttons.
 */
function createGamesMenu(): GamesMenuView {
  const button: HTMLButtonElement = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-outline-primary";
  button.textContent = "Games";
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-controls", "games-menu-dialog");

  const noteSequenceButton: HTMLButtonElement =
    createGameCardButton("Note sequence game");
  const chordButton: HTMLButtonElement =
    createGameCardButton("Chord and notes game");
  const scaleButton: HTMLButtonElement =
    createGameCardButton("Scale guessing game");
  const lowerHigherButton: HTMLButtonElement =
    createGameCardButton("Lower or higher game");
  const guessOctaveButton: HTMLButtonElement =
    createGameCardButton("Guess octave game");
  const grid: HTMLElement = createGamesMenuGrid([
    noteSequenceButton,
    chordButton,
    scaleButton,
    lowerHigherButton,
    guessOctaveButton,
  ]);
  const title: HTMLHeadingElement = createDialogTitle(
    "games-menu-title",
    "Learning games",
  );
  const dialog: HTMLDialogElement = createGamesMenuDialog(title, grid);
  const gameButtons: readonly HTMLButtonElement[] = [
    noteSequenceButton,
    chordButton,
    scaleButton,
    lowerHigherButton,
    guessOctaveButton,
  ];
  for (const gameButton of gameButtons) {
    gameButton.addEventListener("click", (): void => {
      if (dialog.open) {
        dialog.close();
      }
    });
  }
  button.addEventListener("click", (): void => dialog.showModal());
  return {
    button,
    dialog,
    noteSequenceButton,
    chordButton,
    scaleButton,
    lowerHigherButton,
    guessOctaveButton,
  };
}

function createKeyCountInput(): HTMLInputElement {
  const input: HTMLInputElement = document.createElement("input");
  input.id = "key-count";
  input.type = "number";
  input.className = "form-control";
  input.min = "1";
  input.max = "88";
  input.step = "1";
  input.value = "88";
  input.required = true;
  return input;
}

function createKeyCountLabel(input: HTMLInputElement): HTMLLabelElement {
  const element: HTMLLabelElement = document.createElement("label");
  element.htmlFor = input.id;
  element.textContent = "Number of keys (1–88)";
  element.append(input);
  return element;
}

function createKeyboardSizeControl(): KeyboardSizeControlView {
  const input: HTMLInputElement = createKeyCountInput();
  const element: HTMLLabelElement = createKeyCountLabel(input);
  return { element, input };
}

function createWaveformSelect(): HTMLSelectElement {
  const select: HTMLSelectElement = document.createElement("select");
  select.id = "sound-source";
  select.className = "form-select";
  const waveformOptions: ReadonlyArray<readonly [string, string]> = [
    ["sine", "Sine"],
    ["square", "Square"],
    ["sawtooth", "Sawtooth"],
  ];
  for (const [value, labelText] of waveformOptions) {
    select.append(createSelectOption(value, labelText));
  }
  return select;
}

function createMetaAudioSummary(): HTMLElement {
  const summary: HTMLElement = document.createElement("summary");
  summary.textContent = "Meta audio";
  return summary;
}

function createMetaAudioButton(value: string, labelText: string): HTMLButtonElement {
  const button: HTMLButtonElement = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-outline-secondary";
  button.value = value;
  button.textContent = labelText;
  button.setAttribute("aria-pressed", "false");
  return button;
}

function createMetaAudioSubmenu(): MetaAudioSubmenuView {
  const metaOptions: ReadonlyArray<readonly [string, string]> = [
    ["meta-piano", "Piano"],
    ["meta-nylon-guitar", "Nylon guitar"],
    ["meta-steel-guitar", "Steel guitar"],
  ];
  const element: HTMLDivElement = document.createElement("div");
  element.className = "audio-source-submenu";
  const buttons: HTMLButtonElement[] = [];
  for (const [value, labelText] of metaOptions) {
    const button: HTMLButtonElement = createMetaAudioButton(value, labelText);
    buttons.push(button);
    element.append(button);
  }
  return { element, buttons };
}

function createMetaAudioDetails(
  summary: HTMLElement,
  submenu: HTMLDivElement,
): HTMLDetailsElement {
  const element: HTMLDetailsElement = document.createElement("details");
  element.className = "audio-source-menu";
  element.append(summary, submenu);
  element.addEventListener("pointerenter", (): void => {
    element.open = true;
  });
  element.addEventListener("pointerleave", (): void => {
    if (!element.contains(document.activeElement)) {
      element.open = false;
    }
  });
  element.addEventListener("focusin", (): void => {
    element.open = true;
  });
  element.addEventListener("focusout", (event: FocusEvent): void => {
    if (!(event.relatedTarget instanceof Node) || !element.contains(event.relatedTarget)) {
      element.open = false;
    }
  });
  return element;
}

/**
 * Creates the expandable instrument sample menu with hover and focus management.
 * @returns The details menu element and its instrument buttons.
 */
function createMetaAudioMenu(): MetaAudioMenuView {
  const summary: HTMLElement = createMetaAudioSummary();
  const submenu: MetaAudioSubmenuView = createMetaAudioSubmenu();
  const element: HTMLDetailsElement = createMetaAudioDetails(summary, submenu.element);
  return { element, buttons: submenu.buttons };
}

function createCustomSampleUrlInput(): HTMLInputElement {
  const urlInput: HTMLInputElement = document.createElement("input");
  urlInput.id = "custom-sample-url";
  urlInput.type = "url";
  urlInput.className = "form-control";
  urlInput.placeholder =
    "https://github.com/owner/repository/tree/main/path/to/samples";
  return urlInput;
}

function createCustomSampleUrlLabel(urlInput: HTMLInputElement): HTMLLabelElement {
  const urlLabel: HTMLLabelElement = document.createElement("label");
  urlLabel.htmlFor = urlInput.id;
  urlLabel.textContent = "Sample directory URL";
  urlLabel.append(urlInput);
  return urlLabel;
}

function createLoadCustomSamplesButton(): HTMLButtonElement {
  const loadButton: HTMLButtonElement = document.createElement("button");
  loadButton.type = "button";
  loadButton.className = "btn btn-outline-secondary";
  loadButton.textContent = "Use sample directory";
  return loadButton;
}

/**
 * Creates the collapsible panel for loading custom audio sample directories.
 * @returns The panel element, URL input, and load button.
 */
function createCustomSamplePanel(): CustomSamplePanelView {
  const element: HTMLDivElement = document.createElement("div");
  element.className = "custom-sample-panel";
  element.hidden = true;
  const urlInput: HTMLInputElement = createCustomSampleUrlInput();
  const urlLabel: HTMLLabelElement = createCustomSampleUrlLabel(urlInput);
  const loadButton: HTMLButtonElement = createLoadCustomSamplesButton();
  element.append(urlLabel, loadButton);
  return { element, urlInput, loadButton };
}

function createWaveformLabel(sourceSelect: HTMLSelectElement): HTMLLabelElement {
  const sourceLabel: HTMLLabelElement = document.createElement("label");
  sourceLabel.htmlFor = sourceSelect.id;
  sourceLabel.textContent = "Waveform";
  sourceLabel.append(sourceSelect);
  return sourceLabel;
}

function createCustomSourceButton(): HTMLButtonElement {
  const customSourceButton: HTMLButtonElement = document.createElement("button");
  customSourceButton.type = "button";
  customSourceButton.className = "btn btn-outline-secondary custom-source-button";
  customSourceButton.textContent = "Custom samples…";
  customSourceButton.setAttribute("aria-pressed", "false");
  return customSourceButton;
}

/**
 * Creates the sound source selector and the associated sample controls.
 * @returns The source selector, instrument menu, and custom sample panel.
 */
function createAudioSourceControls(): AudioSourceControlsView {
  const sourceSelect: HTMLSelectElement = createWaveformSelect();
  const sourceLabel: HTMLLabelElement = createWaveformLabel(sourceSelect);
  const metaAudioMenu: MetaAudioMenuView = createMetaAudioMenu();
  const customSourceButton: HTMLButtonElement = createCustomSourceButton();
  const customSamplePanel: CustomSamplePanelView = createCustomSamplePanel();
  return {
    sourceLabel,
    sourceSelect,
    metaAudioMenu,
    customSourceButton,
    customSamplePanel,
  };
}

function createGearTooth(tooth: number): SVGRectElement {
  const gearTooth: SVGRectElement = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "rect",
  );
  gearTooth.setAttribute("x", "10.75");
  gearTooth.setAttribute("y", "1.25");
  gearTooth.setAttribute("width", "2.5");
  gearTooth.setAttribute("height", "4.25");
  gearTooth.setAttribute("rx", "0.75");
  gearTooth.setAttribute("transform", `rotate(${tooth * 45} 12 12)`);
  gearTooth.setAttribute("fill", "none");
  gearTooth.setAttribute("stroke", "currentColor");
  gearTooth.setAttribute("stroke-width", "1.5");
  return gearTooth;
}

function createGearCircle(radius: string): SVGCircleElement {
  const circle: SVGCircleElement = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "circle",
  );
  circle.setAttribute("cx", "12");
  circle.setAttribute("cy", "12");
  circle.setAttribute("r", radius);
  circle.setAttribute("fill", "none");
  circle.setAttribute("stroke", "currentColor");
  circle.setAttribute("stroke-width", "1.5");
  return circle;
}

/**
 * Creates the decorative gear icon used by the keyboard settings button.
 * @returns An aria-hidden SVG gear icon.
 */
function createKeyboardSettingsIcon(): SVGSVGElement {
  const settingsIcon: SVGSVGElement = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "svg",
  );
  settingsIcon.classList.add("keyboard-settings-icon");
  settingsIcon.setAttribute("viewBox", "0 0 24 24");
  settingsIcon.setAttribute("aria-hidden", "true");
  for (let tooth: number = 0; tooth < 8; tooth += 1) {
    settingsIcon.append(createGearTooth(tooth));
  }
  settingsIcon.append(createGearCircle("6.25"), createGearCircle("2.25"));
  return settingsIcon;
}

function createAudioSourceRow(
  audioSourceControls: AudioSourceControlsView,
): HTMLDivElement {
  const audioSourceRow: HTMLDivElement = document.createElement("div");
  audioSourceRow.className = "keyboard-settings-row";
  audioSourceRow.append(
    audioSourceControls.sourceLabel,
    audioSourceControls.metaAudioMenu.element,
    audioSourceControls.customSourceButton,
  );
  return audioSourceRow;
}

function createAudioSourceGroup(
  audioSourceRow: HTMLDivElement,
  customSamplePanel: HTMLDivElement,
): HTMLDivElement {
  const audioSourceGroup: HTMLDivElement = document.createElement("div");
  audioSourceGroup.className = "keyboard-settings-group";
  audioSourceGroup.append(audioSourceRow, customSamplePanel);
  return audioSourceGroup;
}

function createChordGroup(chordSettings: ChordSettingsView): HTMLDivElement {
  const chordGroup: HTMLDivElement = document.createElement("div");
  chordGroup.className = "keyboard-settings-group keyboard-settings-chord-group";
  const chordRow: HTMLDivElement = document.createElement("div");
  chordRow.className = "keyboard-settings-row";
  chordRow.append(chordSettings.button);
  chordGroup.append(chordSettings.label, chordRow);
  return chordGroup;
}

function createKeyboardSettingsForm(
  keyCountElement: HTMLLabelElement,
  audioSourceGroup: HTMLDivElement,
  chordGroup: HTMLDivElement,
): HTMLFormElement {
  const form: HTMLFormElement = document.createElement("form");
  form.id = "keyboard-settings-form";
  form.className = "app-controls";
  form.append(keyCountElement, audioSourceGroup, chordGroup);
  return form;
}

function createKeyboardSettingsButton(): HTMLButtonElement {
  const settingsButton: HTMLButtonElement = document.createElement("button");
  settingsButton.type = "button";
  settingsButton.className = "btn btn-outline-secondary keyboard-settings-button";
  settingsButton.setAttribute("aria-haspopup", "dialog");
  settingsButton.setAttribute("aria-controls", "keyboard-settings-dialog");
  settingsButton.append(
    createKeyboardSettingsIcon(),
    document.createTextNode(localize("Keyboard settings")),
  );
  return settingsButton;
}

function createKeyboardSettingsApplyButton(formId: string): HTMLButtonElement {
  const applyButton: HTMLButtonElement = document.createElement("button");
  applyButton.type = "submit";
  applyButton.className = "btn btn-primary";
  applyButton.setAttribute("form", formId);
  applyButton.textContent = localize("Apply");
  return applyButton;
}

function createKeyboardSettingsCloseButton(): HTMLButtonElement {
  const closeButton: HTMLButtonElement = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "btn btn-outline-secondary";
  closeButton.textContent = localize("Close");
  return closeButton;
}

function createKeyboardSettingsResetButton(): HTMLButtonElement {
  const resetButton: HTMLButtonElement = document.createElement("button");
  resetButton.type = "button";
  resetButton.className = "btn btn-outline-secondary";
  resetButton.textContent = localize("Reset to default");
  return resetButton;
}

function createKeyboardSettingsDialog(
  title: HTMLHeadingElement,
  form: HTMLFormElement,
  actions: HTMLDivElement,
  chordDialog: HTMLDialogElement,
): HTMLDialogElement {
  const settingsDialog: HTMLDialogElement = document.createElement("dialog");
  settingsDialog.id = "keyboard-settings-dialog";
  settingsDialog.className = "keyboard-settings-dialog";
  addBackdropClickListener(settingsDialog);
  settingsDialog.setAttribute("aria-labelledby", title.id);
  settingsDialog.append(title, form, actions, chordDialog);
  return settingsDialog;
}

/**
 * Creates the keyboard settings form and exposes its interactive controls.
 * @returns The form and controls used by the application controller.
 */
function createKeyboardControls(): KeyboardControlsView {
  const keyCountControl: KeyboardSizeControlView = createKeyboardSizeControl();
  const audioSourceControls: AudioSourceControlsView = createAudioSourceControls();
  const chordSettings: ChordSettingsView = createChordSettings();
  const audioSourceRow: HTMLDivElement = createAudioSourceRow(audioSourceControls);
  const audioSourceGroup: HTMLDivElement = createAudioSourceGroup(
    audioSourceRow,
    audioSourceControls.customSamplePanel.element,
  );
  const chordGroup: HTMLDivElement = createChordGroup(chordSettings);
  const form: HTMLFormElement = createKeyboardSettingsForm(
    keyCountControl.element,
    audioSourceGroup,
    chordGroup,
  );
  const settingsButton: HTMLButtonElement = createKeyboardSettingsButton();
  const title: HTMLHeadingElement = createDialogTitle(
    "keyboard-settings-title",
    "Keyboard settings",
  );
  const closeButton: HTMLButtonElement = createKeyboardSettingsCloseButton();
  const resetButton: HTMLButtonElement = createKeyboardSettingsResetButton();
  const applyButton: HTMLButtonElement = createKeyboardSettingsApplyButton(form.id);
  const actions: HTMLDivElement = createDialogActions([
    resetButton,
    closeButton,
    applyButton,
  ]);
  const settingsDialog: HTMLDialogElement = createKeyboardSettingsDialog(
    title,
    form,
    actions,
    chordSettings.dialog,
  );
  closeButton.addEventListener("click", (): void => settingsDialog.close());

  return {
    settingsButton,
    settingsDialog,
    resetButton,
    form,
    keyCountInput: keyCountControl.input,
    sourceSelect: audioSourceControls.sourceSelect,
    metaAudioButtons: audioSourceControls.metaAudioMenu.buttons,
    customSourceButton: audioSourceControls.customSourceButton,
    customSamplePanel: audioSourceControls.customSamplePanel.element,
    customSampleUrlInput: audioSourceControls.customSamplePanel.urlInput,
    loadCustomSamplesButton: audioSourceControls.customSamplePanel.loadButton,
    chordDialog: chordSettings.dialog,
    chordSelect: chordSettings.select,
    chordButton: chordSettings.button,
  };
}

function createKeyboardInstructions(): HTMLParagraphElement {
  const instructions: HTMLParagraphElement = document.createElement("p");
  instructions.textContent =
    "Hold a piano key with the mouse or use A, W, S, E, D, F, T, G, Y, H, U, J, K to play C4 through C5. Press X/C to lower/raise the octave. Notes stop on release unless the release envelope is increased.";
  return instructions;
}

function createFrequencyOutput(): HTMLOutputElement {
  const frequencyOutput: HTMLOutputElement = document.createElement("output");
  frequencyOutput.textContent = "Hover over a key to see its frequency.";
  frequencyOutput.setAttribute("aria-live", "polite");
  return frequencyOutput;
}

function createSoundStatus(): HTMLOutputElement {
  const soundStatus: HTMLOutputElement = document.createElement("output");
  soundStatus.className = "app-sound-status";
  soundStatus.setAttribute("aria-live", "polite");
  soundStatus.textContent = "Choose a waveform or sample source.";
  return soundStatus;
}

/**
 * Creates the keyboard instructions and live status output elements.
 * @returns The instruction paragraph, frequency readout, and sound status output.
 */
function createKeyboardStatus(): KeyboardStatusView {
  return {
    instructions: createKeyboardInstructions(),
    frequencyOutput: createFrequencyOutput(),
    soundStatus: createSoundStatus(),
  };
}

function createKeyboardHeading(): HTMLHeadingElement {
  const heading: HTMLHeadingElement = document.createElement("h1");
  heading.textContent = "Musical keyboard";
  return heading;
}

function createKeyboardToolbar(
  settingsButton: HTMLButtonElement,
  envelopeElement: HTMLElement,
): HTMLDivElement {
  const toolbar: HTMLDivElement = document.createElement("div");
  toolbar.className = "keyboard-toolbar";
  toolbar.append(settingsButton, envelopeElement);
  return toolbar;
}

/**
 * Creates the keyboard screen and combines its settings, status, and keyboard.
 * @param envelopeView The envelope control view to include.
 * @returns The keyboard screen and its controller-facing elements.
 */
function createKeyboardScreen(
  envelopeView: EnvelopeView,
): KeyboardScreenView {
  const element: HTMLElement = document.createElement("section");
  element.className = "app-card";
  const heading: HTMLHeadingElement = createKeyboardHeading();
  const controls: KeyboardControlsView = createKeyboardControls();
  const status: KeyboardStatusView = createKeyboardStatus();
  const keyboardContainer: HTMLDivElement = document.createElement("div");
  const toolbar: HTMLDivElement = createKeyboardToolbar(
    controls.settingsButton,
    envelopeView.element,
  );
  element.append(
    heading,
    toolbar,
    status.instructions,
    status.soundStatus,
    status.frequencyOutput,
    keyboardContainer,
    controls.settingsDialog,
  );
  return {
    element,
    ...controls,
    ...status,
    keyboardContainer,
  };
}

/**
 * Creates the aside container holding all audio visualization panels.
 * @returns The visualization container and individual panel views.
 */
function createVisualizations(): AppVisualizationsView {
  const element: HTMLElement = document.createElement("aside");
  element.className = "app-visualizations";
  element.setAttribute("aria-label", "Audio visualizations");
  const audioWave: VisualizationPanelView = createAudioWavePanel();
  const playedKeys: VisualizationPanelView = createPlayedKeysPanel();
  const sineIntersection: VisualizationPanelView = createSineIntersectionPanel();
  const staticIntersection: StaticIntersectionPanelView = createStaticIntersectionPanel();
  element.append(
    audioWave.panel,
    playedKeys.panel,
    sineIntersection.panel,
    staticIntersection.panel,
  );
  return { element, audioWave, playedKeys, sineIntersection, staticIntersection };
}

function createVisualizationHeading(title: string): HTMLHeadingElement {
  const heading: HTMLHeadingElement = document.createElement("h2");
  heading.textContent = title;
  return heading;
}

function createVisualizationCanvas(
  id: string,
  width: number,
  height: number,
  ariaLabel: string,
): HTMLCanvasElement {
  const canvas: HTMLCanvasElement = document.createElement("canvas");
  canvas.id = id;
  canvas.width = width;
  canvas.height = height;
  canvas.setAttribute("aria-label", ariaLabel);
  return canvas;
}

function createVisualizationPanel(
  id: string,
  title: string,
  canvasId: string,
  width: number,
  height: number,
  canvasLabel: string,
): VisualizationPanelView {
  const panel: HTMLElement = document.createElement("section");
  panel.id = id;
  panel.className = "visualization-panel";
  panel.hidden = true;
  panel.setAttribute("aria-label", title);
  const heading: HTMLHeadingElement = createVisualizationHeading(title);
  const canvas: HTMLCanvasElement = createVisualizationCanvas(
    canvasId,
    width,
    height,
    canvasLabel,
  );
  panel.append(heading, canvas);
  return { panel, canvas };
}

function createAudioWavePanel(): VisualizationPanelView {
  return createVisualizationPanel(
    "audio-wave-panel",
    "Audio wave",
    "audio-wave-canvas",
    640,
    200,
    "Currently played audio waveform",
  );
}

function createPlayedKeysPanel(): VisualizationPanelView {
  return createVisualizationPanel(
    "played-keys-panel",
    "Played keys",
    "played-keys-canvas",
    320,
    140,
    "Currently played piano keys",
  );
}

function createSineIntersectionPanel(): VisualizationPanelView {
  return createVisualizationPanel(
    "sine-intersection-panel",
    "Sine intersection",
    "sine-intersection-canvas",
    640,
    200,
    "Sine wave for each played note",
  );
}

function createStaticIntersectionExplanation(): HTMLOutputElement {
  const explanation: HTMLOutputElement = document.createElement("output");
  explanation.id = "static-intersection-explanation";
  explanation.setAttribute("aria-live", "polite");
  return explanation;
}

function createStaticIntersectionPanel(): StaticIntersectionPanelView {
  const basePanel: VisualizationPanelView = createVisualizationPanel(
    "static-intersection-panel",
    "Static intersection",
    "static-intersection-canvas",
    640,
    160,
    "Sine waves for all active notes",
  );
  const explanation: HTMLOutputElement = createStaticIntersectionExplanation();
  basePanel.panel.append(explanation);
  return { ...basePanel, explanation };
}

const APP_VIEW_STYLES: string = `
    :root {
      --bs-primary: #6558c8;
      --bs-primary-rgb: 101, 88, 200;
    }
    body {
      background: #f5f6fb;
      color: #20233a;
      font: 16px/1.55 Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      margin: 0;
    }
    .app-shell {
      max-width: 1280px;
      padding: 2rem 1.5rem 4rem;
    }
    .app-header {
      align-items: center;
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      justify-content: space-between;
      margin-bottom: 1.5rem;
    }
    .app-header-actions {
      align-items: center;
      display: flex;
      flex-wrap: wrap;
      gap: 0.65rem;
      justify-content: flex-end;
    }
    .app-brand {
      display: grid;
      gap: 0.1rem;
    }
    .app-brand strong {
      color: #252642;
      font-size: 1.35rem;
      letter-spacing: -0.035em;
    }
    .app-brand span {
      color: #6558c8;
      font-size: 0.7rem;
      font-weight: 750;
      letter-spacing: 0.14em;
    }
    .app-volume-control {
      background: #fff;
      border: 1px solid #e5e7f0;
      border-radius: 999px;
      display: flex;
      padding: 0.5rem 1rem;
    }
    .app-volume-control label {
      align-items: center;
      color: #4a4b64;
      display: flex;
      font-size: 0.88rem;
      font-weight: 600;
      gap: 0.75rem;
    }
    .app-volume-control input {
      padding: 0;
      width: 8rem;
    }
    .app-volume-control output {
      color: #74758c;
      font-size: 0.8rem;
      min-width: 2.5rem;
    }
    .visualization-settings-dialog,
    .language-settings-dialog,
    .chord-settings-dialog,
    .keyboard-settings-dialog,
    .envelope-editor-dialog {
      border: 0;
      border-radius: 1rem;
      box-shadow: 0 18px 48px #29316a33;
      color: #20233a;
      max-width: calc(100vw - 2rem);
      padding: 1.5rem;
      width: 26rem;
    }
    .visualization-settings-dialog::backdrop,
    .language-settings-dialog::backdrop,
    .chord-settings-dialog::backdrop,
    .keyboard-settings-dialog::backdrop,
    .envelope-editor-dialog::backdrop {
      background: #20233a66;
    }
    .visualization-settings-dialog h2,
    .language-settings-dialog h2,
    .chord-settings-dialog h2,
    .keyboard-settings-dialog h2,
    .envelope-editor-dialog h2 {
      font-size: 1.25rem;
      margin: 0 0 1.25rem;
    }
    .visualization-option {
      align-items: center;
      display: flex;
      font-weight: 500;
      gap: 0.65rem;
      margin-bottom: 0.8rem;
    }
    .visualization-option input {
      margin: 0;
    }
    .visualization-settings-actions {
      display: flex;
      gap: 0.5rem;
      justify-content: flex-end;
      margin-top: 1.25rem;
    }
    .chord-settings-dialog {
      width: 24rem;
    }
    .keyboard-settings-dialog {
      max-height: calc(100vh - 2rem);
      overflow-y: auto;
      width: min(42rem, calc(100vw - 2rem));
    }
    .keyboard-settings-dialog .app-controls {
      align-items: stretch;
      border: 0;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      margin: 0;
      padding: 0;
    }
    .keyboard-settings-group {
      display: grid;
      gap: 0.75rem;
    }
    .keyboard-settings-row {
      align-items: end;
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
    .keyboard-settings-chord-group {
      gap: 0.4rem;
    }
    .keyboard-settings-dialog .app-controls > .btn-primary {
      align-self: end;
    }
    .envelope-editor-dialog {
      max-height: calc(100vh - 2rem);
      overflow-y: auto;
      width: min(48rem, calc(100vw - 2rem));
    }
    .envelope-editor-dialog form {
      margin: 0;
    }
    .app-visualizations {
      display: grid;
      gap: 0.75rem;
      max-height: calc(100vh - 7rem);
      overflow-y: auto;
      pointer-events: none;
      position: fixed;
      right: 1rem;
      top: 6rem;
      width: min(22rem, calc(100vw - 2rem));
      z-index: 10;
    }
    .app-visualizations[hidden] {
      display: none;
    }
    .visualization-panel {
      background: #fff;
      border: 1px solid #e7e8f0;
      border-radius: 0.85rem;
      box-shadow: 0 10px 28px #29316a18;
      overflow: hidden;
      padding: 0.75rem;
      pointer-events: auto;
    }
    .visualization-panel h2 {
      color: #4a4b64;
      font-size: 0.85rem;
      font-weight: 650;
      margin: 0 0 0.5rem;
    }
    .visualization-panel canvas {
      display: block;
      height: auto;
      width: 100%;
    }
    .visualization-panel output {
      color: #4a4b64;
      display: block;
      font-size: 0.8rem;
      line-height: 1.4;
      margin-top: 0.5rem;
    }
    .app-card {
      background: #fff;
      border: 1px solid #e7e8f0;
      border-radius: 1.25rem;
      box-shadow: 0 18px 48px #29316a0c;
      padding: clamp(1.25rem, 3vw, 2.25rem);
    }
    .games-menu-dialog {
      border: 1px solid #e7e8f0;
      border-radius: 1.25rem;
      box-shadow: 0 18px 48px #29316a26;
      max-width: min(64rem, calc(100vw - 2rem));
      padding: clamp(1.25rem, 3vw, 2rem);
    }
    .games-menu-dialog::backdrop {
      background: #29316a4d;
    }
    .games-menu-grid {
      display: grid;
      gap: 1rem;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      margin-top: 1.25rem;
    }
    @media (max-width: 479.98px) {
      .games-menu-grid {
        grid-template-columns: repeat(1, minmax(0, 1fr));
      }
    }
    .games-menu-card {
      align-items: center;
      aspect-ratio: 1;
      background: linear-gradient(145deg, #fff, #f8f7ff);
      border: 1px solid #dfe1ea;
      border-radius: 1rem;
      color: #393a54;
      display: flex;
      font-size: clamp(1.05rem, 2vw, 1.4rem);
      font-weight: 700;
      justify-content: center;
      min-height: 10rem;
      padding: 1.25rem;
      text-align: center;
      transition: background-color 140ms ease, border-color 140ms ease, box-shadow 140ms ease, transform 140ms ease;
    }
    .games-menu-card:hover {
      background: #f0eeff;
      border-color: #aaa4e3;
      box-shadow: 0 8px 20px #46408e1a;
      color: #5146aa;
      transform: translateY(-2px);
    }
    .app-card h1 {
      color: #252642;
      font-size: clamp(1.75rem, 3vw, 2.2rem);
      font-weight: 750;
      letter-spacing: -0.045em;
      margin: 0 0 1.5rem;
    }
    .app-controls {
      align-items: end;
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      margin: 0 0 1rem;
      padding-top: 1.25rem;
    }
    .app-controls label,
    .keyboard-settings-group-title {
      color: #4b4c64;
      font-size: 0.85rem;
      font-weight: 650;
    }
    .app-controls label {
      display: grid;
      gap: 0.4rem;
    }
    .app-controls .form-control,
    .app-controls .form-select {
      border-color: #dfe1ea;
      border-radius: 0.65rem;
      min-height: 2.75rem;
      min-width: 8rem;
    }
    .app-controls input[type="number"] {
      width: 7rem;
    }
    .keyboard-toolbar {
      align-items: center;
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-bottom: 1.25rem;
    }
    .keyboard-settings-button {
      align-items: center;
      display: inline-flex;
      gap: 0.5rem;
    }
    .keyboard-settings-icon {
      display: block;
      flex: none;
      height: 1.1rem;
      width: 1.1rem;
    }
    button:not(.piano-key) {
      border-radius: 0.65rem;
      font: inherit;
      font-weight: 600;
      transition: background-color 140ms ease, border-color 140ms ease, box-shadow 140ms ease, transform 140ms ease;
    }
    button:not(.piano-key):not(.btn) {
      background: #fff;
      border: 1px solid #dfe1ea;
      color: #393a54;
      padding: 0.55rem 0.85rem;
    }
    button:not(.piano-key):not(:disabled):hover {
      border-color: #aaa4e3;
      box-shadow: 0 4px 12px #46408e1a;
      color: #5146aa;
      transform: translateY(-1px);
    }
    button:focus-visible,
    .audio-source-menu summary:focus-visible {
      outline: 3px solid #8176df;
      outline-offset: 2px;
    }
    button:disabled {
      cursor: not-allowed;
      opacity: 0.55;
    }
    .btn-primary {
      --bs-btn-bg: #6558c8;
      --bs-btn-border-color: #6558c8;
      --bs-btn-hover-bg: #5246b2;
      --bs-btn-hover-border-color: #5246b2;
      --bs-btn-active-bg: #483da5;
      --bs-btn-active-border-color: #483da5;
      --bs-btn-color: #fff;
      --bs-btn-hover-color: #fff;
      box-shadow: 0 5px 14px #6558c833;
      padding: 0.6rem 1rem;
    }
    .btn-outline-primary {
      --bs-btn-color: #6558c8;
      --bs-btn-border-color: #d7d4f1;
      --bs-btn-hover-color: #fff;
      --bs-btn-hover-bg: #6558c8;
      --bs-btn-hover-border-color: #6558c8;
      --bs-btn-active-bg: #5246b2;
      --bs-btn-active-border-color: #5246b2;
    }
    .btn:not(:disabled):hover {
      box-shadow: 0 4px 12px #46408e1a;
      transform: translateY(-1px);
    }
    .audio-source-menu {
      position: relative;
    }
    .audio-source-menu summary {
      border: 1px solid #dfe1ea;
      border-radius: 0.65rem;
      cursor: pointer;
      list-style: none;
      padding: 0.65rem 0.9rem;
      white-space: nowrap;
    }
    .audio-source-menu summary::-webkit-details-marker {
      display: none;
    }
    .audio-source-submenu {
      background: #fff;
      border: 1px solid #e5e6ee;
      border-radius: 0.75rem;
      box-shadow: 0 12px 30px #22243d20;
      display: none;
      left: 0;
      min-width: 11rem;
      padding: 0.45rem;
      position: absolute;
      top: 100%;
      z-index: 5;
    }
    .audio-source-menu:hover .audio-source-submenu,
    .audio-source-menu:focus-within .audio-source-submenu,
    .audio-source-menu[open] .audio-source-submenu {
      display: grid;
    }
    .audio-source-submenu button {
      border: 0;
      border-radius: 0.45rem;
      text-align: left;
      width: 100%;
    }
    .audio-source-submenu button:hover,
    .audio-source-submenu button[aria-pressed="true"] {
      background: #f1f0fc;
    }
    .custom-source-button[aria-pressed="true"] {
      background: #f1f0fc;
      border-color: #aaa4e3;
    }
    .custom-sample-panel {
      align-items: end;
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
    .custom-sample-panel[hidden] {
      display: none;
    }
    .custom-sample-panel input {
      border-radius: 0.65rem;
      min-width: 20rem;
      width: min(36rem, 70vw);
    }
    .app-sound-status {
      color: #6a6b80;
      font-size: 0.9rem;
      margin: 1.25rem 0 0.25rem;
    }
    output {
      display: block;
      font-variant-numeric: tabular-nums;
      min-height: 1.5em;
    }
    .app-card > p {
      color: #66677c;
    }
    label {
      color: #4b4c64;
      display: grid;
      font-size: 0.85rem;
      font-weight: 650;
      gap: 0.4rem;
    }
    .keyboard-viewport {
      background: #f8f8fc;
      border: 1px solid #e5e6ee;
      border-radius: 0.9rem;
      margin-top: 0.8rem;
      overflow-x: auto;
      padding: 0.8rem;
      width: 100%;
    }
    .piano-keyboard {
      border-radius: 0.4rem;
      overflow: hidden;
    }
    .piano-key--white:hover:not(:disabled) {
      background: #f0efff;
      box-shadow: inset 0 0 0 2px #b4adee;
    }
    .piano-key--black:hover:not(:disabled) {
      background: #4d437f;
    }
    .piano-key--pressed,
    .piano-key--pressed:hover:not(:disabled) {
      background: #6558c8;
      color: #fff;
    }
    @media (max-width: 575.98px) {
      .app-shell {
        padding: 1.25rem 0.75rem 2rem;
      }
      .app-header {
        align-items: flex-start;
      }
      .app-volume-control {
        padding: 0.4rem 0.75rem;
      }
      .app-volume-control input {
        width: 6rem;
      }
      .app-visualizations {
        right: 0.5rem;
        top: 8.5rem;
        width: min(18rem, calc(100vw - 1rem));
      }
      .custom-sample-panel input {
        min-width: 0;
        width: 100%;
      }
    }
  `;

/**
 * Builds the application UI and exposes its interactive controls.
 * @param envelopeView The envelope editor used by the keyboard screen.
 * @param locale The locale selected in application settings.
 * @returns The application elements and controller-facing controls.
 */
export function createAppView(envelopeView: EnvelopeView, locale: Locale): AppView {
  document.head.append(createStyleElement());

  const app: HTMLElement = createAppRoot();
  const gamesMenu: GamesMenuView = createGamesMenu();
  const header: AppHeaderView = createAppHeader(gamesMenu, locale);
  const keyboardScreen: KeyboardScreenView = createKeyboardScreen(envelopeView);
  const visualizations: AppVisualizationsView = createVisualizations();
  app.append(
    header.element,
    keyboardScreen.element,
    visualizations.element,
    header.dialog,
    header.languageDialog,
    gamesMenu.dialog,
  );
  document.body.replaceChildren(app);

  return {
    element: app,
    keyboardScreen: keyboardScreen.element,
    gameButton: header.gamesMenu.noteSequenceButton,
    chordGameButton: header.gamesMenu.chordButton,
    scaleGameButton: header.gamesMenu.scaleButton,
    lowerHigherGameButton: header.gamesMenu.lowerHigherButton,
    guessOctaveGameButton: header.gamesMenu.guessOctaveButton,
    gamesButton: header.gamesMenu.button,
    gamesDialog: header.gamesMenu.dialog,
    volumeInput: header.volumeInput,
    volumeOutput: header.volumeOutput,
    visualizationSettingsButton: header.button,
    visualizationDialog: header.dialog,
    keyboardSettingsButton: keyboardScreen.settingsButton,
    keyboardSettingsDialog: keyboardScreen.settingsDialog,
    resetKeyboardSettingsButton: keyboardScreen.resetButton,
    audioWaveCheckbox: header.audioWaveCheckbox,
    playedKeysCheckbox: header.playedKeysCheckbox,
    sineIntersectionCheckbox: header.sineIntersectionCheckbox,
    staticIntersectionCheckbox: header.staticIntersectionCheckbox,
    audioWavePanel: visualizations.audioWave.panel,
    playedKeysPanel: visualizations.playedKeys.panel,
    sineIntersectionPanel: visualizations.sineIntersection.panel,
    staticIntersectionPanel: visualizations.staticIntersection.panel,
    audioWaveCanvas: visualizations.audioWave.canvas,
    playedKeysCanvas: visualizations.playedKeys.canvas,
    sineIntersectionCanvas: visualizations.sineIntersection.canvas,
    staticIntersectionCanvas: visualizations.staticIntersection.canvas,
    staticIntersectionExplanation: visualizations.staticIntersection.explanation,
    form: keyboardScreen.form,
    keyCountInput: keyboardScreen.keyCountInput,
    sourceSelect: keyboardScreen.sourceSelect,
    metaAudioButtons: keyboardScreen.metaAudioButtons,
    customSourceButton: keyboardScreen.customSourceButton,
    customSamplePanel: keyboardScreen.customSamplePanel,
    customSampleUrlInput: keyboardScreen.customSampleUrlInput,
    loadCustomSamplesButton: keyboardScreen.loadCustomSamplesButton,
    soundStatus: keyboardScreen.soundStatus,
    frequencyOutput: keyboardScreen.frequencyOutput,
    keyboardContainer: keyboardScreen.keyboardContainer,
    chordDialog: keyboardScreen.chordDialog,
    chordSelect: keyboardScreen.chordSelect,
    chordButton: keyboardScreen.chordButton,
    languageSelect: header.languageSelect,
    visualizationsAside: visualizations.element,
  };
}
