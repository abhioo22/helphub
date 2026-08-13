// Cause information is stored in a simple array of objects.
var causes = [
  {id:1,title:"Stock the Community Pantry",category:"Food",location:"Ottawa, ON",urgency:"High",icon:"🥫",description:"Help provide weekly groceries to local families facing food insecurity.",details:"The Centretown pantry supports more than 120 households each week. Donations help purchase fresh produce, milk, and pantry basics.",goal:5000,raised:3650},
  {id:2,title:"Warm Beds This Winter",category:"Shelter",location:"Gatineau, QC",urgency:"High",icon:"🏠",description:"Support emergency overnight shelter during the coldest months.",details:"This neighbourhood shelter needs blankets, hygiene supplies, and funds to keep 30 extra beds available throughout winter.",goal:8000,raised:4720},
  {id:3,title:"School Kits for Young Learners",category:"Education",location:"Nepean, ON",urgency:"Medium",icon:"🎒",description:"Give students the supplies they need to begin school with confidence.",details:"Volunteers will pack notebooks, pencils, lunch bags, and art supplies into 200 school kits for children in need.",goal:3000,raised:1980},
  {id:4,title:"Mobile Wellness Clinic",category:"Health",location:"Orléans, ON",urgency:"Medium",icon:"🩺",description:"Bring basic health checks and support to underserved neighbours.",details:"A volunteer-led mobile clinic offers blood pressure checks, wellness information, and referrals at community centres.",goal:6500,raised:2860},
  {id:5,title:"Flood Recovery Support",category:"Emergency",location:"Kanata, ON",urgency:"High",icon:"🛟",description:"Help families replace essentials damaged by recent flooding.",details:"Emergency support will provide cleaning supplies, temporary accommodation, food cards, and essential household items.",goal:12000,raised:9180},
  {id:6,title:"Community Garden Renewal",category:"Food",location:"Vanier, ON",urgency:"Low",icon:"🌱",description:"Restore shared garden beds that grow fresh food for neighbours.",details:"The garden needs soil, seeds, tools, and volunteer hands before planting season begins next month.",goal:2200,raised:1320}
];

var savedCauses = JSON.parse(localStorage.getItem("helphubSaved")) || [];
var showingSaved = false;
var causeGrid = document.getElementById("causeGrid");
var searchInput = document.getElementById("searchInput");
var categoryFilter = document.getElementById("categoryFilter");
var urgencyFilter = document.getElementById("urgencyFilter");

function renderCauses() {
  var searchWord = searchInput.value.toLowerCase();
  var category = categoryFilter.value;
  var urgency = urgencyFilter.value;
  var filtered = [];

  for (var i = 0; i < causes.length; i++) {
    var cause = causes[i];
    var matchesSearch = cause.title.toLowerCase().includes(searchWord) || cause.location.toLowerCase().includes(searchWord) || cause.description.toLowerCase().includes(searchWord);
    var matchesCategory = category === "All" || cause.category === category;
    var matchesUrgency = urgency === "All" || cause.urgency === urgency;
    var matchesSaved = !showingSaved || savedCauses.includes(cause.id);
    if (matchesSearch && matchesCategory && matchesUrgency && matchesSaved) filtered.push(cause);
  }

  causeGrid.innerHTML = "";
  document.getElementById("resultsText").textContent = filtered.length + (filtered.length === 1 ? " cause found" : " causes found") + (showingSaved ? " in your saved list" : "");
  document.getElementById("emptyState").hidden = filtered.length !== 0;

  for (var j = 0; j < filtered.length; j++) {
    var item = filtered[j];
    var percent = Math.round((item.raised / item.goal) * 100);
    var isSaved = savedCauses.includes(item.id);
    var card = document.createElement("article");
    card.className = "cause-card";
    card.innerHTML = '<div class="card-image ' + item.category.toLowerCase() + '"><span class="urgency ' + item.urgency.toLowerCase() + '">' + item.urgency + ' urgency</span><button class="save-card ' + (isSaved ? "active" : "") + '" data-save="' + item.id + '" aria-label="Save ' + item.title + '">' + (isSaved ? "♥" : "♡") + '</button><span>' + item.icon + '</span></div><div class="card-body"><span class="category">' + item.category + '</span><h3>' + item.title + '</h3><span class="location">⌖ ' + item.location + '</span><p class="description">' + item.description + '</p><div class="progress-info"><strong>$' + item.raised.toLocaleString() + ' raised</strong><span>' + percent + '%</span></div><div class="progress"><span style="width:' + percent + '%"></span></div><button class="details-button" data-details="' + item.id + '">View cause</button></div>';
    causeGrid.appendChild(card);
  }
}

