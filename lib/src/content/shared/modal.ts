// deps

  // locals
  import { normalizeCompany } from "../../types/company";
  import { formatIndicatorLabel, getIndicatorColor, getIndicators, indicatorsAfterSelect, sortIndicatorsForIcons } from "../../types/indicator";
  import { createIndicatorGlyph } from "./indicator-glyph";
  import { sendMessage } from "./messaging";

// types & interfaces

  // locals
  import type {
    Company,
    CompanyStatus
  } from "../../types/company";

  export interface AddCompanyModalOptions {
    "linkedinCode": string;
    "name": string;
    "comment"?: string;
    "onSaved": (company: Company) => void;
  }

// private

  // attributes
  let _activeModal: HTMLDivElement | null = null;
  let _modalOpen = false;

  // methods

  function _closeModal (): void {
    _modalOpen = false;
    _activeModal?.remove();
    _activeModal = null;
  }

  function _focusCommentInput (commentInput: HTMLTextAreaElement): void {
    commentInput.focus({ "preventScroll": true });
  }

// module

export function isAddCompanyModalOpen (): boolean {
  return _modalOpen;
}

export function showAddCompanyModal (options: AddCompanyModalOptions): void {

  _closeModal();
  _modalOpen = true;

  const overlay = document.createElement("div");
  overlay.className = "li-tracker-modal-overlay";
  _activeModal = overlay;

  const dialog = document.createElement("div");
  dialog.className = "li-tracker-modal";
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-labelledby", "li-tracker-modal-title");

  const title = document.createElement("h2");
  title.id = "li-tracker-modal-title";
  title.textContent = "Add a company";

  const form = document.createElement("form");
  form.className = "li-tracker-modal-form";

  const nameLabel = document.createElement("label");
  nameLabel.textContent = "Name *";
  const nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.required = true;
  nameInput.readOnly = true;
  nameInput.value = options.name;
  nameLabel.append(nameInput);

  const codeLabel = document.createElement("label");
  codeLabel.textContent = "LinkedIn code";
  const codeInput = document.createElement("input");
  codeInput.type = "text";
  codeInput.readOnly = true;
  codeInput.value = options.linkedinCode;
  codeLabel.append(codeInput);

  const indicatorsField = document.createElement("fieldset");
  indicatorsField.className = "li-tracker-modal-indicators";
  const indicatorsLegend = document.createElement("legend");
  indicatorsLegend.textContent = "Indicators";
  indicatorsField.append(indicatorsLegend);

  // Boutons à bascule plutôt que des cases à cocher natives : LinkedIn restyle les
  // <input type="checkbox"> et les rend non cliquables dans nos éléments injectés.
  const selectedIndicators: Set<CompanyStatus> = new Set();
  const optionByCode: Map<CompanyStatus, HTMLButtonElement> = new Map();

  for (const indicator of sortIndicatorsForIcons(getIndicators())) {

    const code = indicator.code as CompanyStatus;
    const option = document.createElement("button");

    option.type = "button";
    option.className = "li-tracker-modal-indicator";
    option.setAttribute("aria-pressed", "false");

    const glyph = createIndicatorGlyph(document, indicator);
    option.append(glyph, ` ${formatIndicatorLabel(indicator)}`);

    const color = getIndicatorColor(indicator);
    if (undefined !== color) {
      option.style.color = color;
    }

    optionByCode.set(code, option);

    option.addEventListener("click", (event) => {

      event.preventDefault();
      event.stopPropagation();

      const enabled = !selectedIndicators.has(code);
      const next = indicatorsAfterSelect([ ...selectedIndicators ], code, enabled);

      selectedIndicators.clear();
      for (const item of next) {
        selectedIndicators.add(item);
      }

      for (const [ itemCode, itemOption ] of optionByCode) {
        itemOption.setAttribute("aria-pressed", String(selectedIndicators.has(itemCode)));
      }

    });

    indicatorsField.append(option);

  }

  const commentLabel = document.createElement("label");
  commentLabel.textContent = "Comment (optional)";
  const commentInput = document.createElement("textarea");
  commentInput.rows = 3;
  commentInput.value = options.comment ?? "";
  commentInput.autofocus = true;
  commentLabel.append(commentInput);

  const errorEl = document.createElement("p");
  errorEl.className = "li-tracker-modal-error";
  errorEl.hidden = true;

  const actions = document.createElement("div");
  actions.className = "li-tracker-modal-actions";

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "li-tracker-modal-btn li-tracker-modal-btn--secondary";
  cancelBtn.textContent = "Cancel";

  const saveBtn = document.createElement("button");
  saveBtn.type = "submit";
  saveBtn.className = "li-tracker-modal-btn";
  saveBtn.textContent = "Save";

  actions.append(cancelBtn, saveBtn);
  form.append(nameLabel, codeLabel, indicatorsField, commentLabel, errorEl, actions);
  dialog.append(title, form);
  overlay.append(dialog);

  function _showError (message: string): void {
    errorEl.textContent = message;
    errorEl.hidden = false;
  }

  cancelBtn.addEventListener("click", _closeModal);

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      _closeModal();
    }
  });

  async function _handleSubmit (event: Event): Promise<void> {

    event.preventDefault();

    errorEl.hidden = true;

    const company = normalizeCompany({
      "names": [ nameInput.value.trim() ],
      "linkedinCode": options.linkedinCode,
      "indicators": [ ...selectedIndicators ],
      "comment": commentInput.value
    });

    if (0 === company.names.length) {
      _showError("Name is required.");
      nameInput.focus();
      return;
    }

    saveBtn.disabled = true;
    saveBtn.textContent = "Saving…";

    const response = await sendMessage({ "type": "ADD_COMPANY", company });
    saveBtn.disabled = false;
    saveBtn.textContent = "Save";

    if (!response.ok) {
      _showError(response.error);
      return;
    }

    _closeModal();
    options.onSaved(company);

  }

  form.addEventListener("submit", (event) => {

    _handleSubmit(event).catch((error: unknown) => {
      console.error(error);
    });

  });

  document.body.append(overlay);

  // LinkedIn reprend le focus au tick suivant : on force plusieurs fois sur "Comment (optional)".
  _focusCommentInput(commentInput);

  requestAnimationFrame(() => {

    _focusCommentInput(commentInput);

    window.setTimeout(() => {
      return _focusCommentInput(commentInput);
    }, 50);

  });

}
