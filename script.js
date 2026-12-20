(function () {
  const stage = document.querySelector(".tag-stage");
  const tag = document.getElementById("tag-wrap");
  const scanButton = document.getElementById("scan-button");
  const scanStatus = document.getElementById("scan-status");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function moveTag(clientX, clientY) {
    if (!tag || reducedMotion) return;
    const rect = stage.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width - 0.5;
    const y = (clientY - rect.top) / rect.height - 0.5;
    tag.style.transform = `rotateX(${-7 - y * 18}deg) rotateY(${-18 + x * 30}deg) rotateZ(5deg)`;
  }

  if (stage) {
    stage.addEventListener("pointermove", (event) => moveTag(event.clientX, event.clientY));
    stage.addEventListener("pointerleave", () => {
      tag.style.transform = "rotateX(-7deg) rotateY(-18deg) rotateZ(5deg)";
    });
  }

  if (scanButton) {
    scanButton.addEventListener("click", () => {
      scanButton.disabled = true;
      scanStatus.textContent = "Scanning the tag…";
      tag?.animate(
        [
          { transform: "rotateX(-7deg) rotateY(-18deg) rotateZ(5deg) scale(1)" },
          { transform: "rotateX(-2deg) rotateY(10deg) rotateZ(-2deg) scale(1.04)" },
          { transform: "rotateX(-7deg) rotateY(-18deg) rotateZ(5deg) scale(1)" }
        ],
        { duration: reducedMotion ? 50 : 900, easing: "ease-in-out" }
      );
      window.setTimeout(() => {
        scanStatus.textContent = "Found! A private message was sent to the owner.";
        scanButton.disabled = false;
      }, reducedMotion ? 50 : 900);
    });
  }

  const form = document.getElementById("waitlist-form");
  const formStatus = document.getElementById("form-status");
  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = form.querySelector("button");
      button.disabled = true;
      formStatus.textContent = "Saving…";
      const payload = new URLSearchParams(new FormData(form)).toString();

      try {
        if (window.location.hostname.endsWith("github.io")) {
          const entries = JSON.parse(localStorage.getItem("relinqo-waitlist") || "[]");
          entries.push(Object.fromEntries(new FormData(form)));
          localStorage.setItem("relinqo-waitlist", JSON.stringify(entries));
        } else {
        const response = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: payload
        });
        if (!response.ok) throw new Error("Submission failed");
        }
        form.reset();
        formStatus.textContent = "You’re on the list — welcome to relinqo.";
      } catch (error) {
        formStatus.textContent = "Couldn’t save that. Please try again.";
      } finally {
        button.disabled = false;
      }
    });
  }

  document.getElementById("year").textContent = new Date().getFullYear();
})();
