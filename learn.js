// Lessons and guides. Blocks: ["p", text] ["h", heading] ["l", [items]] ["t", [header], [rows]] ["m", [[wrong, right, why]]]
// ["v", name] is a video from videos.js. **bold** is the only markup.
(function () {
const p = t => ["p", t], h = t => ["h", t], l = (...i) => ["l", i], t = (head, ...rows) => ["t", head, rows], m = (...r) => ["m", r], v = id => ["v", id];
window.LESSONS = [
{id:"tenses",topic:"Tenses",level:1,sum:"Choose the verb form that matches the time.",body:[
p("Look for the time words first. In most tense questions they give you the answer before you read the choices."),
t(["Tense","Form","Use it for","Signal words"],
["Present simple","work, works","Facts and habits","every day, usually"],
["Present continuous","is working","Right now","now, at the moment"],
["Past simple","worked, went","A finished time","yesterday, in 2019, ago"],
["Past continuous","was working","In progress at a past moment","while, when"],
["Present perfect","has worked","A past action that matters now","since, for, already, yet"],
["Present perfect continuous","has been working","Began in the past, still going","for three hours, all day"],
["Past perfect","had worked","The earlier of two past actions","by the time, before"],
["Future with will","will work","Promises, quick decisions, opinions about the future","tomorrow, I think"],
["Future with going to","is going to work","Plans, and what we can see coming","next week, look!"],
["Future perfect","will have worked","Finished before a future point","by next June"]),
h("Since or for"),p("**Since** goes with a starting point: since 2015, since Monday. **For** goes with a length: for three years, for an hour."),
m(["I have seen him yesterday.","I **saw** him yesterday.","A finished time cannot go with the present perfect."],["When we arrived, the film started an hour ago.","When we arrived, the film **had started**.","The film started first, so it takes the past perfect."])]},
{id:"agreement",topic:"Agreement",level:1,sum:"Match the verb to its real subject.",body:[
p("Find the real subject, then ignore everything between it and the verb."),
t(["Subject","Verb","Example"],
["everyone, each, neither of","singular","Each of the answers **is** correct."],
["the number of","singular","The number of visitors **has** grown."],
["a number of","plural","A number of visitors **have** complained."],
["news, mathematics, information","singular","The news **is** good."],
["X, along with Y","follows X","The manager, along with his team, **is** here."],
["neither X nor Y","follows Y, the nearer one","Neither the teacher nor the students **were** ready."]),
m(["The books on the table is mine.","The books on the table **are** mine.","The subject is “books”, not “table”."],["He is one of those people who is always late.","He is one of those people who **are** always late.","“Who” refers to “people”."])]},
{id:"articles",topic:"Articles",level:1,sum:"When to use a, an, the, or nothing.",body:[
l("**A / an**: one of many, or first mention. Also for jobs: she is **an** engineer.","**The**: both people know which one. It was mentioned before, or there is only one: **the** sun.","**Nothing**: plural or uncountable nouns in general. Books are useful. Water is life."),
p("Choose **a** or **an** by sound, not spelling: **an** hour, **a** university."),
p("Use **the** with superlatives (**the** best) and with adjectives that name a group (**the** rich). Leave it out in go to work, go to school, at home."),
m(["My father is teacher.","My father is **a** teacher.","Arabic has no word here, so this one is easy to miss."],["The life is beautiful.","**Life** is beautiful.","A general idea takes no article in English, even though Arabic uses “al-”."])]},
{id:"prepositions",topic:"Prepositions",level:1,sum:"In, on, at, and the pairs to memorize.",body:[
t(["Word","Time","Place"],["at","a clock time: at nine","a point: at the door"],["on","a day or date: on Monday","a surface: on the table"],["in","a month, year or season: in March","inside an area: in Riyadh"]),
p("**By** Thursday means not later than Thursday. **Until** Thursday means the action continues up to then."),
h("Learn these as pairs"),
l("**Verbs**: depend on, wait for, listen to, belong to, succeed in, apologize for, consist of","**Adjectives**: good at, interested in, afraid of, responsible for, different from, famous for, married to"),
m(["He is married with a doctor.","He is married **to** a doctor.","The pair is fixed. Translation will mislead you."],["We discussed about the plan.","We **discussed** the plan.","“Discuss” takes no preposition."])]},
{id:"pronouns",topic:"Pronouns",level:1,sum:"I, me, my, mine, myself.",body:[
t(["Subject","Object","Before a noun","Alone","Reflexive"],["I","me","my","mine","myself"],["you","you","your","yours","yourself"],["he","him","his","his","himself"],["she","her","her","hers","herself"],["it","it","its","","itself"],["we","us","our","ours","ourselves"],["they","them","their","theirs","themselves"]),
p("To choose between **I** and **me** in a pair, remove the other person: “Ahmad and **I** went” because “I went”."),
p("After a preposition use the object form: between you and **me**."),
m(["The car lost it’s wheel.","The car lost **its** wheel.","“It’s” always means “it is” or “it has”."],["The man which I met him was kind.","The man **I met** was kind.","English does not repeat the pronoun after a relative clause."])]},
{id:"quantity",topic:"Quantity",level:1,sum:"Much, many, few, little, some, any.",body:[
t(["","Countable (books)","Uncountable (water)"],["A large amount","many","much"],["A small but useful amount","a few","a little"],["Almost none","few","little"],["Both","some, any, a lot of","some, any, a lot of"]),
p("**Some** is usual in positive sentences, **any** in negatives and most questions."),
p("These are uncountable in English, so they never take -s or “a”: **information, advice, news, furniture, homework, luggage, equipment**."),
m(["He gave me an advice.","He gave me **some advice**.","Say “a piece of advice” if you need one."],["Few people came, so we were happy.","**A few** people came, so we were happy.","“Few” is negative; “a few” is positive."])]},
{id:"verb-forms",topic:"Verb forms",level:2,sum:"To do, doing, or do?",body:[
p("The word before the gap decides the form after it. This is one of the easiest places to win points, because it is only memory."),
t(["Followed by","Words"],["**-ing**","enjoy, avoid, finish, suggest, deny, regret, mind, consider, keep"],["**to + verb**","want, decide, hope, plan, refuse, agree, promise, afford, manage"],["**plain verb**","can, must, should, will, let, make (someone)"],["**preposition + -ing**","interested in, good at, before, after, without, look forward to, be used to"]),
h("Pairs that change meaning"),
l("**Stop doing**: end the activity. **Stop to do**: pause in order to do something else.","**Used to do**: a past habit. **Be used to doing**: be accustomed to it.","**Have something done**: someone else does it for you. I had my car **repaired**."),
p("Formal English uses the plain verb after recommend, suggest, insist, and it is essential **that**: They recommended that he **be** promoted."),
m(["I look forward to meet you.","I look forward to **meeting** you.","Here “to” is a preposition."],["She made him to apologize.","She made him **apologize**.","“Make” takes the plain verb."])]},
{id:"word-order",topic:"Word order",level:2,sum:"Questions, adverbs and inversion.",body:[
l("**Questions**: question word + auxiliary + subject + verb. Where **did you go**?","**Adverbs of frequency**: before the main verb, but after “be”. She **always works**. She **is always** late.","**Adjectives** come before the noun and never take a plural: two **red cars**."),
h("Inversion"),p("When a negative or limiting phrase opens the sentence, use question order after it."),
t(["Opening","Example"],["Never, Rarely, Seldom","Rarely **have I heard** such a speech."],["Not only","Not only **did she pass**, but she came first."],["No sooner … than","No sooner **had we left** than it rained."],["Under no circumstances","Under no circumstances **should you open** it."],["Had, Should, Were (= if)","**Had I known**, I would have come."]),
m(["I don’t know where is he.","I don’t know where **he is**.","A question inside a statement keeps statement order."])]},
{id:"comparison",topic:"Comparison",level:2,sum:"Bigger, the biggest, as big as.",body:[
t(["Adjective","Comparative","Superlative"],["short: tall","taller than","the tallest"],["ends in -y: easy","easier than","the easiest"],["long: useful","more useful than","the most useful"],["irregular: good, bad, far","better, worse, farther","the best, the worst, the farthest"]),
l("**Equal**: as + plain adjective + as. My phone is as **new** as yours.","**Two things only**: use “the” + comparative. Salem is **the taller** of the two.","**Double change**: the more you read, **the faster** you become.","**Stronger**: much, far or considerably + comparative; **by far** + superlative."),
m(["This test is more easier.","This test is **easier**.","Never use “more” and -er together."],["She is the most smart student.","She is the **smartest** student.","One-syllable adjectives take -est."])]},
{id:"modals",topic:"Modals",level:2,sum:"Must, should, might, needn’t.",body:[
t(["Meaning","Now","Past"],["Obligation","must, have to","had to"],["Not necessary","don’t have to, needn’t","didn’t have to"],["Forbidden","mustn’t","was not allowed to"],["Advice","should, ought to","should have done"],["Almost certain","must be","must have been"],["Possible","may, might, could","might have been"],["Almost impossible","can’t be","can’t have been"]),
p("**Mustn’t** and **don’t have to** are the classic trap. You **mustn’t** smoke here: it is forbidden. You **don’t have to** come: it is your choice."),
p("**Needn’t have done** means you did it, but there was no need."),
m(["He must to leave.","He must **leave**.","Modals take the plain verb. Only “ought” and “have” need “to”."],["It must rained last night.","It must **have rained** last night.","For the past, add “have” + past participle."])]},
{id:"adjectives-adverbs",topic:"Adjectives and adverbs",level:2,sum:"Careful or carefully? Bored or boring?",body:[
l("An **adjective** describes a noun: a **careful** driver.","An **adverb** describes a verb, an adjective or another adverb: she drives **carefully**.","After **be, seem, look, feel, smell, taste, sound**, use an adjective: it smells **good**."),
t(["Adjective","Adverb"],["good","well"],["fast","fast"],["hard","hard"],["late","late"]),
p("**Hardly** means “almost not”, and **lately** means “recently”. They are not the adverbs of hard and late."),
p("**-ing or -ed**: the thing that causes the feeling is **boring**; the person who has it is **bored**."),
m(["He speaks English good.","He speaks English **well**.","It describes how he speaks."],["I am very interesting in history.","I am very **interested** in history.","You are the one with the feeling."])]},
{id:"linking-words",topic:"Linking words",level:2,sum:"Although, despite, because of, so that.",body:[
p("First ask what the two ideas are to each other: contrast, reason, result or purpose. Then check what comes after the gap."),
t(["Relation","+ subject and verb","+ noun or -ing","New sentence or ;"],["Contrast","although, even though","despite, in spite of","however, nevertheless"],["Reason","because, since, as","because of, owing to, due to",""],["Result","so","","therefore, as a result"],["Purpose","so that","to, in order to (+ verb)",""],["Condition","unless, provided that, in case","","otherwise"]),
p("**Unless** already contains the negative: unless you hurry = if you do **not** hurry."),
m(["Although the rain, we went out.","**Despite** the rain, we went out.","“The rain” is only a noun, with no verb."],["Although he was tired, but he continued.","**Although** he was tired, he continued.","Use one linking word, not two."])]},
{id:"conditionals",topic:"Conditionals",level:3,sum:"If sentences, real and unreal.",body:[
t(["Type","If part","Result part","Meaning"],["Zero","if + present","present","Always true"],["First","if + present","will + verb","A real possibility"],["Second","if + past","would + verb","Unreal now"],["Third","if + had done","would have done","Unreal past"],["Mixed","if + had done","would + verb (now)","Past cause, present result"]),
p("Example of a mixed one: If he **had taken** the medicine, he **would be** better now."),
l("**I wish** + past: about now. I wish I **had** more time.","**I wish** + past perfect: a regret. I wish I **hadn’t said** that.","**If I were you**: “were” for every person.","Formal English drops “if”: **Had** I known, **Should** you need help, **Were** I you."),
m(["If I will see him, I will tell him.","If I **see** him, I will tell him.","No “will” in the if part."],["If I would have known, I would have come.","If I **had known**, I would have come.","“Would” stays in the result part."])]},
{id:"passive",topic:"Passive",level:3,sum:"Be + past participle.",body:[
p("Use the passive when the subject receives the action. Ask: does the subject do this, or is it done to it?"),
t(["Tense","Active","Passive"],["Present","They clean it.","It **is cleaned**."],["Present continuous","They are cleaning it.","It **is being cleaned**."],["Past","They cleaned it.","It **was cleaned**."],["Present perfect","They have cleaned it.","It **has been cleaned**."],["Past perfect","They had cleaned it.","It **had been cleaned**."],["Modal","They must clean it.","It **must be cleaned**."]),
p("With reporting verbs: He **is said to be** rich. He is believed **to have left**, if the leaving came earlier."),
m(["The bridge built in 1990.","The bridge **was built** in 1990.","A bridge cannot build."],["The accident was happened at night.","The accident **happened** at night.","Verbs with no object, such as happen and arrive, have no passive."])]},
{id:"clauses",topic:"Clauses",level:3,sum:"Who, which, whose, what, where.",body:[
t(["Word","For","Example"],["who","people, subject","the man **who** called"],["whom","people, object (formal)","the man **whom** I met"],["which","things","the book **which** I read"],["that","people or things, no commas","the book **that** I read"],["whose","possession","the writer **whose** books sell well"],["where","places","the city **where** I live"],["what","“the thing that”","**What** you said is true."]),
l("Between commas, use who or which, never **that**.","After a preposition, use **which** or **whom**: the city in **which** I was born.","With numbers: three offices, two of **which** are overseas."),
m(["The city which I live in it is small.","The city **which I live in** is small.","Do not add “it” at the end."],["What he said it surprised me.","**What he said** surprised me.","The clause is already the subject."])]},
{id:"reported-speech",topic:"Reported speech",level:3,sum:"Telling what someone said.",body:[
p("After a past reporting verb such as **said**, the tense usually moves one step back."),
t(["Direct","Reported"],["“I **am** tired.”","She said she **was** tired."],["“I **saw** it.”","She said she **had seen** it."],["“I **will** come.”","She said she **would** come."],["“I **can** help.”","She said she **could** help."]),
l("**Time words** move too: tomorrow becomes the next day; yesterday becomes the day before.","**Questions** use statement order: she asked where I **lived**.","**Yes/no questions** take **if** or **whether**: he asked if I was ready.","**Commands** take (not) to + verb: he told me **not to wait**."),
m(["He asked me where did I live.","He asked me where I **lived**.","No “did” in a reported question."],["She said me the truth.","She **told** me the truth.","“Tell” takes a person; “say” does not."])]},
{id:"sentence-order",topic:"Sentence order",level:2,sum:"Putting sentences together into a paragraph.",body:[
p("You see four sentences in the wrong order and choose the order that makes a good paragraph. Do not try every order. Find the first sentence, then follow the links."),
l("**First sentence**: it introduces the subject and does not need another sentence. It rarely begins with he, it, this, also or however.","**Pronouns**: “it”, “they” and “this” come after the thing they stand for.","**A before the**: “a new library” comes first, “the library” later.","**Time and steps**: first, then, later, finally; or six o’clock, noon, evening.","**Result and conclusion**: as a result, for this reason and that is why come after the cause, often at the end."),
t(["Link word","What must come before it"],["also, moreover","A similar point"],["however, on the other hand","The opposite point"],["therefore, as a result","The cause"],["for example","A general idea"]),
h("A quick way to answer"),l("Choose the first sentence and remove the answers that start with another one.","Find one sure pair, such as “a man” and then “he”, and remove the answers that break it.","Read the answer that is left from start to end.")]},
{id:"punctuation",topic:"Punctuation",level:3,sum:"Commas, apostrophes, capitals and periods.",body:[
t(["Mark","Use it","Example"],["Comma","In a list, after an opening clause, around added information","When he came**,** we ate."],["Apostrophe","For possession and short forms","my sister**’s** car, it**’s** late"],["Semicolon","Between two complete sentences","It was late**;** we left."],["Colon","Before a list or explanation, after a complete sentence","I need two things**:** time and money."],["Capital letter","Names, days, months, languages, first words","**S**he speaks **A**rabic."]),
l("**One owner**: the girl’s bag. **Several owners**: the girls’ bags.","**Its** shows possession. **It’s** means “it is” or “it has”.","**However** between two sentences: semicolon or period before it, comma after it.","**Who** clauses: with commas when the information is extra; without commas when it tells us which person."),
m(["It was late, we went home.","It was late**, so** we went home.","A comma alone cannot join two sentences."],["The dog hurt it’s leg.","The dog hurt **its** leg.","Possession: no apostrophe."],["He asked where I lived?","He asked where I lived**.**","This is a statement, not a direct question."])]}
];

// Pages inside a lesson. "of" is the lesson they belong to.
window.PARTS = [
{id:"tense-present",of:"tenses",title:"Present: I work or I am working",sum:"A habit, or something happening now?",body:[
t(["Sentence","Meaning"],["I **work** in Jeddah.","My job is there. It is true in general."],["I **am working** at home today.","It is happening now, or only for a while."]),
v("tense-present"),
h("Present simple: work, works"),l("**Habits**: She **visits** her aunt every Friday.","**Facts**: Water **boils** at 100 degrees.","**Signal words**: always, usually, often, every day.","He, she and it take **-s**. Questions and negatives use do or does: **Does** he **work**?"),
h("Present continuous: am, is, are + -ing"),l("**Now**: Be quiet, the baby **is sleeping**.","**Temporary**: He **is staying** with a friend this week.","**Signal words**: now, at the moment, look, listen, this week."),
h("Verbs that stay simple"),p("Some verbs describe a state, not an action: **know, understand, want, need, like, believe, belong, seem**. Say I **know**, not I am knowing."),
m(["I am knowing the answer.","I **know** the answer.","“Know” is a state."],["Listen! Someone sings.","Listen! Someone **is singing**.","It is happening as we speak."])]},
{id:"tense-past",of:"tenses",title:"Past: I worked or I was working",sum:"A finished action, or one that was in progress?",body:[
t(["Sentence","Meaning"],["When she arrived, we **ate**.","First she arrived. Then we ate."],["When she arrived, we **were eating**.","We had started before she came and were still eating."]),
v("tense-past"),
h("Past simple: worked, went"),l("**Finished time**: I **saw** him yesterday.","**Actions in order**: He **stood** up, **took** his bag and **left**.","**Signal words**: yesterday, last week, ago, in 2019.","After did, use the plain verb: **Did** you **see** it?"),
h("Past continuous: was, were + -ing"),l("**In progress at a moment**: At nine I **was reading**.","**The longer action**: I **was cooking** when the phone rang.","**Signal words**: while, at that moment, all evening."),
p("In one sentence, the long action takes was or were + -ing, and the short one that interrupts it takes the past simple."),
m(["Did you went to school?","Did you **go** to school?","“Did” already shows the past."],["While I cooked, the phone was ringing once.","While I **was cooking**, the phone **rang**.","Cooking is the long action; the ring is the short one."])]},
{id:"tense-perfect",of:"tenses",title:"Present perfect: I have seen or I saw",sum:"Is the time finished, or does it reach until now?",body:[
t(["Sentence","Meaning"],["I **saw** that film last week.","The time is finished and we know when."],["I **have seen** that film.","It happened before now. When is not important."]),
v("tense-perfect"),
h("Present perfect: have, has + past participle"),l("**Experience**: **Have** you ever **been** to Abha?","**Result now**: I **have lost** my key, so I can’t get in.","**Until now**: She **has lived** here since 2015.","**Signal words**: ever, never, already, just, yet, since, for."),
p("**Yesterday, ago, last week** and **in 2019** name a finished time. They always take the past simple."),
h("Since or for"),p("**Since** goes with a starting point: since Monday. **For** goes with a length: for three days."),
h("Have done or have been doing"),l("**The result**: I **have written** three letters.","**The activity**: I **have been writing** all morning."),
v("tense-perfect-continuous"),
m(["I have seen him yesterday.","I **saw** him yesterday.","A finished time cannot go with the present perfect."],["I am here since two hours.","I **have been** here **for** two hours.","It began in the past and continues, and “two hours” is a length."])]},
{id:"tense-past-perfect",of:"tenses",title:"Past perfect: which came first?",sum:"Two actions in the past, one before the other.",body:[
t(["Sentence","Meaning"],["When we arrived, the film **started**.","We arrived, and then it started."],["When we arrived, the film **had started**.","It started first. We were late."]),
v("tense-past-perfect"),
h("Past perfect: had + past participle"),l("Use it for the **earlier** of two past actions. The later one takes the past simple.","I **was** hungry because I **hadn’t eaten**.","**Signal words**: by the time, before, after, already, because.","For an activity that continued up to a past moment, use **had been** + -ing: They **had been waiting** for an hour when the bus came."),
h("When you do not need it"),p("If the sentence tells the actions in the order they happened, the past simple is enough: He **locked** the door and **left**."),
h("Hard questions"),p("After **hardly** or **no sooner** at the beginning, **had** comes before the subject: Hardly **had** I sat down when the bell rang."),
m(["By the time we arrived, they have left.","By the time we arrived, they **had left**.","The story is in the past, so “have” becomes “had”."],["Yesterday I had gone to the market.","Yesterday I **went** to the market.","There is only one action, so nothing is earlier than anything else."])]},
{id:"tense-future",of:"tenses",title:"Future: will, going to, will have done",sum:"A decision now, a plan, or something finished by then?",body:[
t(["Sentence","Meaning"],["I**’ll help** you.","I am deciding now."],["I**’m going to help** him tomorrow.","I decided before. It is my plan."],["I **will have finished** by six.","At six it will already be done."]),
v("tense-future"),
h("Will or going to"),l("**Will**: a promise, a quick decision, or an opinion: I think she **will win**.","**Going to**: a plan, or something we can see coming: Look at the clouds. It**’s going to rain**.","**Arrangement**: when tickets or times are fixed, the present continuous also works: We**’re flying** on Sunday."),
h("At a moment, or before it"),l("**Will be** + -ing: in progress at a future moment. At this time tomorrow we **will be flying**.","**Will have** + past participle: finished before a future moment. By June she **will have graduated**.","**Signal words**: by next year, by the time, by then."),
v("tense-future-perfect"),
h("After when, before and until"),p("Use the present, not will: I’ll call you when I **get** home."),
m(["I’ll tell him when he will come.","I’ll tell him when he **comes**.","No “will” straight after “when” in this meaning."],["By next June, I will work here for ten years.","By next June, I **will have worked** here for ten years.","“By” with a future point and a length of time needs will have."])]}
];

window.GUIDES = [
{id:"reading",title:"How to answer reading questions",sum:"Eight question types and what each one wants.",body:[
p("Reading is 40% of the exam. The answer is always in the text, so your job is to find the line that proves it."),
h("A routine for every text"),
l("Read the title and the first sentence of each paragraph. Ask: what is this about?","Read the question before you search. Mark its key word in your mind.","Find the sentence with that word, or a word that means the same.","Choose the answer you can prove. If you cannot point to a line, it is probably wrong."),
h("Question types"),
t(["It asks","What to do"],["**Main idea** or best title","Choose what covers every paragraph, not only one."],["**Detail**: according to the passage","Find the exact sentence. The answer usually says it in other words."],["**Vocabulary**: closest in meaning","Put each choice into the sentence. A common meaning may be wrong in this context."],["**Reference**: “it” or “they” refers to","Look back to the nearest noun that fits, then replace the pronoun with it."],["**Inference**: suggests, implies","Take one small step from the text. A big jump is a trap."],["**Purpose**: why does the writer use a word or an example","Read the sentence before it. Moreover adds, however turns, as a result gives an effect, and an example proves the point just made."],["**Fact or opinion**","A fact can be checked. An opinion judges: good, sad, should, too much."],["**Charts and tables**","Read the title, the unit and the key first. Then find the row or bar you need. Do not choose reasons that the chart does not show."]),
h("Wrong answers often"),
l("repeat words from the text but change the meaning","use strong words such as always, never, only, all","are true in real life but not in the text","answer a different question")]},
{id:"listening",title:"How to listen for the answer",sum:"What to do before, during and after a recording.",body:[
p("Listening is 20% of the exam. You hear each recording once, so prepare your mind before the sound begins."),
p("Test takers report that all the questions of a recording appear before it starts. ETEC does not describe this screen, and older printed guides differ, so follow the instructions you see on the day. The practice here works the same way: read, listen once, answer."),
l("**Before**: read all the questions of the recording and their choices. Guess the place, the people and the topic.","**During**: listen for meaning, not for every word. If you miss a word, let it go and stay with the speaker.","**After**: choose at once, while the voice is still in your memory. The recording does not come back."),
h("Listen carefully after these"),
t(["Signal","What follows"],["but, actually, however, oh wait","The real answer. The first idea was changed."],["so, that’s why","A result or decision"],["first, also, finally","A new point"],["I mean, in other words","The same idea, said more clearly"]),
h("Common traps"),
l("Two numbers, days or places are mentioned, but only one answers the question.","A choice repeats a word you heard, with a different meaning.","**Fifteen** and **fifty**: the stress is on the end of fif**teen** and the start of **fif**ty."),
h("To improve faster"),p("After you check your answers, press **Hear the answer** on the ones you missed and find the words that decided it. Then play the whole recording while you read the script, and once more without the script. The last time, you will hear words that were only noise before.")]},
{id:"exam-day",title:"Exam day",sum:"What to bring and how to use your time.",body:[
h("The week before"),l("Take one practice exam, then review only your mistakes.","Read the lesson for your weakest topic again.","Confirm the time, place and accepted ID in your ETEC account. You can change the appointment up to 48 hours before."),
h("The night before"),l("Prepare your ID and check the route.","Stop studying early and sleep. Sleep is when the brain settles what you learned."),
h("During the exam"),l("Follow the instructions on the screen. They matter more than any advice here.","Do not stay long on one question. Remove two wrong choices, choose, and continue.","If you do not know, think about form: what kind of word must follow the word before the gap?","One hard text does not mean you are failing. Take a breath and start the next question fresh."),
p("ETEC does not publish the number of questions or the time limit on its STEP page, so learn a steady pace instead of an exact plan.")]},
{id:"plan",title:"A four-week plan",sum:"About 25 minutes a day.",body:[
t(["Week","Focus","Each day"],["1","Build the base","One lesson from the first nine, today’s questions, ten words"],["2","Finish the grammar","One lesson from the last nine, today’s questions, ten words"],["3","Read and listen","One reading text or two recordings one step above yours, plus your mistakes"],["4","Practice the exam","Two practice exams on different days. Between them, review mistakes and weak topics only"]),
p("If your exam is sooner, start with the topics where you lose most points. If it is later, repeat weeks 3 and 4 and move up a step."),
p("On a bad day, do five questions. Keeping the habit matters more than the size of one day.")]},
{id:"irregular",title:"Irregular verbs",sum:"The past forms to know by heart.",body:[
t(["Verb","Past","Past participle"],...`be was/were been|become became become|begin began begun|break broke broken|bring brought brought|build built built|buy bought bought|choose chose chosen|come came come|do did done|drink drank drunk|drive drove driven|eat ate eaten|fall fell fallen|feel felt felt|find found found|forget forgot forgotten|get got got/gotten|give gave given|go went gone|grow grew grown|hear heard heard|hide hid hidden|keep kept kept|know knew known|lay laid laid|lead led led|leave left left|lie lay lain|lose lost lost|make made made|meet met met|pay paid paid|rise rose risen|see saw seen|send sent sent|speak spoke spoken|spend spent spent|steal stole stolen|take took taken|teach taught taught|think thought thought|wear wore worn|write wrote written`.split("|").map(r => r.split(" "))),
p("**Lie, lay, lain** means to be flat on a surface. **Lay, laid, laid** means to put something down. **Rise** has no object; **raise** needs one.")]}
];

// Academic words: [word, part of speech, meaning, example]
window.WORDS = [
["abandon","verb","leave or give up completely","They had to abandon the project."],["abundant","adjective","more than enough","Fish are abundant in this river."],["accurate","adjective","correct in every detail","We need accurate figures."],["achieve","verb","succeed in reaching a goal","She achieved a high score."],["acquire","verb","get or learn something","Children acquire language quickly."],["adequate","adjective","enough for a purpose","The food was simple but adequate."],
["adjust","verb","change slightly to fit","Adjust the seat before you drive."],["affect","verb","cause a change in","Noise affects my sleep."],["alter","verb","change","The plan was altered at the last minute."],["ancient","adjective","very old","They found ancient coins."],["apparent","adjective","easy to see","The reason soon became apparent."],["assess","verb","judge the quality of","The test assesses your reading."],
["assume","verb","believe without proof","I assumed he was the manager."],["attempt","verb","try","He attempted to open the door."],["attitude","noun","the way you think or feel","She has a positive attitude."],["benefit","noun","a good effect","Exercise has many benefits."],["brief","adjective","short","He gave a brief answer."],["claim","verb","say something is true","They claim the product is safe."],
["complex","adjective","having many parts, difficult","It is a complex problem."],["conclude","verb","decide after thinking","We concluded that he was right."],["conduct","verb","carry out","They conducted a survey."],["consequence","noun","a result","Every choice has consequences."],["considerable","adjective","large","It took considerable effort."],["contribute","verb","give or help to cause","Stress contributes to illness."],
["convince","verb","make someone believe","He convinced me to stay."],["crucial","adjective","extremely important","Water is crucial for life."],["decline","verb","become less or worse","Sales declined last year."],["demonstrate","verb","show clearly","The study demonstrates the danger."],["despite","preposition","without being stopped by","Despite the heat, we walked."],["device","noun","a tool or machine","This device measures sound."],
["diminish","verb","become smaller","The pain slowly diminished."],["distinct","adjective","clearly different","There are two distinct groups."],["efficient","adjective","working well without waste","The new system is more efficient."],["eliminate","verb","remove completely","Eliminate two wrong answers first."],["emerge","verb","appear","A new problem emerged."],["enhance","verb","improve","Music can enhance your mood."],
["enormous","adjective","very big","They live in an enormous house."],["ensure","verb","make certain","Ensure that the door is locked."],["establish","verb","start, set up","The school was established in 1960."],["estimate","verb","guess using information","We estimate the cost at 500 riyals."],["evidence","noun","facts that show something is true","There is no evidence for this idea."],["expand","verb","become larger","The city expanded quickly."],
["factor","noun","one of several causes","Price is an important factor."],["frequent","adjective","happening often","He is a frequent visitor."],["fundamental","adjective","basic and most important","Trust is fundamental to teamwork."],["gradual","adjective","slow, step by step","We saw a gradual improvement."],["identify","verb","find and name","Can you identify the problem?"],["impact","noun","a strong effect","The book had a great impact on me."],
["indicate","verb","show","The results indicate a change."],["inevitable","adjective","certain to happen","Some mistakes are inevitable."],["influence","verb","have an effect on","Friends influence our choices."],["maintain","verb","keep at the same level","It is hard to maintain good habits."],["obtain","verb","get","You must obtain permission."],["obvious","adjective","easy to understand","The answer is obvious."],
["occur","verb","happen","The accident occurred at night."],["persist","verb","continue, not give up","If the pain persists, see a doctor."],["precise","adjective","exact","Give me the precise time."],["prevent","verb","stop from happening","Seat belts prevent injuries."],["previous","adjective","before this one","I liked my previous job."],["reluctant","adjective","not wanting to","He was reluctant to speak."],
["require","verb","need","The job requires experience."],["reveal","verb","make known","The report revealed the truth."],["significant","adjective","important, large","There is a significant difference."],["similar","adjective","almost the same","Our ideas are similar."],["sufficient","adjective","enough","We have sufficient time."],["tend","verb","usually do","People tend to forget names."],
["thorough","adjective","careful and complete","The doctor did a thorough check."],["typical","adjective","usual, normal","It was a typical summer day."],["vary","verb","be different","Prices vary from city to city."],["widespread","adjective","found in many places","The use of phones is widespread."]
];
})();
