// SECTION 1: Load saved information

let posts = JSON.parse(localStorage.getItem("posts")) || [];

let applications = JSON.parse(localStorage.getItem("applications")) || [];

// Retrieves the currently logged-in volunteer.

let currentUser = JSON.parse(sessionStorage.getItem("sprowtly-user"));

let selectedPostId = null;


// SECTION 2: Safely display text

function safeText(value) {

    let span = document.createElement("span");

    span.textContent = value;

    return span.innerHTML;
}


// SECTION 3: Choose category icons

function getCategoryIcon(category) {

    if (category === "Environment") {
        return "🌿";
    }

    if (category === "Community") {
        return "🤝";
    }

    if (category === "Animals") {
        return "🐾";
    }

    if (category === "Education") {
        return "📚";
    }

    return "🌱";
}


// SECTION 4: Find an opportunity

function findPost(id) {

    for (let i = 0; i < posts.length; i++) {

        if (posts[i].id === id) {

            return posts[i];
        }
    }

    return null;
}


// SECTION 5: Count accepted volunteers

function countAccepted(postId) {

    let accepted = 0;

    for (let i = 0; i < applications.length; i++) {

        if (applications[i].postId === postId &&
            applications[i].status === "Accepted") {

            accepted++;
        }
    }

    return accepted;
}


// SECTION 6: Check for existing applications

function hasApplied(postId) {

    if (currentUser === null) {

        return false;
    }

    for (let i = 0; i < applications.length; i++) {

        if (applications[i].postId === postId &&
            applications[i].volunteerId === currentUser.id) {

            return true;
        }
    }

    return false;
}


// SECTION 7: Check opportunity date

function isUpcoming(post) {

    let today = new Date();

    today.setHours(0, 0, 0, 0);

    let eventDate = new Date(post.date + "T00:00:00");

    return eventDate >= today;
}


// SECTION 8: Display and filter opportunities

function displayPosts() {

    let search = document.getElementById("search")
        .value.toLowerCase().trim();

    let category = document.getElementById("category").value;

    let availability =
        document.getElementById("availability").value;

    let list = document.getElementById("postList");

    list.innerHTML = "";

    let resultCount = 0;


    // Loop through all opportunities

    for (let i = 0; i < posts.length; i++) {

        let post = posts[i];

        let accepted = countAccepted(post.id);

        let spots = Math.max(post.capacity - accepted, 0);

        let showPost = true;

        let searchText =

            post.name + " " +

            post.category + " " +

            post.location + " " +

            post.description;


        // Search filter

        if (!searchText.toLowerCase().includes(search)) {

            showPost = false;
        }


        // Category filter

        if (category !== "all" &&
            post.category !== category) {

            showPost = false;
        }


        // Availability filter

        if (availability === "open" && spots === 0) {

            showPost = false;
        }


        // Hide past opportunities

        if (!isUpcoming(post)) {

            showPost = false;
        }


        // Create matching opportunity cards

        if (showPost === true) {

            resultCount++;

            let icon = getCategoryIcon(post.category);

            let statusClass = "available";

            let statusText = `${spots} spots available`;

            let buttonText = "View Opportunity";

            if (spots === 0) {

                statusClass = "full";

                statusText = "Opportunity Full";
            }

            if (hasApplied(post.id)) {

                buttonText = "View Application";
            }

            list.innerHTML += `

                <div class="post-card">

                    <div class="post-image">

                        ${icon}

                    </div>

                    <div class="post-content">

                        <span class="category">

                            ${safeText(post.category)}

                        </span>

                        <h3>${safeText(post.name)}</h3>

                        <p>Date: ${safeText(post.date)}</p>

                        <p>Time: ${safeText(post.time)}</p>

                        <p>Location: ${safeText(post.location)}</p>

                        <p>${safeText(post.description)}</p>

                        <div class="capacity">

                            <progress
                                value="${accepted}"
                                max="${Number(post.capacity)}">
                            </progress>

                            <p class="${statusClass}">

                                ${statusText}

                            </p>

                        </div>

                        <button onclick="openDetails(${Number(post.id)})">

                            ${buttonText}

                        </button>

                    </div>

                </div>

            `;
        }
    }


    // Update number of results

    document.getElementById("resultCount").textContent =

        `${resultCount} opportunities found`;


    // Display message if there are no results

    if (resultCount === 0) {

        list.innerHTML = `

            <div class="empty-message">

                <h3>No opportunities found</h3>

                <p>Try changing your search or filters.</p>

            </div>

        `;
    }
}


