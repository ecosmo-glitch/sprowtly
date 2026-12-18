// SECTION 1: Load saved information

let posts = JSON.parse(localStorage.getItem("posts")) || [];
let applications = JSON.parse(localStorage.getItem("applications")) || [];
let volunteers = JSON.parse(localStorage.getItem("volunteers")) || [];
let attendance = JSON.parse(localStorage.getItem("attendance")) || [];


// SECTION 2: Dashboard statistics

function updateStats() {

    let active = 0;
    let pending = 0;
    let hours = 0;

    let today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < posts.length; i++) {

        let date = new Date(posts[i].date + "T00:00:00");

        if (date >= today) {
            active++;
        }
    }

    for (let i = 0; i < applications.length; i++) {

        if (applications[i].status === "Pending") {
            pending++;
        }
    }

    for (let i = 0; i < attendance.length; i++) {

        if (attendance[i].present === true) {
            hours += Number(attendance[i].hours);
        }
    }

    document.getElementById("activePosts").textContent = active;

    document.getElementById("pendingApps").textContent = pending;

    document.getElementById("totalVolunteers").textContent = volunteers.length;

    document.getElementById("serviceHours").textContent = hours;
}


// SECTION 3: Calendar variables

let today = new Date();

let currentMonth = today.getMonth();

let currentYear = today.getFullYear();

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


// SECTION 4: Count accepted volunteers

function countAccepted(postId) {

    let count = 0;

    for (let i = 0; i < applications.length; i++) {

        if (applications[i].postId === postId) {

            if (applications[i].status === "Accepted") {

                count++;

            }
        }
    }

    return count;
}


// SECTION 5: Determine staffing color

function getStaffingColor(post) {

    let accepted = countAccepted(post.id);

    let percentage = accepted / post.capacity * 100;

    if (percentage >= 100) {

        return "full";

    } else if (percentage >= 75) {

        return "almost";

    } else {

        return "needed";

    }
}


// SECTION 6: Generate the calendar

function displayCalendar() {

    let calendar = document.getElementById("calendar");

    calendar.innerHTML = "";

    document.getElementById("monthYear").textContent =
        `${months[currentMonth]} ${currentYear}`;

    let firstDay = new Date(
        currentYear, currentMonth, 1
    ).getDay();

    let totalDays = new Date(
        currentYear, currentMonth + 1, 0
    ).getDate();


    // Display weekday names

    for (let i = 0; i < weekdays.length; i++) {

        calendar.innerHTML += `
            <div>${weekdays[i]}</div>
        `;
    }


    // Add empty calendar spaces

    for (let i = 0; i < firstDay; i++) {

        calendar.innerHTML += `<div></div>`;

    }


    // Display calendar dates

    for (let day = 1; day <= totalDays; day++) {

        let monthNumber = currentMonth + 1;

        let dayNumber = day;

        if (monthNumber < 10) {
            monthNumber = "0" + monthNumber;
        }

        if (dayNumber < 10) {
            dayNumber = "0" + dayNumber;
        }

        let date = `${currentYear}-${monthNumber}-${dayNumber}`;

        let color = "";


        // Check for opportunities on this date

        for (let i = 0; i < posts.length; i++) {

            if (posts[i].date === date) {

                let status = getStaffingColor(posts[i]);

                if (status === "needed") {

                    color = "needed";

                } else if (status === "almost") {

                    if (color !== "needed") {
                        color = "almost";
                    }

                } else if (color === "") {

                    color = "full";

                }
            }
        }

        calendar.innerHTML += `
            <div class="day ${color}">
                ${day}
            </div>
        `;
    }
}


// SECTION 7: Calendar navigation

function previousMonth() {

    currentMonth--;

    if (currentMonth < 0) {

        currentMonth = 11;

        currentYear--;

    }

    displayCalendar();
}


function nextMonth() {

    currentMonth++;

    if (currentMonth > 11) {

        currentMonth = 0;

        currentYear++;

    }

    displayCalendar();
}


document.getElementById("prevMonth").onclick = previousMonth;

document.getElementById("nextMonth").onclick = nextMonth;


// SECTION 8: Safely display user-entered text

function safeText(value) {

    let element = document.createElement("span");

    element.textContent = value;

    return element.innerHTML;
}


// SECTION 9: Needs Attention

