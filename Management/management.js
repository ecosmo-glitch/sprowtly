
 // SECTION 1: Load saved information

let posts = JSON.parse(localStorage.getItem("posts")) || [];
let applications = JSON.parse(localStorage.getItem("applications")) || [];
let volunteers = JSON.parse(localStorage.getItem("volunteers")) || [];
let attendance = JSON.parse(localStorage.getItem("attendance")) || [];

let editingId = null;


// SECTION 2: Save information

function saveData() {

    localStorage.setItem("posts", JSON.stringify(posts));

    localStorage.setItem("applications", JSON.stringify(applications));

    localStorage.setItem("volunteers", JSON.stringify(volunteers));

    localStorage.setItem("attendance", JSON.stringify(attendance));

}


// SECTION 3: Switch between tabs

function showTab(tabName) {

    let tabs = document.querySelectorAll(".tab-content");

    for (let i = 0; i < tabs.length; i++) {

        tabs[i].hidden = true;

    }

    document.getElementById(tabName).hidden = false;

}


// SECTION 4: Safely display text

function safeText(value) {

    let element = document.createElement("span");

    element.textContent = value;

    return element.innerHTML;

}


// SECTION 5: Open and close the post form

function toggleForm() {

    let form = document.getElementById("postForm");

    if (form.hidden === true) {

        form.reset();

        editingId = null;

        form.hidden = false;

    } else {

        form.hidden = true;

        editingId = null;

    }
}


// SECTION 6: Create or save a post

function savePost(event) {

    event.preventDefault();

    let name = document.getElementById("eventName").value.trim();

    let category = document.getElementById("category").value;

    let date = document.getElementById("eventDate").value;

    let time = document.getElementById("eventTime").value;

    let location = document.getElementById("location").value.trim();

    let capacity = Number(document.getElementById("capacity").value);

    let description = document.getElementById("description").value.trim();


    // Check that information is valid

    if (name === "" || location === "" || description === "") {

        alert("Please complete all fields.");

        return;

    }

    if (date === "" || time === "") {

        alert("Please enter a date and time.");

        return;

    }

    if (capacity < 1 || Number.isInteger(capacity) === false) {

        alert("Capacity must be a positive whole number.");

        return;

    }


    // Check existing accepted volunteers

    let accepted = 0;

    for (let i = 0; i < applications.length; i++) {

        if (applications[i].postId === editingId &&
            applications[i].status === "Accepted") {

            accepted++;

        }
    }

    if (capacity < accepted) {

        alert("Capacity cannot be lower than the number of accepted volunteers.");

        return;

    }


    // Assign an ID to the post

    let postId = Date.now();

    if (editingId !== null) {

        postId = editingId;

    }


    // Create the post object

    let post = {

        id: postId,
        name: name,
        category: category,
        date: date,
        time: time,
        location: location,
        capacity: capacity,
        description: description

    };


    // Save a new post or update an existing post

    if (editingId === null) {

        posts.push(post);

    } else {

        for (let i = 0; i < posts.length; i++) {

            if (posts[i].id === editingId) {

                posts[i] = post;

            }
        }
    }

    saveData();

    document.getElementById("postForm").reset();

    document.getElementById("postForm").hidden = true;

    editingId = null;

    refreshPage();

}

document.getElementById("postForm").onsubmit = savePost;


// SECTION 7: Display opportunity posts

function displayPosts() {

    let postList = document.getElementById("postList");

    postList.innerHTML = "";

    for (let i = 0; i < posts.length; i++) {

        let post = posts[i];

        postList.innerHTML += `

            <tr>

                <td>${safeText(post.name)}</td>

                <td>${safeText(post.date)}</td>

                <td>${post.capacity}</td>

                <td>

                    <button onclick="editPost(${post.id})">
                        Edit
                    </button>

                    <button class="delete"
                        onclick="deletePost(${post.id})">
                        Delete
                    </button>

                </td>

            </tr>

        `;
    }

    if (posts.length === 0) {

        postList.innerHTML = `
            <tr>
                <td colspan="4">No opportunities yet.</td>
            </tr>
        `;

    }
}


// SECTION 8: Edit a post

function editPost(id) {

    for (let i = 0; i < posts.length; i++) {

        if (posts[i].id === id) {

            let post = posts[i];

            editingId = id;

            document.getElementById("eventName").value = post.name;

            document.getElementById("category").value = post.category;

            document.getElementById("eventDate").value = post.date;

            document.getElementById("eventTime").value = post.time;

            document.getElementById("location").value = post.location;

            document.getElementById("capacity").value = post.capacity;

            document.getElementById("description").value = post.description;

            document.getElementById("postForm").hidden = false;

        }
    }
}


