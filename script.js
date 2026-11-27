// ============================================================================
// LPU Virtual Study Room Platform
// Student Web Development Project
// Pure Vanilla JavaScript & LocalStorage Persistence
// ============================================================================

// ==========================================
// 1. GLOBAL APPLICATION STATE
// ==========================================
var userList = [];
var currentUser = null;
var roomList = [];
var notificationList = [];
var activityLogs = [];
var soloTasks = [];

var activeRoomId = null;
var currentCategory = "All";
var currentSearchQuery = "";
var currentSort = "newest";

// Room Pomodoro Timer Variables
var timerTotalSeconds = 25 * 60;
var timerSecondsLeft = 25 * 60;
var timerInterval = null;
var isTimerRunning = false;
var timerMode = "work"; // "work", "short-break", "long-break", "custom"

// Solo Pomodoro Timer Variables
var soloTimerTotalSeconds = 25 * 60;
var soloTimerSecondsLeft = 25 * 60;
var soloTimerInterval = null;
var isSoloTimerRunning = false;
var soloTaskFilter = "all";

// Ambient Sound Variables (Web Audio API)
var audioContext = null;
var activeAmbientTracks = {
  rain: null,
  whitenoise: null,
  waves: null,
  cafe: null
};
var ambientMasterGain = null;
var ambientVolume = 0.5;

// Selected Star Rating for Review
var selectedReviewRating = 5;

