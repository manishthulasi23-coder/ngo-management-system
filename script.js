const API = "https://ngo-management-system-64u1.onrender.com/api";

let donors = [];
let volunteers = [];
let campaigns = [];

const $ = id => document.getElementById(id);

function money(amount) {
    return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

// API CONNECTION
async function apiRequest(endpoint, options = {}) {
    try {
        const response = await fetch(`${API}${endpoint}`, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...options.headers
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "API request failed");
        }

        return data;

    } catch (error) {
        console.error("API Error:", error);
        throw error;
    }
}

// TABLE CELL
function addCell(row, value) {
    const td = document.createElement("td");
    td.textContent = value ?? "";
    row.appendChild(td);
}

// ACTION BUTTONS
function addActions(row, editFunction, deleteFunction) {
    const td = document.createElement("td");

    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.type = "button";
    edit.onclick = editFunction;

    const del = document.createElement("button");
    del.textContent = "Delete";
    del.type = "button";
    del.onclick = deleteFunction;

    td.append(edit, del);
    row.appendChild(td);
}

// ==============================
// DONORS
// ==============================

async function displayDonors() {
    const list = $("donorList");

    try {
        donors = await apiRequest("/donors");

        const search = $("searchInput").value.toLowerCase().trim();

        list.innerHTML = "";

        const filtered = donors.filter(d => {
            return (
                String(d.name || "").toLowerCase().includes(search) ||
                String(d.email || "").toLowerCase().includes(search)
            );
        });

        filtered.forEach(d => {
            const row = document.createElement("tr");

            addCell(row, d.name);
            addCell(row, d.email);
            addCell(row, money(d.amount));

            addActions(
                row,
                () => editDonor(d),
                () => deleteDonor(d._id)
            );

            list.appendChild(row);
        });

        if (filtered.length === 0) {
            list.innerHTML =
                '<tr><td colspan="4">No donors found!</td></tr>';
        }

        $("totalDonors").textContent = donors.length;

        $("totalDonations").textContent = money(
            donors.reduce(
                (sum, d) => sum + Number(d.amount || 0), 0
            )
        );

        return true;

    } catch (error) {
        list.innerHTML =
            '<tr><td colspan="4">Unable to load donors. Check backend.</td></tr>';
        console.error("Donor loading error:", error);
        return false;
    }
}

// ADD DONOR
$("donorForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const name = $("donorName").value.trim();
    const email = $("donorEmail").value.trim();
    const amount = Number($("donationAmount").value);

    if (!name || !email || !Number.isFinite(amount) || amount < 1) {
        alert("Please enter valid donor details!");
        return;
    }

    const button = this.querySelector('button[type="submit"]');
    button.disabled = true;

    try {
        const result = await apiRequest("/donors", {
            method: "POST",
            body: JSON.stringify({
                name,
                email,
                amount
            })
        });

        // Clear only after successful database save
        this.reset();

        await displayDonors();

        alert("Donor added successfully!");

        console.log("Saved donor:", result);

    } catch (error) {
        alert("Donor add failed: " + error.message);
    } finally {
        button.disabled = false;
    }
});

// EDIT DONOR
async function editDonor(d) {
    const name = prompt("Donor name:", d.name);
    if (name === null || !name.trim()) return;

    const email = prompt("Email:", d.email);
    if (email === null || !email.trim()) return;

    const amount = Number(prompt("Donation amount:", d.amount));

    if (!Number.isFinite(amount) || amount < 1) {
        alert("Invalid donation amount!");
        return;
    }

    try {
        await apiRequest(`/donors/${d._id}`, {
            method: "PUT",
            body: JSON.stringify({
                name: name.trim(),
                email: email.trim(),
                amount
            })
        });

        await displayDonors();
        alert("Donor updated successfully!");

    } catch (error) {
        alert(error.message);
    }
}

// DELETE DONOR
async function deleteDonor(id) {
    if (!confirm("Are you sure you want to delete this donor?")) return;

    try {
        await apiRequest(`/donors/${id}`, {
            method: "DELETE"
        });

        await displayDonors();
        alert("Donor deleted successfully!");

    } catch (error) {
        alert(error.message);
    }
}

$("searchInput").addEventListener("input", displayDonors);