// SECTION 9: Delete a post

function deletePost(id) {

    // Protect existing application records

    for (let i = 0; i < applications.length; i++) {

        if (applications[i].postId === id) {

            alert("This opportunity has applications and cannot be deleted.");

            return;

        }
    }


    // Protect attendance records

    for (let i = 0; i < attendance.length; i++) {

        if (attendance[i].postId === id) {

            alert("This opportunity has attendance records and cannot be deleted.");

            return;

        }
    }


    let answer = confirm("Are you sure you want to delete this opportunity?");

    if (answer === true) {

        for (let i = 0; i < posts.length; i++) {

            if (posts[i].id === id) {

                posts.splice(i, 1);

                break;

            }
        }

        if (editingId === id) {

            editingId = null;

            document.getElementById("postForm").reset();

            document.getElementById("postForm").hidden = true;

        }

        saveData();

        refreshPage();

    }
}


// SECTION 10: Display applications

function displayApplications() {

    let applicationList = document.getElementById("applicationList");

    applicationList.innerHTML = "";

    for (let i = 0; i < applications.length; i++) {

        let app = applications[i];

        let eventName = "Unknown Opportunity";

        for (let j = 0; j < posts.length; j++) {

            if (posts[j].id === app.postId) {

                eventName = posts[j].name;

            }
        }

        let buttons = "Reviewed";

        if (app.status === "Pending") {

            buttons = `

                <button onclick="updateApplication(${app.id}, 'Accepted')">
                    Accept
                </button>

                <button class="decline"
                    onclick="updateApplication(${app.id}, 'Declined')">
                    Decline
                </button>

            `;
        }

        applicationList.innerHTML += `

            <tr>

                <td>${safeText(app.name)}</td>

                <td>${safeText(eventName)}</td>

                <td>${safeText(app.status)}</td>

                <td>${buttons}</td>

            </tr>

        `;
    }

    if (applications.length === 0) {

        applicationList.innerHTML = `
            <tr>
                <td colspan="4">No applications yet.</td>
            </tr>
        `;

    }
}


// SECTION 11: Accept or decline applications

function updateApplication(id, status) {

    for (let i = 0; i < applications.length; i++) {

        let app = applications[i];

        if (app.id === id) {

            if (app.status !== "Pending") {

                return;

            }

            if (status === "Accepted") {

                let capacity = 0;

                let accepted = 0;


                // Find the opportunity capacity

                for (let j = 0; j < posts.length; j++) {

                    if (posts[j].id === app.postId) {

                        capacity = posts[j].capacity;

                    }
                }


                // Count accepted volunteers

                for (let j = 0; j < applications.length; j++) {

                    if (applications[j].postId === app.postId &&
                        applications[j].status === "Accepted") {

                        accepted++;

                    }
                }


                // Prevent overbooking

                if (accepted >= capacity) {

                    alert("This opportunity is full or unavailable.");

                    return;

                }
            }

            app.status = status;

            saveData();

            refreshPage();

            return;

        }
    }
}


// SECTION 12: Display and search volunteers

function displayVolunteers() {

    let volunteerList = document.getElementById("volunteerList");

    let search = document.getElementById("volunteerSearch").value.toLowerCase();

    volunteerList.innerHTML = "";

    let matches = 0;

    for (let i = 0; i < volunteers.length; i++) {

        let volunteer = volunteers[i];

        let name = volunteer.name.toLowerCase();

        let skills = volunteer.skills || "";

        if (name.includes(search) ||
            skills.toLowerCase().includes(search)) {

            matches++;

            volunteerList.innerHTML += `

                <div class="card">

                    <h3>${safeText(volunteer.name)}</h3>

                    <p>Email: ${safeText(volunteer.email)}</p>

                    <p>Skills: ${safeText(skills)}</p>

                </div>

            `;
        }
    }

    if (matches === 0) {

        volunteerList.innerHTML = `
            <p>No matching volunteers found.</p>
        `;

    }
}


// SECTION 13: Display the schedule

