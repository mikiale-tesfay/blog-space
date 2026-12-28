// Large demo dataset for the messenger prototype

export const ME = { id: "me", name: "Alex Carter" };

const msg = (from, text, time, attachments) => ({ from, text, time, attachments });

export const CONVERSATIONS = [
  {
    id: "c1",
    name: "Ms. Rivera",
    role: "Teacher · Mathematics",
    initials: "MR",
    color: "bg-blue-600",
    online: true,
    messages: [
      msg("them", "Hi Alex, did you finish the problem set I posted?", "09:12"),
      msg("me", "Almost — finished everything except the last two proofs.", "09:15"),
      msg("them", "No rush, due Friday. The last two are the tricky ones — want to go over them in office hours?", "09:16"),
      msg("me", "Yes please, Thursday works for me.", "09:18"),
      msg("them", "Great, I'll save a spot. Also your quiz score came in — nicely done on the proofs section!", "09:20"),
      msg("me", "Thank you! The step-by-step cards in the quiz really helped.", "09:21"),
      msg("them", "That's what they're for. See you Thursday!", "09:22"),
      msg("them", "Here's the problem set for next week — problems 1–8 are core, 9–12 are challenge.", "09:24", [
        { type: "file", name: "Math_ProblemSet_Week8.pdf", size: "2.4 MB" },
        { type: "link", title: "Khan Academy — Integration techniques", domain: "khanacademy.org" },
      ]),
      msg("them", "", "09:24", [
        { type: "image", name: "office_hours_schedule.png", size: "184 KB", caption: "Office hours grid", seed: 0 },
      ]),
    ],
  },
  {
    id: "c2",
    name: "Study Group — Bio 101",
    role: "Group · 6 members",
    initials: "SG",
    color: "bg-emerald-600",
    online: true,
    messages: [
      msg("them", "Anyone up for a library session tomorrow at 4?", "10:02"),
      msg("me", "I'm in. Section 3 or the quiet floor?", "10:05"),
      msg("them", "Quiet floor — Maya needs the diagrams table.", "10:06"),
      msg("me", "Perfect, I'll bring my notes on cell division.", "10:08"),
      msg("them", "Also — don't forget the practice quiz is due Sunday!", "10:10"),
      msg("me", "Already on it, thanks for the reminder everyone.", "10:11"),
      msg("them", "", "10:14", [
        { type: "image", name: "whiteboard_cell_division.jpg", size: "1.1 MB", caption: "Maya's diagram from class", seed: 2 },
      ]),
      msg("them", "Maya took a photo of the board — this is the part we were stuck on.", "10:14"),
    ],
  },
  {
    id: "c3",
    name: "Jordan Lee",
    role: "Classmate · Science",
    initials: "JL",
    color: "bg-violet-600",
    online: false,
    messages: [
      msg("them", "Did you understand the photosynthesis diagram from class?", "Yesterday"),
      msg("me", "Mostly — the light reactions part still confuses me.", "Yesterday"),
      msg("them", "Same. Want to split the reading and quiz each other?", "Yesterday"),
      msg("me", "Deal. I'll take chapters 1–3, you take 4–5?", "Yesterday"),
      msg("them", "Works for me. I'll send you my quiz questions tonight.", "Yesterday"),
      msg("them", "", "Yesterday", [
        { type: "file", name: "bio101_ch4_5_quiz.docx", size: "86 KB" },
      ]),
    ],
  },
  {
    id: "c4",
    name: "Priya Sharma",
    role: "Classmate · Literature",
    initials: "PS",
    color: "bg-amber-600",
    online: true,
    messages: [
      msg("them", "Are you doing the essay on symbolism or the character analysis?", "11:30"),
      msg("me", "Symbolism — the green light one is way more interesting.", "11:33"),
      msg("them", "Agreed! Want to trade thesis statements before Friday?", "11:35"),
      msg("me", "Yes, send yours over and I'll review.", "11:36"),
    ],
  },
  {
    id: "c5",
    name: "Mr. Okafor",
    role: "Teacher · History",
    initials: "MO",
    color: "bg-rose-600",
    online: false,
    messages: [
      msg("them", "Alex, your essay draft showed real improvement in the argument structure.", "Mon"),
      msg("me", "Thank you, sir. I used the outline template you suggested.", "Mon"),
      msg("them", "I noticed. One suggestion: tighten the conclusion — it's repeating the intro.", "Mon"),
      msg("me", "Good catch, I'll revise it tonight.", "Mon"),
      msg("them", "Looking forward to the final version.", "Mon"),
      msg("them", "", "Mon", [
        { type: "file", name: "Essay_Template_History.docx", size: "42 KB" },
        { type: "link", title: "Primary sources archive — school library", domain: "library.school.edu" },
      ]),
    ],
  },
  {
    id: "c6",
    name: "Sofia Martinez",
    role: "Classmate · Arts",
    initials: "SM",
    color: "bg-teal-600",
    online: false,
    messages: [
      msg("them", "The mural project needs volunteers for Saturday!", "Sun"),
      msg("me", "Count me in — what time?", "Sun"),
      msg("them", "9 AM at the north wall. Bring gloves if you have them.", "Sun"),
      msg("me", "I'll be there. Should I bring the good brushes?", "Sun"),
      msg("them", "Yes please, the fine tips are perfect for the lettering.", "Sun"),
    ],
  },
  {
    id: "c7",
    name: "Class Announcements",
    role: "Auto · School-wide",
    initials: "CA",
    color: "bg-gray-500",
    online: true,
    messages: [
      msg("them", "📚 Library extends hours this week: open until 9 PM for exam season.", "08:00"),
      msg("them", "🏆 Debate team tryouts Thursday after school — all welcome.", "08:00"),
      msg("them", "🚌 Bus route 4 detoured Monday due to road work. Check the app for times.", "08:00"),
      msg("me", "Thanks for the updates!", "08:15"),
      msg("them", "", "08:16", [
        { type: "link", title: "Debate team tryouts — sign-up form", domain: "school.edu/debate" },
        { type: "file", name: "exam_week_schedule.pdf", size: "310 KB" },
      ]),
    ],
  },
  {
    id: "c8",
    name: "Daniel Kim",
    role: "Classmate · PE",
    initials: "DK",
    color: "bg-orange-600",
    online: false,
    messages: [
      msg("them", "You coming to pickup basketball at lunch?", "12:40"),
      msg("me", "Sorry, have a quiz to review. Rain check?", "12:44"),
      msg("them", "No worries — we're on every day anyway.", "12:45"),
      msg("me", "Deal, see you tomorrow.", "12:46"),
    ],
  },
  {
    id: "c9",
    name: "Emma Wilson",
    role: "Classmate · Chemistry",
    initials: "EW",
    color: "bg-pink-600",
    online: true,
    messages: [
      msg("them", "The lab report template is up on the portal — sections 1–4 are required.", "13:05"),
      msg("me", "Got it, I'll start the hypothesis section tonight.", "13:08"),
      msg("them", "Perfect. Partner up if you want — I'm doing the data analysis half.", "13:10"),
      msg("me", "I'd love to. Send me your part when ready?", "13:11"),
      msg("them", "Will do, expect it by Wednesday.", "13:12"),
      msg("me", "", "13:15", [
        { type: "file", name: "titration_data_raw.xlsx", size: "31 KB" },
      ]),
      msg("me", "Here's the raw data from our last lab — the outliers are in rows 14–16.", "13:15"),
    ],
  },
  {
    id: "c10",
    name: "Coach Bennett",
    role: "Teacher · Physical Ed",
    initials: "CB",
    color: "bg-lime-700",
    online: false,
    messages: [
      msg("them", "Alex, great improvement on the mile run this week — sub-7 is within reach.", "Fri"),
      msg("me", "Thanks coach! The interval training is working.", "Fri"),
      msg("them", "Keep it up. Team trials are next month if you're interested.", "Fri"),
      msg("me", "I'll definitely sign up.", "Fri"),
    ],
  },
];

export const CONTACTS = [
  { id: "ct1", name: "Ms. Rivera", role: "Mathematics", initials: "MR", color: "bg-blue-600", online: true },
  { id: "ct2", name: "Mr. Okafor", role: "History", initials: "MO", color: "bg-rose-600", online: false },
  { id: "ct3", name: "Jordan Lee", role: "Science", initials: "JL", color: "bg-violet-600", online: true },
  { id: "ct4", name: "Priya Sharma", role: "Literature", initials: "PS", color: "bg-amber-600", online: true },
  { id: "ct5", name: "Emma Wilson", role: "Chemistry", initials: "EW", color: "bg-pink-600", online: true },
  { id: "ct6", name: "Sofia Martinez", role: "Arts", initials: "SM", color: "bg-teal-600", online: false },
  { id: "ct7", name: "Daniel Kim", role: "PE", initials: "DK", color: "bg-orange-600", online: false },
  { id: "ct8", name: "Coach Bennett", role: "Physical Ed", initials: "CB", color: "bg-lime-700", online: false },
];