// ==============================
// VOLUNTEERS
// ==============================

async function displayVolunteers() {
    const list = $("volunteerList");

    try {
        volunteers = await apiRequest("/volunteers");

        const search = $("volunteerSearch").value.toLowerCase().trim();
        const group = $("bloodGroupFilter").value;

        list.innerHTML = "";

        const filtered = volunteers.filter(v => {
            const matchesSearch = [
                v.name,
                v.email,
                v.phone,
                v.bloodGroup
            ].some(value =>
                String(value || "").toLowerCase().includes(search)
            );

            return matchesSearch &&
                (!group || v.bloodGroup === group);
        });

        filtered.forEach(v => {
            const row = document.createElement("tr");

            addCell(row, v.name);
            addCell(row, v.email);
            addCell(row, v.phone);
            addCell(row, v.bloodGroup);

            addActions(
                row,
                () => editVolunteer(v),
                () => deleteVolunteer(v._id)
            );

            list.appendChild(row);
        });

        if (filtered.length === 0) {
            list.innerHTML =
                '<tr><td colspan="5">No volunteers found!</td></tr>';
        }

        $("totalVolunteers").textContent = volunteers.length;

        return true;

    } catch (error) {
        list.innerHTML =
            '<tr><td colspan="5">Unable to load volunteers!</td></tr>';
        console.error(error);
        return false;
    }
}

// ADD VOLUNTEER
$("volunteerForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const data = {
        name: $("volunteerName").value.trim(),
        email: $("volunteerEmail").value.trim(),
        phone: $("volunteerPhone").value.trim(),
        bloodGroup: $("volunteerBloodGroup").value
    };

    if (!data.name || !data.email || !data.phone || !data.bloodGroup) {
        alert("Please fill all volunteer details!");
        return;
    }

    try {
        await apiRequest("/volunteers", {
            method: "POST",
            body: JSON.stringify(data)
        });

        this.reset();

        await displayVolunteers();

        alert("Volunteer added successfully!");

    } catch (error) {
        alert("Volunteer add failed: " + error.message);
    }
});

// EDIT VOLUNTEER
async function editVolunteer(v) {
    const name = prompt("Volunteer name:", v.name);
    if (name === null || !name.trim()) return;

    const email = prompt("Email:", v.email);
    if (email === null || !email.trim()) return;

    const phone = prompt("Phone:", v.phone);
    if (phone === null || !phone.trim()) return;

    const bloodGroup = prompt(
        "Blood Group (A+, A-, B+, B-, AB+, AB-, O+, O-):",
        v.bloodGroup
    );

    if (bloodGroup === null) return;

    const validGroups = [
        "A+", "A-", "B+", "B-",
        "AB+", "AB-", "O+", "O-"
    ];

    if (!validGroups.includes(bloodGroup.trim().toUpperCase())) {
        alert("Invalid blood group!");
        return;
    }

    try {
        await apiRequest(`/volunteers/${v._id}`, {
            method: "PUT",
            body: JSON.stringify({
                name: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
                bloodGroup: bloodGroup.trim().toUpperCase()
            })
        });

        await displayVolunteers();
        alert("Volunteer updated successfully!");

    } catch (error) {
        alert(error.message);
    }
}

// DELETE VOLUNTEER
async function deleteVolunteer(id) {
    if (!confirm("Delete this volunteer?")) return;

    try {
        await apiRequest(`/volunteers/${id}`, {
            method: "DELETE"
        });

        await displayVolunteers();
        alert("Volunteer deleted successfully!");

    } catch (error) {
        alert(error.message);
    }
}

$("volunteerSearch").addEventListener("input", displayVolunteers);
$("bloodGroupFilter").addEventListener("change", displayVolunteers);


// ==============================
// CAMPAIGNS
// ==============================

