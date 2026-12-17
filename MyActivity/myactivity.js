// SECTION 1: Load saved information

let posts = JSON.parse(localStorage.getItem("posts")) || [];

let applications = JSON.parse(localStorage.getItem("applications")) || [];

let attendance = JSON.parse(localStorage.getItem("attendance")) || [];

let currentUser = JSON.parse(localStorage.getItem("currentUser"));

let volunteerId = null;

if (currentUser !== null) {
    volunteerId = currentUser.id;
}


// SECTION 2: Switch between tabs

function showTab(tabName) {

    let tabs = document.querySelectorAll(".tab-content");

    for (let i = 0; i < tabs.length; i++) {
        tabs[i].hidden = true;
    }

    document.getElementById(tabName).hidden = false;
}


// SECTION 3: Safely display text

function safeText(value) {

    let span = document.createElement("span");

    span.textContent = value;

    return span.innerHTML;
}


// SECTION 4: Find the volunteer's applications

let myApplications = [];

for (let i = 0; i < applications.length; i++) {

    if (volunteerId !== null &&
        applications[i].volunteerId === volunteerId) {

        myApplications.push(applications[i]);
    }
}


// SECTION 5: Find an opportunity by its ID

function findPost(postId) {

    for (let i = 0; i < posts.length; i++) {

        if (posts[i].id === postId) {
            return posts[i];
        }
    }

    return null;
}


// SECTION 6: Find upcoming opportunities

let upcomingEvents = [];

let today = new Date();

today.setHours(0, 0, 0, 0);

for (let i = 0; i < myApplications.length; i++) {

    if (myApplications[i].status === "Accepted") {

        let post = findPost(myApplications[i].postId);

        if (post !== null) {

            let eventDate = new Date(post.date + "T00:00:00");

            if (eventDate >= today) {

                upcomingEvents.push(post);
            }
        }
    }
}


// SECTION 7: Calculate verified service hours

let totalHours = 0;

let myAttendance = [];

for (let i = 0; i < attendance.length; i++) {

    if (volunteerId !== null &&
        attendance[i].volunteerId === volunteerId &&
        attendance[i].present === true) {

        totalHours = totalHours + Number(attendance[i].hours);

        myAttendance.push(attendance[i]);
    }
}


// SECTION 8: Update overview statistics

function updateOverview() {

    let pending = 0;

    for (let i = 0; i < myApplications.length; i++) {

        if (myApplications[i].status === "Pending") {

            pending++;
        }
    }

    document.getElementById("pendingApps").textContent = pending;

    document.getElementById("upcomingEvents").textContent =
        upcomingEvents.length;

    document.getElementById("totalHours").textContent = totalHours;
}


// SECTION 9: Update plant growth

function updateGrowth() {

    let plant = document.getElementById("plant");

    let growthBar = document.getElementById("growthBar");

    let progressText = document.getElementById("progressText");

    plant.src = "../images/myactivity/plant.png";

    growthBar.value = Math.min(totalHours, 50);

    progressText.textContent = `${totalHours} / 50 hours`;

    if (totalHours >= 50) {

        progressText.textContent =
            `${totalHours} hours - Growth goal reached!`;
    }
}


// SECTION 10: Display upcoming opportunities

function displayUpcoming() {

    let list = document.getElementById("upcomingList");

    list.innerHTML = "";

    for (let i = 0; i < upcomingEvents.length; i++) {

        let post = upcomingEvents[i];

        list.innerHTML += `

            <div class="event-card">

                <h3>${safeText(post.name)}</h3>

                <p>Date: ${safeText(post.date)}</p>

                <p>Time: ${safeText(post.time)}</p>

                <p>Location: ${safeText(post.location)}</p>

            </div>

        `;
    }

    if (upcomingEvents.length === 0) {

        list.innerHTML = "<p>No upcoming opportunities yet.</p>";
    }
}


// SECTION 11: Display application statuses

