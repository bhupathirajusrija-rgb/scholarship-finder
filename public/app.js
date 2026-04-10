// ─── ScholarBot Frontend Logic ───────────────────────────────────────────────

const form = document.getElementById("scholarship-form");
const submitBtn = document.getElementById("submit-btn");
const formSection = document.getElementById("form-section");
const loadingSection = document.getElementById("loading-section");
const resultsSection = document.getElementById("results-section");
const resetBtn = document.getElementById("reset-btn");
const needSlider = document.getElementById("financial_need");
const needLabel = document.getElementById("need-label");

const needLabels = {
  1: "Under $30,000",
  2: "$30,000 – $60,000",
  3: "$60,000 – $90,000",
  4: "$90,000 – $120,000",
  5: "Over $120,000",
};

needSlider.addEventListener("input", () => {
  needLabel.textContent = needLabels[needSlider.value];
});

// Loading steps animation
let loadingInterval;
function startLoadingAnimation() {
  const steps = [
    document.getElementById("step1"),
    document.getElementById("step2"),
    document.getElementById("step3"),
    document.getElementById("step4"),
  ];
  let current = 0;
  steps[0].classList.add("active");

  loadingInterval = setInterval(() => {
    if (current < steps.length - 1) {
      steps[current].classList.remove("active");
      steps[current].classList.add("done");
      steps[current].innerHTML = "✅ " + steps[current].textContent.replace(/^[^\s]+\s/, "");
      current++;
      steps[current].classList.add("active");
    }
  }, 2000);
}
function stopLoadingAnimation() {
  clearInterval(loadingInterval);
  // Mark all done
  ["step1", "step2", "step3", "step4"].forEach((id) => {
    const el = document.getElementById(id);
    el.classList.remove("active");
    el.classList.add("done");
  });
}

// Form submit
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    name: document.getElementById("name").value,
    gpa: document.getElementById("gpa").value,
    major: document.getElementById("major").value,
    degree_level: document.getElementById("degree_level").value,
    nationality: document.getElementById("nationality").value,
    state: document.getElementById("state").value,
    ethnicity: document.getElementById("ethnicity").value,
    gender: document.getElementById("gender").value,
    financial_need: needSlider.value,
    extracurriculars: document.getElementById("extracurriculars").value,
    work_experience: document.getElementById("work_experience").value,
    interests: document.getElementById("interests").value,
    special_circumstances: document.getElementById("special_circumstances").value,
  };

  // Validate at least major and degree level
  if (!payload.major || !payload.degree_level) {
    showError("Please fill in at least your Major and Degree Level.");
    return;
  }

  // Show loading
  formSection.style.display = "none";
  loadingSection.style.display = "block";
  resultsSection.style.display = "none";
  startLoadingAnimation();

  try {
    const res = await fetch("/api/scholarships", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Server error");
    }

    const data = await res.json();
    stopLoadingAnimation();
    await delay(500);
    loadingSection.style.display = "none";
    renderResults(data, payload.name || "Student");
  } catch (err) {
    stopLoadingAnimation();
    loadingSection.style.display = "none";
    formSection.style.display = "block";
    showError("❌ Error: " + err.message + ". Check your NVIDIA API key in the .env file.");
  }
});

function renderResults(data, name) {
  // Summary
  document.getElementById("results-summary").textContent =
    data.summary || `Found ${data.scholarships?.length || 0} scholarships for ${name}.`;
  document.getElementById("stat-count").textContent = data.scholarships?.length || 0;
  document.getElementById("stat-total").textContent = data.total_potential_aid || "Varies";

  // Tips
  const tipsBar = document.getElementById("tips-bar");
  tipsBar.innerHTML = "";
  if (data.tips && data.tips.length) {
    data.tips.forEach((tip) => {
      const chip = document.createElement("div");
      chip.className = "tip-chip";
      chip.textContent = tip;
      tipsBar.appendChild(chip);
    });
  }

  // Cards
  const grid = document.getElementById("scholarships-grid");
  grid.innerHTML = "";
  const scholarships = data.scholarships || [];

  // Sort by match score descending
  scholarships.sort((a, b) => (b.match_score || 0) - (a.match_score || 0));

  scholarships.forEach((s, i) => {
    const card = createScholarshipCard(s, i);
    grid.appendChild(card);
    // Staggered animation
    setTimeout(() => {
      card.style.opacity = "1";
      card.style.transform = "translateY(0)";
    }, i * 80);
  });

  resultsSection.style.display = "block";
  resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function createScholarshipCard(s, index) {
  const card = document.createElement("div");
  card.className = "scholarship-card";
  card.style.opacity = "0";
  card.style.transform = "translateY(20px)";
  card.style.transition = `opacity 0.4s ease ${index * 0.08}s, transform 0.4s ease ${index * 0.08}s, box-shadow 0.3s, border-color 0.3s`;

  const score = s.match_score || 0;
  const matchClass = score >= 75 ? "match-high" : score >= 50 ? "match-med" : "match-low";
  const matchEmoji = score >= 75 ? "🔥" : score >= 50 ? "⚡" : "💡";

  const tags = (s.tags || [])
    .map((t) => `<span class="tag">${t}</span>`)
    .join("");

  card.innerHTML = `
    <div class="card-top">
      <div class="card-title-group">
        <div class="card-name">${s.name || "Scholarship"}</div>
        <div class="card-provider">🏛 ${s.provider || "Unknown"}</div>
      </div>
      <div class="match-badge ${matchClass}">${matchEmoji} ${score}% Match</div>
    </div>
    <div class="card-amount">💰 ${s.amount || "Varies"}</div>
    <div class="card-meta">
      <div class="meta-item">📅 <strong>${s.deadline || "Check website"}</strong></div>
    </div>
    <div class="card-desc">${s.description || ""}</div>
    ${s.why_match ? `<div class="why-match">${s.why_match}</div>` : ""}
    ${s.eligibility ? `<div class="eligibility-bar">📋 <strong>Eligibility:</strong> ${s.eligibility}</div>` : ""}
    ${tags ? `<div class="card-tags">${tags}</div>` : ""}
    ${
      s.apply_url
        ? `<a href="${s.apply_url}" target="_blank" rel="noopener noreferrer" class="apply-btn">Apply Now →</a>`
        : ""
    }
  `;

  return card;
}

// Reset
resetBtn.addEventListener("click", () => {
  resultsSection.style.display = "none";
  formSection.style.display = "block";
  // Reset loading steps
  ["step1", "step2", "step3", "step4"].forEach((id) => {
    const el = document.getElementById(id);
    el.className = "step";
  });
  document.getElementById("step1").textContent = "📊 Processing student profile";
  document.getElementById("step2").textContent = "🔎 Scanning 10,000+ scholarships";
  document.getElementById("step3").textContent = "🎯 Matching eligibility criteria";
  document.getElementById("step4").textContent = "✅ Ranking best matches";
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function showError(msg) {
  const existing = document.querySelector(".error-toast");
  if (existing) existing.remove();
  const toast = document.createElement("div");
  toast.className = "error-toast";
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 5000);
}

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