async function displayCampaigns() {
    const list = $("campaignList");

    try {
        campaigns = await apiRequest("/campaigns");

        const search = $("campaignSearch").value.toLowerCase().trim();
        const status = $("campaignStatusFilter").value;

        list.innerHTML = "";

        const filtered = campaigns.filter(c => {
            const matchesSearch =
                String(c.name || "").toLowerCase().includes(search) ||
                String(c.description || "").toLowerCase().includes(search);

            return matchesSearch &&
                (!status || c.status === status);
        });

        filtered.forEach(c => {
            const row = document.createElement("tr");

            const progress = Number(c.target) > 0
                ? Math.min(
                    100,
                    Math.round(Number(c.collected) / Number(c.target) * 100)
                )
                : 0;

            addCell(row, c.name);
            addCell(row, c.description);
            addCell(row, money(c.target));
            addCell(row, money(c.collected));
            addCell(row, String(c.date || "").slice(0, 10));
            addCell(row, c.status);
            addCell(row, progress + "%");

            addActions(
                row,
                () => editCampaign(c),
                () => deleteCampaign(c._id)
            );

            list.appendChild(row);
        });

        if (filtered.length === 0) {
            list.innerHTML =
                '<tr><td colspan="8">No campaigns found!</td></tr>';
        }

        $("totalCampaigns").textContent = campaigns.length;

        $("campaignCollection").textContent = money(
            campaigns.reduce(
                (sum, c) => sum + Number(c.collected || 0), 0
            )
        );

        return true;

    } catch (error) {
        list.innerHTML =
            '<tr><td colspan="8">Unable to load campaigns!</td></tr>';
        console.error(error);
        return false;
    }
}

// ADD CAMPAIGN
$("campaignForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const target = Number($("targetAmount").value);
    const collected = Number($("collectedAmount").value);

    if (
        !Number.isFinite(target) ||
        !Number.isFinite(collected) ||
        target < 1 ||
        collected < 0 ||
        collected > target
    ) {
        alert("Please enter valid campaign amounts!");
        return;
    }

    const data = {
        name: $("campaignName").value.trim(),
        description: $("campaignDescription").value.trim(),
        target,
        collected,
        date: $("campaignDate").value,
        status: $("campaignStatus").value
    };

    if (
        !data.name ||
        !data.description ||
        !data.date ||
        !data.status
    ) {
        alert("Please fill all campaign details!");
        return;
    }

    try {
        await apiRequest("/campaigns", {
            method: "POST",
            body: JSON.stringify(data)
        });

        this.reset();
        $("collectedAmount").value = 0;

        await displayCampaigns();

        alert("Campaign added successfully!");

    } catch (error) {
        alert("Campaign add failed: " + error.message);
    }
});

// EDIT CAMPAIGN
async function editCampaign(c) {
    const name = prompt("Campaign name:", c.name);
    if (name === null || !name.trim()) return;

    const description = prompt("Description:", c.description);
    if (description === null || !description.trim()) return;

    const target = Number(prompt("Target amount:", c.target));
    const collected = Number(prompt("Collected amount:", c.collected));

    const date = prompt(
        "Date (YYYY-MM-DD):",
        String(c.date).slice(0, 10)
    );

    const status = prompt(
        "Status (Upcoming, Active, Completed):",
        c.status
    );

    if (
        !Number.isFinite(target) ||
        !Number.isFinite(collected) ||
        target < 1 ||
        collected < 0 ||
        collected > target ||
        !date ||
        !["Upcoming", "Active", "Completed"].includes(status)
    ) {
        alert("Invalid campaign details!");
        return;
    }

    try {
        await apiRequest(`/campaigns/${c._id}`, {
            method: "PUT",
            body: JSON.stringify({
                name: name.trim(),
                description: description.trim(),
                target,
                collected,
                date,
                status
            })
        });

        await displayCampaigns();
        alert("Campaign updated successfully!");

    } catch (error) {
        alert(error.message);
    }
}

// DELETE CAMPAIGN
async function deleteCampaign(id) {
    if (!confirm("Delete this campaign?")) return;

    try {
        await apiRequest(`/campaigns/${id}`, {
            method: "DELETE"
        });

        await displayCampaigns();
        alert("Campaign deleted successfully!");

    } catch (error) {
        alert(error.message);
    }
}

$("campaignSearch").addEventListener("input", displayCampaigns);
$("campaignStatusFilter").addEventListener("change", displayCampaigns);


// ==============================
// INITIAL LOAD
// ==============================

async function loadDashboard() {
    await Promise.all([
        displayDonors(),
        displayVolunteers(),
        displayCampaigns()
    ]);

    console.log("NGO Dashboard loaded successfully!");
}

loadDashboard();
