export function setupCopy(button: HTMLButtonElement, value: () => string, status: HTMLElement) {
	button.addEventListener("click", async () => {
		try {
			await navigator.clipboard.writeText(value());
			status.textContent = "Copied to clipboard.";
		} catch {
			status.textContent = "Could not copy. Select the result and copy it manually.";
		}
	});
}
