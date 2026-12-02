// The Academy's own check questions, per career track (from src/pages/academy-html.js).
// Multiple choice: o (options), a (answer index). Calculations: num (answer) and tol (allowed error).
export const ACADEMY_TRACKS = {"dispatcher": "Dispatcher", "updater": "Updater", "recruiter": "Driver Recruiter", "eld": "ELD & HOS", "fleet": "Fleet Specialist", "accounting": "Accounting Specialist"};
export const ACADEMY_QUESTIONS = [
{
"track": "dispatcher",
"q": "Who needs a special government licence and a safety deposit (bond) to work between shippers and trucks?",
"o": [
"A dispatcher",
"A broker",
"The person who receives the boxes"
],
"a": 1,
"e": "Brokers are the middle people between shippers and trucks, so they need a licence and a bond. A dispatcher plans trips for a carrier."
},
{
"track": "dispatcher",
"q": "A load pays $2,000. The truck drives 500 miles with boxes and 100 empty miles. How many dollars per mile is that? (2 decimals)",
"num": 3.33,
"tol": 0.02,
"e": "All miles: 500 + 100 = 600. $2,000 ÷ 600 = $3.33 per mile."
},
{
"track": "dispatcher",
"q": "What does TONU mean?",
"o": [
"Truck Ordered, Not Used",
"Time On Unloading",
"Trailer On New Unit"
],
"a": 0,
"e": "TONU is money paid when the truck came but the job was cancelled."
},
{
"track": "dispatcher",
"q": "The driver arrives at 8:00 and leaves at 12:30. The first 2 hours are free. Each extra hour pays $75. How many dollars of waiting money? (dollars)",
"num": 187.5,
"tol": 1.0,
"e": "8:00 to 12:30 is 4.5 hours. Minus 2 free hours is 2.5 hours. 2.5 × 75 = 187.50."
},
{
"track": "dispatcher",
"q": "The driver has to wait a whole night because the warehouse can only load tomorrow. Which extra payment fits?",
"o": [
"Layover",
"Lumper",
"Fuel surcharge"
],
"a": 0,
"e": "Layover is money for waiting a whole day or night."
},
{
"track": "dispatcher",
"q": "What should you do before taking a load from a broker you do not know?",
"o": [
"Check that the broker is real and get the price in writing",
"Send the truck first and ask questions later",
"Pay the broker a deposit"
],
"a": 0,
"e": "Check the broker and write everything down. It protects you from thieves and unpaid money."
},
{
"track": "dispatcher",
"q": "Which tool shows where a truck is and how many driving hours are left?",
"o": [
"An ELD tracker like Samsara or Motive",
"A spreadsheet only",
"A load board"
],
"a": 0,
"e": "An ELD is a box in the truck that records the place and hours automatically."
},
{
"track": "dispatcher",
"q": "A “broker” with a free email address says: hurry, take it now, and the address changed. What do you do?",
"o": [
"Hurry and book it",
"Look up the MC number on the FMCSA website and call the official phone number",
"Send the driver and check later"
],
"a": 1,
"e": "Rushing, free email and a changed address are signs of a scam. Always check first."
},
{
"track": "dispatcher",
"q": "Many loads go INTO Florida but few come OUT. What should you do?",
"o": [
"Ask for a higher price or plan the way out first",
"Go because every load is good",
"Ignore the way out"
],
"a": 0,
"e": "If few loads leave an area, the truck may drive empty. Plan the way out, or charge more."
},
{
"track": "dispatcher",
"q": "Which area is usually best for finding the next load quickly?",
"o": [
"A big hub like Chicago, Atlanta or Dallas",
"A quiet farm road in Montana",
"An island"
],
"a": 0,
"e": "Big hubs have many warehouses and brokers, so loads are easy to find."
},
{
"track": "dispatcher",
"q": "A load pays $1,800. Fuel costs $520 and other costs are $380. How many dollars are left? (dollars)",
"num": 900.0,
"tol": 1.0,
"e": "1,800 − 520 − 380 = 900."
},
{
"track": "updater",
"q": "A driver is 200 miles from the end and drives 50 miles per hour. How many hours of driving are left? (hours)",
"num": 4.0,
"tol": 0.1,
"e": "200 ÷ 50 = 4 hours."
},
{
"track": "updater",
"q": "A driver is 275 miles away at 55 miles per hour and needs a 30 minute break. How many hours until arrival? (hours)",
"num": 5.5,
"tol": 0.1,
"e": "275 ÷ 55 = 5 hours. Add 0.5 hour for the break. That is 5.5 hours."
},
{
"track": "updater",
"q": "Which is worse for a team?",
"o": [
"A missing update",
"A slightly late update"
],
"a": 0,
"e": "If an update never comes, nobody knows what is happening."
},
{
"track": "updater",
"q": "When should you tell a bigger person (escalate)?",
"o": [
"The driver is quiet after two tries",
"The driver says hello",
"A load was just booked"
],
"a": 0,
"e": "A quiet driver and a missed delivery time are signs to ask for help."
},
{
"track": "updater",
"q": "Which status means the boxes are on the truck and the paper is signed?",
"o": [
"Booked",
"Loaded",
"Delivered"
],
"a": 1,
"e": "Loaded means the boxes are on the truck and the paper is signed."
},
{
"track": "updater",
"q": "What should every update message include?",
"o": [
"Load number, place, time and next update time",
"Only the driver’s name",
"A long story"
],
"a": 0,
"e": "Short and clear messages stop confusion."
},
{
"track": "recruiter",
"q": "Which source often brings people who stay the longest?",
"o": [
"Random ads",
"Referrals from current drivers",
"Cold calls"
],
"a": 1,
"e": "A friend of a good driver already knows the company, and stays longer."
},
{
"track": "recruiter",
"q": "The US PSP report shows crashes from how many years? (years)",
"num": 5.0,
"tol": 0.0,
"e": "PSP shows 5 years of crashes and 3 years of roadside inspections."
},
{
"track": "recruiter",
"q": "The Clearinghouse says a driver is not allowed to drive. What do you do?",
"o": [
"Hire if the references are good",
"Do not let the driver do driving work",
"Hire for a short trial"
],
"a": 1,
"e": "A driver on that list may not drive until all return-to-duty steps are finished."
},
{
"track": "recruiter",
"q": "Why should you be honest about pay and routes in a job offer?",
"o": [
"If you promise too much, people quit fast",
"It saves paper",
"A website demands it"
],
"a": 0,
"e": "Honest offers build trust and keep people longer."
},
{
"track": "recruiter",
"q": "Which number tells you if the people you hired are still here?",
"o": [
"Number of calls",
"90-day retention",
"Number of ads"
],
"a": 1,
"e": "90-day retention shows how many hires stay after 3 months."
},
{
"track": "recruiter",
"q": "A person’s story is different on the phone and in the papers. What do you do?",
"o": [
"Ignore it",
"Treat it as a red flag, ask why, and check the papers",
"Hire right away"
],
"a": 1,
"e": "A story that changes is a warning sign. Check facts before you decide."
},
{
"track": "recruiter",
"q": "Which is NOT a fair reason to say no to someone?",
"o": [
"Failed a drug test",
"Their religion or age",
"Licence is suspended"
],
"a": 1,
"e": "Decide using facts about the job, not personal traits."
},
{
"track": "eld",
"q": "What is the most a driver may drive after 10 hours off duty? (hours)",
"num": 11.0,
"tol": 0.0,
"e": "The limit is 11 hours of driving per shift."
},
{
"track": "eld",
"q": "After how many hours of driving is a 30 minute break needed? (hours)",
"num": 8.0,
"tol": 0.0,
"e": "A 30 minute break is needed after 8 hours of driving."
},
{
"track": "eld",
"q": "How many hours off duty give a fresh week (the 34-hour restart)? (hours)",
"num": 34.0,
"tol": 0.0,
"e": "The restart needs 34 hours or more off duty in a row."
},
{
"track": "eld",
"q": "A driver has 7.5 hours of driving left. A trip is 450 miles at 55 miles per hour. How many hours of driving does it need? (1 decimal)",
"num": 8.2,
"tol": 0.1,
"e": "450 ÷ 55 is about 8.2 hours. That is more than 7.5, so the driver cannot finish."
},
{
"track": "eld",
"q": "A driver starts work at 06:00 after a full 10-hour rest. When does the 14-hour window end?",
"o": [
"16:00",
"20:00",
"17:00"
],
"a": 1,
"e": "6 + 14 = 20, so the window ends at 20:00. The clock keeps running even while the driver rests."
},
{
"track": "eld",
"q": "The ELD stops working. What should the driver do?",
"o": [
"Keep driving and fix the logs later",
"Write down the problem, tell the company within 24 hours and use paper logs",
"Turn off the truck"
],
"a": 1,
"e": "The driver should use paper logs for today and the last 7 days until the ELD is fixed."
},
{
"track": "eld",
"q": "A customer says: get the driver there no matter what. The driver is out of hours. What do you do?",
"o": [
"Tell the driver to push through",
"Explain the driver’s legal limit and suggest a new time or a rest plan",
"Change the logs"
],
"a": 1,
"e": "Pushing a driver to break the rules is dangerous and not allowed."
},
{
"track": "fleet",
"q": "The last oil change was at 120,000 miles. It is needed every 25,000 miles. At what mileage is the next one due? (miles)",
"num": 145000.0,
"tol": 0.0,
"e": "120,000 + 25,000 = 145,000 miles."
},
{
"track": "fleet",
"q": "Fuel is $4.00 per gallon and the truck does 6.5 miles per gallon. About how many dollars per mile is that? (2 decimals)",
"num": 0.62,
"tol": 0.01,
"e": "4.00 ÷ 6.5 = 0.615, about $0.62 per mile."
},
{
"track": "fleet",
"q": "A truck earns $600 a day and is broken for 3 days. How many dollars of income are lost? ($)",
"num": 1800.0,
"tol": 0.0,
"e": "600 × 3 = 1,800."
},
{
"track": "fleet",
"q": "A driver reports bad brakes. What should happen?",
"o": [
"The truck stays parked until it is fixed",
"Drive carefully to the next stop",
"Wait until next month"
],
"a": 0,
"e": "Safety parts must be fixed before the truck drives."
},
{
"track": "fleet",
"q": "What does a DVIR record?",
"o": [
"The driver’s inspection of the truck",
"The price of the load",
"The driver’s pay"
],
"a": 0,
"e": "The DVIR is the driver’s report of problems found before or after a trip."
},
{
"track": "fleet",
"q": "Why set reminders 60, 30 and 7 days before a paper runs out?",
"o": [
"So the truck never has to stop for a late renewal",
"To make more work",
"Because the law says so"
],
"a": 0,
"e": "Early reminders give time to renew without stopping the truck."
},
{
"track": "fleet",
"q": "Which is the better way to compare an old and a new truck?",
"o": [
"The total cost per mile",
"Only the price today",
"Only the colour"
],
"a": 0,
"e": "The lowest total cost over the miles is what matters."
},
{
"track": "accounting",
"q": "An invoice is $2,000 and the factoring fee is 3%. How many dollars is the fee? ($)",
"num": 60.0,
"tol": 0.0,
"e": "2,000 × 0.03 = 60."
},
{
"track": "accounting",
"q": "Revenue is $10,000 and costs are $9,000. What is the operating ratio in percent? (%)",
"num": 90.0,
"tol": 0.5,
"e": "9,000 ÷ 10,000 × 100 = 90%."
},
{
"track": "accounting",
"q": "A load pays $3,000. The driver gets 28% and has a $120 fuel advance. How many dollars is the final driver pay? ($)",
"num": 720.0,
"tol": 0.0,
"e": "3,000 × 0.28 = 840. 840 − 120 = 720."
},
{
"track": "accounting",
"q": "An invoice is dated Nov 10 with Net 30 terms. When is it due?",
"o": [
"Nov 25",
"Dec 10",
"Dec 25"
],
"a": 1,
"e": "Nov 10 plus 30 days is Dec 10."
},
{
"track": "accounting",
"q": "An email says: “We changed our bank. Pay the new account.” What do you do?",
"o": [
"Pay quickly",
"Call the known number and check first",
"Reply with your bank password"
],
"a": 1,
"e": "This is a common scam. Always confirm by phone on a number you already know."
},
{
"track": "accounting",
"q": "What does A/R mean?",
"o": [
"Money customers owe you",
"Money you owe others",
"A driver’s pay"
],
"a": 0,
"e": "A/R is accounts receivable: the money you are waiting for."
},
{
"track": "accounting",
"q": "What is reconciliation?",
"o": [
"Matching your books with the bank",
"Changing the price of a load",
"Deleting old invoices"
],
"a": 0,
"e": "Reconciling finds mistakes and fraud early."
},
{
"track": "recruiter",
"q": "What do we call the path a driver follows from first contact to the first day of work?",
"o": [
"The pipeline",
"The load board",
"The settlement"
],
"a": 0,
"e": "Recruiters call the path of stages the pipeline, or the funnel."
},
{
"track": "recruiter",
"q": "Out of 100 interested drivers, 6 are still driving after 90 days. What percent is that? (%)",
"num": 6.0,
"tol": 0.1,
"e": "6 ÷ 100 × 100 = 6%."
}
];
