// CYBORG landing page — interactions only, no backend.
(function () {
  "use strict";

  // Footer year
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile menu
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Reveal on scroll
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  // Animated counters — run once when the stats section is visible
  var counters = document.querySelectorAll(".counter");
  var counted = false;
  function runCounters() {
    if (counted) return;
    counted = true;
    counters.forEach(function (el) {
      var target = parseInt(el.getAttribute("data-target"), 10) || 0;
      var start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / 1100, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }
  var statsSection = document.getElementById("systems");
  if (statsSection && "IntersectionObserver" in window) {
    var sio = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { runCounters(); sio.disconnect(); }
    }, { threshold: 0.3 });
    sio.observe(statsSection);
  } else {
    runCounters();
  }

  // Model showcase
  var models = {
    scout: {
      code: "CY-01 · SCOUT", name: "Built to explore", role: "RECON / RESCUE",
      desc: "Light, fast and quiet. Scout is made for rescue teams, field research and anyone who needs to move first and be seen last.",
      specs: [["Weight", "38 kg frame"], ["Top speed", "24 km/h"], ["Battery", "72 hrs"], ["Signature system", "Bionic vision ×12"]]
    },
    guardian: {
      code: "CY-02 · GUARDIAN", name: "Built to protect", role: "DEFENCE / HEAVY LIFT",
      desc: "Strong, steady and hard to stop. Guardian carries the load in disaster zones, construction sites and anywhere strength matters more than speed.",
      specs: [["Weight", "86 kg frame"], ["Lift capacity", "+300%"], ["Battery", "48 hrs"], ["Signature system", "Exo-skeleton"]]
    },
    nexus: {
      code: "CY-03 · NEXUS", name: "Built to connect", role: "MEDICAL / NEURAL",
      desc: "The most human of the three. Nexus links mind and machine most closely — for medicine, rehabilitation and research that restores what was lost.",
      specs: [["Weight", "52 kg frame"], ["Neural accuracy", "99.9%"], ["Battery", "60 hrs"], ["Signature system", "Neural interface"]]
    }
  };

  var modelTabs = document.querySelectorAll(".model-tab");
  var codeEl = document.getElementById("modelCode");
  var nameEl = document.getElementById("modelName");
  var descEl = document.getElementById("modelDesc");
  var specsEl = document.getElementById("modelSpecs");
  var badgeEl = document.getElementById("modelBadge");
  var roleEl = document.getElementById("modelRole");

  function renderModel(key) {
    var m = models[key];
    if (!m) return;
    codeEl.textContent = m.code;
    nameEl.textContent = m.name;
    descEl.textContent = m.desc;
    badgeEl.textContent = m.code.split(" ")[0];
    roleEl.textContent = m.role;
    specsEl.innerHTML = "";
    m.specs.forEach(function (s) {
      var li = document.createElement("li");
      var k = document.createElement("span"); k.textContent = s[0];
      var v = document.createElement("span"); v.textContent = s[1];
      li.appendChild(k); li.appendChild(v);
      specsEl.appendChild(li);
    });
  }
  modelTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      modelTabs.forEach(function (t) {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      renderModel(tab.getAttribute("data-model"));
    });
  });
  renderModel("scout");

  // Live demo: mode + power
  var modes = {
    standard: {
      title: "Standard Mode",
      desc: "Balanced power, full sensors, everyday use. Ready for anything, optimised for nothing in particular — on purpose.",
      speed: "100%", visibility: "Normal", sensors: "Full",
      log: "> standard mode engaged. all systems nominal."
    },
    stealth: {
      title: "Stealth Mode",
      desc: "Lights dimmed, sound dampened, heat signature lowered. Movement slows a little — being noticed slows you down a lot more.",
      speed: "82%", visibility: "Low", sensors: "Passive only",
      log: "> stealth mode engaged. signature minimised. move quietly."
    },
    rescue: {
      title: "Rescue Mode",
      desc: "Full strength, full sensors, maximum awareness. Built for the moment when someone else is counting on you to get there fast.",
      speed: "118%", visibility: "Beacon on", sensors: "Full + thermal",
      log: "> rescue mode engaged. exo-skeleton at full assist. beacon on."
    }
  };

  var modeBtns = document.querySelectorAll(".mode-btn");
  var modeTitle = document.getElementById("modeTitle");
  var modeDesc = document.getElementById("modeDesc");
  var readSpeed = document.getElementById("readSpeed");
  var readVisibility = document.getElementById("readVisibility");
  var readSensors = document.getElementById("readSensors");
  var readDraw = document.getElementById("readDraw");
  var terminalLog = document.getElementById("terminalLog");
  var slider = document.getElementById("powerSlider");
  var powerOutput = document.getElementById("powerOutput");
  var powerFill = document.getElementById("powerFill");
  var heroPower = document.getElementById("heroPowerReadout");
  var currentMode = "standard";

  function applyMode(key) {
    var m = modes[key];
    if (!m) return;
    currentMode = key;
    modeTitle.textContent = m.title;
    modeDesc.textContent = m.desc;
    readSpeed.textContent = m.speed;
    readVisibility.textContent = m.visibility;
    readSensors.textContent = m.sensors;
    terminalLog.textContent = m.log;
    updateDraw();
  }
  function updateDraw() {
    var p = slider ? parseInt(slider.value, 10) : 78;
    readDraw.textContent = Math.round(p * (currentMode === "rescue" ? 1.4 : currentMode === "stealth" ? 0.6 : 1)) + " W";
  }
  modeBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      modeBtns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      applyMode(btn.getAttribute("data-mode"));
    });
  });
  if (slider) {
    slider.addEventListener("input", function () {
      powerOutput.textContent = slider.value + "%";
      powerFill.style.width = slider.value + "%";
      if (heroPower) heroPower.textContent = slider.value + "%";
      updateDraw();
    });
  }
  applyMode("standard");

  // Diagnostics button
  var diagBtn = document.getElementById("runDiagBtn");
  if (diagBtn && terminalLog) {
    diagBtn.addEventListener("click", function () {
      var lines = [
        "> running diagnostics…",
        "> neural link .......... OK",
        "> bionic vision ........ OK",
        "> bio-sensors .......... OK",
        "> power core ........... OK",
        "> all systems nominal. ready."
      ];
      var i = 0;
      terminalLog.textContent = lines[0];
      var timer = setInterval(function () {
        i++;
        if (i >= lines.length) { clearInterval(timer); return; }
        terminalLog.textContent = lines.slice(0, i + 1).join("\n");
      }, 350);
      diagBtn.disabled = true;
      diagBtn.textContent = "Running…";
      setTimeout(function () {
        diagBtn.disabled = false;
        diagBtn.textContent = "Run Diagnostics";
      }, lines.length * 350 + 200);
    });
  }

  // Newsletter form — front-end validation only, no data is sent anywhere
  var form = document.getElementById("newsletterForm");
  var emailInput = document.getElementById("emailInput");
  var formMsg = document.getElementById("formMsg");
  if (form && emailInput && formMsg) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var value = emailInput.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        formMsg.textContent = "Please enter a valid email address.";
        formMsg.className = "form-msg err";
        emailInput.focus();
        return;
      }
      formMsg.textContent = "Thanks — you are on the list. (Demo only: no email was sent or stored.)";
      formMsg.className = "form-msg ok";
      form.reset();
    });
  }
})();
