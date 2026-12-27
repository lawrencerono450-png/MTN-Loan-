document.getElementById("application-form").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.currentTarget;
  const data = Object.fromEntries(new FormData(form));
  data.consent = form.elements.consent.checked;

  const msg = document.getElementById("form-message");
  const button = form.querySelector("button");
  msg.textContent = "Submitting…";
  button.disabled = true;

  try {
    const r = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const out = await r.json();
    if (!r.ok) throw new Error(out.error || "Submission failed.");

    msg.textContent = `${out.message} Reference: ${out.reference}`;
    form.reset();
  } catch (err) {
    msg.textContent = err.message;
  } finally {
    button.disabled = false;
  }
});
