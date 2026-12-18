
// 1. Load saved information

// Retrieves information from localStorage.
// Empty arrays are used when no information has been saved.

let posts = JSON.parse(localStorage.getItem("posts")) || [];
let applications = JSON.parse(localStorage.getItem("applications")) || [];
let volunteers = JSON.parse(localStorage.getItem("volunteers")) || [];
let attendance = JSON.parse(localStorage.getItem("attendance")) || [];


// 2. Post editing and image variables

// Stores the ID of the post currently being edited.

let editingId = null;

// Stores the uploaded image as text.

let selectedImage = "";

// Prevents saving while an image is still loading.

let imageLoading = false;


// 3. Save information

// Converts the arrays into JSON so the browser
// can store them in localStorage.

function saveData() {

    try {

        localStorage.setItem("posts", JSON.stringify(posts));
        localStorage.setItem("applications", JSON.stringify(applications));
        localStorage.setItem("volunteers", JSON.stringify(volunteers));
        localStorage.setItem("attendance", JSON.stringify(attendance));

        return true;

    } catch (error) {

        alert("Unable to save information. Browser storage may be full.");

        return false;

    }

}


// 4. Switch between management tabs

// Hides every section before displaying
// the section selected by the user.

function showTab(tabName) {

    let sections = document.querySelectorAll(".tab-content");

    for (let i = 0; i < sections.length; i++) {

        sections[i].hidden = true;

    }

    document.getElementById(tabName).hidden = false;

}


// 5. Safely display user-entered text

// Prevents user-entered HTML from being interpreted
// as actual website code.

function safeText(value) {

    let element = document.createElement("span");

    element.textContent = value;

    return element.innerHTML;

}


// 6. Reset the uploaded image

// Clears the previous image and its preview
// when creating or finishing a post.

function resetImage() {

    selectedImage = "";

    document.getElementById("postImage").value = "";

    document.getElementById("imagePreview").hidden = true;

    document.getElementById("imagePreview").removeAttribute("src");

    document.getElementById("imageMessage").textContent = "";

}


// 7. Open and close the Create Post form

function toggleForm() {

    // Prevents resetting the form during an image upload.

    if (imageLoading) {

        alert("Please wait for your image to finish loading.");

        return;

    }

    let form = document.getElementById("postForm");

    if (form.hidden === true) {

        form.reset();

        resetImage();

        editingId = null;

        form.hidden = false;

    } else {

        form.hidden = true;

        editingId = null;

        resetImage();

    }

}


// 8. Upload and preview an image

// Validates the selected image before converting it
// into a format that can be saved in localStorage.

function previewImage() {

    let imageInput = document.getElementById("postImage");

    let preview = document.getElementById("imagePreview");

    let message = document.getElementById("imageMessage");

    let file = imageInput.files[0];

    message.textContent = "";

    // Stops if the user did not select a file.

    if (!file) {

        return;

    }

    // Only accepts supported image formats.

    if (file.type !== "image/jpeg" &&
        file.type !== "image/png" &&
        file.type !== "image/webp") {

        message.textContent = "Please select a JPG, PNG or WebP image.";

        imageInput.value = "";

        return;

    }

    // Limits images to 500 KB to conserve browser storage.

    if (file.size > 500 * 1024) {

        message.textContent = "Your image must be 500 KB or smaller.";

        imageInput.value = "";

        return;

    }

    // FileReader converts the selected image into text.

    let reader = new FileReader();

    imageLoading = true;

    imageInput.disabled = true;

    // Runs when the browser finishes reading the file.

    reader.onload = function () {

        // Checks whether the selected file is a readable image.

        let testImage = new Image();

        testImage.onload = function () {

            selectedImage = reader.result;

            preview.src = selectedImage;

            preview.hidden = false;

            imageLoading = false;

            imageInput.disabled = false;

        };

        testImage.onerror = function () {

            message.textContent = "This file is not a readable image.";

            imageLoading = false;

            imageInput.disabled = false;

            imageInput.value = "";

        };

        testImage.src = reader.result;

    };

    // Handles errors that occur while reading the file.

    reader.onerror = function () {

        message.textContent = "Unable to read this image.";

        imageLoading = false;

        imageInput.disabled = false;

        imageInput.value = "";

    };

    reader.readAsDataURL(file);

}


// 9. Create or update an opportunity

