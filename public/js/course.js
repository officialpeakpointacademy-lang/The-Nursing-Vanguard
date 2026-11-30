/* =========================================
   COURSE DETAIL PAGE
========================================= */

/* =========================================
   CHECK LOGIN + LOAD COURSE
========================================= */

async function loadCoursePage() {

  try {

    const response =
      await fetch("/api/auth/me");


    if (!response.ok) {

      window.location.href =
        "/login.html";

      return;

    }


    const data =
      await response.json();


    const user =
      data.user;


    if (!user) {

      window.location.href =
        "/login.html";

      return;

    }



    /* USER INFORMATION */

    const name =
      user.name || "Vanguard Member";


    const id =
      user.id || "TNV/000";


    const initial =
      name.charAt(0).toUpperCase();


    document.getElementById(
      "topUserName"
    ).textContent = name;


    document.getElementById(
      "topUserId"
    ).textContent = id;


    document.getElementById(
      "userAvatar"
    ).textContent = initial;



    /* GET COURSE FROM URL */

    const params =
      new URLSearchParams(
        window.location.search
      );


    const courseId =
      params.get("course");


    let course = null;

try {

  const courseResponse =
    await fetch(
      `/api/courses/${courseId}`
    );

  if (courseResponse.ok) {

    const courseData =
      await courseResponse.json();

    course =
      courseData.course;

  }

} catch (error) {

  console.error(
    "Unable to load course from API:",
    error
  );

}


    /* INVALID COURSE */

    if (!course) {

      document.getElementById(
        "courseTitle"
      ).textContent =
        "Course Not Found";


      document.getElementById(
        "courseDescription"
      ).textContent =
        "The course you are looking for does not exist.";


      document.getElementById(
        "courseIcon"
      ).textContent = "⚠️";


      document.getElementById(
        "courseCode"
      ).textContent = "ERROR";


      document.title =
        "Course Not Found | The Nursing Vanguard";


      return;

    }



    /* LOAD COURSE INFORMATION */

    document.getElementById(
      "courseTitle"
    ).textContent =
      course.title;


    document.getElementById(
      "courseCode"
    ).textContent =
      course.code || "Course Code Not Assigned";


    document.getElementById(
      "courseIcon"
    ).textContent =
      course.icon;


    document.getElementById(
      "courseDescription"
    ).textContent =
      course.description;


    document.getElementById(
      "pageTitle"
    ).textContent =
      course.title;

/* LOAD COURSE TOPICS */

const topicsContainer =
  document.getElementById("courseTopics");


if (topicsContainer) {

  topicsContainer.innerHTML =
    course.topics
      .map(
        (topic, index) => `
          <div class="course-topic-item">

            <span class="course-topic-number">
              ${index + 1}
            </span>

            <span class="course-topic-name">
              ${topic}
            </span>

          </div>
        `
      )
      .join("");

}

    document.title =
      `${course.title} | The Nursing Vanguard`;

  } catch (error) {

    console.error(
      "Course page error:",
      error
    );

  }

}



/* =========================================
   LOGOUT
========================================= */

document
  .getElementById("logoutBtn")
  .addEventListener(
    "click",
    async () => {

      try {

        await fetch(
          "/api/auth/logout",
          {
            method: "POST"
          }
        );


        window.location.href =
          "/login.html";

      } catch (error) {

        console.error(
          "Logout error:",
          error
        );

      }

    }
  );



/* =========================================
   MOBILE MENU
========================================= */

const menuToggle =
  document.getElementById(
    "menuToggle"
  );


const sidebar =
  document.getElementById(
    "sidebar"
  );


const mobileOverlay =
  document.getElementById(
    "mobileOverlay"
  );


menuToggle.addEventListener(
  "click",
  () => {

    sidebar.classList.toggle(
      "open"
    );

    mobileOverlay.classList.toggle(
      "active"
    );

  }
);


mobileOverlay.addEventListener(
  "click",
  () => {

    sidebar.classList.remove(
      "open"
    );

    mobileOverlay.classList.remove(
      "active"
    );

  }
);

/* =========================================
   COURSE STUDY MATERIALS
========================================= */

