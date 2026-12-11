# QuizDesk: 5-minute founder pitch script

Spoken at a normal pace, this runs about 4:45. Replace every [bracket] with your own facts. Don't invent numbers.

---

## 1. Who you are (0:00–0:45)
"Hi, I'm [Name], founder of QuizDesk. I'm a final-year B.Tech Computer Science student at [college].
I build products for people who aren't technical. My current research project is [Amaha: one line on what it does and who it's for].
I started QuizDesk because [a real reason, e.g. 'my younger sibling's tuition teacher spends Sunday evenings typing tests into WhatsApp'].
I like building things that work for people with limited time, limited money and patchy internet."

## 2. Your best work (0:45–1:15)
"The thing I'm proudest of is [project]. [What you built] for [who].
Proof: [a real number: users, accuracy, rank, hackathon result, GitHub stars, people trained]."
(Show a screenshot or link on screen if you can.)

## 3. Why this business will win (1:15–2:15)
"QuizDesk is for school teachers, tuition teachers and coaching centres. India has [cite a source if you use a figure] of them, and almost all of them test students every week.

Today a teacher can ask ChatGPT or Claude to write a quiz in 30 seconds. Then the real work starts: copying it into Google Forms,
setting the answer key, sharing it, chasing who submitted, and working out which topic the class didn't get.

**Why not just Claude?** A chat can't be sent to 40 students. It can't mark them, and it forgets everything when you close it.
QuizDesk is the classroom half. It gives a public test link that works on any cheap phone with no login, grades instantly, keeps a gradebook, and lets the teacher edit anything.

And because the teacher's own Claude does the writing, QuizDesk has **no AI bill**. That's why we can price it for Indian teachers.
The loop also closes: Claude can read the results back and say 'half the class thinks plants breathe in oxygen; re-teach that.'"

## 4. Demo (2:15–4:15)
Have three windows ready: Claude, the QuizDesk dashboard, and a phone (or a narrow browser) for the student view.
1. **In Claude** (15s): "Make an 8-question quiz on photosynthesis for Class 7 in QuizDesk, 10 minute limit, with explanations."
   Show Claude calling `create_quiz` and returning the two links.
2. **In QuizDesk** (30s): refresh the dashboard and the quiz is there. Open it. Fix one question's wording, change one option,
   set a question to 2 marks, and click **Save**. Say: "I'm the teacher; I have the final say."
3. **As a student** (35s): open the student link on a phone, enter a name, answer, and submit. Show the score and the explanations.
   Submit a second attempt with some wrong answers.
4. **Back on the dashboard** (20s): show the results, per-question accuracy bars, and Download CSV.
5. **Close the loop in Claude** (20s): "How did my class do on the photosynthesis quiz? What should I re-teach?"
   Claude calls `get_results` and answers.

## 5. The money (4:15–5:00)
"**Cost to run:** hosting and database only, no AI. On Vercel and Neon, [put your estimate here, e.g. 'well under ₹5 per teacher per month'].
Check the current plan prices before you say a number.

**Pricing:** free for [3] quizzes a month. Teacher Pro at [₹199/month] for unlimited quizzes, CSV export and class groups.
Coaching centres at [₹1,999/month] for up to [10] teachers with a shared gradebook.

**First 100 customers:** I'll start with tuition teachers and coaching centres in [your city]. I'll demo it in person,
set up their Claude connector myself, and give them a free first month. Every quiz link a teacher shares carries
'Made with QuizDesk' to [N] students and their parents. Teacher WhatsApp and Telegram groups and B.Ed colleges come next.

**1 year:** [e.g. 1,000 paying teachers], Hindi and regional-language quizzes, class groups, and parent score reports on WhatsApp.
**3 years:** the assessment layer for small Indian schools and coaching centres: question banks, progress over a term, and school plans.
Every teacher's own AI does the thinking, and QuizDesk is where the class actually happens."

---
### Recording tips
- Record the screen plus your face (Loom or OBS). Do one practice run and keep the final take under 5:00.
- Before recording, create the demo quiz once so you know Claude is connected. Then record a fresh run.
- Keep the MCP link off screen (it's a secret). Use the `volopay-demo` workspace for the video.