function displayApplications() {

    let list = document.getElementById("applicationList");

    list.innerHTML = "";

    for (let i = 0; i < myApplications.length; i++) {

        let app = myApplications[i];

        let post = findPost(app.postId);

        if (post !== null) {

            let statusClass = app.status.toLowerCase();

            list.innerHTML += `

                <div class="card">

                    <h3>${safeText(post.name)}</h3>

                    <p>${safeText(post.date)}</p>

                    <p class="${safeText(statusClass)}">

                        ${safeText(app.status)}

                    </p>

                </div>

            `;
        }
    }

    if (list.innerHTML === "") {

        list.innerHTML = "<p>No applications yet.</p>";
    }
}


// SECTION 12: Create the volunteer calendar

function displayCalendar() {

    let calendar = document.getElementById("calendar");

    let month = today.getMonth();

    let year = today.getFullYear();

    let months = [
        "January", "February", "March",
        "April", "May", "June",
        "July", "August", "September",
        "October", "November", "December"
    ];

    let weekdays = [
        "Sun", "Mon", "Tue", "Wed",
        "Thu", "Fri", "Sat"
    ];

    document.getElementById("monthYear").textContent =
        `${months[month]} ${year}`;

    calendar.innerHTML = "";

    let firstDay = new Date(year, month, 1).getDay();

    let totalDays = new Date(year, month + 1, 0).getDate();


    // Display weekday names

    for (let i = 0; i < weekdays.length; i++) {

        calendar.innerHTML += `

            <div class="weekday">${weekdays[i]}</div>

        `;
    }


    // Add empty spaces before the first day

    for (let i = 0; i < firstDay; i++) {

        calendar.innerHTML += "<div></div>";
    }


    // Display each day of the month

    for (let day = 1; day <= totalDays; day++) {

        let monthNumber = month + 1;

        let dayNumber = day;

        if (monthNumber < 10) {

            monthNumber = "0" + monthNumber;
        }

        if (dayNumber < 10) {

            dayNumber = "0" + dayNumber;
        }

        let date = `${year}-${monthNumber}-${dayNumber}`;

        let eventClass = "";


        // Highlight confirmed opportunities

        for (let i = 0; i < myApplications.length; i++) {

            if (myApplications[i].status === "Accepted") {

                let post = findPost(myApplications[i].postId);

                if (post !== null && post.date === date) {

                    eventClass = "event";
                }
            }
        }

        calendar.innerHTML += `

            <div class="day ${eventClass}">

                ${day}

            </div>

        `;
    }
}


// SECTION 13: Display confirmed schedule

function displaySchedule() {

    let list = document.getElementById("scheduleList");

    list.innerHTML = "";

    for (let i = 0; i < upcomingEvents.length; i++) {

        let post = upcomingEvents[i];

        list.innerHTML += `

            <div class="event-card">

                <h3>${safeText(post.name)}</h3>

                <p>Date: ${safeText(post.date)}</p>

                <p>Time: ${safeText(post.time)}</p>

                <p>Location: ${safeText(post.location)}</p>

            </div>

        `;
    }

    if (upcomingEvents.length === 0) {

        list.innerHTML = "<p>No confirmed opportunities yet.</p>";
    }
}


// SECTION 14: Display verified service hours

function displayHours() {

    let list = document.getElementById("hoursList");

    list.innerHTML = "";

    for (let i = 0; i < myAttendance.length; i++) {

        let record = myAttendance[i];

        let post = findPost(record.postId);

        if (post !== null) {

            list.innerHTML += `

                <tr>

                    <td>${safeText(post.name)}</td>

                    <td>${Number(record.hours)}</td>

                </tr>

            `;
        }
    }

    if (list.innerHTML === "") {

        list.innerHTML = `

            <tr>

                <td colspan="2">No verified hours yet.</td>

            </tr>

        `;
    }

    document.getElementById("verifiedHours").textContent =
        `Total Verified Hours: ${totalHours}`;
}


// SECTION 15: Run everything when the page loads

updateOverview();

updateGrowth();

displayUpcoming();

displayApplications();

displayCalendar();

displaySchedule();

displayHours();