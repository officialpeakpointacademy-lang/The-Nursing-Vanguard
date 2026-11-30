
async function loadLeaderboard() {
  try {
    const meResponse = await fetch("/api/auth/me");

    if (!meResponse.ok) {
      window.location.href = "/login.html";
      return;
    }

    const meData = await meResponse.json();
    const user = meData.user;

    if (!user) {
      window.location.href = "/login.html";
      return;
    }

    // USER INFORMATION
    const name = user.name || "Vanguard Member";
    const id = user.id || "TNV/000";
    const initial = name.charAt(0).toUpperCase();

    document.getElementById("topUserName").textContent = name;
    document.getElementById("topUserId").textContent = id;
    document.getElementById("userAvatar").textContent = initial;

    // LOAD LEADERBOARD
    const response = await fetch("/api/leaderboard");

    if (!response.ok) {
      throw new Error("Unable to load leaderboard.");
    }

    const data = await response.json();

    const leaderboard = Array.isArray(data.leaderboard)
      ? data.leaderboard
      : [];

    // FIND CURRENT USER
    const currentUser =
      data.currentUser ||
      leaderboard.find(member =>
        String(member.id).trim().toLowerCase() ===
        String(id).trim().toLowerCase()
      );

    // DISPLAY CURRENT USER STATISTICS
    const rankElement = document.getElementById("currentRank");
    const xpElement = document.getElementById("currentXp");
    const streakElement = document.getElementById("currentStreak");

    if (currentUser) {
      const memberRank =
        currentUser.rank ??
        leaderboard.findIndex(member =>
          String(member.id).trim().toLowerCase() ===
          String(id).trim().toLowerCase()
        ) + 1;

      const xp = Number(currentUser.xp) || 0;
      const streak = Number(currentUser.streak) || 0;

      rankElement.textContent =
        memberRank > 0 ? `#${memberRank}` : "—";

      xpElement.textContent = `${xp} XP`;

      streakElement.textContent =
        `${streak} day${streak === 1 ? "" : "s"}`;

    } else {
      // Never leave the statistics boxes blank.
      rankElement.textContent = "—";
      xpElement.textContent = "0 XP";
      streakElement.textContent = "0 days";

      console.warn(
        "Current user was not found in the leaderboard response.",
        { userId: id, response: data }
      );
    }

    // DISPLAY COMMUNITY LEADERBOARD
    const list = document.getElementById("leaderboardList");

    list.innerHTML = "";

    leaderboard.forEach(member => {
      const row = document.createElement("div");

      row.className = "leaderboard-row";

      const isCurrentMember =
        String(member.id).trim().toLowerCase() ===
        String(id).trim().toLowerCase();

      if (isCurrentMember) {
        row.classList.add("current-member");
      }

      let rankDisplay = `#${member.rank}`;

      if (member.rank === 1) {
        rankDisplay = "🥇";
      } else if (member.rank === 2) {
        rankDisplay = "🥈";
      } else if (member.rank === 3) {
        rankDisplay = "🥉";
      }

      const memberName = member.name || "Vanguard Member";
      const memberInitial = memberName.charAt(0).toUpperCase();

      row.innerHTML = `
        <div class="leaderboard-rank">
          ${escapeHtml(rankDisplay)}
        </div>

        <div class="leaderboard-avatar">
          ${escapeHtml(memberInitial)}
        </div>

        <div class="leaderboard-member">
          <strong>${escapeHtml(memberName)}</strong>
          <span>${escapeHtml(member.id || "")}</span>
        </div>

        <div class="leaderboard-streak">
          🔥 ${Number(member.streak) || 0}
        </div>

        <div class="leaderboard-xp">
          ${Number(member.xp) || 0} XP
        </div>
      `;

      list.appendChild(row);
    });

    if (leaderboard.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <strong>No leaderboard records yet.</strong>
          <p>Learning activity will appear here.</p>
        </div>
      `;
    }

  } catch (error) {
    console.error("Leaderboard error:", error);

    document.getElementById("leaderboardList").innerHTML = `
      <div class="empty-state">
        <strong>Unable to load leaderboard</strong>
        <p>Please refresh the page and try again.</p>
      </div>
    `;
  }
}

/* ESCAPE HTML */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* LOGOUT */
document.getElementById("logoutBtn").addEventListener("click", async () => {
  try {
    await fetch("/api/auth/logout", {
      method: "POST"
    });

    window.location.href = "/login.html";

  } catch (error) {
    console.error("Logout error:", error);
  }
});

/* MOBILE MENU */
const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
const mobileOverlay = document.getElementById("mobileOverlay");

menuToggle.addEventListener("click", () => {
  sidebar.classList.toggle("open");
  mobileOverlay.classList.toggle("active");
});

mobileOverlay.addEventListener("click", () => {
  sidebar.classList.remove("open");
  mobileOverlay.classList.remove("active");
});

/* START */
loadLeaderboard();