function toggleSave(id) {
  var position = savedCauses.indexOf(id);
  if (position === -1) { savedCauses.push(id); showToast("Cause saved ♥"); }
  else { savedCauses.splice(position, 1); showToast("Removed from saved causes"); }
  localStorage.setItem("helphubSaved", JSON.stringify(savedCauses));
  updateSavedCount(); renderCauses();
}

function updateSavedCount() { document.getElementById("savedCount").textContent = savedCauses.length; }

function openDetails(id) {
  var item;
  for (var i = 0; i < causes.length; i++) if (causes[i].id === id) item = causes[i];
  var percent = Math.round((item.raised / item.goal) * 100);
  document.getElementById("modalContent").innerHTML = '<div class="modal-icon">' + item.icon + '</div><span class="category">' + item.category + ' · ' + item.urgency + ' urgency</span><h2 id="modalTitle">' + item.title + '</h2><p class="modal-meta">⌖ ' + item.location + '</p><p>' + item.details + '</p><div class="progress-info"><strong>$' + item.raised.toLocaleString() + ' raised of $' + item.goal.toLocaleString() + '</strong><span>' + percent + '%</span></div><div class="progress"><span style="width:' + percent + '%"></span></div><h3>How would you like to help?</h3><div class="modal-actions"><button data-action="Donate">Donate</button><button data-action="Volunteer">Volunteer</button><button data-action="Share">Share</button></div>';
  document.getElementById("modal").hidden = false;
  document.body.style.overflow = "hidden";
}

function closeDetails() { document.getElementById("modal").hidden = true; document.body.style.overflow = ""; }
function showToast(message) { var toast = document.getElementById("toast"); toast.textContent = message; toast.classList.add("show"); setTimeout(function(){ toast.classList.remove("show"); }, 2200); }

causeGrid.addEventListener("click", function(event) {
  var saveButton = event.target.closest("[data-save]");
  var detailsButton = event.target.closest("[data-details]");
  if (saveButton) toggleSave(Number(saveButton.dataset.save));
  if (detailsButton) openDetails(Number(detailsButton.dataset.details));
});
searchInput.addEventListener("input", renderCauses);
categoryFilter.addEventListener("change", renderCauses);
urgencyFilter.addEventListener("change", renderCauses);
document.getElementById("savedButton").addEventListener("click", function(){ showingSaved = !showingSaved; this.firstChild.textContent = showingSaved ? "All causes " : "Saved "; renderCauses(); document.getElementById("causes").scrollIntoView(); });
document.getElementById("closeModal").addEventListener("click", closeDetails);
document.getElementById("modal").addEventListener("click", function(event){ if (event.target.id === "modal") closeDetails(); });
document.getElementById("modalContent").addEventListener("click", function(event){ if (event.target.dataset.action) showToast(event.target.dataset.action + " option selected — thank you!"); });
document.addEventListener("keydown", function(event){ if (event.key === "Escape") closeDetails(); });
document.getElementById("themeButton").addEventListener("click", function(){ document.body.classList.toggle("dark"); var dark = document.body.classList.contains("dark"); this.textContent = dark ? "☀" : "☾"; localStorage.setItem("helphubTheme", dark ? "dark" : "light"); });
if (localStorage.getItem("helphubTheme") === "dark") { document.body.classList.add("dark"); document.getElementById("themeButton").textContent = "☀"; }
updateSavedCount(); renderCauses();
