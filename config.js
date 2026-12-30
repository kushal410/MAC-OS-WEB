// ============================================================
//  EDIT THIS FILE to personalise your KUSHAL ViP MAC desktop.
//  Your details, apps content and links all live here.
// ============================================================
window.CONFIG = {
  name: "KUSHAL ViP MAC",
  fullName: "Kushal Niraula",
  honorific: "Er.", // shown before the name in headings (Er. = Engineer)
  role: "Senior Quality Assurance Engineer",
  tagline: "Currently Senior Quality Assurance Engineer at Palm Mind. I break it so your users don't.",
  location: "Kathmandu, Nepal",
  timezone: "Asia/Kathmandu",
  coords: { lat: 27.7172, lon: 85.324 },
  avatar: "assets/avatar.jpg", // square photo used for the lock screen and About Me (blank = initials)
  email: "kushalniraula41@gmail.com",
  phone: "+977 9860759186",
  resumeUrl: "assets/Kushal_Niraula_QA.pdf",

  about: [
    "Namaste! 🙏 I'm Kushal, a Senior Quality Assurance Engineer based in Kathmandu, Nepal, with 4+ years across four companies. I started in manual and web QA, moved into mobile automation, and now work on agentic AI.",
    "Today I lead QA for AI-powered chatbots and agentic products: RAG pipelines, NLP behaviour, knowledge bases, prompts, guardrails and conversational workflows. I also cover functional, API, integration, regression and end-to-end testing.",
    "Outside of work I play football, swim, travel, listen to music and keep learning new skills on YouTube. But building projects and levelling up software quality is what I'm best at.",
    "Open to hybrid, onsite or fully remote roles, and available for freelance work.",
  ],

  skills: [
    "Manual Testing", "Test Case Design", "Regression", "SDLC / STLC", "Test Strategy",
    "Selenium (Python)", "Appium (Python)", "Playwright", "Cucumber (BDD)",
    "Postman / Newman", "REST APIs", "SQL Validation",
    "GitHub Actions", "Jenkins", "BrowserStack",
    "Lighthouse", "Grafana k6", "OWASP ZAP",
    "AI / LLM Testing", "JIRA", "Trello", "Git",
  ],

  experience: [
    { title: "Senior QA Engineer", org: "Palm Mind", period: "Jul 2026 — Present",
      highlights: [
        "Leading QA for AI-powered chatbots and agentic AI products — RAG, NLP, knowledge bases, prompts, guardrails and conversational workflows.",
        "Functional, API, integration, regression and E2E testing across multiple clients and environments.",
        "Automation with Python, Playwright and Appium, with cross-device testing on BrowserStack.",
        "API validation and CI/CD test automation with Postman/Newman, GitHub Actions and Jenkins.",
      ],
      stack: ["Python", "Playwright", "Appium", "BrowserStack", "Postman/Newman", "GitHub Actions", "Jenkins"] },
    { title: "Lead QA Automation Engineer", org: "Hot Stone Innovation · Bhaktapur", period: "Aug 2025 — Jun 2026",
      highlights: [
        "Tested iOS and Android loyalty apps end-to-end (Hotstone London, Rai Restaurant, 2Klips) — onboarding, auth, rewards and account flows.",
        "Built mobile automation with Appium (Python) and Appium Inspector; ran regression suites every release.",
        "API testing with Postman and Newman; CI smoke/regression runs on GitHub Actions and Jenkins.",
      ],
      stack: ["Appium", "Python", "Postman", "Newman", "GitHub Actions", "Jenkins"] },
    { title: "Software QA Automation Engineer", org: "Binary Digits · Sinamangal", period: "Aug 2024 — Aug 2025",
      highlights: [
        "Designed and executed manual test cases for features, bug fixes and regression cycles.",
        "Web automation with Selenium (Python) for key workflows, reducing repetitive manual testing.",
        "REST API verification in Postman, including negative scenarios.",
      ],
      stack: ["Selenium", "Python", "Postman", "Trello"] },
    { title: "Software QA Automation Engineer", org: "Deerhold Ltd. · Sifal", period: "Sep 2023 — Aug 2024",
      highlights: [
        "Functional, integration and regression testing across multiple products and client projects.",
        "Cross-browser testing and SQL checks to confirm data integrity in critical workflows.",
        "Improved QA consistency — test documentation, bug triage and re-test verification.",
      ],
      stack: ["SQL", "Cross-browser testing"] },
  ],

  education: [
    { title: "Bachelor of Software Engineering", org: "NCIT, Pokhara University · Balkumari", period: "2023", detail: "Majors: Cloud Computing, Network Security" },
  ],

  projects: [ // logo: images from niraulakushal.com.np/images (emoji is the fallback)
    { name: "Hotstone London Loyalty App", logo: "assets/projects/hotstone-loyalty.png", emoji: "🏨", desc: "End-to-end testing of sign-up/login, profiles, rewards/points logic, offers and redemption. Core journeys automated with Appium (Python) in CI.", tags: ["iOS & Android", "Appium", "2026"], url: "" },
    { name: "Rai Japanese Restaurant Loyalty App", logo: "assets/projects/rai-loyalty.png", emoji: "🍣", desc: "Functional and regression testing across devices, covering user flows, performance and edge cases, plus API checks on auth and loyalty endpoints.", tags: ["iOS & Android", "API", "2025"], url: "" },
    { name: "2Klips Dating App", logo: "assets/projects/2klips.svg", emoji: "💬", desc: "Manual and automated testing (Appium & Selenium) of core workflows and authentication, with regression and defect tracking.", tags: ["Cross-platform", "Appium", "Selenium", "2025"], url: "" },
    { name: "Government eSifarish System", logo: "assets/projects/eshifarish.png", emoji: "🏛️", desc: "End-to-end functional, integration and basic security testing, with defect tracking and verification across releases.", tags: ["Public sector", "Security"], url: "" },
    { name: "Know Your Body (KYB) Website", logo: "assets/projects/know-your-body-nepal.png", emoji: "🩺", desc: "Functional, cross-browser and accessibility-focused testing; verified interactive tools and UX issues.", tags: ["Web", "Accessibility"], url: "" },
    { name: "YUWA: Youth Engagement Platform", logo: "assets/projects/yuwa.png", emoji: "🤝", desc: "Usability, workflow and performance-oriented testing, with bug documentation and regression checks.", tags: ["Web", "Usability"], url: "" },
    { name: "Online Voting System", emoji: "🗳️", desc: "Functional, security and regression testing; verified vote integrity and correct processing logic.", tags: ["Web", "Security", "2022"], url: "" },
    { name: "KUSHAL ViP MAC", emoji: "💻", desc: "This site: a macOS-style desktop portfolio that runs in the browser, with apps, games and live Kathmandu weather.", tags: ["HTML", "CSS", "JavaScript"], url: "https://github.com/kushal410/MAC-OS-WEB" },
  ],

  // QA Automation folder: shareable GIF posts with ready-to-paste LinkedIn text
  qaPosts: [
    { title: "One push, four shards, one report", tag: "Playwright \u00b7 GitHub Actions", file: "assets/qa/playwright-sharding.gif", thumb: "assets/qa/thumbs/playwright-sharding.jpg",
      caption: "One push, four shards, one report.\n\nThis is how a Playwright suite runs on GitHub Actions: install once, split the tests across four shards, then merge the blob reports into a single HTML report before shipping.\n\nIf you recently upgraded Playwright, double-check your sharding and reporter setup.\n\n#Playwright #TestAutomation #GitHubActions #QA" },
    { title: "Locators that don't flake", tag: "Playwright", file: "assets/qa/playwright-locators.gif", thumb: "assets/qa/thumbs/playwright-locators.jpg",
      caption: "Most flaky UI tests I see come down to locators and fixed sleeps.\n\nFour swaps that made my Playwright suites calmer:\n- getByRole instead of nth-child chains\n- getByLabel instead of long XPath\n- a web-first expect instead of waitForTimeout\n- getByTestId when class names are generated\n\nWhich one do you still see in code reviews?\n\n#Playwright #QA #TestAutomation #SoftwareTesting" },
    { title: "Self-healing automation", tag: "AI in testing", file: "assets/qa/self-healing-automation.gif", thumb: "assets/qa/thumbs/self-healing-automation.jpg",
      caption: "Self-healing automation sounds like magic: a locator breaks, the tool finds the closest matching element and the test keeps running.\n\nIt can save hours, but it can also hide real bugs. If the wrong element matches, the test passes for the wrong reason.\n\nMy rule: every heal is logged with a confidence score and reviewed like a pull request before it goes into the code.\n\n#SelfHealing #TestAutomation #AIinTesting #QA" },
    { title: "Appium tests that don't flake", tag: "Appium \u00b7 Mobile", file: "assets/qa/appium-tests-no-flake.gif", thumb: "assets/qa/thumbs/appium-tests-no-flake.jpg",
      caption: "Most flaky Appium suites I've seen share the same habits: index-based XPath, fixed sleeps, giant end-to-end tests and a single emulator.\n\nWhat works better:\n- Accessibility ids as locators\n- Explicit waits\n- Short tests that start from a known app state\n- Real devices for release runs\n\nAsk developers to add test ids to key elements. It pays back on every test.\n\n#Appium #MobileTesting #TestAutomation #QA" },
    { title: "A device matrix based on data", tag: "Mobile testing", file: "assets/qa/mobile-device-matrix.gif", thumb: "assets/qa/thumbs/mobile-device-matrix.jpg",
      caption: "You can't test every phone, and you don't need to.\n\nI build the device matrix from analytics: the OS versions and devices our users actually have, one low-end Android, the smallest and largest screens, and the oldest supported OS. Then I review it every quarter.\n\nEmulators for every PR, real devices for every release.\n\n#MobileTesting #QA #iOS #Android" },
    { title: "API test checklist", tag: "Postman \u00b7 Newman", file: "assets/qa/api-test-checklist.gif", thumb: "assets/qa/thumbs/api-test-checklist.jpg",
      caption: "My checklist before I sign off an API endpoint:\n- Status codes for success and failure\n- Response contract: schema, required fields, types\n- Auth: missing token, expired token, wrong role\n- Negative and boundary input\n- Pagination and sorting\n- A SQL cross-check that the data really landed\n\nThen it all runs in CI with Newman and a JUnit report, so regressions show up on the pull request.\n\n#APITesting #Postman #Newman #QA" },
    { title: "Load test that can fail the build", tag: "k6 \u00b7 CI/CD", file: "assets/qa/k6-load-test-ci.gif", thumb: "assets/qa/thumbs/k6-load-test-ci.jpg",
      caption: "Performance testing works best when it can fail the build.\n\nWith k6 you set a threshold like p95 under 500 ms, run it in CI, and a breached threshold turns the pipeline red.\n\nStart with one critical endpoint and a target you already meet, then tighten it once the team trusts the numbers.\n\n#k6 #PerformanceTesting #LoadTesting #CICD" },
    { title: "Testing an AI chatbot", tag: "AI / LLM testing", file: "assets/qa/testing-ai-chatbots.gif", thumb: "assets/qa/thumbs/testing-ai-chatbots.jpg",
      caption: "Testing an AI chatbot is not the same as testing a form.\n\nFor RAG and agentic assistants I check:\n- Grounding in the retrieved documents\n- Retrieval quality\n- Saying \"I don't know\" instead of guessing\n- Guardrails against prompt injection\n- Consistency across runs\n- A golden Q&A set that re-runs on every prompt or model change\n\n#AITesting #LLM #RAG #QA" },
    { title: "Testing AI agents", tag: "AI agents", file: "assets/qa/testing-ai-agents.gif", thumb: "assets/qa/thumbs/testing-ai-agents.jpg",
      caption: "Testing an AI agent is different from testing a chatbot. The final answer can look right while the agent called the wrong tool, looped five times, or acted outside the user's permissions.\n\nWhat I check:\n- The tool call and its arguments\n- Multi-step task completion\n- Behaviour when a tool times out or errors\n- Step and token limits\n- Permissions, and confirmation for risky actions\n- A full trace for every run\n\n#AIAgents #AITesting #LLM #QA" },
    { title: "LLM evals that scale", tag: "AI / LLM testing", file: "assets/qa/llm-evals-at-scale.gif", thumb: "assets/qa/thumbs/llm-evals-at-scale.jpg",
      caption: "Prompt and model changes are the new deployments, so they need regression tests too.\n\nMy setup:\n- A golden set of real user questions\n- Automatic checks for facts, citations and format\n- An LLM judge with a clear rubric, spot-checked by people\n- Old vs new compared on the same set\n- A release gate on pass rate and critical cases\n\nOne caution: LLM judges have biases, so calibrate them against human labels.\n\n#LLMEvaluation #AITesting #QA" },
    { title: "Test strategy on one page", tag: "Senior QA", file: "assets/qa/test-strategy-one-page.gif", thumb: "assets/qa/thumbs/test-strategy-one-page.jpg",
      caption: "Before writing the first test case, I put the test strategy on one page:\n- Scope and risks\n- The test pyramid\n- Environments and test data\n- Entry and exit criteria\n- What runs in CI\n- How release sign-off works\n\nThen I track escaped defects, flaky rate and time to feedback, not test count.\n\n#TestStrategy #QA #QualityEngineering" },
    { title: "What to automate (and what not to)", tag: "Test strategy", file: "assets/qa/what-to-automate.gif", thumb: "assets/qa/thumbs/what-to-automate.jpg",
      caption: "Not everything should be automated.\n\nI automate when a test runs often, protects something risky like payments or login, covers a stable feature, needs many data combinations, or is painful by hand.\n\nExploratory testing, brand-new UI and UX judgement stay manual. Whatever does get automated goes at the lowest level that proves the behaviour.\n\n#TestAutomation #QA #TestStrategy" },
    { title: "Flaky tests are a team problem", tag: "Test automation", file: "assets/qa/flaky-tests-team-problem.gif", thumb: "assets/qa/thumbs/flaky-tests-team-problem.jpg",
      caption: "A flaky test is a team problem, not a test problem.\n\nMy process:\n- Detect it with retry and pass/fail history\n- Quarantine it out of the blocking run quickly\n- Fix the real cause: timing, shared data, test order or an app bug\n- Bring it back after a green streak, or delete it if nobody owns it\n- Report the flaky rate every sprint\n\nRetries hide problems. They don't fix them.\n\n#TestAutomation #FlakyTests #QA" },
    { title: "Release sign-off product trusts", tag: "Senior QA", file: "assets/qa/release-sign-off.gif", thumb: "assets/qa/thumbs/release-sign-off.jpg",
      caption: "QA doesn't own the release decision. It owns the evidence.\n\nBefore a go / no-go call I share what was tested and what wasn't, results by area, open bugs by severity with owners, known risks, the rollback plan, and a clear recommendation.\n\n\"Go, with these known risks\" beats a silent yes.\n\n#QA #ReleaseManagement #QualityEngineering" },
    { title: "Bug reports devs fix fast", tag: "Defect reporting", file: "assets/qa/bug-reports.gif", thumb: "assets/qa/thumbs/bug-reports.jpg",
      caption: "A good bug report saves a full round of back-and-forth.\n\nTitle with what broke and where, the exact environment, numbered steps, expected vs actual, and evidence like a screen recording or HAR file.\n\nAdd severity, priority and how often it happens, and developers can start fixing instead of asking.\n\n#QA #BugReporting #SoftwareTesting" },
    { title: "Accessibility and security checks", tag: "Accessibility \u00b7 Security", file: "assets/qa/accessibility-security-checks.gif", thumb: "assets/qa/thumbs/accessibility-security-checks.jpg",
      caption: "Two kinds of bugs that are easy to miss and expensive to ship: accessibility and security.\n\nQuick checks I run on every feature:\n- Keyboard-only navigation\n- Accessible labels\n- Colour contrast (WCAG AA)\n- Can I see another user's data by changing an ID?\n- Is input shown as text instead of being run?\n- An OWASP ZAP baseline scan in CI\n\n#Accessibility #SecurityTesting #QA" },
  ],

  socials: [ // your profile links
    { label: "GitHub", brand: "github", icon: "🐙", url: "https://github.com/kushal410" },
    { label: "LinkedIn", brand: "linkedin", icon: "💼", url: "https://www.linkedin.com/in/kushal-niraula-368594287/" },
    { label: "Instagram", brand: "instagram", icon: "📸", url: "https://www.instagram.com/kushal_vip/" },
    { label: "X / Twitter", brand: "x", icon: "🐦", url: "https://x.com/ViPB0i" },
    { label: "Portfolio", brand: "web", icon: "🌐", url: "https://www.niraulakushal.com.np/" },
  ],

  notes: [
    { title: "Welcome 👋", body: "Welcome to KUSHAL ViP MAC!\n\nThis is a macOS-style desktop running entirely in your browser.\n\n• Double-click desktop icons or use the Dock\n• Press ⌘K / Ctrl+K for Spotlight\n• Drag windows by their title bar, resize from the corner\n• Try the Terminal — type `help`" },
    { title: "Kathmandu bucket list", body: "☐ Sunrise at Nagarkot\n☐ Swayambhunath at dusk\n☐ Momo crawl in Thamel\n☐ Bhaktapur Durbar Square\n☐ Chandragiri cable car" },
    { title: "Ideas", body: "Your scratchpad — notes you write here are saved in this browser." },
  ],

  // Photos app: full-size image plus a small thumbnail for the grid
  photos: [
    { src: "assets/me.jpg", thumb: "assets/avatar.jpg" },
    { src: "assets/photos/01.jpg", thumb: "assets/photos/thumbs/01.jpg" },
    { src: "assets/photos/02.jpg", thumb: "assets/photos/thumbs/02.jpg" },
    { src: "assets/photos/03.jpg", thumb: "assets/photos/thumbs/03.jpg" },
    { src: "assets/photos/04.jpg", thumb: "assets/photos/thumbs/04.jpg" },
    { src: "assets/photos/05.jpg", thumb: "assets/photos/thumbs/05.jpg" },
    { src: "assets/photos/06.jpg", thumb: "assets/photos/thumbs/06.jpg" },
    { src: "assets/photos/07.jpg", thumb: "assets/photos/thumbs/07.jpg" },
    { src: "assets/photos/08.jpg", thumb: "assets/photos/thumbs/08.jpg" },
    { src: "assets/photos/09.jpg", thumb: "assets/photos/thumbs/09.jpg" },
    { src: "assets/photos/10.jpg", thumb: "assets/photos/thumbs/10.jpg" },
    { src: "assets/photos/11.jpg", thumb: "assets/photos/thumbs/11.jpg" },
  ],

  // Music app: files live in the music/ folder
  music: [
    { title: "Behos", artist: "Sushant KC", src: "music/Sushant KC - Behos(MP3_160K).mp3", cover: "assets/covers/behos.jpg" },
    { title: "Maya Ma", artist: "Sushant KC", src: "music/Sushant KC - Maya ma (Official Music Video)(MP3_160K).mp3", cover: "assets/covers/maya-ma.jpg" },
    { title: "Timi Sangai", artist: "Apurva Tamang", src: "music/Timi Sangai - Apurva Tamang _ Official MV _(MP3_160K).mp3", cover: "assets/covers/timi-sangai.jpg" },
    { title: "Timi Bhayea Kafi", artist: "Samir Shrestha", src: "music/Samir Shrestha - Timi Bhayea Kafi (From _Rammita Koo Pirati_)(MP3_160K).mp3", cover: "assets/covers/timi-bhayea-kafi.jpg" },
    { title: "Paribhasa", artist: "Purna Rai & Dajubhaiharu", src: "music/Purna Rai _ Dajubhaiharu-Paribhasa(MP3_160K).mp3", cover: "assets/covers/paribhasa.jpg" },
    { title: "Tungna Ko Dhoon Ma (Cover)", artist: "Prayatna Shrestha", src: "music/Tungnako Dhoon Ma cover  Prayatna Shrestha dai   Me _ My Guitar   S02 E01(MP3_160K).mp3", cover: "assets/covers/tungna-ko-dhoon-ma.jpg" },
    { title: "Ganga Dharaye Shiv (Lofi)", artist: "Pawan Brijwasi", src: "music/गंगा धराय शिव गंगा धराय - Lofi Version of Ganga Dharaye Shiv Ganga Dharaye - Om Namah Shivay(MP3_160K).mp3", cover: "assets/covers/ganga-dharaye.jpg" },
    { title: "Tears in Heaven", artist: "Eric Clapton", src: "music/Eric_Clapton_-_Tears_In_Heaven_(Official_Video)(256k).mp3" },
    { title: "See You Again", artist: "Wiz Khalifa ft. Charlie Puth", src: "music/Wiz Khalifa - See You Again (Lyrics) ft. Charlie Puth (1).mp3", cover: "assets/covers/see-you-again.jpg" },
    { title: "Valhalla Calling", artist: "Miracle of Sound ft. Peyton Parrish", src: "music/VALHALLA CALLING(MP3_160K).mp3", cover: "assets/covers/valhalla-calling.jpg" },
  ],
};
