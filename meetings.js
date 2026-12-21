// Two sentence frames per entry. Each bracket holds five compatible alternatives.
// Level headers give the skill, a workplace cue, a natural response and a final task.
const meetingSource = `
#Opening a meeting|Everyone is here. How do you start?|Let’s kick off the meeting.|Let’s kick off with the first item on the agenda.
kick off|dar inicio|Start an event or discussion.|Let’s kick off with [introductions/a question/the figures/a vote/your update].|Can we kick off [early/now/at nine/on time/after lunch]?
agenda|orden del día|The list of points to discuss.|Put [costs/hiring/training/safety/pay] on the agenda.|Who [wrote/shared/changed/approved/printed] the agenda?
outline|resumir|Describe the main points briefly.|Please outline the [plan/risks/process/costs/options].|I’ll outline [our goals/each step/my proposal/the changes/your role].
objective|objetivo|A result you want to achieve.|Our objective is to [reduce costs/hire staff/save time/cut waste/improve safety].|Let’s [agree on/review/set/clarify/define] our main objective.
get started|empezar|Begin working on something.|We can get started [now/soon/after lunch/at ten/without them].|Shall we get started with [sales/the budget/your report/a recap/the design]?
#Introducing topics|You need to introduce a new subject.|Can I bring up another issue?|I’d like to bring up a risk we must address.
bring up|sacar a colación|Introduce a subject for discussion.|Can I bring up [pay/delays/staffing/a concern/one more thing]?|Please bring up the [budget/timeline/contract/shortage/schedule] tomorrow.
address|abordar|Give attention to a problem or question.|We must address the [delay/complaint/shortage/problem/issue].|How should we address [these risks/your concerns/low morale/the gap/rising costs]?
highlight|destacar|Draw attention to something important.|I’d like to highlight [one risk/our progress/two changes/the benefits/this trend].|Please highlight the [deadline/difference/savings/impact/result].
point out|señalar|Make someone notice a fact.|Let me point out [a mistake/a pattern/an exception/one advantage/a problem].|Please point out any [errors/risks/gaps/changes/conflicts].
touch on|mencionar brevemente|Discuss a subject briefly.|We’ll touch on [pricing/delivery/quality/safety/training] later.|Can we touch on the [budget/plan/design/schedule/contract] today?
#Expressing opinions|How would you introduce your personal opinion?|In my view, we should wait.|In my view, we need a fresh perspective.
perspective|perspectiva|A particular way of looking at something.|Consider the [client’s/team’s/buyer’s/director’s/user’s] perspective.|We need a [fresh/broader/different/local/global] perspective.
viewpoint|punto de vista|An opinion about a particular issue.|I [understand/respect/share/question/accept] your viewpoint.|Could you explain your viewpoint on [pay/hiring/pricing/growth/safety]?
reckon|creer|Think or believe something, informally.|I reckon we should [wait/start now/ask Sam/try again/vote].|Do you reckon [it’s fair/we have time/they’ll agree/it will work/we can finish]?
as far as I’m concerned|por lo que a mí respecta|Used to introduce your personal position.|As far as I’m concerned, [it’s settled/we can start/that’s fair/the deal is off/you can go].|The [plan/budget/report/design/contract] is fine as far as I’m concerned.
in my view|en mi opinión|Used to give your opinion.|In my view, we need [help/time/evidence/training/support].|That’s [fair/too expensive/a mistake/a good start/quite reasonable] in my view.
#Agreeing|A colleague suggests a trial. Show full agreement.|Absolutely, let’s try it.|You make a valid point, and I support the proposal.
absolutely|absolutamente|Used to express complete agreement.|Absolutely, [let’s proceed/I agree/that makes sense/we should try/you’re right].|I absolutely agree with [you/Ana/the team/that point/your assessment].
valid point|argumento válido|A sensible argument worth considering.|You made a valid point about [cost/time/quality/training/risk].|That’s a valid point, [Sam/Ana/Jo/Ben/Mia].
be on the same page|estar de acuerdo|Share an understanding of the situation.|We need to be on the same page about [costs/timing/goals/safety/roles].|Let’s be on the same page before [Friday/lunch/the vote/the launch/the call].
support|apoyar|Show that you are in favour of something.|I support the [plan/proposal/change/team/decision].|Will you support [us/this idea/the trial/my request/the project]?
agree with|estar de acuerdo con|Have the same opinion as someone.|I agree with [you/Sam/the chair/our client/the team].|Do you agree with the [proposal/decision/report/conclusion/recommendation]?
#Disagreeing politely|A suggestion has merit but you want to disagree politely.|I see it differently, though.|I see it differently and have a reservation about the cost.
however|sin embargo|Introduce a contrasting idea.|The plan is promising. However, [it costs too much/we need time/there are risks/funding is limited/staff are busy].|We can, however, [wait/ask for help/reduce costs/test it/negotiate].
reservation|reserva|A doubt that makes you hesitate.|I have one reservation about [timing/cost/staffing/quality/delivery].|My main reservation concerns the [price/deadline/terms/design/risk].
challenge|cuestionar|Question whether something is correct.|May I challenge that [assumption/figure/idea/claim/conclusion]?|We should challenge the [estimate/forecast/decision/advice/method].
see it differently|verlo de otra manera|Have another opinion about the issue.|I see it differently because [costs rose/demand fell/time is short/we lack staff/clients disagree].|[We/I/They/Our clients/Some colleagues] see it differently.
on the other hand|por otro lado|Introduce a different side of an argument.|On the other hand, we could [wait/ask for help/hire locally/save money/start small].|It’s expensive. On the other hand, [it lasts longer/it saves time/it works well/it’s safer/it’s reliable].
#Asking for clarification|A figure is unclear. Ask for an explanation.|Could you clarify that figure?|Could you clarify the terms before we go over the costs?
clarify|aclarar|Make something easier to understand.|Please clarify the [cost/deadline/policy/terms/scope].|Can you clarify [your point/our role/that figure/the process/this change]?
elaborate|ampliar|Give more detail about a point.|Could you elaborate on [that/your idea/the plan/the risks/the results]?|I’ll elaborate on the [details/method/savings/benefits/issue] later.
specify|precisar|State something exactly.|Please specify the [amount/date/size/format/location].|Can you specify [who pays/what changed/which team/when we start/how many]?
rephrase|reformular|Say the same thing in different words.|Could you rephrase the [question/request/statement/message/proposal]?|Let me rephrase [that/this point/my answer/the last part/your suggestion].
go over|repasar|Review something carefully.|Let’s go over the [figures/plan/details/terms/agenda].|Can we go over [this again/last month’s results/our options/the timeline/each step]?
#Making suggestions|You have an idea for a small trial.|I propose a short pilot.|I propose that we consider a cheaper alternative.
propose|proponer|Suggest a plan for others to consider.|I propose a [trial/vote/break/meeting/review].|We propose [waiting/hiring locally/starting small/cutting costs/testing both].
recommend|recomendar|Suggest the best course of action.|I recommend [waiting/testing it/asking first/hiring help/starting now].|Would you recommend a [trial/review/survey/workshop/meeting]?
consider|considerar|Think carefully about a possibility.|Please consider [both options/the cost/our offer/the risks/this idea].|We should consider [moving/waiting/expanding/hiring/sharing costs].
alternative|alternativa|Another option you can choose.|Is there a [cheaper/safer/better/simpler/faster] alternative?|We need an alternative to [travel/outsourcing/overtime/borrowing/recruitment].
put forward|presentar|Offer an idea for discussion.|May I put forward a [plan/proposal/solution/name/suggestion]?|We should put forward [our idea/a compromise/another option/new terms/a candidate].
#Raising concerns|Warn the team about a possible delivery problem.|I need to raise concerns about delivery.|One drawback is the risk of delays.
raise concerns|expresar inquietudes|Express worries about a situation.|I’d like to raise concerns about [costs/safety/delays/pay/staffing].|These [figures/results/reports/changes/findings] raise concerns.
drawback|inconveniente|A disadvantage of an option.|The main drawback is [cost/time/complexity/noise/distance].|We found one drawback in the [plan/design/proposal/system/process].
risk|riesgo|The possibility of something bad happening.|There’s a risk of [delay/failure/fraud/injury/error].|How can we [reduce/manage/measure/avoid/limit] the risk?
issue|problema|A matter that needs attention.|We have an issue with [billing/delivery/access/quality/supply].|Let’s [resolve/discuss/address/raise/report] the issue.
potential obstacle|posible obstáculo|Something that could block progress.|[Cost/Timing/Distance/Traffic/Regulation] is a potential obstacle.|We identified a potential obstacle to [growth/delivery/success/expansion/progress].
#Discussing priorities|You need the team to focus on safety first.|Safety must take precedence.|We must prioritize urgent requests.
prioritize|priorizar|Decide what deserves attention first.|We should prioritize [safety/training/quality/delivery/repairs].|How do you prioritize [tasks/requests/orders/calls/projects]?
urgent|urgente|Needing immediate attention.|This is an urgent [request/matter/issue/order/repair].|The [call/message/meeting/task/delivery] is urgent.
essential|esencial|Completely necessary.|[Training/Support/Planning/Feedback/Trust] is essential.|It’s essential to [listen/prepare/check first/act now/agree].
relevant|pertinente|Directly connected to the matter.|Is this relevant to [our goals/the case/the project/the discussion/our work]?|Please share the relevant [data/files/details/figures/emails].
take precedence|tener prioridad|Be treated as more important.|[Repairs/Customers/Deadlines/Emergencies/Staff needs] take precedence.|Safety must take precedence over [speed/cost/profit/convenience/output].
#Managing time|You cannot finish today. Suggest delaying the vote.|Let’s postpone the vote.|Let’s wrap up before we run out of time.
run out of time|quedarse sin tiempo|Have no time left to finish something.|We may run out of time before [lunch/the vote/Friday/the deadline/the break].|Let’s [vote/decide/start/act/finish] before we run out of time.
postpone|aplazar|Move an event to a later time.|Can we postpone the [meeting/vote/launch/review/visit]?|Let’s postpone [lunch/the call/our trip/the decision/training] until Friday.
reschedule|reprogramar|Arrange a different time for an event.|Please reschedule the [call/interview/meeting/visit/session].|Can we reschedule for [Monday/tomorrow/noon/next week/Friday]?
time slot|franja horaria|A period reserved for an activity.|Choose a time slot for [training/lunch/the call/the interview/the demo].|We need a [longer/shorter/later/different/quiet] time slot.
wrap up|concluir|Bring an activity to an end.|Let’s wrap up the [meeting/discussion/call/session/workshop].|Can we wrap up [now/soon/by five/before lunch/in ten minutes]?
#Interrupting politely|You need to speak while someone else is talking.|Sorry to interrupt, may I add something?|May I interrupt briefly to add something?
interrupt|interrumpir|Start speaking before someone else finishes.|Sorry to interrupt, but [we need to vote/time is short/the client is here/I have news/we should stop].|May I interrupt [briefly/for a moment/to ask a question/to correct that/with an update]?
cut in|intervenir|Break into a conversation.|Sorry to cut in, [Sam/Jo/Ben/Mia/Ana].|May I cut in with [a question/a suggestion/an update/a correction/a comment]?
briefly|brevemente|For a short time or in few words.|I’ll briefly explain the [plan/process/rules/results/changes].|Can we briefly discuss [costs/safety/training/timing/delivery]?
add something|añadir algo|Contribute a further idea or detail.|May I add something about [costs/training/quality/timing/safety]?|Let me add something before [we vote/we finish/lunch/you leave/the break].
go ahead|adelante|Give someone permission to continue.|Please go ahead with [your update/the demo/the vote/your question/the presentation].|Go ahead, [we’re listening/take your time/you’re next/I’m ready/it’s your turn].
#Explaining reasons|Explain why the shipment arrived late.|It was late due to a strike.|We must therefore wait, given that funding is limited.
due to|debido a|Introduce the cause of a situation.|The delay was due to [traffic/fog/a strike/a fault/flooding].|Sales fell due to [shortages/competition/high prices/bad weather/closures].
therefore|por lo tanto|Introduce a logical conclusion.|We must therefore [wait/act quickly/reconsider/reduce costs/ask for help].|Demand rose. We therefore [expanded/hired staff/raised prices/ordered more/added shifts].
consequently|en consecuencia|Show what happened because of something.|Costs rose. Consequently, we [raised prices/cut spending/delayed hiring/changed suppliers/revised the budget].|We consequently need [funding/advice/support/time/approval].
as a result|como resultado|Introduce the effect of something.|Demand fell. As a result, we [cut prices/closed stores/reduced output/changed plans/lost revenue].|We saved [money/time/fuel/space/energy] as a result.
given that|dado que|Introduce a fact that affects a decision.|Given that time is short, let’s [vote/start/focus/decide/summarize].|Given that [sales fell/costs rose/orders doubled/demand changed/staff left], we need a plan.
#Comparing options|Compare two plans with opposite effects on costs.|One saves money, whereas the other costs more.|The benefits outweigh the risks despite the trade-off.
whereas|mientras que|Contrast two facts in one sentence.|We prefer speed, whereas they prefer [quality/accuracy/safety/flexibility/reliability].|[Sales/Costs/Prices/Orders/Profits] rose, whereas demand fell.
in contrast|en cambio|Emphasize a difference.|Our [team/branch/office/supplier/partner], in contrast, agreed.|Costs rose. In contrast, [profits/prices/orders/sales/wages] fell.
outweigh|superar|Be more significant than something else.|The benefits outweigh the [risks/costs/drawbacks/disadvantages/difficulties].|Do the [savings/gains/advantages/rewards/returns] outweigh the risks?
advantage|ventaja|A feature that makes one option better.|The main advantage is [speed/flexibility/reliability/simplicity/accuracy].|We have an advantage in [pricing/sales/training/research/design].
trade-off|equilibrio entre ventajas y desventajas|A compromise that sacrifices one benefit for another.|There’s a trade-off between [speed and accuracy/cost and quality/risk and reward/time and money/comfort and price].|We accepted the trade-off to [save money/finish early/reduce risk/improve quality/avoid delays].
#Making decisions|Everyone supports the same plan. Announce it.|We’ve reached a consensus.|Can we reach an agreement and approve the plan?
settle on|decidirse por|Choose something after discussion.|Let’s settle on a [date/price/name/venue/plan].|Can we settle on [Monday/noon/ten units/this design/that figure]?
approve|aprobar|Give official permission for something.|Please approve the [budget/request/payment/contract/plan].|Will the board approve [this change/our proposal/the merger/the loan/the purchase]?
reject|rechazar|Decide against accepting something.|We may reject the [offer/claim/application/proposal/bid].|Why did they reject [our terms/the design/my request/the estimate/the idea]?
consensus|consenso|General agreement among a group.|We reached a consensus on [costs/pay/timing/hiring/pricing].|There’s no consensus about [the plan/our goals/the budget/the deadline/the design].
reach an agreement|llegar a un acuerdo|Find terms that all parties accept.|Can we reach an agreement on [pay/costs/delivery/prices/hours]?|We hope to reach an agreement [today/soon/by Friday/this week/before lunch].
#Assigning responsibilities|Offer to lead the project yourself.|I’ll take charge of the project.|I’ll take charge and delegate the smaller tasks.
delegate|delegar|Give another person responsibility for a task.|Please delegate the [research/planning/writing/testing/follow-up].|I’ll delegate [this task/the review/the work/the checks/the calls] to Sam.
take charge|asumir el mando|Assume control of an activity.|Who will take charge of [training/sales/delivery/testing/security]?|I can take charge [today/tomorrow/next week/if needed/while you’re away].
be responsible for|encargarse de|Have a duty to manage or complete something.|You’ll be responsible for [sales/hiring/planning/training/quality].|Who will be responsible for the [budget/design/launch/review/report]?
assign|asignar|Give someone a particular task or role.|Let’s assign [tasks/roles/seats/teams/mentors] today.|Please assign the [case/task/project/account/review] to Jo.
oversee|supervisar|Watch and direct work as it happens.|I’ll oversee the [project/launch/move/trial/transition].|Who will oversee [production/testing/training/sales/recruitment]?
#Discussing progress|Tell the team the project is going as planned.|We’re on track to finish on time.|The latest update shows we are behind schedule.
update|actualización|The latest information about progress.|Please give us an update on [sales/hiring/testing/delivery/training].|I’ll send an update [tonight/tomorrow/soon/by noon/after lunch].
on track|según lo previsto|Making progress as planned.|We’re on track to [finish early/meet our goal/launch in May/break even/deliver today].|Is the [team/project/launch/trial/move] still on track?
behind schedule|con retraso|Progressing more slowly than planned.|We’re [a day/two weeks/a month/slightly/far] behind schedule.|The [project/team/launch/move/review] is behind schedule.
milestone|hito|An important point in a project.|We reached a [major/key/new/significant/critical] milestone.|Our next milestone is the [launch/trial/review/inspection/demo].
move forward|avanzar|Continue with the next stage.|Let’s move forward with [testing/the plan/the launch/our proposal/recruitment].|Can we move forward [now/tomorrow/this week/without approval/as planned]?
#Resolving conflicts|Both sides must give a little. Suggest a solution.|Let’s find a compromise.|We need common ground to resolve this dispute.
compromise|solución intermedia|An agreement in which both sides give something up.|We found a compromise on [price/pay/timing/hours/delivery].|Let’s reach a [fair/practical/reasonable/workable/sensible] compromise.
misunderstanding|malentendido|A situation where someone gets the wrong idea.|There was a misunderstanding about [payment/timing/roles/delivery/costs].|We need to [clear up/explain/avoid/resolve/correct] this misunderstanding.
resolve|resolver|Find a solution to a difficult situation.|Let’s resolve the [conflict/dispute/problem/case/disagreement].|Can we resolve this [today/privately/together/quickly/before Friday]?
common ground|puntos en común|Ideas or interests that people share.|We found common ground on [pricing/safety/quality/training/hours].|Let’s find common ground [first/today/before voting/with the union/with our partners].
work out|encontrar una solución|Find an answer through thought or discussion.|We can work out a [solution/plan/compromise/schedule/deal].|Let’s work out the [cost/details/terms/timing/price].
#Summarizing|You have one minute to restate the key ideas.|Let me summarize the main points.|To sum up, our main point is that demand is rising.
summarize|resumir|Give the important facts in a short form.|Please summarize the [results/findings/report/discussion/proposal].|I’ll summarize [our options/the changes/your suggestions/each step/our progress].
recap|repasar brevemente|Repeat the most important points.|Let’s recap the [plan/decisions/results/discussion/changes].|Can you recap [what happened/our goals/the key points/your proposal/the next steps]?
key takeaway|conclusión principal|An important lesson to remember.|My key takeaway is that [quality matters/time is short/costs matter/demand is rising/we need help].|What was your key takeaway from the [meeting/report/call/trial/workshop]?
main point|idea principal|The most important idea.|The main point is [safety/quality/trust/fairness/consistency].|Please [repeat/explain/clarify/restate/highlight] your main point.
to sum up|en resumen|Signal a short final summary.|To sum up, we need [help/time/funding/staff/approval].|To sum up, [sales rose/costs fell/we agreed/the test worked/demand grew].
#Closing a meeting|Formally end the meeting now.|I’d like to adjourn the meeting.|Before we conclude, let’s agree on the next steps.
conclude|concluir|Bring something to an end.|Let’s conclude the [meeting/session/workshop/debate/call].|I’ll conclude with [a question/a summary/a reminder/a request/an example].
adjourn|levantar la sesión|Formally stop a meeting or session.|I propose we adjourn until [Monday/noon/tomorrow/Friday/next week].|Shall we adjourn the [meeting/session/hearing/debate/proceedings]?
closing remarks|palabras de cierre|Final comments at the end of an event.|[Sam/Ana/Jo/Ben/Mia] will give the closing remarks.|My closing remarks will cover [progress/results/safety/goals/next steps].
action item|tarea acordada|A specific task agreed during a meeting.|The first action item is to [call Sam/check prices/test it/send quotes/book a room].|Who owns the [first/next/last/second/third] action item?
next steps|próximos pasos|The actions to take after a decision.|Let’s [confirm/discuss/outline/agree on/review] the next steps.|What are the next steps for [sales/hiring/testing/training/delivery]?
#Following up|Promise to share news as it arrives.|I’ll keep you posted.|Please confirm the outstanding items in the minutes.
follow up|hacer seguimiento|Take further action after an earlier discussion.|Please follow up with [sales/Jo/the client/the supplier/the team].|I’ll follow up on the [request/order/complaint/issue/proposal].
minutes|acta|The written record of a meeting.|Please [share/check/approve/send/review] the minutes.|The minutes include [our decisions/the vote/the costs/the dates/each action item].
confirm|confirmar|State that something is certain or correct.|Please confirm the [date/time/price/address/order].|Can you confirm [attendance/receipt/availability/delivery/payment]?
outstanding|pendiente|Still waiting to be completed or settled.|We have three outstanding [issues/tasks/questions/orders/payments].|The [invoice/payment/balance/request/order] is still outstanding.
keep someone posted|mantener a alguien al tanto|Continue giving someone the latest news.|I’ll keep you posted on [sales/progress/the launch/the results/the talks].|Please keep me posted about [changes/delays/the vote/the order/the schedule].
`;
const meetingName = "Meetings and Discussions";
const chapter = [];
function expand(frame) {
  const [slot, values] = frame.match(/\[([^\]]+)\]/);
  return values.split("/").map((value) => frame.replace(slot, value));
}
for (const line of meetingSource.trim().split("\n")) {
  if (line.startsWith("#")) {
    const [title, cue, reply, final] = line.slice(1).split("|");
    chapter.push({ title, cue, reply, final, items: [] });
  } else {
    const [term, es, definition, one, two] = line.split("|");
    const examples = [...expand(one), ...expand(two)];
    chapter
      .at(-1)
      .items.push({
        entry: [
          term,
          es,
          "",
          examples[0],
          definition,
          examples[1],
          examples[2],
        ],
        examples,
        lvl: "B2",
        name: meetingName,
        key: JSON.stringify(["B2", meetingName, term]),
      });
  }
}
// For each level: missing-word distractors, natural word partnership, response focus.
const drills = `
reject/postpone|Let’s get ___ with introductions.|started/starting/start|0
postpone/delete|Can we touch ___ the budget?|on/at/with|0
deny/regret|___ my view, it’s fair.|In/At/By|4
oppose/block|I agree ___ the team.|with/on/at|0
hide/announce|On the other ___, it saves time.|hand/side/arm|3
forget/hide|Let’s go ___ the figures together.|over/above/across|0
ignore/erase|Can I put ___ a suggestion?|forward/ahead/front|0
award/receipt|Cost is a potential ___ to growth.|obstacle/obstruct/obstructing|0
optional/unnecessary|Safety must take ___ over speed.|precedence/precedent/preceding|4
cancel/attend|Let’s wrap ___ the meeting.|up/in/over|1
forever/loudly|Please go ___ with your update.|ahead/front/along|0
despite/instead|___ that time is short, let’s vote.|Given/Giving/Give|0
equal/reflect|There’s a trade-___ between cost and speed.|off/out/down|0
deliver/record|Can we ___ an agreement today?|reach/do/perform|3
disagree with/complain about|Who will ___ the project from start to finish?|oversee/overlook/overhear|1
ahead of schedule/early|Let’s move ___ with the plan.|forward/ahead of/alongside of|1
invent/create|We can work ___ a solution.|out/off/away|0
opening bid/initial fee|To ___ up, sales rose.|sum/add/count|0
opening hours/first drafts|Let’s agree on the next ___.|steps/walks/feet|1
deny/doubt|I’ll keep you ___ on the launch.|posted/posting/post|4
`
  .trim()
  .split("\n")
  .map((row) => row.split("|"));
// Explicit context prevents several plausible completions of a generic gap.
const gaps = [
  "Give a short overview. Please ___ the plan.",
  "Draw attention to the savings. Please ___ them.",
  "What do you think? Do you ___ it will work?",
  "Show you are in favour. Will you ___ this idea?",
  "Question the estimate. May I ___ that figure?",
  "We need an exact date. Please ___ it.",
  "Think it over. Please ___ both options.",
  "We could lose money. There’s a ___ of loss.",
  "We cannot proceed without it. Training is ___.",
  "Move the call to Tuesday. Please ___ it.",
  "Keep it short. Please explain the changes ___.",
  "Prices rose and we ___ spent more.",
  "The benefits are greater. They ___ the risks.",
  "Give formal permission. Please ___ the loan.",
  "Who will ___ checking the budget?",
  "We’re late. We’re two weeks ___.",
  "Find a solution. Let’s ___ this dispute.",
  "What lesson did you learn? What was your ___?",
  "How will you end your speech? Have you prepared your ___?",
  "Tell us the date is certain. Please ___ it.",
];