// SECTION 9: Open opportunity details

function openDetails(id) {

    let post = findPost(id);

    if (post === null) {

        return;
    }

    selectedPostId = id;

    let accepted = countAccepted(id);

    let spots = Math.max(post.capacity - accepted, 0);

    document.getElementById("detailName").textContent =
        post.name;

    document.getElementById("detailCategory").textContent =
        `Category: ${post.category}`;

    document.getElementById("detailDate").textContent =
        `Date: ${post.date}`;

    document.getElementById("detailTime").textContent =
        `Time: ${post.time}`;

    document.getElementById("detailLocation").textContent =
        `Location: ${post.location}`;

    document.getElementById("detailCapacity").textContent =
        `${spots} of ${post.capacity} spots available`;

    document.getElementById("detailDescription").textContent =
        post.description;

    document.getElementById("applicationMessage").textContent =
        "";

    let applyButton = document.getElementById("applyButton");

    applyButton.disabled = false;

    applyButton.textContent = "Apply Now";


    // Check if volunteer already applied

    if (hasApplied(id)) {

        applyButton.disabled = true;

        applyButton.textContent = "Already Applied";

        for (let i = 0; i < applications.length; i++) {

            if (applications[i].postId === id &&
                applications[i].volunteerId === currentUser.id) {

                document.getElementById("applicationMessage")
                    .textContent =

                    `Application Status: ${applications[i].status}`;

                break;
            }
        }
    }

    else if (spots === 0) {

        applyButton.disabled = true;

        applyButton.textContent = "Opportunity Full";
    }

    document.getElementById("detailsPopup").hidden = false;
}


// SECTION 10: Close opportunity details

function closeDetails() {

    document.getElementById("detailsPopup").hidden = true;

    selectedPostId = null;
}


// SECTION 11: Submit an application

function applyForOpportunity() {

    let message = document.getElementById("applicationMessage");


    // Make sure the volunteer is logged in

    if (currentUser === null || currentUser.id == null) {

        message.textContent = "Please log in before applying.";

        return;
    }


    // Reload saved applications and posts

    applications =
        JSON.parse(localStorage.getItem("applications")) || [];

    posts =
        JSON.parse(localStorage.getItem("posts")) || [];


    // Find selected opportunity

    let post = findPost(selectedPostId);

    if (post === null) {

        message.textContent = "This opportunity is unavailable.";

        return;
    }


    // Prevent duplicate applications

    if (hasApplied(selectedPostId)) {

        message.textContent = "You have already applied.";

        return;
    }


    // Check if the opportunity is still upcoming

    if (!isUpcoming(post)) {

        message.textContent = "This opportunity has already passed.";

        return;
    }


    // Check if there are available spots

    let accepted = countAccepted(selectedPostId);

    if (accepted >= post.capacity) {

        message.textContent = "This opportunity is full.";

        return;
    }


    // Create the application

    let newApplication = {

        id: Date.now(),

        volunteerId: currentUser.id,

        name: currentUser.name,

        postId: selectedPostId,

        status: "Pending"

    };


    // Save the application

    applications.push(newApplication);

    localStorage.setItem(

        "applications",

        JSON.stringify(applications)

    );


    // Update the page

    message.textContent =

        "Application submitted! Check My Activity for updates.";

    document.getElementById("applyButton").disabled = true;

    document.getElementById("applyButton").textContent =
        "Application Submitted";

    displayPosts();
}


// SECTION 12: Connect the Apply button

document.getElementById("applyButton").onclick =
    applyForOpportunity;


// SECTION 13: Display opportunities when page loads

displayPosts();