function displayAttention() {

    let attention = document.querySelector(".attention");

    attention.innerHTML = `<h2>Needs Attention</h2>`;

    let shortages = 0;

    let today = new Date();

    today.setHours(0, 0, 0, 0);


    for (let i = 0; i < posts.length; i++) {

        let post = posts[i];

        let accepted = countAccepted(post.id);

        let date = new Date(post.date + "T00:00:00");

        if (date >= today) {

            if (accepted < post.capacity) {

                shortages++;

                let color = "low";

                let percentage = accepted / post.capacity * 100;

                if (percentage >= 75) {

                    color = "medium";

                }

                attention.innerHTML += `

                    <div class="alert-card">

                        <h3>${safeText(post.name)}</h3>

                        <p>${accepted} / ${post.capacity} volunteers</p>

                        <progress class="${color}"
                            value="${accepted}"
                            max="${post.capacity}">
                        </progress>

                    </div>
                `;
            }
        }
    }


    if (shortages === 0) {

        attention.innerHTML += `
            <p>No upcoming staffing shortages.</p>
        `;
    }


    let pending = 0;

    for (let i = 0; i < applications.length; i++) {

        if (applications[i].status === "Pending") {

            pending++;

        }
    }


    attention.innerHTML += `

        <hr>

        <h3>Pending Applications</h3>

        <p>${pending} applications need review.</p>

        <a class="btn" href="../Management/management.html">
            Manage Applications
        </a>

    `;
}


// SECTION 10: Report dropdown

function loadReportEvents() {

    let select = document.getElementById("reportEvent");

    select.innerHTML = `
        <option value="all">
            All Opportunities
        </option>
    `;

    for (let i = 0; i < posts.length; i++) {

        let option = document.createElement("option");

        option.value = posts[i].id;

        option.textContent = posts[i].name;

        select.appendChild(option);

    }
}


// SECTION 11: Community Impact Report

function displayReport() {

    let period = document.getElementById("reportPeriod").value;

    let selectedEvent = document.getElementById("reportEvent").value;

    let chart = document.getElementById("reportChart");

    chart.innerHTML = "";

    let today = new Date();

    let total = 0;

    let results = [];


    // Check each opportunity

    for (let i = 0; i < posts.length; i++) {

        let post = posts[i];

        let date = new Date(post.date + "T00:00:00");

        let include = true;


        // Check selected opportunity

        if (selectedEvent !== "all") {

            if (String(post.id) !== selectedEvent) {

                include = false;

            }
        }


        // Check selected month

        if (period === "month") {

            if (date.getMonth() !== today.getMonth()) {

                include = false;

            }

            if (date.getFullYear() !== today.getFullYear()) {

                include = false;

            }
        }


        // Check selected year

        if (period === "year") {

            if (date.getFullYear() !== today.getFullYear()) {

                include = false;

            }
        }


        // Calculate service hours

        if (include === true) {

            let hours = 0;

            for (let j = 0; j < attendance.length; j++) {

                if (attendance[j].postId === post.id) {

                    if (attendance[j].present === true) {

                        hours += Number(attendance[j].hours);
                    }
                }
            }
            results.push({
                name: post.name,
                hours: hours
            });
            total += hours;
        }
    }

    // Find the largest number of hours

    let maximum = 1;

    for (let i = 0; i < results.length; i++) {

        if (results[i].hours > maximum) {

            maximum = results[i].hours;

        }
    }


    // Create the report bars

    for (let i = 0; i < results.length; i++) {

        let width = results[i].hours / maximum * 100;

        chart.innerHTML += `

            <div class="chart-row">

                <p>
                    ${safeText(results[i].name)}
                    (${results[i].hours} hrs)
                </p>

                <div class="bar-track">

                    <div class="bar"
                        style="width: ${width}%;
                        height: 30px; padding: 0;">
                    </div>

                </div>

            </div>
        `;
    }


    if (results.length === 0) {

        chart.textContent = "No matching opportunities.";

    }


    document.getElementById("reportTotal").textContent =
        `Total Service Hours: ${total}`;
}


// SECTION 12: Report controls

document.getElementById("reportPeriod").onchange = displayReport;

document.getElementById("reportEvent").onchange = displayReport;


function printReport() {

    window.print();

}

document.getElementById("printReport").onclick = printReport;


// SECTION 13: Run all dashboard functions

updateStats();

displayCalendar();

displayAttention();

loadReportEvents();

displayReport();