async function loadCourseMaterials() {

  const params = new URLSearchParams(
    window.location.search
  );

  const courseId = params.get("course");

  const section = document.getElementById(
    "courseMaterialsSection"
  );

  const container = document.getElementById(
    "courseMaterialsContainer"
  );

  if (!section || !container) return;

  section.style.display = "block";

  container.innerHTML = `
    <p>Loading study materials...</p>
  `;

  try {

    const response = await fetch(
      `/api/courses/${encodeURIComponent(courseId)}/content`
    );

    if (!response.ok) {
      throw new Error(
        "Unable to load materials."
      );
    }

    const data = await response.json();

    const materials = (data.content || [])
      .filter(item => item.type === "material");

    if (!materials.length) {

      container.innerHTML = `
        <div class="course-section-card">

          <div class="course-section-card-icon">
            📭
          </div>

          <h4>No Materials Yet</h4>

          <p>
            Study materials for this course
            haven't been added yet.
          </p>

        </div>
      `;

      section.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

      return;

    }

    container.innerHTML = materials.map(item => {

      const title =
        escapeCourseHTML(item.title || "");

      const description =
        escapeCourseHTML(
          item.description || ""
        );

      const body =
        escapeCourseHTML(
          item.body || ""
        );

      const url =
        safeCourseURL(item.url || "");

      const filename =
        escapeCourseHTML(
          item.originalFilename || ""
        );

      const isUploaded =
        Boolean(item.storagePath);

      return `
        <article class="course-section-card">

          <div class="course-section-card-icon">
            ${
              isUploaded
                ? "📁"
                : "📖"
            }
          </div>

          <h4>${title}</h4>

          ${
            description
              ? `<p>${description}</p>`
              : ""
          }

          ${
            isUploaded
              ? `
                <div class="course-material-file">

                  <p>
                    <strong>File:</strong>
                    ${filename}
                  </p>

                  <button
                    type="button"
                    class="secondary-btn course-material-download"
                    data-material-id="${escapeCourseHTML(item.id)}"
                  >
                    Download / Open File
                  </button>

                </div>
              `
              : ""
          }

          ${
            body
              ? `
                <div class="course-material-body">

                  ${body.replace(/\n/g, "<br>")}

                </div>
              `
              : ""
          }

          ${
            url
              ? `
                <a
                  href="${url}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="secondary-btn"
                >
                  Open External Material
                </a>
              `
              : ""
          }

        </article>
      `;

    }).join("");

    // Attach download handlers
    container
      .querySelectorAll(
        ".course-material-download"
      )
      .forEach(button => {

        button.addEventListener(
          "click",
          () => downloadCourseMaterial(
            button.dataset.materialId,
            button
          )
        );

      });

    section.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  } catch (error) {

    console.error(
      "Materials loading error:",
      error
    );

    container.innerHTML = `
      <div class="course-section-card">

        <h4>Error</h4>

        <p>
          Unable to load study materials.
          Please try again.
        </p>

      </div>
    `;

  }

}


/* =========================================
   MEMBER MATERIAL DOWNLOAD
========================================= */

async function downloadCourseMaterial(
  materialId,
  button
) {

  if (!materialId) return;

  const originalText =
    button.textContent;

  button.disabled = true;

  button.textContent =
    "Preparing file...";

  try {

    const response = await fetch(
      `/api/course-materials/${encodeURIComponent(materialId)}/download`
    );

    const data =
      await response.json();

    if (!response.ok) {

      throw new Error(
        data.message ||
        "Unable to access this file."
      );

    }

    if (!data.downloadURL) {

      throw new Error(
        "Download link was not returned."
      );

    }

    // Open signed file link
    const link =
      document.createElement("a");

    link.href = data.downloadURL;

    link.target = "_blank";

    link.rel = "noopener noreferrer";

    link.download =
      data.filename || "";

    document.body.appendChild(link);

    link.click();

    link.remove();

    button.textContent =
      "File opened";

  } catch (error) {

    console.error(
      "Material download error:",
      error
    );

    window.alert(
      error.message ||
      "Unable to open material."
    );

    button.textContent =
      originalText;

  } finally {

    button.disabled = false;

    if (
      button.textContent ===
      "Preparing file..."
    ) {
      button.textContent =
        originalText;
    }

  }

}

/* =========================================
   HTML ESCAPING
========================================= */

function escapeCourseHTML(value) {

  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

}


/* =========================================
   SAFE MATERIAL LINKS
========================================= */

function safeCourseURL(value) {

  try {

    const url = new URL(
      value,
      window.location.origin
    );

    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      return "";
    }

    return escapeCourseHTML(url.href);

  } catch {

    return "";

  }

}


/* =========================================
   START
========================================= */

loadCoursePage();