const demoThreshold = 39.5;

let cows = JSON.parse(localStorage.getItem("dairyCows")) || [
    { id: "COW-01", name: "Lakshmi", temp: 38.5, activity: "Active" },
    { id: "COW-02", name: "Ganga", temp: 38.7, activity: "Normal" },
    { id: "COW-03", name: "Nandini", temp: 40.0, activity: "Low" }
];

let historyRecords =
    JSON.parse(localStorage.getItem("cowHistory")) || [];

const form = document.getElementById("cowForm");

function saveCows() {
    localStorage.setItem("dairyCows", JSON.stringify(cows));
    localStorage.setItem("cowHistory", JSON.stringify(historyRecords));
}

function addHistory(id, eventName, details) {
    historyRecords.unshift({
        id: id,
        event: eventName,
        details: details,
        date: new Date().toLocaleString()
    });

    saveCows();
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const id = document.getElementById("cowId").value.trim();
    const name = document.getElementById("cowName").value.trim();
    const temp = Number(document.getElementById("cowTemp").value);
    const activity = document.getElementById("cowActivity").value.trim();

    if (cows.some(c => c.id.toLowerCase() === id.toLowerCase())) {
        alert("Cow ID already exists!");
        return;
    }

    cows.push({ id, name, temp, activity });

    addHistory(id, "Cow Added",
        `Name: ${name}, Temperature: ${temp} °C, Activity: ${activity}`);

    form.reset();
    displayCows();
});

function editCow(id) {
    const cow = cows.find(c => c.id === id);
    if (!cow) return;

    const newName = prompt("Enter cow name:", cow.name);
    if (newName === null) return;

    const newTemp = prompt("Enter temperature:", cow.temp);
    if (newTemp === null) return;

    const newActivity = prompt("Enter activity:", cow.activity);
    if (newActivity === null) return;

    const tempValue = Number(newTemp);

    if (!newName.trim() || !newActivity.trim() ||
        !Number.isFinite(tempValue)) {
        alert("Please enter valid details.");
        return;
    }

    const details =
        `Name: ${newName}, Temperature: ${tempValue} °C, Activity: ${newActivity}`;

    cow.name = newName.trim();
    cow.temp = tempValue;
    cow.activity = newActivity.trim();

    addHistory(id, "Cow Updated", details);

    displayCows();
}

function deleteCow(id) {
    const confirmDelete = confirm("Delete this cow record?");

    if (!confirmDelete) return;

    const cow = cows.find(c => c.id === id);

    if (cow) {
        addHistory(id, "Cow Deleted", `Name: ${cow.name}`);
    }

    cows = cows.filter(c => c.id !== id);

    saveCows();
    displayCows();
}

function displayCows() {
    const tbody = document.getElementById("cowData");
    const alerts = document.getElementById("alerts");

    tbody.innerHTML = "";
    alerts.innerHTML = "";

    let healthy = 0;
    let warning = 0;

    cows.forEach(cow => {
        const isWarning = cow.temp > demoThreshold;

        if (isWarning) warning++;
        else healthy++;

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${cow.id}</td>
            <td>${cow.name}</td>
            <td>${cow.temp} °C</td>
            <td>${cow.activity}</td>
            <td class="${isWarning ? "warning" : "normal"}">
                ${isWarning ? "Review" : "Recorded"}
            </td>
            <td>
                <button class="editBtn">Edit</button>
                <button class="deleteBtn">Delete</button>
            </td>
        `;

        row.querySelector(".editBtn").addEventListener("click", () => {
            editCow(cow.id);
        });

        row.querySelector(".deleteBtn").addEventListener("click", () => {
            deleteCow(cow.id);
        });

        tbody.appendChild(row);

        if (isWarning) {
            const message = document.createElement("p");

            message.textContent =
                cow.name + " (" + cow.id +
                "): Reading flagged for review.";

            alerts.appendChild(message);
        }
    });

    document.getElementById("total").textContent = cows.length;
    document.getElementById("healthy").textContent = healthy;
    document.getElementById("warning").textContent = warning;

    if (warning === 0) {
        alerts.textContent = "No readings flagged in this demo.";
    }

    displayHistory();
}

function displayHistory() {
    const historyTable = document.getElementById("historyData");

    historyTable.innerHTML = "";

    historyRecords.forEach(record => {
        const row = document.createElement("tr");

        [record.id, record.event, record.details, record.date]
            .forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

        historyTable.appendChild(row);
    });
}

displayCows();