function savePost(event) {

    // Prevents the form from refreshing the page.

    event.preventDefault();

    if (imageLoading) {

        alert("Please wait for your image to finish loading.");

        return;

    }

    // Retrieves the information entered into the form.

    let name = document.getElementById("eventName").value.trim();

    let category = document.getElementById("category").value;

    let date = document.getElementById("eventDate").value;

    let time = document.getElementById("eventTime").value;

    let location = document.getElementById("location").value.trim();

    let capacity = Number(document.getElementById("capacity").value);

    let description = document.getElementById("description").value.trim();

    // Checks that all required information was entered.

    if (name === "" || location === "" ||
        description === "" || date === "" || time === "") {

        alert("Please complete all required fields.");

        return;

    }

    // Capacity must be a positive whole number.

    if (!Number.isInteger(capacity) || capacity < 1) {

        alert("Capacity must be a positive whole number.");

        return;

    }

    // Prevents capacity from being reduced below
    // the number of accepted volunteers.

    let acceptedCount = 0;

    for (let i = 0; i < applications.length; i++) {

        if (applications[i].postId === editingId &&
            applications[i].status === "Accepted") {

            acceptedCount++;

        }

    }

    if (capacity < acceptedCount) {

        alert("Capacity cannot be lower than the number of accepted volunteers.");

        return;

    }

    // Creates an ID for new posts.
    // Existing posts keep their original ID.

    let postId = Date.now();

    if (editingId !== null) {

        postId = editingId;

    }

    // Stores all opportunity information in one object.

    let post = {

        id: postId,
        name: name,
        category: category,
        date: date,
        time: time,
        location: location,
        capacity: capacity,
        description: description,
        image: selectedImage

    };

    // Keeps a backup in case saving fails.

    let previousPosts = posts.slice();

    // Adds a new post or replaces an existing post.

    if (editingId === null) {

        posts.push(post);

    } else {

        for (let i = 0; i < posts.length; i++) {

            if (posts[i].id === editingId) {

                posts[i] = post;

                break;

            }

        }

    }

    // Restores the previous information if storage is full.

    if (saveData() === false) {

        posts = previousPosts;

        return;

    }

    // Resets the form after successfully saving.

    document.getElementById("postForm").reset();

    document.getElementById("postForm").hidden = true;

    editingId = null;

    resetImage();

    refreshPage();

}

// Runs savePost when the form is submitted.

document.getElementById("postForm").onsubmit = savePost;


// 10. Display all opportunity posts