// Daily inspirational quotes
var motivationalQuotes = [
  { text: "Dream is not that which you see while sleeping, it is something that does not let you sleep.", author: "Dr. A.P.J. Abdul Kalam" },
  { text: "Arise, awake, and stop not till the goal is reached.", author: "Swami Vivekananda" },
  { text: "It's not that I'm so smart, it's just that I stay with problems longer.", author: "Albert Einstein" },
  { text: "Talk is cheap. Show me the code.", author: "Linus Torvalds" },
  { text: "Simplicity is prerequisite for reliability.", author: "Edsger W. Dijkstra" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" }
];


// ==========================================
// 2. LOCAL STORAGE INITIALIZATION & SAMPLE DATA
// ==========================================

// Sample users and study rooms for first-time setup
function initDefaultData() {
  // 1. Check or load users
  var savedUsers = localStorage.getItem("lpu_users");
  if (!savedUsers) {
    var defaultUsers = [
      {
        name: "LPU Administrator",
        email: "admin@lpu.in",
        password: "admin123",
        regNumber: "12000001",
        course: "Staff / Faculty",
        year: "Admin",
        bio: "Official Virtual Study Hall Moderator.",
        studyHours: 95.0,
        streakDays: 30,
        role: "admin",
        isBlocked: false
      },
      {
        name: "Aravind Sharma",
        email: "aravind.cse@lpu.in",
        password: "student123",
        regNumber: "12401122",
        course: "B.Tech CSE",
        year: "2nd Year",
        bio: "Competitive programmer & DSA mentor. Preparing for Google Summer of Code.",
        studyHours: 28.5,
        streakDays: 6,
        role: "student",
        isBlocked: false
      },
      {
        name: "Sneha Kapoor",
        email: "sneha.kapoor@lpu.in",
        password: "student123",
        regNumber: "12405531",
        course: "B.Tech CSE",
        year: "1st Year",
        bio: "First-year verto exploring Web Dev and Discrete Mathematics.",
        studyHours: 19.0,
        streakDays: 4,
        role: "student",
        isBlocked: false
      },
      {
        name: "Rohit Verma",
        email: "rohit.ece@lpu.in",
        password: "student123",
        regNumber: "12409844",
        course: "B.Tech ECE",
        year: "3rd Year",
        bio: "Digital electronics, Verilog and robotics enthusiast.",
        studyHours: 15.5,
        streakDays: 3,
        role: "student",
        isBlocked: false
      },
      {
        name: "Priya Singh",
        email: "priya.singh@lpu.in",
        password: "student123",
        regNumber: "12403319",
        course: "BCA",
        year: "1st Year",
        bio: "Database design and full-stack development explorer.",
        studyHours: 22.0,
        streakDays: 5,
        role: "student",
        isBlocked: false
      }
    ];
    localStorage.setItem("lpu_users", JSON.stringify(defaultUsers));
    userList = defaultUsers;
  } else {
    userList = JSON.parse(savedUsers);
  }

  // 2. Check or load study rooms
  var savedRooms = localStorage.getItem("lpu_rooms");
  if (!savedRooms) {
    var defaultRooms = [
      {
        id: "room_1",
        title: "CSE205 - Data Structures & Algorithms Sprint",
        subject: "CSE205",
        category: "Programming",
        description: "Focusing on Binary Search Trees, Graph Traversals (BFS/DFS), and midterm assignment problems.",
        creatorEmail: "aravind.cse@lpu.in",
        creatorName: "Aravind Sharma",
        maxMembers: 10,
        members: ["aravind.cse@lpu.in", "sneha.kapoor@lpu.in", "priya.singh@lpu.in"],
        pendingRequests: [
          { email: "rohit.ece@lpu.in", name: "Rohit Verma", time: "10 mins ago" }
        ],
        notes: "### CSE205 Midterm Review Notes\n- Binary Search Tree: Inorder traversal gives sorted order.\n- BFS uses a Queue (FIFO), DFS uses a Stack (or recursion).\n- Practice questions: LeetCode #102 & #200.",
        chatMessages: [
          { senderName: "Aravind Sharma", senderEmail: "aravind.cse@lpu.in", text: "Welcome everyone! Let's do a 25-minute Pomodoro on Trees.", time: "6:30 PM" },
          { senderName: "Sneha Kapoor", senderEmail: "sneha.kapoor@lpu.in", text: "Ready! I've opened problem 3 from our lab manual.", time: "6:32 PM" }
        ],
        ratings: [
          { reviewerName: "Sneha Kapoor", rating: 5, comment: "Super helpful host and active discussions during break times!", time: "Yesterday" },
          { reviewerName: "Priya Singh", rating: 5, comment: "Keeps me disciplined before the midterm exam.", time: "2 days ago" }
        ],
        createdAt: Date.now() - 3600000 * 24
      },
      {
        id: "room_2",
        title: "MTH166 - Discrete Mathematics Study Group",
        subject: "MTH166",
        category: "Maths",
        description: "Propositional logic, set theory, relations, and recurrence relations with textbook examples.",
        creatorEmail: "sneha.kapoor@lpu.in",
        creatorName: "Sneha Kapoor",
        maxMembers: 8,
        members: ["sneha.kapoor@lpu.in", "aravind.cse@lpu.in"],
        pendingRequests: [],
        notes: "Remember: Pigeonhole Principle says if n pigeons are put into m pigeonholes, and n > m, at least one pigeonhole has >1 pigeon.",
        chatMessages: [
          { senderName: "Sneha Kapoor", senderEmail: "sneha.kapoor@lpu.in", text: "Working through exercise 4.2 recurrence relations.", time: "7:15 PM" }
        ],
        ratings: [
          { reviewerName: "Aravind Sharma", rating: 5, comment: "Great explanations on truth tables!", time: "3 days ago" }
        ],
        createdAt: Date.now() - 3600000 * 18
      },
      {
        id: "room_3",
        title: "ECE213 - Digital Electronics Lab Practice",
        subject: "ECE213",
        category: "Electronics",
        description: "K-Maps minimization, multiplexers, and sequential flip-flop circuit design for practical vivas.",
        creatorEmail: "rohit.ece@lpu.in",
        creatorName: "Rohit Verma",
        maxMembers: 6,
        members: ["rohit.ece@lpu.in"],
        pendingRequests: [],
        notes: "K-Map Gray code ordering: 00, 01, 11, 10. Don't forget roll-over adjacent grouping!",
        chatMessages: [],
        ratings: [
          { reviewerName: "Rohit Verma", rating: 4, comment: "Solid quiet space for circuit analysis.", time: "4 days ago" }
        ],
        createdAt: Date.now() - 3600000 * 12
      },
      {
        id: "room_4",
        title: "End-Term Midterm Exam Sprint 2026",
        subject: "General",
        category: "Exams",
        description: "Silent study room for anyone cramming for upcoming LPU midterms. Strict Pomodoro intervals.",
        creatorEmail: "priya.singh@lpu.in",
        creatorName: "Priya Singh",
        maxMembers: 15,
        members: ["priya.singh@lpu.in", "sneha.kapoor@lpu.in", "aravind.cse@lpu.in"],
        pendingRequests: [],
        notes: "Rule: Keep mic muted during the 25-minute study cycle.",
        chatMessages: [
          { senderName: "Priya Singh", senderEmail: "priya.singh@lpu.in", text: "Starting session 2 now. Stay focused!", time: "5:00 PM" }
        ],
        ratings: [
          { reviewerName: "Sneha Kapoor", rating: 5, comment: "The silence here is pure gold.", time: "5 days ago" }
        ],
        createdAt: Date.now() - 3600000 * 8
      },
      {
        id: "room_5",
        title: "LeetCode & Competitive Coding Practice",
        subject: "INT219",
        category: "Programming",
        description: "Grinding 2 Medium problems every evening. Discussing time and space complexities.",
        creatorEmail: "aravind.cse@lpu.in",
        creatorName: "Aravind Sharma",
        maxMembers: 12,
        members: ["aravind.cse@lpu.in", "rohit.ece@lpu.in"],
        pendingRequests: [],
        notes: "Today's Target: 1 Array problem (Two Pointers) and 1 String problem (Sliding Window).",
        chatMessages: [],
        ratings: [],
        createdAt: Date.now() - 3600000 * 5
      },
      {
        id: "room_6",
        title: "LPU General Self-Study & Silent Hall",
        subject: "General",
        category: "General",
        description: "Open floor for all university subjects. Drop in with your notebook or laptop.",
        creatorEmail: "sneha.kapoor@lpu.in",
        creatorName: "Sneha Kapoor",
        maxMembers: 20,
        members: ["sneha.kapoor@lpu.in"],
        pendingRequests: [],
        notes: "Welcome! Feel free to post helpful links or notes in this box.",
        chatMessages: [],
        ratings: [],
        createdAt: Date.now() - 3600000 * 2
      }
    ];
    localStorage.setItem("lpu_rooms", JSON.stringify(defaultRooms));
    roomList = defaultRooms;
  } else {
    roomList = JSON.parse(savedRooms);
  }

  // 3. Check or load current active user session (default to Sneha so user immediately sees a working app)
  var savedCurrentUser = localStorage.getItem("lpu_current_user");
  if (!savedCurrentUser) {
    currentUser = userList[2]; // Sneha Kapoor
    localStorage.setItem("lpu_current_user", JSON.stringify(currentUser));
  } else {
    currentUser = JSON.parse(savedCurrentUser);
  }

  // 4. Notifications
  var savedNotifications = localStorage.getItem("lpu_notifications");
  if (!savedNotifications) {
    var defaultNotifs = [
      { id: "notif_1", text: "Welcome to LPU StudyHub! Your study streak starts today.", time: "Just now", read: false },
      { id: "notif_2", text: "Aravind Sharma accepted your request for CSE205 sprint.", time: "2 hours ago", read: false },
      { id: "notif_3", text: "New study room created in your department: Discrete Maths.", time: "1 day ago", read: true }
    ];
    localStorage.setItem("lpu_notifications", JSON.stringify(defaultNotifs));
    notificationList = defaultNotifs;
  } else {
    notificationList = JSON.parse(savedNotifications);
  }

  // 5. Activity Logs
  var savedLogs = localStorage.getItem("lpu_study_logs");
  if (!savedLogs) {
    var defaultLogs = [
      { icon: "fa-solid fa-graduation-cap text-orange", text: "Joined CSE205 Data Structures Sprint room", time: "2 hours ago" },
      { icon: "fa-solid fa-stopwatch text-green", text: "Completed 25-minute Pomodoro focus session", time: "3 hours ago" },
      { icon: "fa-solid fa-list-check text-blue", text: "Finished task: Review lecture 14 slides", time: "Yesterday" }
    ];
    localStorage.setItem("lpu_study_logs", JSON.stringify(defaultLogs));
    activityLogs = defaultLogs;
  } else {
    activityLogs = JSON.parse(savedLogs);
  }

  // 6. Solo Tasks
  var savedTasks = localStorage.getItem("lpu_solo_tasks");
  if (!savedTasks) {
    var defaultTasks = [
      { id: "task_1", text: "Revise Binary Trees recursion algorithm", completed: true },
      { id: "task_2", text: "Complete Discrete Maths homework question 4", completed: false },
      { id: "task_3", text: "Attend evening Pomodoro in CSE205 room", completed: false }
    ];
    localStorage.setItem("lpu_solo_tasks", JSON.stringify(defaultTasks));
    soloTasks = defaultTasks;
  } else {
    soloTasks = JSON.parse(savedTasks);
  }
}

// Save helpers
function saveUsersToStorage() {
  localStorage.setItem("lpu_users", JSON.stringify(userList));
}

function saveRoomsToStorage() {
  localStorage.setItem("lpu_rooms", JSON.stringify(roomList));
}

function saveCurrentUserToStorage() {
  localStorage.setItem("lpu_current_user", JSON.stringify(currentUser));
}

function saveNotificationsToStorage() {
  localStorage.setItem("lpu_notifications", JSON.stringify(notificationList));
}

function saveLogsToStorage() {
  localStorage.setItem("lpu_study_logs", JSON.stringify(activityLogs));
}

function saveTasksToStorage() {
  localStorage.setItem("lpu_solo_tasks", JSON.stringify(soloTasks));
}


// ==========================================
// 3. NAVIGATION & SINGLE PAGE CONTROLS
// ==========================================

function navigateTo(viewName) {
  // Exit focus mode if navigating away
  document.body.classList.remove("focus-mode-active");

  // Check admin authorization
  if (viewName === "admin" && (!currentUser || currentUser.role !== "admin")) {
    showToast("Access restricted: Only LPU Administrators can view this panel.", "danger");
    navigateTo("explore");
    return;
  }

  // Get all view sections and hide them
  var allSections = document.querySelectorAll(".view-section");
  for (var i = 0; i < allSections.length; i++) {
    allSections[i].classList.remove("active");
    allSections[i].classList.add("hidden");
  }

  // Update navbar links active state
  var allNavLinks = document.querySelectorAll(".nav-link");
  for (var j = 0; j < allNavLinks.length; j++) {
    allNavLinks[j].classList.remove("active");
  }

  // Hide mobile drawer if open
  var mobileDrawer = document.getElementById("mobile-drawer");
  if (mobileDrawer) {
    mobileDrawer.classList.add("hidden");
  }

  // Activate selected view
  if (viewName === "explore") {
    var secExplore = document.getElementById("view-explore");
    secExplore.classList.remove("hidden");
    secExplore.classList.add("active");
    var btn = document.getElementById("btn-nav-explore");
    if (btn) btn.classList.add("active");
    renderRooms();
  } else if (viewName === "room-detail") {
    var secDetail = document.getElementById("view-room-detail");
    secDetail.classList.remove("hidden");
    secDetail.classList.add("active");
    renderRoomDetail();
  } else if (viewName === "solo") {
    var secSolo = document.getElementById("view-solo");
    secSolo.classList.remove("hidden");
    secSolo.classList.add("active");
    var btnSolo = document.getElementById("btn-nav-solo");
    if (btnSolo) btnSolo.classList.add("active");
    renderSoloTasks();
  } else if (viewName === "progress") {
    var secProg = document.getElementById("view-progress");
    secProg.classList.remove("hidden");
    secProg.classList.add("active");
    var btnProg = document.getElementById("btn-nav-progress");
    if (btnProg) btnProg.classList.add("active");
    renderProgressView();
  } else if (viewName === "leaderboard") {
    var secLead = document.getElementById("view-leaderboard");
    secLead.classList.remove("hidden");
    secLead.classList.add("active");
    var btnLead = document.getElementById("btn-nav-leaderboard");
    if (btnLead) btnLead.classList.add("active");
    renderLeaderboard();
  } else if (viewName === "admin") {
    var secAdmin = document.getElementById("view-admin");
    secAdmin.classList.remove("hidden");
    secAdmin.classList.add("active");
    var btnAdm = document.getElementById("btn-nav-admin");
    if (btnAdm) btnAdm.classList.add("active");
    renderAdminPanel();
  }

  // Scroll smoothly to top
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function toggleMobileMenu() {
  var drawer = document.getElementById("mobile-drawer");
  if (drawer.classList.contains("hidden")) {
    drawer.classList.remove("hidden");
  } else {
    drawer.classList.add("hidden");
  }
}


// ==========================================
// 4. THEME CONTROLLER (DARK / LIGHT MODE)
// ==========================================

function toggleTheme() {
  var body = document.body;
  var themeIcon = document.getElementById("theme-icon");

  if (body.classList.contains("dark-mode")) {
    body.classList.remove("dark-mode");
    themeIcon.classList.remove("fa-sun");
    themeIcon.classList.add("fa-moon");
    localStorage.setItem("lpu_theme", "light");
    showToast("Switched to Light Mode", "info");
  } else {
    body.classList.add("dark-mode");
    themeIcon.classList.remove("fa-moon");
    themeIcon.classList.add("fa-sun");
    localStorage.setItem("lpu_theme", "dark");
    showToast("Switched to Dark Mode", "info");
  }
}

function applySavedTheme() {
  var savedTheme = localStorage.getItem("lpu_theme");
  var themeIcon = document.getElementById("theme-icon");
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    if (themeIcon) {
      themeIcon.classList.remove("fa-moon");
      themeIcon.classList.add("fa-sun");
    }
  }
}


// ==========================================
// 5. TOAST NOTIFICATIONS
// ==========================================

function showToast(message, type) {
  var container = document.getElementById("toast-container");
  if (!container) return;

  var toast = document.createElement("div");
  toast.className = "toast toast-" + (type || "info");

  var iconClass = "fa-solid fa-circle-info text-blue";
  if (type === "success") iconClass = "fa-solid fa-circle-check text-green";
  if (type === "danger") iconClass = "fa-solid fa-circle-exclamation text-danger";
  if (type === "warning") iconClass = "fa-solid fa-triangle-exclamation text-warning";

  toast.innerHTML = '<i class="' + iconClass + '"></i><span>' + message + '</span>';
  container.appendChild(toast);

  // Auto remove after 3.5 seconds
  setTimeout(function() {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(50px)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(function() {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }, 3500);
}


// ==========================================
// 6. AUTHENTICATION (LOGIN, REGISTER, LOGOUT)
// ==========================================

function openAuthModal(tab) {
  var modal = document.getElementById("modal-auth");
  modal.classList.remove("hidden");
  switchAuthTab(tab || "login");
}

function closeAuthModal() {
  var modal = document.getElementById("modal-auth");
  modal.classList.add("hidden");
}

function switchAuthTab(tab) {
  var loginTab = document.getElementById("tab-login");
  var regTab = document.getElementById("tab-register");
  var loginForm = document.getElementById("form-login");
  var regForm = document.getElementById("form-register");
  var title = document.getElementById("auth-modal-title");

  if (tab === "login") {
    loginTab.classList.add("active");
    regTab.classList.remove("active");
    loginForm.classList.remove("hidden");
    regForm.classList.add("hidden");
    title.innerText = "Welcome Back to LPU StudyHub";
  } else {
    loginTab.classList.remove("active");
    regTab.classList.add("active");
    loginForm.classList.add("hidden");
    regForm.classList.remove("hidden");
    title.innerText = "Create Your Student Account";
  }
}

function handleLoginSubmit(event) {
  event.preventDefault();
  var email = document.getElementById("login-email").value.trim().toLowerCase();
  var password = document.getElementById("login-password").value.trim();

  // Find user in userList
  var foundUser = null;
  for (var i = 0; i < userList.length; i++) {
    if (userList[i].email.toLowerCase() === email) {
      foundUser = userList[i];
      break;
    }
  }

  if (!foundUser) {
    showToast("No account found with this email. Please check or register.", "danger");
    return;
  }

  if (foundUser.password !== password) {
    showToast("Incorrect password. Please try again.", "danger");
    return;
  }

  if (foundUser.isBlocked) {
    showToast("This account has been suspended by LPU Administration.", "danger");
    return;
  }

  // Successful Login
  currentUser = foundUser;
  saveCurrentUserToStorage();
  closeAuthModal();
  updateUserInterface();
  showToast("Welcome back, " + currentUser.name + "!", "success");

  // Log activity
  addActivityLog("fa-solid fa-right-to-bracket text-blue", "Logged in to LPU StudyHub");
  navigateTo("explore");
}

function handleRegisterSubmit(event) {
  event.preventDefault();
  var name = document.getElementById("reg-name").value.trim();
  var regNumber = document.getElementById("reg-number").value.trim();
  var course = document.getElementById("reg-course").value;
  var year = document.getElementById("reg-year").value;
  var email = document.getElementById("reg-email").value.trim().toLowerCase();
  var password = document.getElementById("reg-password").value.trim();

  // Validation
  if (name.length < 3) {
    showToast("Name must be at least 3 letters long.", "warning");
    return;
  }
  if (!regNumber || regNumber.length < 6) {
    showToast("Please enter a valid LPU Registration Number.", "warning");
    return;
  }
  if (password.length < 6) {
    showToast("Password must be at least 6 characters.", "warning");
    return;
  }

  // Check if email already exists
  for (var i = 0; i < userList.length; i++) {
    if (userList[i].email.toLowerCase() === email) {
      showToast("An account with this email already exists.", "danger");
      return;
    }
  }

  var newUser = {
    name: name,
    email: email,
    password: password,
    regNumber: regNumber,
    course: course,
    year: year,
    bio: "Student at Lovely Professional University eager to learn and study collaboratively.",
    studyHours: 0.0,
    streakDays: 1,
    role: "student",
    isBlocked: false
  };

  userList.push(newUser);
  saveUsersToStorage();

  currentUser = newUser;
  saveCurrentUserToStorage();

  // Add welcome notification
  addNotification("Welcome to LPU StudyHub, " + name + "! Check out rooms or start a solo study session.");

  closeAuthModal();
  updateUserInterface();
  showToast("Account created successfully! Welcome to LPU StudyHub.", "success");
  addActivityLog("fa-solid fa-user-plus text-green", "Registered as new student (" + regNumber + ")");
  navigateTo("explore");
}

function quickFillLogin(email, password) {
  document.getElementById("login-email").value = email;
  document.getElementById("login-password").value = password;
  // Trigger login directly
  var fakeEvent = { preventDefault: function() {} };
  handleLoginSubmit(fakeEvent);
}

function logoutUser() {
  currentUser = null;
  localStorage.removeItem("lpu_current_user");
  toggleUserDropdown(false);
  updateUserInterface();
  showToast("You have been signed out.", "info");
  navigateTo("explore");
}

function updateUserInterface() {
  var profilePill = document.getElementById("user-profile-pill");
  var loginBtn = document.getElementById("btn-nav-login");
  var navAvatar = document.getElementById("nav-avatar-circle");
  var navUserName = document.getElementById("nav-user-name");
  var streakCount = document.getElementById("nav-streak-count");
  var heroGreeting = document.getElementById("hero-greeting");
  var adminNavLinks = document.querySelectorAll(".admin-only-link");
  var mobileAuthBox = document.getElementById("mobile-drawer-auth");

  if (currentUser) {
    // Show logged-in pill, hide login button
    if (profilePill) profilePill.classList.remove("hidden");
    if (loginBtn) loginBtn.classList.add("hidden");

    // Initials avatar
    var initials = getInitials(currentUser.name);
    if (navAvatar) navAvatar.innerText = initials;
    if (navUserName) navUserName.innerText = currentUser.name.split(" ")[0];
    if (streakCount) streakCount.innerText = currentUser.streakDays || 1;

    var mobileStreak = document.getElementById("mobile-streak-count");
    if (mobileStreak) mobileStreak.innerText = currentUser.streakDays || 1;

    // Dropdown user info
    var dName = document.getElementById("dropdown-name");
    var dEmail = document.getElementById("dropdown-email");
    if (dName) dName.innerText = currentUser.name;
    if (dEmail) dEmail.innerText = currentUser.email;

    if (heroGreeting) {
      heroGreeting.innerText = "Namaste, " + currentUser.name + "! Ready for a productive study session today?";
    }

    // Admin links visibility
    for (var i = 0; i < adminNavLinks.length; i++) {
      if (currentUser.role === "admin") {
        adminNavLinks[i].classList.remove("hidden");
      } else {
        adminNavLinks[i].classList.add("hidden");
      }
    }

    // Mobile drawer auth item
    if (mobileAuthBox) {
      mobileAuthBox.innerHTML =
        '<button class="mobile-nav-link" onclick="openProfileModal(); toggleMobileMenu();">' +
        '<i class="fa-regular fa-user"></i> My Profile (' + currentUser.name.split(" ")[0] + ')</button>' +
        '<button class="mobile-nav-link text-danger" onclick="logoutUser(); toggleMobileMenu();">' +
        '<i class="fa-solid fa-arrow-right-from-bracket"></i> Logout</button>';
    }

  } else {
    // Logged out
    if (profilePill) profilePill.classList.add("hidden");
    if (loginBtn) loginBtn.classList.remove("hidden");
    if (streakCount) streakCount.innerText = "0";
    var mobileStreakOut = document.getElementById("mobile-streak-count");
    if (mobileStreakOut) mobileStreakOut.innerText = "0";

    for (var j = 0; j < adminNavLinks.length; j++) {
      adminNavLinks[j].classList.add("hidden");
    }

    if (heroGreeting) {
      heroGreeting.innerText = "Collaborate, conquer assignments, and stay focused with fellow Vertos.";
    }

    if (mobileAuthBox) {
      mobileAuthBox.innerHTML =
        '<button class="btn btn-primary btn-block" onclick="openAuthModal(\'login\'); toggleMobileMenu();">' +
        '<i class="fa-solid fa-arrow-right-to-bracket"></i> Login / Register</button>';
    }
  }

  updateNotificationBadge();
}

function toggleUserDropdown(forceState) {
  var dropdown = document.getElementById("user-dropdown");
  if (!dropdown) return;

  if (forceState !== undefined) {
    if (forceState) dropdown.classList.remove("hidden");
    else dropdown.classList.add("hidden");
    return;
  }

  if (dropdown.classList.contains("hidden")) {
    dropdown.classList.remove("hidden");
  } else {
    dropdown.classList.add("hidden");
  }
}

// Helper to compute initials (e.g. "Rohit Aggarwal" -> "RA")
function getInitials(name) {
  if (!name) return "U";
  var parts = name.trim().split(" ");
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}


// ==========================================
// 7. USER PROFILE & EDIT PROFILE
// ==========================================

function openProfileModal() {
  toggleUserDropdown(false);
  if (!currentUser) {
    openAuthModal("login");
    return;
  }

  var modal = document.getElementById("modal-profile");
  modal.classList.remove("hidden");

  // Populate fields
  document.getElementById("profile-avatar-large").innerText = getInitials(currentUser.name);
  document.getElementById("profile-display-name").innerText = currentUser.name;
  document.getElementById("profile-display-reg").innerText = "Reg No: " + currentUser.regNumber;
  document.getElementById("profile-display-email").innerText = currentUser.email;
  document.getElementById("profile-display-course").innerText = currentUser.course;
  document.getElementById("profile-display-year").innerText = currentUser.year;
  document.getElementById("profile-display-hours").innerText = (currentUser.studyHours || 0).toFixed(1) + " hrs";
  document.getElementById("profile-display-streak").innerText = "🔥 " + (currentUser.streakDays || 1) + " Days";
  document.getElementById("profile-display-bio").innerText = currentUser.bio || "No bio added yet.";

  // Pre-fill edit inputs
  document.getElementById("edit-profile-name").value = currentUser.name;
  document.getElementById("edit-profile-course").value = currentUser.course;
  document.getElementById("edit-profile-year").value = currentUser.year;
  document.getElementById("edit-profile-bio").value = currentUser.bio || "";

  // Hide edit form by default
  document.getElementById("form-edit-profile").classList.add("hidden");
}

function closeProfileModal() {
  document.getElementById("modal-profile").classList.add("hidden");
}

function toggleEditProfileForm() {
  var form = document.getElementById("form-edit-profile");
  if (form.classList.contains("hidden")) {
    form.classList.remove("hidden");
  } else {
    form.classList.add("hidden");
  }
}

function handleProfileEditSubmit(event) {
  event.preventDefault();
  if (!currentUser) return;

  var newName = document.getElementById("edit-profile-name").value.trim();
  var newCourse = document.getElementById("edit-profile-course").value.trim();
  var newYear = document.getElementById("edit-profile-year").value;
  var newBio = document.getElementById("edit-profile-bio").value.trim();

  if (newName.length < 3) {
    showToast("Name must be at least 3 characters.", "warning");
    return;
  }

  // Update current user
  currentUser.name = newName;
  currentUser.course = newCourse;
  currentUser.year = newYear;
  currentUser.bio = newBio;

  // Update in userList
  for (var i = 0; i < userList.length; i++) {
    if (userList[i].email === currentUser.email) {
      userList[i].name = newName;
      userList[i].course = newCourse;
      userList[i].year = newYear;
      userList[i].bio = newBio;
      break;
    }
  }

  saveUsersToStorage();
  saveCurrentUserToStorage();
  updateUserInterface();
  openProfileModal(); // Refresh modal view
  showToast("Profile updated successfully!", "success");
}


// ==========================================
// 8. STUDY ROOMS (CREATE, EDIT, DELETE, SEARCH)
// ==========================================

function renderRooms() {
  var grid = document.getElementById("rooms-grid");
  var emptyState = document.getElementById("rooms-empty-state");
  var countBadge = document.getElementById("rooms-count-badge");
  if (!grid) return;

  // Filter rooms
  var filtered = [];
  for (var i = 0; i < roomList.length; i++) {
    var room = roomList[i];

    // Category filter
    var matchesCategory = false;
    if (currentCategory === "All" || room.category === currentCategory) {
      matchesCategory = true;
    }

    // Search filter
    var matchesSearch = true;
    if (currentSearchQuery.length > 0) {
      var query = currentSearchQuery.toLowerCase();
      var inTitle = room.title.toLowerCase().indexOf(query) !== -1;
      var inSubject = room.subject.toLowerCase().indexOf(query) !== -1;
      var inDesc = room.description.toLowerCase().indexOf(query) !== -1;
      if (!inTitle && !inSubject && !inDesc) {
        matchesSearch = false;
      }
    }

    if (matchesCategory && matchesSearch) {
      filtered.push(room);
    }
  }

  // Sort rooms
  if (currentSort === "popular") {
    filtered.sort(function(a, b) {
      return (b.members ? b.members.length : 0) - (a.members ? a.members.length : 0);
    });
  } else if (currentSort === "rating") {
    filtered.sort(function(a, b) {
      var avgA = getRoomAverageRating(a);
      var avgB = getRoomAverageRating(b);
      return avgB - avgA;
    });
  } else {
    // Newest first
    filtered.sort(function(a, b) {
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  }

  if (countBadge) countBadge.innerText = filtered.length;

  if (filtered.length === 0) {
    grid.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  var html = "";

  for (var k = 0; k < filtered.length; k++) {
    var r = filtered[k];
    var memberCount = r.members ? r.members.length : 0;
    var avgRating = getRoomAverageRating(r);

    // Determine status of current user with this room
    var actionBtnHtml = "";
    var isMember = false;
    var isPending = false;
    var isCreator = false;

    if (currentUser) {
      if (r.creatorEmail === currentUser.email) {
        isCreator = true;
      }
      if (r.members && r.members.indexOf(currentUser.email) !== -1) {
        isMember = true;
      }
      if (r.pendingRequests) {
        for (var p = 0; p < r.pendingRequests.length; p++) {
          if (r.pendingRequests[p].email === currentUser.email) {
            isPending = true;
            break;
          }
        }
      }
    }

    if (isCreator || isMember) {
      actionBtnHtml = '<button class="btn btn-primary btn-sm" onclick="enterRoom(\'' + r.id + '\')"><i class="fa-solid fa-door-open"></i> Enter Room</button>';
    } else if (isPending) {
      actionBtnHtml = '<button class="btn btn-secondary btn-sm" disabled><i class="fa-solid fa-hourglass-half text-warning"></i> Pending Approval</button>';
    } else {
      if (memberCount >= r.maxMembers) {
        actionBtnHtml = '<button class="btn btn-secondary btn-sm" disabled>Room Full</button>';
      } else {
        actionBtnHtml = '<button class="btn btn-secondary btn-sm" onclick="requestToJoinRoom(\'' + r.id + '\')"><i class="fa-solid fa-user-plus"></i> Join Room</button>';
      }
    }

    html += '<div class="room-card">' +
      '<div class="room-card-header">' +
        '<div>' +
          '<div class="room-tags-row">' +
            '<span class="badge badge-category">' + r.category + '</span>' +
            '<span class="badge badge-subject">' + r.subject + '</span>' +
          '</div>' +
          '<h3 class="room-card-title">' + escapeHtml(r.title) + '</h3>' +
        '</div>' +
        '<div class="room-rating-pill">' +
          '<i class="fa-solid fa-star"></i> ' + (avgRating > 0 ? avgRating.toFixed(1) : "New") +
        '</div>' +
      '</div>' +
      '<p class="room-card-desc">' + escapeHtml(r.description) + '</p>' +
      '<div class="room-card-meta">' +
        '<div class="room-creator-info">' +
          '<i class="fa-regular fa-user"></i> ' + escapeHtml(r.creatorName || "Student") +
        '</div>' +
        '<div class="room-member-pill">' +
          '<i class="fa-solid fa-users"></i> ' + memberCount + ' / ' + r.maxMembers + ' members' +
        '</div>' +
      '</div>' +
      '<div class="room-card-actions">' +
        actionBtnHtml +
        (isCreator ? '<button class="icon-btn-xs" title="Edit Room" onclick="openEditRoomModal(\'' + r.id + '\')"><i class="fa-regular fa-pen-to-square"></i></button>' : '') +
      '</div>' +
    '</div>';
  }

  grid.innerHTML = html;
}

function getRoomAverageRating(room) {
  if (!room.ratings || room.ratings.length === 0) return 0;
  var sum = 0;
  for (var i = 0; i < room.ratings.length; i++) {
    sum += Number(room.ratings[i].rating);
  }
  return sum / room.ratings.length;
}

function handleSearch() {
  var input = document.getElementById("search-input");
  var clearBtn = document.getElementById("search-clear-btn");
  currentSearchQuery = input.value.trim();

  if (currentSearchQuery.length > 0) {
    clearBtn.classList.remove("hidden");
  } else {
    clearBtn.classList.add("hidden");
  }
  renderRooms();
}

function clearSearch() {
  var input = document.getElementById("search-input");
  input.value = "";
  currentSearchQuery = "";
  document.getElementById("search-clear-btn").classList.add("hidden");
  renderRooms();
}

function selectCategory(category) {
  currentCategory = category;
  var chips = document.querySelectorAll(".chip");
  for (var i = 0; i < chips.length; i++) {
    if (chips[i].getAttribute("data-category") === category) {
      chips[i].classList.add("active");
    } else {
      chips[i].classList.remove("active");
    }
  }
  renderRooms();
}

function handleSortChange() {
  var select = document.getElementById("sort-select");
  currentSort = select.value;
  renderRooms();
}

function openCreateRoomModal() {
  if (!currentUser) {
    showToast("Please login to create a study room.", "warning");
    openAuthModal("login");
    return;
  }
  document.getElementById("room-modal-title").innerText = "Create New Study Room";
  document.getElementById("room-form-id").value = "";
  document.getElementById("room-form-title").value = "";
  document.getElementById("room-form-subject").value = "";
  document.getElementById("room-form-category").value = "Programming";
  document.getElementById("room-form-desc").value = "";
  document.getElementById("room-form-capacity").value = "8";
  document.getElementById("modal-room-form").classList.remove("hidden");
}

function openEditRoomModal(roomId) {
  var targetId = roomId || activeRoomId;
  var room = findRoomById(targetId);
  if (!room) return;

  if (!currentUser || (room.creatorEmail !== currentUser.email && currentUser.role !== "admin")) {
    showToast("Only the room creator or admin can edit this room.", "danger");
    return;
  }

  document.getElementById("room-modal-title").innerText = "Edit Study Room";
  document.getElementById("room-form-id").value = room.id;
  document.getElementById("room-form-title").value = room.title;
  document.getElementById("room-form-subject").value = room.subject;
  document.getElementById("room-form-category").value = room.category;
  document.getElementById("room-form-desc").value = room.description;
  document.getElementById("room-form-capacity").value = room.maxMembers;
  document.getElementById("modal-room-form").classList.remove("hidden");
}

function closeRoomModal() {
  document.getElementById("modal-room-form").classList.add("hidden");
}

function handleRoomFormSubmit(event) {
  event.preventDefault();
  if (!currentUser) {
    showToast("Please login to proceed.", "warning");
    return;
  }

  var id = document.getElementById("room-form-id").value;
  var title = document.getElementById("room-form-title").value.trim();
  var subject = document.getElementById("room-form-subject").value.trim();
  var category = document.getElementById("room-form-category").value;
  var desc = document.getElementById("room-form-desc").value.trim();
  var capacity = parseInt(document.getElementById("room-form-capacity").value, 10);

  if (title.length < 5) {
    showToast("Please provide a descriptive room title (min 5 chars).", "warning");
    return;
  }
  if (!capacity || capacity < 2 || capacity > 30) {
    showToast("Max members must be between 2 and 30.", "warning");
    return;
  }

  if (id) {
    // Edit existing room
    var existingRoom = findRoomById(id);
    if (existingRoom) {
      existingRoom.title = title;
      existingRoom.subject = subject;
      existingRoom.category = category;
      existingRoom.description = desc;
      existingRoom.maxMembers = capacity;
      saveRoomsToStorage();
      showToast("Room updated successfully!", "success");
      if (activeRoomId === id) {
        renderRoomDetail();
      }
    }
  } else {
    // Create new room
    var newRoom = {
      id: "room_" + Date.now(),
      title: title,
      subject: subject,
      category: category,
      description: desc,
      creatorEmail: currentUser.email,
      creatorName: currentUser.name,
      maxMembers: capacity,
      members: [currentUser.email],
      pendingRequests: [],
      notes: "### Welcome to " + title + "\nAdd shared notes, formulas, or assignment links here.",
      chatMessages: [
        { senderName: currentUser.name, senderEmail: currentUser.email, text: "Welcome everyone! Happy studying.", time: "Just now" }
      ],
      ratings: [],
      createdAt: Date.now()
    };

    roomList.unshift(newRoom);
    saveRoomsToStorage();
    showToast("New study room created! You are the host.", "success");
    addActivityLog("fa-solid fa-door-open text-orange", "Created study room: " + title);
  }

  closeRoomModal();
  renderRooms();
}

function confirmDeleteRoom(roomId) {
  var targetId = roomId || activeRoomId;
  var room = findRoomById(targetId);
  if (!room) return;

  if (!currentUser || (room.creatorEmail !== currentUser.email && currentUser.role !== "admin")) {
    showToast("Only the room creator or admin can delete this room.", "danger");
    return;
  }

  if (confirm("Are you sure you want to delete '" + room.title + "'? This action cannot be undone.")) {
    // Remove room from list
    var newRooms = [];
    for (var i = 0; i < roomList.length; i++) {
      if (roomList[i].id !== targetId) {
        newRooms.push(roomList[i]);
      }
    }
    roomList = newRooms;
    saveRoomsToStorage();

    showToast("Study room deleted.", "info");
    addActivityLog("fa-solid fa-trash-can text-danger", "Deleted room: " + room.title);

    if (activeRoomId === targetId) {
      activeRoomId = null;
      navigateTo("explore");
    } else {
      renderRooms();
      if (currentUser.role === "admin") renderAdminPanel();
    }
  }
}

function findRoomById(id) {
  for (var i = 0; i < roomList.length; i++) {
    if (roomList[i].id === id) {
      return roomList[i];
    }
  }
  return null;
}


// ==========================================
// 9. ENROLLMENT WORKFLOW (JOIN, APPROVE, REJECT, LEAVE)
// ==========================================

function requestToJoinRoom(roomId) {
  if (!currentUser) {
    showToast("Please login first to join study rooms.", "warning");
    openAuthModal("login");
    return;
  }

  var room = findRoomById(roomId);
  if (!room) return;

  if (!room.pendingRequests) room.pendingRequests = [];

  // Check if already pending
  for (var i = 0; i < room.pendingRequests.length; i++) {
    if (room.pendingRequests[i].email === currentUser.email) {
      showToast("You have already requested to join this room.", "info");
      return;
    }
  }

  // Check capacity
  if (room.members && room.members.length >= room.maxMembers) {
    showToast("This room has reached its maximum capacity.", "danger");
    return;
  }

  room.pendingRequests.push({
    email: currentUser.email,
    name: currentUser.name,
    time: "Just now"
  });

  saveRoomsToStorage();
  renderRooms();
  showToast("Join request sent to room host (" + room.creatorName + ")!", "success");

  // Send notification to room creator
  addNotification("Student " + currentUser.name + " requested to join your room: " + room.title);
  addActivityLog("fa-solid fa-paper-plane text-blue", "Requested to join: " + room.title);
}

function approveMember(applicantEmail) {
  var room = findRoomById(activeRoomId);
  if (!room) return;

  if (!currentUser || (room.creatorEmail !== currentUser.email && currentUser.role !== "admin")) {
    showToast("Only the host can approve member requests.", "danger");
    return;
  }

  // Remove from pending
  var newPending = [];
  var approvedName = applicantEmail;
  for (var i = 0; i < room.pendingRequests.length; i++) {
    if (room.pendingRequests[i].email === applicantEmail) {
      approvedName = room.pendingRequests[i].name;
    } else {
      newPending.push(room.pendingRequests[i]);
    }
  }
  room.pendingRequests = newPending;

  // Add to members
  if (!room.members) room.members = [];
  if (room.members.indexOf(applicantEmail) === -1) {
    room.members.push(applicantEmail);
  }

  saveRoomsToStorage();
  renderRoomDetail();
  showToast("Approved " + approvedName + " into the study room!", "success");

  // Notification for the user
  addNotification("Your request to join '" + room.title + "' was APPROVED by the host!");
}

function rejectMember(applicantEmail) {
  var room = findRoomById(activeRoomId);
  if (!room) return;

  if (!currentUser || (room.creatorEmail !== currentUser.email && currentUser.role !== "admin")) {
    showToast("Only the host can decline member requests.", "danger");
    return;
  }

  var newPending = [];
  for (var i = 0; i < room.pendingRequests.length; i++) {
    if (room.pendingRequests[i].email !== applicantEmail) {
      newPending.push(room.pendingRequests[i]);
    }
  }
  room.pendingRequests = newPending;

  saveRoomsToStorage();
  renderRoomDetail();
  showToast("Declined request.", "info");

  addNotification("Your request to join '" + room.title + "' was declined by the host.");
}

function leaveCurrentRoom() {
  if (!activeRoomId || !currentUser) return;
  var room = findRoomById(activeRoomId);
  if (!room) return;

  if (room.creatorEmail === currentUser.email) {
    showToast("Room creators cannot leave their own room. You can delete it or assign a new host.", "warning");
    return;
  }

  if (confirm("Are you sure you want to leave this study room?")) {
    var newMembers = [];
    for (var i = 0; i < room.members.length; i++) {
      if (room.members[i] !== currentUser.email) {
        newMembers.push(room.members[i]);
      }
    }
    room.members = newMembers;
    saveRoomsToStorage();

    showToast("You left '" + room.title + "'.", "info");
    addActivityLog("fa-solid fa-person-walking-arrow-right text-muted", "Left room: " + room.title);
    activeRoomId = null;
    navigateTo("explore");
  }
}


// ==========================================
// 10. INSIDE A STUDY ROOM (WORKSPACE & FOCUS MODE)
// ==========================================

function enterRoom(roomId) {
  if (!currentUser) {
    showToast("Please login to enter.", "warning");
    openAuthModal("login");
    return;
  }

  var room = findRoomById(roomId);
  if (!room) return;

  // Verify membership
  var isMember = room.members && room.members.indexOf(currentUser.email) !== -1;
  var isCreator = room.creatorEmail === currentUser.email;

  if (!isMember && !isCreator && currentUser.role !== "admin") {
    showToast("You are not an approved member of this room.", "danger");
    return;
  }

  activeRoomId = roomId;
  navigateTo("room-detail");
}

function renderRoomDetail() {
  var room = findRoomById(activeRoomId);
  if (!room) {
    navigateTo("explore");
    return;
  }

  // Header Details
  document.getElementById("room-detail-category").innerText = room.category;
  document.getElementById("room-detail-subject").innerText = room.subject;
  document.getElementById("room-detail-capacity").innerHTML = '<i class="fa-solid fa-users"></i> ' + (room.members ? room.members.length : 0) + ' / ' + room.maxMembers + ' Members';
  document.getElementById("room-detail-title").innerText = room.title;
  document.getElementById("room-detail-desc").innerText = room.description;

  // Creator Controls
  var isCreator = currentUser && (room.creatorEmail === currentUser.email || currentUser.role === "admin");
  var creatorControls = document.getElementById("room-creator-controls");
  var leaveBtn = document.getElementById("btn-leave-room");

  if (isCreator) {
    creatorControls.classList.remove("hidden");
    if (leaveBtn) leaveBtn.classList.add("hidden");
  } else {
    creatorControls.classList.add("hidden");
    if (leaveBtn) leaveBtn.classList.remove("hidden");
  }

  // Notes
  var notesTextarea = document.getElementById("room-notes-textarea");
  if (notesTextarea) {
    notesTextarea.value = room.notes || "";
  }

  // Members & Pending
  renderRoomMembers(room, isCreator);

  // Chat
  renderRoomChat(room);

  // Reviews
  renderRoomReviews(room);
}

function renderRoomMembers(room, isCreator) {
  var memberCountBadge = document.getElementById("side-member-count");
  var approvedList = document.getElementById("approved-members-list");
  var pendingBox = document.getElementById("pending-approval-box");
  var pendingList = document.getElementById("pending-members-list");
  var pendingCount = document.getElementById("pending-count");

  var members = room.members || [];
  if (memberCountBadge) memberCountBadge.innerText = members.length;

  // Render approved members
  var html = "";
  for (var i = 0; i < members.length; i++) {
    var email = members[i];
    var memberUser = findUserByEmail(email);
    var memberName = memberUser ? memberUser.name : email.split("@")[0];
    var initials = getInitials(memberName);
    var isHost = email === room.creatorEmail;

    html += '<div class="member-row">' +
      '<div class="member-row-left">' +
        '<div class="avatar-circle">' + initials + '</div>' +
        '<span class="member-name">' + escapeHtml(memberName) + '</span>' +
      '</div>' +
      '<span class="badge ' + (isHost ? 'badge-subject' : 'badge-neutral') + '">' + (isHost ? 'Host' : 'Member') + '</span>' +
    '</div>';
  }
  if (approvedList) approvedList.innerHTML = html;

  // Render pending requests if host
  var pending = room.pendingRequests || [];
  if (isCreator && pending.length > 0) {
    if (pendingBox) pendingBox.classList.remove("hidden");
    if (pendingCount) pendingCount.innerText = pending.length;

    var phtml = "";
    for (var j = 0; j < pending.length; j++) {
      var req = pending[j];
      phtml += '<div class="pending-row">' +
        '<span><strong>' + escapeHtml(req.name) + '</strong> <small class="text-muted">(' + req.time + ')</small></span>' +
        '<div class="pending-actions">' +
          '<button class="btn btn-primary btn-xs" onclick="approveMember(\'' + req.email + '\')" title="Approve"><i class="fa-solid fa-check"></i></button>' +
          '<button class="btn btn-danger btn-xs" onclick="rejectMember(\'' + req.email + '\')" title="Decline"><i class="fa-solid fa-xmark"></i></button>' +
        '</div>' +
      '</div>';
    }
    if (pendingList) pendingList.innerHTML = phtml;
  } else {
    if (pendingBox) pendingBox.classList.add("hidden");
  }
}

function findUserByEmail(email) {
  for (var i = 0; i < userList.length; i++) {
    if (userList[i].email.toLowerCase() === email.toLowerCase()) {
      return userList[i];
    }
  }
  return null;
}

function toggleFocusMode() {
  var body = document.body;
  if (body.classList.contains("focus-mode-active")) {
    body.classList.remove("focus-mode-active");
    document.getElementById("btn-focus-mode").innerHTML = '<i class="fa-solid fa-expand"></i> Focus Mode';
    showToast("Exited Focus Mode", "info");
  } else {
    body.classList.add("focus-mode-active");
    document.getElementById("btn-focus-mode").innerHTML = '<i class="fa-solid fa-compress"></i> Exit Focus';
    showToast("Focus Mode Activated! Distractions minimized.", "success");
  }
}


// ==========================================
// 11. POMODORO TIMER (GROUP & SOLO)
// ==========================================

function updateTimerDisplay() {
  var minutes = Math.floor(timerSecondsLeft / 60);
  var seconds = timerSecondsLeft % 60;
  var formatted = (minutes < 10 ? "0" : "") + minutes + ":" + (seconds < 10 ? "0" : "") + seconds;

  var display = document.getElementById("timer-time-display");
  if (display) display.innerText = formatted;

  // SVG Circular Ring calculation
  // Radius = 95 => Circumference = 2 * PI * 95 ≈ 596.9
  var ring = document.getElementById("timer-progress-ring");
  if (ring) {
    var fraction = timerSecondsLeft / timerTotalSeconds;
    var offset = 596.9 * (1 - fraction);
    ring.style.strokeDashoffset = offset;
  }
}

function toggleTimer() {
  var btn = document.getElementById("btn-timer-toggle");

  if (isTimerRunning) {
    // Pause
    clearInterval(timerInterval);
    isTimerRunning = false;
    if (btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> Resume';
    showToast("Pomodoro timer paused", "info");
  } else {
    // Start
    isTimerRunning = true;
    if (btn) btn.innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
    showToast("Pomodoro started! Stay focused.", "success");

    timerInterval = setInterval(function() {
      if (timerSecondsLeft > 0) {
        timerSecondsLeft--;
        updateTimerDisplay();
      } else {
        // Timer completed!
        clearInterval(timerInterval);
        isTimerRunning = false;
        playTimerAlarmSound();
        if (btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> Start';

        // Add study time to currentUser
        var sessionMinutes = Math.round(timerTotalSeconds / 60);
        recordCompletedStudy(sessionMinutes);

        showToast("🔔 Time's up! Great job completing " + sessionMinutes + " minutes of focus!", "success");
        addNotification("Pomodoro session completed! +" + sessionMinutes + " minutes logged to your progress.");
      }
    }, 1000);
  }
}

function resetTimer() {
  clearInterval(timerInterval);
  isTimerRunning = false;
  timerSecondsLeft = timerTotalSeconds;
  var btn = document.getElementById("btn-timer-toggle");
  if (btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> Start';
  updateTimerDisplay();
  showToast("Timer reset.", "info");
}

function setTimerMode(mode, minutes) {
  clearInterval(timerInterval);
  isTimerRunning = false;
  timerMode = mode;
  timerTotalSeconds = minutes * 60;
  timerSecondsLeft = timerTotalSeconds;

  // Update button highlights
  var modeButtons = document.querySelectorAll(".mode-btn");
  for (var i = 0; i < modeButtons.length; i++) {
    if (modeButtons[i].getAttribute("data-mode") === mode) {
      modeButtons[i].classList.add("active");
    } else {
      modeButtons[i].classList.remove("active");
    }
  }

  var statusText = document.getElementById("timer-status-text");
  if (statusText) {
    if (mode === "work") statusText.innerText = "FOCUS TIME";
    else if (mode === "short-break") statusText.innerText = "SHORT BREAK";
    else if (mode === "long-break") statusText.innerText = "LONG BREAK";
    else statusText.innerText = "CUSTOM SESSION";
  }

  var btn = document.getElementById("btn-timer-toggle");
  if (btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> Start';

  updateTimerDisplay();
}

function openCustomTimerPrompt() {
  var input = prompt("Enter custom session duration in minutes (1 to 120):", "30");
  if (input !== null) {
    var mins = parseInt(input, 10);
    if (!isNaN(mins) && mins >= 1 && mins <= 120) {
      setTimerMode("custom", mins);
    } else {
      showToast("Please enter a valid number of minutes between 1 and 120.", "warning");
    }
  }
}

// Record study time helper
function recordCompletedStudy(minutes) {
  if (!currentUser) return;
  var hours = minutes / 60;
  currentUser.studyHours = (currentUser.studyHours || 0) + hours;

  // Update in userList
  for (var i = 0; i < userList.length; i++) {
    if (userList[i].email === currentUser.email) {
      userList[i].studyHours = currentUser.studyHours;
      break;
    }
  }

  saveUsersToStorage();
  saveCurrentUserToStorage();
  addActivityLog("fa-solid fa-clock text-green", "Completed " + minutes + "-minute focus Pomodoro session");
  updateUserInterface();
}

// SOLO POMODORO TIMER
function updateSoloTimerDisplay() {
  var minutes = Math.floor(soloTimerSecondsLeft / 60);
  var seconds = soloTimerSecondsLeft % 60;
  var formatted = (minutes < 10 ? "0" : "") + minutes + ":" + (seconds < 10 ? "0" : "") + seconds;

  var display = document.getElementById("solo-timer-display");
  if (display) display.innerText = formatted;

  var ring = document.getElementById("solo-progress-ring");
  if (ring) {
    var fraction = soloTimerSecondsLeft / soloTimerTotalSeconds;
    var offset = 596.9 * (1 - fraction);
    ring.style.strokeDashoffset = offset;
  }
}

function toggleSoloTimer() {
  var btn = document.getElementById("btn-solo-toggle");

  if (isSoloTimerRunning) {
    clearInterval(soloTimerInterval);
    isSoloTimerRunning = false;
    if (btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> Resume';
    showToast("Solo timer paused", "info");
  } else {
    isSoloTimerRunning = true;
    if (btn) btn.innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
    showToast("Solo focus timer started!", "success");

    soloTimerInterval = setInterval(function() {
      if (soloTimerSecondsLeft > 0) {
        soloTimerSecondsLeft--;
        updateSoloTimerDisplay();
      } else {
        clearInterval(soloTimerInterval);
        isSoloTimerRunning = false;
        playTimerAlarmSound();
        if (btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> Start';

        var sessionMinutes = Math.round(soloTimerTotalSeconds / 60);
        recordCompletedStudy(sessionMinutes);

        showToast("🎉 Solo Focus Session Complete! +" + sessionMinutes + " minutes added.", "success");
      }
    }, 1000);
  }
}

function resetSoloTimer() {
  clearInterval(soloTimerInterval);
  isSoloTimerRunning = false;
  soloTimerSecondsLeft = soloTimerTotalSeconds;
  var btn = document.getElementById("btn-solo-toggle");
  if (btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> Start';
  updateSoloTimerDisplay();
}

function setSoloTimer(minutes, label) {
  clearInterval(soloTimerInterval);
  isSoloTimerRunning = false;
  soloTimerTotalSeconds = minutes * 60;
  soloTimerSecondsLeft = soloTimerTotalSeconds;

  document.getElementById("solo-timer-label").innerText = label.toUpperCase();
  var btn = document.getElementById("btn-solo-toggle");
  if (btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> Start';

  updateSoloTimerDisplay();
}

// Web Audio synthesizer beep for timer alarm
function playTimerAlarmSound() {
  try {
    var ctx = getAudioContext();
    if (!ctx) return;

    var osc = ctx.createOscillator();
    var gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15); // A5

    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.8);
  } catch (e) {
    console.log("Audio alert playback error", e);
  }
}


// ==========================================
// 12. ROOM CHAT & SHARED NOTES
// ==========================================

function renderRoomChat(room) {
  var container = document.getElementById("chat-messages-container");
  if (!container) return;

  var messages = room.chatMessages || [];
  if (messages.length === 0) {
    container.innerHTML = '<div class="text-muted text-xs" style="text-align: center; margin: auto;">No messages yet. Say hi to fellow study room members!</div>';
    return;
  }

  var html = "";
  for (var i = 0; i < messages.length; i++) {
    var msg = messages[i];
    var isMine = currentUser && (msg.senderEmail === currentUser.email);

    html += '<div class="chat-bubble ' + (isMine ? 'mine' : 'others') + '">' +
      '<span class="chat-author">' + escapeHtml(msg.senderName) + '</span>' +
      '<div>' + escapeHtml(msg.text) + '</div>' +
      '<span class="chat-time">' + msg.time + '</span>' +
    '</div>';
  }

  container.innerHTML = html;
  container.scrollTop = container.scrollHeight;
}

function handleChatKeyDown(event) {
  if (event.key === "Enter") {
    sendChatMessage();
  }
}

function sendChatMessage() {
  if (!currentUser) {
    showToast("Please login to send messages.", "warning");
    return;
  }

  var input = document.getElementById("chat-input-text");
  var text = input.value.trim();
  if (text.length === 0) return;

  var room = findRoomById(activeRoomId);
  if (!room) return;

  if (!room.chatMessages) room.chatMessages = [];

  var now = new Date();
  var hours = now.getHours();
  var mins = now.getMinutes();
  var ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12;
  var timeStr = hours + ":" + (mins < 10 ? "0" : "") + mins + " " + ampm;

  room.chatMessages.push({
    senderName: currentUser.name,
    senderEmail: currentUser.email,
    text: text,
    time: timeStr
  });

  saveRoomsToStorage();
  input.value = "";
  renderRoomChat(room);
}

function insertEmoji(emoji) {
  var input = document.getElementById("chat-input-text");
  input.value += emoji;
  input.focus();
}

// SHARED NOTES
function handleNotesInput() {
  var status = document.getElementById("notes-status-text");
  if (status) {
    status.innerHTML = '<i class="fa-solid fa-arrows-rotate fa-spin text-warning"></i> Saving changes...';
  }
  // Debounce save
  if (window.notesSaveTimeout) clearTimeout(window.notesSaveTimeout);
  window.notesSaveTimeout = setTimeout(function() {
    saveRoomNotes();
  }, 1000);
}

function saveRoomNotes() {
  var textarea = document.getElementById("room-notes-textarea");
  var room = findRoomById(activeRoomId);
  if (!room || !textarea) return;

  room.notes = textarea.value;
  saveRoomsToStorage();

  var status = document.getElementById("notes-status-text");
  if (status) {
    status.innerHTML = '<i class="fa-solid fa-check text-green"></i> All changes saved';
  }
}

function clearRoomNotes() {
  if (confirm("Clear all shared notes in this study room?")) {
    var textarea = document.getElementById("room-notes-textarea");
    if (textarea) textarea.value = "";
    saveRoomNotes();
    showToast("Notes cleared.", "info");
  }
}

function insertNoteBullet() {
  var textarea = document.getElementById("room-notes-textarea");
  textarea.value += "\n• ";
  textarea.focus();
  saveRoomNotes();
}

function insertNoteTimestamp() {
  var textarea = document.getElementById("room-notes-textarea");
  var time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  textarea.value += "\n[" + time + "] ";
  textarea.focus();
  saveRoomNotes();
}


// ==========================================
// 13. SOLO STUDY & SYNTHESIZED AMBIENT SOUND
// ==========================================

function getAudioContext() {
  if (!audioContext) {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      audioContext = new AudioCtx();
      ambientMasterGain = audioContext.createGain();
      ambientMasterGain.gain.setValueAtTime(ambientVolume, audioContext.currentTime);
      ambientMasterGain.connect(audioContext.destination);
    }
  }
  if (audioContext && audioContext.state === "suspended") {
    audioContext.resume();
  }
  return audioContext;
}

function changeAmbientVolume(val) {
  ambientVolume = parseFloat(val);
  if (ambientMasterGain && audioContext) {
    ambientMasterGain.gain.setValueAtTime(ambientVolume, audioContext.currentTime);
  }
}

function toggleAmbientSound(type) {
  var ctx = getAudioContext();
  if (!ctx) {
    showToast("Web Audio not supported by this browser.", "warning");
    return;
  }

  var card = document.getElementById("sound-card-" + type);
  var status = document.getElementById("sound-status-" + type);
  var btn = document.getElementById("btn-sound-" + type);

  if (activeAmbientTracks[type]) {
    // Stop sound
    stopAmbientSound(type);
    card.classList.remove("active");
    status.innerText = "Off";
    btn.innerHTML = '<i class="fa-solid fa-play"></i> Play';
    showToast("Stopped " + type + " ambient track", "info");
  } else {
    // Start sound
    startAmbientSound(type, ctx);
    card.classList.add("active");
    status.innerText = "Playing";
    btn.innerHTML = '<i class="fa-solid fa-stop"></i> Stop';
    showToast("Playing synthesized " + type + " ambient audio", "success");
  }
}

function startAmbientSound(type, ctx) {
  var bufferSize = ctx.sampleRate * 2;
  var noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  var output = noiseBuffer.getChannelData(0);

  // Generate pink/white noise for rain, white noise, and waves
  var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (var i = 0; i < bufferSize; i++) {
    var white = Math.random() * 2 - 1;
    // Pink noise filter approximation
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
    output[i] *= 0.11;
    b6 = white * 0.115926;
  }

  var whiteNoiseSource = ctx.createBufferSource();
  whiteNoiseSource.buffer = noiseBuffer;
  whiteNoiseSource.loop = true;

  var filter = ctx.createBiquadFilter();
  var trackGain = ctx.createGain();

  if (type === "rain") {
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1000, ctx.currentTime);
    trackGain.gain.setValueAtTime(0.4, ctx.currentTime);
    whiteNoiseSource.connect(filter);
    filter.connect(trackGain);
  } else if (type === "whitenoise") {
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(650, ctx.currentTime);
    filter.Q.setValueAtTime(1.2, ctx.currentTime);
    trackGain.gain.setValueAtTime(0.35, ctx.currentTime);
    whiteNoiseSource.connect(filter);
    filter.connect(trackGain);
  } else if (type === "waves") {
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(450, ctx.currentTime);

    // LFO to modulate gain like ocean swell
    var lfo = ctx.createOscillator();
    var lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(0.12, ctx.currentTime); // Wave period ~8 sec
    lfoGain.gain.setValueAtTime(0.25, ctx.currentTime);
    lfo.connect(lfoGain.gain);
    lfo.start();

    trackGain.gain.setValueAtTime(0.3, ctx.currentTime);
    whiteNoiseSource.connect(filter);
    filter.connect(lfoGain);
    lfoGain.connect(trackGain);
  } else if (type === "cafe") {
    // Low binaural tone hum
    var osc1 = ctx.createOscillator();
    var osc2 = ctx.createOscillator();
    osc1.type = "sine";
    osc2.type = "sine";
    osc1.frequency.setValueAtTime(120, ctx.currentTime);
    osc2.frequency.setValueAtTime(126, ctx.currentTime); // 6Hz binaural beat (Alpha relaxation)

    trackGain.gain.setValueAtTime(0.15, ctx.currentTime);
    osc1.connect(trackGain);
    osc2.connect(trackGain);
    osc1.start();
    osc2.start();

    trackGain.connect(ambientMasterGain);
    activeAmbientTracks[type] = {
      stop: function() {
        osc1.stop();
        osc2.stop();
      }
    };
    return;
  }

  trackGain.connect(ambientMasterGain);
  whiteNoiseSource.start();

  activeAmbientTracks[type] = {
    source: whiteNoiseSource,
    stop: function() {
      whiteNoiseSource.stop();
    }
  };
}

function stopAmbientSound(type) {
  if (activeAmbientTracks[type]) {
    try {
      activeAmbientTracks[type].stop();
    } catch (e) {}
    activeAmbientTracks[type] = null;
  }
}


// ==========================================
// 14. SOLO STUDY TASKS CHECKLIST
// ==========================================

function renderSoloTasks() {
  var list = document.getElementById("task-items-list");
  var badge = document.getElementById("tasks-remaining-badge");
  if (!list) return;

  var completedCount = 0;
  var html = "";

  for (var i = 0; i < soloTasks.length; i++) {
    var task = soloTasks[i];
    if (task.completed) completedCount++;

    // Filter logic
    if (soloTaskFilter === "active" && task.completed) continue;
    if (soloTaskFilter === "completed" && !task.completed) continue;

    html += '<div class="task-item ' + (task.completed ? 'done' : '') + '">' +
      '<div class="task-item-left">' +
        '<input type="checkbox" class="task-checkbox" ' + (task.completed ? 'checked' : '') + ' onchange="toggleTaskStatus(\'' + task.id + '\')">' +
        '<span class="task-text">' + escapeHtml(task.text) + '</span>' +
      '</div>' +
      '<button class="task-delete-btn" onclick="deleteTask(\'' + task.id + '\')" title="Delete Task"><i class="fa-solid fa-trash-can"></i></button>' +
    '</div>';
  }

  if (badge) badge.innerText = completedCount + " / " + soloTasks.length + " Done";

  if (html === "") {
    list.innerHTML = '<div class="text-muted text-xs" style="text-align: center; padding: 1rem;">No tasks here. Add one above!</div>';
  } else {
    list.innerHTML = html;
  }
}

function handleTaskKeyDown(event) {
  if (event.key === "Enter") {
    addNewTask();
  }
}

function addNewTask() {
  var input = document.getElementById("task-input-text");
  var text = input.value.trim();
  if (text.length === 0) return;

  var newTask = {
    id: "task_" + Date.now(),
    text: text,
    completed: false
  };

  soloTasks.unshift(newTask);
  saveTasksToStorage();
  input.value = "";
  renderSoloTasks();
  showToast("Task added to your study list", "success");
}

function toggleTaskStatus(taskId) {
  for (var i = 0; i < soloTasks.length; i++) {
    if (soloTasks[i].id === taskId) {
      soloTasks[i].completed = !soloTasks[i].completed;
      if (soloTasks[i].completed) {
        showToast("Task completed! 🎉", "success");
        addActivityLog("fa-solid fa-check text-green", "Finished task: " + soloTasks[i].text);
      }
      break;
    }
  }
  saveTasksToStorage();
  renderSoloTasks();
}

function deleteTask(taskId) {
  var newTasks = [];
  for (var i = 0; i < soloTasks.length; i++) {
    if (soloTasks[i].id !== taskId) {
      newTasks.push(soloTasks[i]);
    }
  }
  soloTasks = newTasks;
  saveTasksToStorage();
  renderSoloTasks();
}

function clearCompletedTasks() {
  var remaining = [];
  for (var i = 0; i < soloTasks.length; i++) {
    if (!soloTasks[i].completed) {
      remaining.push(soloTasks[i]);
    }
  }
  soloTasks = remaining;
  saveTasksToStorage();
  renderSoloTasks();
  showToast("Cleared finished tasks.", "info");
}

function filterTasks(filter) {
  soloTaskFilter = filter;
  var tabs = document.querySelectorAll(".task-tab");
  for (var i = 0; i < tabs.length; i++) {
    if (tabs[i].getAttribute("data-filter") === filter) {
      tabs[i].classList.add("active");
    } else {
      tabs[i].classList.remove("active");
    }
  }
  renderSoloTasks();
}


// ==========================================
// 15. PROGRESS TRACKING & CSS BAR CHART
// ==========================================

function renderProgressView() {
  if (!currentUser) return;

  // Stat Numbers
  var totalHours = currentUser.studyHours || 0;
  var streak = currentUser.streakDays || 1;

  var completedTasksCount = 0;
  for (var t = 0; t < soloTasks.length; t++) {
    if (soloTasks[t].completed) completedTasksCount++;
  }

  // Count pomodoros roughly (each 25 min = 0.416 hrs)
  var sessionCount = Math.round(totalHours / 0.42);

  document.getElementById("stats-total-hours").innerText = totalHours.toFixed(1);
  document.getElementById("stats-streak-days").innerText = streak;
  document.getElementById("stats-sessions-count").innerText = sessionCount;
  document.getElementById("stats-tasks-completed").innerText = completedTasksCount;

  // Render Weekly CSS Bar Chart
  renderWeeklyChart(totalHours);

  // Render Activity Log
  renderActivityTimeline();
}

function renderWeeklyChart(totalHours) {
  var chartContainer = document.getElementById("weekly-bar-chart");
  if (!chartContainer) return;

  // Distribute hours across Mon-Sun realistically for display
  var days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  var dayShares = [0.15, 0.2, 0.18, 0.22, 0.12, 0.08, 0.05];
  var maxVal = Math.max(totalHours * 0.25, 4.0); // max scale for 100% height

  var html = "";
  for (var i = 0; i < days.length; i++) {
    var dayHours = (totalHours * dayShares[i]).toFixed(1);
    var heightPercent = Math.min(Math.round((dayHours / maxVal) * 100), 100);
    if (heightPercent < 8) heightPercent = 8; // min visible bar

    html += '<div class="chart-col">' +
      '<span class="chart-val-label">' + dayHours + 'h</span>' +
      '<div class="chart-bar-wrap">' +
        '<div class="chart-bar" style="height: ' + heightPercent + '%;"></div>' +
      '</div>' +
      '<span class="chart-day-label">' + days[i] + '</span>' +
    '</div>';
  }

  chartContainer.innerHTML = html;
}

function renderActivityTimeline() {
  var timeline = document.getElementById("activity-timeline");
  if (!timeline) return;

  if (activityLogs.length === 0) {
    timeline.innerHTML = '<div class="text-muted text-xs">No recent activity logged.</div>';
    return;
  }

  var html = "";
  for (var i = 0; i < activityLogs.length; i++) {
    var log = activityLogs[i];
    html += '<div class="activity-item">' +
      '<i class="' + log.icon + ' activity-icon"></i>' +
      '<div class="activity-details">' +
        '<div class="activity-text">' + escapeHtml(log.text) + '</div>' +
        '<div class="activity-time">' + log.time + '</div>' +
      '</div>' +
    '</div>';
  }

  timeline.innerHTML = html;
}

function addActivityLog(icon, text) {
  activityLogs.unshift({
    icon: icon,
    text: text,
    time: "Just now"
  });
  if (activityLogs.length > 20) activityLogs.pop();
  saveLogsToStorage();
}

function clearActivityLogs() {
  activityLogs = [];
  saveLogsToStorage();
  renderActivityTimeline();
  showToast("Activity history cleared.", "info");
}

// LEADERBOARD
function renderLeaderboard() {
  var tbody = document.getElementById("leaderboard-table-body");
  if (!tbody) return;

  // Clone users and sort by studyHours descending
  var sorted = [];
  for (var i = 0; i < userList.length; i++) {
    if (userList[i].role !== "admin") {
      sorted.push(userList[i]);
    }
  }

  sorted.sort(function(a, b) {
    return (b.studyHours || 0) - (a.studyHours || 0);
  });

  var html = "";
  for (var j = 0; j < sorted.length; j++) {
    var u = sorted[j];
    var medal = "";
    if (j === 0) medal = "🥇";
    else if (j === 1) medal = "🥈";
    else if (j === 2) medal = "🥉";
    else medal = "#" + (j + 1);

    var isMe = currentUser && (u.email === currentUser.email);

    html += '<tr style="' + (isMe ? 'background-color: var(--color-orange-subtle); font-weight: 600;' : '') + '">' +
      '<td class="rank-pill">' + medal + '</td>' +
      '<td>' +
        '<div style="display:flex; align-items:center; gap:0.5rem;">' +
          '<div class="avatar-circle">' + getInitials(u.name) + '</div>' +
          '<span>' + escapeHtml(u.name) + (isMe ? ' (You)' : '') + '</span>' +
        '</div>' +
      '</td>' +
      '<td>' + u.regNumber + '</td>' +
      '<td>' + u.course + ' (' + u.year + ')</td>' +
      '<td><span class="highlight font-bold">' + (u.studyHours || 0).toFixed(1) + ' hrs</span></td>' +
      '<td>🔥 ' + (u.streakDays || 1) + ' Days</td>' +
    '</tr>';
  }

  tbody.innerHTML = html;
}


// ==========================================
// 16. ROOM RATINGS & REVIEWS
// ==========================================

function setReviewRating(rating) {
  selectedReviewRating = rating;
  var stars = document.querySelectorAll("#star-rating-selector .fa-star");
  for (var i = 0; i < stars.length; i++) {
    var starVal = parseInt(stars[i].getAttribute("data-rating"), 10);
    if (starVal <= rating) {
      stars[i].classList.add("active");
    } else {
      stars[i].classList.remove("active");
    }
  }
}

function submitRoomReview() {
  if (!currentUser) {
    showToast("Please login to write a review.", "warning");
    openAuthModal("login");
    return;
  }

  var input = document.getElementById("review-comment-input");
  var comment = input.value.trim();
  if (comment.length < 3) {
    showToast("Please share a brief comment (min 3 characters).", "warning");
    return;
  }

  var room = findRoomById(activeRoomId);
  if (!room) return;

  if (!room.ratings) room.ratings = [];

  room.ratings.unshift({
    reviewerName: currentUser.name,
    rating: selectedReviewRating,
    comment: comment,
    time: "Just now"
  });

  saveRoomsToStorage();
  input.value = "";
  renderRoomReviews(room);
  showToast("Thank you! Review posted.", "success");
  addActivityLog("fa-solid fa-star text-warning", "Reviewed room: " + room.title);
}

function renderRoomReviews(room) {
  var list = document.getElementById("room-reviews-list");
  var avgBadgeScore = document.getElementById("room-avg-score");
  var countSpan = document.getElementById("room-review-count");

  var reviews = room.ratings || [];
  var avg = getRoomAverageRating(room);

  if (avgBadgeScore) avgBadgeScore.innerText = avg > 0 ? avg.toFixed(1) : "5.0";
  if (countSpan) countSpan.innerText = reviews.length;

  if (!list) return;

  if (reviews.length === 0) {
    list.innerHTML = '<div class="text-muted text-xs">No reviews yet for this study room. Be the first to rate!</div>';
    return;
  }

  var html = "";
  for (var i = 0; i < reviews.length; i++) {
    var rev = reviews[i];
    var starsHtml = "";
    for (var s = 1; s <= 5; s++) {
      starsHtml += '<i class="fa-solid fa-star ' + (s <= rev.rating ? 'text-warning' : 'text-muted') + '"></i>';
    }

    html += '<div class="review-item">' +
      '<div class="review-item-header">' +
        '<span class="reviewer-name">' + escapeHtml(rev.reviewerName) + '</span>' +
        '<div class="review-stars">' + starsHtml + '</div>' +
      '</div>' +
      '<p class="review-comment">' + escapeHtml(rev.comment) + '</p>' +
      '<small class="text-muted text-xs">' + rev.time + '</small>' +
    '</div>';
  }

  list.innerHTML = html;
}


// ==========================================
// 17. NOTIFICATIONS SYSTEM
// ==========================================

function toggleNotifications() {
  var dropdown = document.getElementById("notif-dropdown");
  if (!dropdown) return;

  if (dropdown.classList.contains("hidden")) {
    dropdown.classList.remove("hidden");
    renderNotificationList();
  } else {
    dropdown.classList.add("hidden");
  }
}

function renderNotificationList() {
  var container = document.getElementById("notif-list");
  if (!container) return;

  if (notificationList.length === 0) {
    container.innerHTML = '<div class="text-muted text-xs" style="text-align:center; padding:1rem;">No notifications.</div>';
    return;
  }

  var html = "";
  for (var i = 0; i < notificationList.length; i++) {
    var notif = notificationList[i];
    html += '<div class="notif-item ' + (notif.read ? 'read' : '') + '">' +
      '<div>' + escapeHtml(notif.text) + '</div>' +
      '<span class="notif-item-time">' + notif.time + '</span>' +
    '</div>';
  }

  container.innerHTML = html;
}

function updateNotificationBadge() {
  var badge = document.getElementById("notif-badge-count");
  if (!badge) return;

  var unreadCount = 0;
  for (var i = 0; i < notificationList.length; i++) {
    if (!notificationList[i].read) unreadCount++;
  }

  if (unreadCount > 0) {
    badge.innerText = unreadCount;
    badge.classList.remove("hidden");
  } else {
    badge.classList.add("hidden");
  }
}

function markAllNotificationsAsRead() {
  for (var i = 0; i < notificationList.length; i++) {
    notificationList[i].read = true;
  }
  saveNotificationsToStorage();
  updateNotificationBadge();
  renderNotificationList();
  showToast("All notifications marked as read.", "info");
}

function addNotification(text) {
  notificationList.unshift({
    id: "notif_" + Date.now(),
    text: text,
    time: "Just now",
    read: false
  });
  saveNotificationsToStorage();
  updateNotificationBadge();
}


// ==========================================
// 18. ADMIN PANEL (MODERATION & METRICS)
// ==========================================

function renderAdminPanel() {
  if (!currentUser || currentUser.role !== "admin") return;

  // Metrics
  document.getElementById("admin-stat-users").innerText = userList.length;
  document.getElementById("admin-stat-rooms").innerText = roomList.length;

  var cumulativeHours = 0;
  for (var u = 0; u < userList.length; u++) {
    cumulativeHours += (userList[u].studyHours || 0);
  }
  document.getElementById("admin-stat-hours").innerText = cumulativeHours.toFixed(1) + " hrs";

  // Render User Accounts Table
  renderAdminUsersTable();

  // Render Rooms Moderation Table
  renderAdminRoomsTable();

  // Render Reviews Moderation
  renderAdminReviewsList();
}

function switchAdminTab(tab) {
  var tabs = document.querySelectorAll(".admin-tab-btn");
  var contents = document.querySelectorAll(".admin-tab-content");

  for (var i = 0; i < tabs.length; i++) {
    tabs[i].classList.remove("active");
  }
  for (var j = 0; j < contents.length; j++) {
    contents[j].classList.add("hidden");
  }

  if (tab === "users") {
    tabs[0].classList.add("active");
    document.getElementById("admin-tab-users").classList.remove("hidden");
  } else if (tab === "rooms") {
    tabs[1].classList.add("active");
    document.getElementById("admin-tab-rooms").classList.remove("hidden");
  } else if (tab === "comments") {
    tabs[2].classList.add("active");
    document.getElementById("admin-tab-comments").classList.remove("hidden");
  }
}

function renderAdminUsersTable() {
  var tbody = document.getElementById("admin-users-table-body");
  if (!tbody) return;

  var html = "";
  for (var i = 0; i < userList.length; i++) {
    var user = userList[i];
    var isSelf = currentUser && (user.email === currentUser.email);

    html += '<tr>' +
      '<td><strong>' + escapeHtml(user.name) + '</strong></td>' +
      '<td>' + user.regNumber + '</td>' +
      '<td>' + user.email + '</td>' +
      '<td><span class="badge ' + (user.role === 'admin' ? 'badge-subject' : 'badge-neutral') + '">' + user.role + '</span></td>' +
      '<td><span class="badge ' + (user.isBlocked ? 'badge-category' : 'badge-members') + '">' + (user.isBlocked ? 'Blocked' : 'Active') + '</span></td>' +
      '<td>' +
        (isSelf ? '<span class="text-muted text-xs">Current Admin</span>' :
          '<button class="btn btn-secondary btn-xs" onclick="toggleBlockUser(\'' + user.email + '\')">' + (user.isBlocked ? 'Unblock' : 'Block') + '</button> ' +
          '<button class="btn btn-danger btn-xs" onclick="adminDeleteUser(\'' + user.email + '\')"><i class="fa-solid fa-trash-can"></i></button>'
        ) +
      '</td>' +
    '</tr>';
  }

  tbody.innerHTML = html;
}

function toggleBlockUser(email) {
  for (var i = 0; i < userList.length; i++) {
    if (userList[i].email === email) {
      userList[i].isBlocked = !userList[i].isBlocked;
      showToast("User status updated for " + userList[i].name, "info");
      break;
    }
  }
  saveUsersToStorage();
  renderAdminUsersTable();
}

function adminDeleteUser(email) {
  if (confirm("Delete user account for " + email + "?")) {
    var newUsers = [];
    for (var i = 0; i < userList.length; i++) {
      if (userList[i].email !== email) {
        newUsers.push(userList[i]);
      }
    }
    userList = newUsers;
    saveUsersToStorage();
    renderAdminPanel();
    showToast("User account deleted.", "info");
  }
}

function renderAdminRoomsTable() {
  var tbody = document.getElementById("admin-rooms-table-body");
  if (!tbody) return;

  var html = "";
  for (var i = 0; i < roomList.length; i++) {
    var room = roomList[i];
    html += '<tr>' +
      '<td><strong>' + escapeHtml(room.title) + '</strong></td>' +
      '<td><span class="badge badge-category">' + room.category + '</span></td>' +
      '<td>' + escapeHtml(room.creatorName) + '</td>' +
      '<td>' + (room.members ? room.members.length : 0) + ' / ' + room.maxMembers + '</td>' +
      '<td>' +
        '<button class="btn btn-danger btn-xs" onclick="confirmDeleteRoom(\'' + room.id + '\')"><i class="fa-solid fa-trash-can"></i> Delete</button>' +
      '</td>' +
    '</tr>';
  }

  tbody.innerHTML = html;
}

function renderAdminReviewsList() {
  var container = document.getElementById("admin-comments-list");
  if (!container) return;

  var html = "";
  var foundAny = false;

  for (var r = 0; r < roomList.length; r++) {
    var room = roomList[r];
    if (room.ratings && room.ratings.length > 0) {
      for (var c = 0; c < room.ratings.length; c++) {
        foundAny = true;
        var rev = room.ratings[c];
        html += '<div class="admin-comment-row">' +
          '<div>' +
            '<div><strong>' + escapeHtml(rev.reviewerName) + '</strong> on <em>' + escapeHtml(room.title) + '</em></div>' +
            '<div class="text-muted text-xs">"' + escapeHtml(rev.comment) + '" (' + rev.rating + ' stars)</div>' +
          '</div>' +
          '<button class="btn btn-danger btn-xs" onclick="adminDeleteComment(\'' + room.id + '\', ' + c + ')"><i class="fa-solid fa-trash-can"></i> Remove</button>' +
        '</div>';
      }
    }
  }

  if (!foundAny) {
    container.innerHTML = '<div class="text-muted text-xs">No reviews submitted on any rooms yet.</div>';
  } else {
    container.innerHTML = html;
  }
}

function adminDeleteComment(roomId, commentIndex) {
  var room = findRoomById(roomId);
  if (!room || !room.ratings) return;

  room.ratings.splice(commentIndex, 1);
  saveRoomsToStorage();
  renderAdminReviewsList();
  showToast("Comment removed by admin moderation.", "info");
}

function resetAllDemoData() {
  if (confirm("Reset all platform data back to default sample rooms and users?")) {
    localStorage.clear();
    initDefaultData();
    updateUserInterface();
    renderRooms();
    renderAdminPanel();
    showToast("Platform data reset to default demo values.", "success");
  }
}


// ==========================================
// 19. KEYBOARD SHORTCUTS & DAILY QUOTE
// ==========================================

function loadRandomQuote() {
  var index = Math.floor(Math.random() * motivationalQuotes.length);
  var quote = motivationalQuotes[index];
  document.getElementById("quote-text").innerText = '"' + quote.text + '"';
  document.getElementById("quote-author").innerText = "— " + quote.author;
}

// Global Keyboard Shortcut: Space starts or pauses the active timer
window.addEventListener("keydown", function(event) {
  // Ignore spacebar if user is typing in an input or textarea
  var tag = event.target.tagName.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") {
    return;
  }

  if (event.code === "Space" || event.key === " ") {
    event.preventDefault(); // prevent scrolling
    var roomView = document.getElementById("view-room-detail");
    var soloView = document.getElementById("view-solo");

    if (roomView && roomView.classList.contains("active")) {
      toggleTimer();
    } else if (soloView && soloView.classList.contains("active")) {
      toggleSoloTimer();
    }
  }
});

// Helper to sanitize HTML characters
function escapeHtml(text) {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}


// ==========================================
// 20. APPLICATION INITIALIZATION (ON LOAD)
// ==========================================
window.addEventListener("DOMContentLoaded", function() {
  // 1. Initialize data from storage or seed defaults
  initDefaultData();

  // 2. Apply theme preference
  applySavedTheme();

  // 3. Update top navbar, streak, and user status
  updateUserInterface();

  // 4. Initial Quote
  loadRandomQuote();

  // 5. Setup Timers display
  updateTimerDisplay();
  updateSoloTimerDisplay();

  // 6. Render main rooms view or view specified in URL hash
  var initialHash = window.location.hash.replace("#", "");
  if (initialHash && ["explore", "solo", "progress", "leaderboard", "admin"].indexOf(initialHash) !== -1) {
    navigateTo(initialHash);
  } else if (initialHash && initialHash.indexOf("room_") === 0) {
    enterRoom(initialHash);
  } else {
    renderRooms();
  }

  // Support URL hash changes
  window.addEventListener("hashchange", function() {
    var hash = window.location.hash.replace("#", "");
    if (hash && ["explore", "solo", "progress", "leaderboard", "admin"].indexOf(hash) !== -1) {
      navigateTo(hash);
    } else if (hash && hash.indexOf("room_") === 0) {
      enterRoom(hash);
    }
  });

  // Ensure logo renders with fallback if logo.png is ever missing
  var navLogo = document.getElementById("nav-brand-logo");
  if (navLogo) {
    navLogo.onerror = function() {
      this.onerror = null;
      this.src = LPU_LOGO_FALLBACK;
    };
  }
  var footerLogo = document.getElementById("footer-brand-logo");
  if (footerLogo) {
    footerLogo.onerror = function() {
      this.onerror = null;
      this.src = LPU_LOGO_FALLBACK;
    };
  }
  var fav = document.getElementById("app-favicon");
  if (fav) {
    var testImg = new Image();
    testImg.onerror = function() {
      fav.href = LPU_LOGO_FALLBACK;
    };
    testImg.src = "logo.png";
  }

    console.log("LPU Virtual Study Room initialized successfully!");
});


// ==========================================
// 21. EMBEDDED LOGO DATA (STANDALONE FALLBACK)
// ==========================================
// Embedded Base64 data URI of the official LPU seal.
// Used as a reliable fallback so the platform always displays the authentic logo
// even when run standalone or if logo.png is relocated.
var LPU_LOGO_FALLBACK = "data:image/png;base64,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";