function displaySchedule() {

    let scheduleList = document.getElementById("scheduleList");

    let selectedDate = document.getElementById("scheduleDate").value;

    scheduleList.innerHTML = "";

    let matches = 0;

    for (let i = 0; i < posts.length; i++) {

        let post = posts[i];

        if (selectedDate === "" ||
            selectedDate === post.date) {

            matches++;

            scheduleList.innerHTML += `

                <div class="card">

                    <h3>${safeText(post.name)}</h3>

                    <p>Date: ${safeText(post.date)}</p>

                    <p>Time: ${safeText(post.time)}</p>

                    <p>Location: ${safeText(post.location)}</p>

                </div>

            `;
        }
    }

    if (matches === 0) {

        scheduleList.innerHTML = `
            <p>No scheduled opportunities found.</p>
        `;

    }
}


// SECTION 14: Clear the schedule filter

function clearScheduleFilter() {

    document.getElementById("scheduleDate").value = "";

    displaySchedule();

}


// SECTION 15: Attendance opportunity dropdown

function loadAttendanceEvents() {

    let select = document.getElementById("attendanceEvent");

    let previousSelection = select.value;

    select.innerHTML = `
        <option value="">Select an Opportunity</option>
    `;

    for (let i = 0; i < posts.length; i++) {

        let option = document.createElement("option");

        option.value = posts[i].id;

        option.textContent = posts[i].name;

        select.appendChild(option);

    }

    select.value = previousSelection;

    displayAttendance();

}


// SECTION 16: Display attendance

function displayAttendance() {

    let eventId = Number(document.getElementById("attendanceEvent").value);

    let attendanceList = document.getElementById("attendanceList");

    attendanceList.innerHTML = "";

    document.getElementById("attendanceMessage").textContent = "";

    let matches = 0;

    for (let i = 0; i < applications.length; i++) {

        let app = applications[i];

        if (app.postId === eventId &&
            app.status === "Accepted") {

            matches++;

            let checked = "";

            let hours = 0;


            // Retrieve previously saved attendance

            for (let j = 0; j < attendance.length; j++) {

                if (attendance[j].applicationId === app.id) {

                    hours = attendance[j].hours;

                    if (attendance[j].present === true) {

                        checked = "checked";

                    }
                }
            }

            attendanceList.innerHTML += `

                <tr>

                    <td>${safeText(app.name)}</td>

                    <td>

                        <input type="checkbox"
                            id="present${app.id}"
                            ${checked}>

                    </td>

                    <td>

                        <input type="number"
                            id="hours${app.id}"
                            min="0"
                            max="24"
                            step="0.5"
                            value="${hours}">

                    </td>

                </tr>

            `;
        }
    }

    if (matches === 0) {

        attendanceList.innerHTML = `
            <tr>
                <td colspan="3">
                    No accepted volunteers for this opportunity.
                </td>
            </tr>
        `;

    }
}


// SECTION 17: Save attendance and service hours

function saveAttendance() {

    let eventId = Number(document.getElementById("attendanceEvent").value);

    if (eventId === 0) {

        alert("Please select an opportunity.");

        return;

    }

    let newRecords = [];

    for (let i = 0; i < applications.length; i++) {

        let app = applications[i];

        if (app.postId === eventId &&
            app.status === "Accepted") {

            let present = document.getElementById(`present${app.id}`).checked;

            let hours = Number(document.getElementById(`hours${app.id}`).value);


            // Validate service hours

            if (present === false) {

                hours = 0;

            }

            if (Number.isFinite(hours) === false ||
                hours < 0 || hours > 24) {

                alert("Please enter valid service hours between 0 and 24.");

                return;

            }

            if (present === true && hours === 0) {

                alert("Present volunteers must have service hours.");

                return;

            }


            // Create an attendance record

            let record = {

                applicationId: app.id,
                volunteerId: app.volunteerId,
                postId: eventId,
                present: present,
                hours: hours

            };

            newRecords.push(record);

        }
    }

    if (newRecords.length === 0) {

        alert("There are no accepted volunteers to record.");

        return;

    }


    // Remove old records for this opportunity

    for (let i = attendance.length - 1; i >= 0; i--) {

        if (attendance[i].postId === eventId) {

            attendance.splice(i, 1);

        }
    }


    // Add the updated records

    for (let i = 0; i < newRecords.length; i++) {

        attendance.push(newRecords[i]);

    }

    saveData();

    document.getElementById("attendanceMessage").textContent =
        "Attendance saved successfully!";

}


// SECTION 18: Refresh the Management Center

function refreshPage() {

    displayPosts();

    displayApplications();

    displayVolunteers();

    displaySchedule();

    loadAttendanceEvents();

}


// SECTION 19: Start the program

refreshPage();
