const input = document.getElementById("courseName");
const button = document.getElementById("saveBtn");
const statusMsg = document.getElementById("status");
const list = document.getElementById("list");
const tabPicker = document.getElementById("tabPicker");

// Show a checkbox, icon and title for each open tab
async function showTabs() {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  for (const tab of tabs) {
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.value = tab.url;
    const icon = document.createElement("img");
    icon.src = tab.favIconUrl || "icon48.png";
    if (!tab.favIconUrl) icon.classList.add("fallback");
    icon.addEventListener("error", () => {
      icon.src = "icon48.png";
      icon.classList.add("fallback");
    }, { once: true });
    const title = document.createElement("span");
    title.textContent = tab.title;
    label.append(box, icon, title);
    tabPicker.appendChild(label);
  }
}

// Show saved courses, each with a delete button
async function showCourses() {
  const courses = await chrome.storage.local.get(null);
  list.textContent = "";
  for (const [name, urls] of Object.entries(courses)) {
    const row = document.createElement("div");
    const openBtn = document.createElement("button");
    openBtn.textContent = `${name} · ${urls.length} ${urls.length === 1 ? "tab" : "tabs"}`;
    openBtn.addEventListener("click", () => chrome.windows.create({ url: urls }));
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "✕";
    deleteBtn.addEventListener("click", async () => {
      await chrome.storage.local.remove(name);
      showCourses();
    });
    row.append(openBtn, deleteBtn);
    list.appendChild(row);
  }
}

// Save the ticked tabs under the course name
button.addEventListener("click", async () => {
  const name = input.value.trim();
  const checked = tabPicker.querySelectorAll("input:checked");
  const urls = Array.from(checked).map(box => box.value);
  if (name === "" || urls.length === 0) {
    statusMsg.textContent = "Type a name and tick at least one tab.";
    return;
  }
  await chrome.storage.local.set({ [name]: urls });
  statusMsg.textContent = `Saved ${urls.length} tabs for ${name}.`;
  showCourses();
});

// The save button only works when something is ticked
button.disabled = true;
tabPicker.addEventListener("change", () => {
  button.disabled = tabPicker.querySelector("input:checked") === null;
});

showTabs();
showCourses();