function displayPosts() {

    let postList = document.getElementById("postList");

    postList.innerHTML = "";

    for (let i = 0; i < posts.length; i++) {

        let post = posts[i];

        // Displays the uploaded image or a plant emoji
        // if the opportunity does not have an image.

        let postImage = "🌱";

        if (post.image &&
            /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(post.image)) {

            postImage = `<img src="${post.image}" alt="Opportunity photo">`;

        }

        postList.innerHTML += `

            <tr>

                <td>
                    <div class="post-info">
                        
                        <div class="post-tumbnail">
                            ${postImage}
                        </div>

                        <span>${safeText(post.name)}</span>
                        
                    </div>
                </td>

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

    // Displays a helpful message when no posts exist.

    if (posts.length === 0) {

        postList.innerHTML = `

            <tr>
                <td colspan="4">
                    No opportunities have been created yet.
                </td>
            </tr>

        `;

    }

}


// 11. Edit an existing opportunity

function editPost(id) {

    if (imageLoading) {

        alert("Please wait for your image to finish loading.");

        return;

    }

    for (let i = 0; i < posts.length; i++) {

        if (posts[i].id === id) {

            let post = posts[i];

            editingId = id;

            // Fills the form with the existing information.

            document.getElementById("eventName").value = post.name;

            document.getElementById("category").value = post.category;

            document.getElementById("eventDate").value = post.date;

            document.getElementById("eventTime").value = post.time;

            document.getElementById("location").value = post.location;

            document.getElementById("capacity").value = post.capacity;

            document.getElementById("description").value = post.description;

            // Restores the previously uploaded image.

            resetImage();

            selectedImage = post.image || "";

            let preview = document.getElementById("imagePreview");

            if (selectedImage !== "") {

                preview.src = selectedImage;

                preview.hidden = false;

            }

            document.getElementById("postForm").hidden = false;

            break;

        }

    }

}


// 12. Delete an opportunity

function deletePost(id) {

    if (imageLoading) {

        alert("Please wait for your image to finish loading.");

        return;

    }

    // Protects opportunities that have applications.

    for (let i = 0; i < applications.length; i++) {

        if (applications[i].postId === id) {

            alert("This opportunity cannot be deleted because it has applications.");

            return;

        }

    }

    // Protects existing attendance records.

    for (let i = 0; i < attendance.length; i++) {

        if (attendance[i].postId === id) {

            alert("This opportunity has attendance records and cannot be deleted.");

            return;

        }

    }

    // Asks the user to confirm before deleting.

    if (!confirm("Are you sure you want to delete this opportunity?")) {

        return;

    }

    let previousPosts = posts.slice();

    for (let i = 0; i < posts.length; i++) {

        if (posts[i].id === id) {

            posts.splice(i, 1);

            break;

        }

    }

    if (saveData() === false) {

        posts = previousPosts;

        return;

    }

    if (editingId === id) {

        editingId = null;

        document.getElementById("postForm").reset();

        document.getElementById("postForm").hidden = true;

        resetImage();

    }

    refreshPage();

}


// 13. Display volunteer applications

function displayApplications() {

    let applicationList = document.getElementById("applicationList");

    applicationList.innerHTML = "";

    for (let i = 0; i < applications.length; i++) {

        let app = applications[i];

        let postName = "Unknown Opportunity";

        // Finds the opportunity connected to the application.

        for (let j = 0; j < posts.length; j++) {

            if (posts[j].id === app.postId) {

                postName = posts[j].name;

                break;

            }

        }

        let actions = "Reviewed";

        // Only pending applications can be reviewed.

        if (app.status === "Pending") {

            actions = `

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

                <td>${safeText(postName)}</td>

                <td>${safeText(app.status)}</td>

                <td>${actions}</td>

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


// 14. Accept or decline an application

function updateApplication(id, status) {

    if (status !== "Accepted" && status !== "Declined") {

        return;

    }

    for (let i = 0; i < applications.length; i++) {

        let app = applications[i];

        if (app.id === id && app.status === "Pending") {

            // Checks available capacity before accepting.

            if (status === "Accepted") {

                let capacity = 0;

                let accepted = 0;

                for (let j = 0; j < posts.length; j++) {

                    if (posts[j].id === app.postId) {

                        capacity = posts[j].capacity;

                        break;

                    }

                }

                for (let j = 0; j < applications.length; j++) {

                    if (applications[j].postId === app.postId &&
                        applications[j].status === "Accepted") {

                        accepted++;

                    }

                }

                if (accepted >= capacity) {

                    alert("This opportunity is already full.");

                    return;

                }

            }

            app.status = status;

            if (saveData() === false) {

                app.status = "Pending";

                return;

            }

            refreshPage();

            return;

        }

    }

}


// 15. Display and search volunteers

function displayVolunteers() {

    let volunteerList = document.getElementById("volunteerList");

    let search = document.getElementById("volunteerSearch").value.toLowerCase();

    volunteerList.innerHTML = "";

    let found = false;

    for (let i = 0; i < volunteers.length; i++) {

        let volunteer = volunteers[i];

        let name = volunteer.name || "";

        let skills = volunteer.skills || "";

        // Compares the search with names and skills.

        let searchableText = (name + " " + skills).toLowerCase();

        if (searchableText.includes(search)) {

            found = true;

            volunteerList.innerHTML += `

                <div class="card">

                    <h3>${safeText(name)}</h3>

                    <p>${safeText(volunteer.email || "")}</p>

                    <p>Skills: ${safeText(skills)}</p>

                </div>

            `;

        }

    }

    if (found === false) {

        volunteerList.innerHTML = "<p>No volunteers found.</p>";

    }

}


// 16. Display the opportunity schedule

function displaySchedule() {

    let scheduleList = document.getElementById("scheduleList");

    let selectedDate = document.getElementById("scheduleDate").value;

    scheduleList.innerHTML = "";

    let found = false;

    for (let i = 0; i < posts.length; i++) {

        let post = posts[i];

        // Displays all opportunities or only those
        // matching the selected date.

        if (selectedDate === "" || post.date === selectedDate) {

            found = true;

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

    if (found === false) {

        scheduleList.innerHTML = "<p>No scheduled opportunities found.</p>";

    }

}


// 17. Clear the schedule filter

function clearScheduleFilter() {

    document.getElementById("scheduleDate").value = "";

    displaySchedule();

}


// 18. Load opportunities into the attendance menu

function loadAttendanceEvents() {

    let eventMenu = document.getElementById("attendanceEvent");

    let previousSelection = eventMenu.value;

    eventMenu.innerHTML = '<option value="">Select an opportunity</option>';

    for (let i = 0; i < posts.length; i++) {

        let option = document.createElement("option");

        option.value = posts[i].id;

        option.textContent = posts[i].name;

        eventMenu.appendChild(option);

    }

    eventMenu.value = previousSelection;

    displayAttendance();

}


// 19. Display attendance records

function displayAttendance() {

    let eventId = Number(document.getElementById("attendanceEvent").value);

    let attendanceList = document.getElementById("attendanceList");

    attendanceList.innerHTML = "";

    document.getElementById("attendanceMessage").textContent = "";

    let found = false;

    for (let i = 0; i < applications.length; i++) {

        let app = applications[i];

        // Only accepted volunteers appear in attendance.

        if (app.postId === eventId && app.status === "Accepted") {

            found = true;

            let checked = "";

            let hours = 0;

            // Restores previously saved attendance information.

            for (let j = 0; j < attendance.length; j++) {

                if (attendance[j].applicationId === app.id) {

                    if (attendance[j].present === true) {

                        checked = "checked";

                    }

                    hours = attendance[j].hours;

                    break;

                }

            }

            attendanceList.innerHTML += `

                <tr>

                    <td>${safeText(app.name)}</td>

                    <td>

                        <input type="checkbox"
                               id="present${app.id}"
                               aria-label="Present: ${safeText(app.name).replace(/"/g, "&quot;")}"
                               ${checked}>

                    </td>

                    <td>

                        <input type="number"
                               id="hours${app.id}"
                               min="0"
                               max="24"
                               step="0.5"
                               aria-label="Service hours"
                               value="${Number(hours)}">

                    </td>

                </tr>

            `;

        }

    }

    if (found === false) {

        attendanceList.innerHTML = `

            <tr>
                <td colspan="3">
                    No accepted volunteers for this opportunity.
                </td>
            </tr>

        `;

    }

}


// 20. Save attendance and verified service hours

function saveAttendance() {

    let eventId = Number(document.getElementById("attendanceEvent").value);

    let message = document.getElementById("attendanceMessage");

    message.textContent = "";

    if (eventId === 0) {

        message.textContent = "Please select an opportunity.";

        return;

    }

    let newRecords = [];

    for (let i = 0; i < applications.length; i++) {

        let app = applications[i];

        if (app.postId === eventId && app.status === "Accepted") {

            let present = document.getElementById(`present${app.id}`).checked;

            let hours = Number(document.getElementById(`hours${app.id}`).value);

            // Absent volunteers receive no service hours.

            if (present === false) {

                hours = 0;

            }

            // Validates the number of service hours.

            if (!Number.isFinite(hours) || hours < 0 || hours > 24) {

                message.textContent = "Service hours must be between 0 and 24.";

                return;

            }

            if (present === true && hours <= 0) {

                message.textContent = "Present volunteers must receive service hours.";

                return;

            }

            // Creates an attendance record connected
            // to the volunteer and opportunity.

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

        message.textContent = "No attendance records to save.";

        return;

    }

    let previousAttendance = attendance.slice();

    // Removes old attendance records for this opportunity
    // to prevent service hours from being counted twice.

    for (let i = attendance.length - 1; i >= 0; i--) {

        if (attendance[i].postId === eventId) {

            attendance.splice(i, 1);

        }

    }

    // Adds the updated attendance records.

    for (let i = 0; i < newRecords.length; i++) {

        attendance.push(newRecords[i]);

    }

    if (saveData() === false) {

        attendance = previousAttendance;

        return;

    }

    message.textContent = "Attendance saved successfully!";

    displayAttendance();

    message.textContent = "Attendance saved successfully!";

}


// 21. Refresh the Management Center

// Updates all sections after information changes.

function refreshPage() {

    displayPosts();

    displayApplications();

    displayVolunteers();

    displaySchedule();

    loadAttendanceEvents();

}


// 22. Initialize the page

// Displays saved information when the page first opens.

refreshPage();
