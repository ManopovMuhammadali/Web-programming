"use strict";

var copyButton = document.getElementById("copy-setup");
var copyStatus = document.getElementById("copy-status");
var commandBlock = document.getElementById("setup-commands");

if (copyButton && copyStatus && commandBlock) {
  copyButton.addEventListener("click", async function copySetupSteps() {
    var commands = commandBlock.innerText.trim();

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(commands);
      } else {
        var temporaryField = document.createElement("textarea");
        temporaryField.value = commands;
        temporaryField.setAttribute("readonly", "");
        temporaryField.style.position = "fixed";
        temporaryField.style.opacity = "0";
        document.body.appendChild(temporaryField);
        temporaryField.select();
        var copied = document.execCommand("copy");
        temporaryField.remove();

        if (!copied) throw new Error("Clipboard copy was unavailable.");
      }

      copyStatus.textContent = "Setup steps copied.";
      copyButton.setAttribute("aria-label", "Setup steps copied");
    } catch (error) {
      copyStatus.textContent = "Copy was unavailable. Select the commands above instead.";
    }
  });
}
