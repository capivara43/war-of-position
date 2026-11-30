// content/scenes.js
//
// ALL game text and numbers live here. The engine (js/engine.js) contains
// no story text at all — it only knows about keys like "street" and
// "roots". If you want to change a word, a date, or a number, this is the
// only file you should need to touch. See EDITING.md for examples.
//
// Scene schema (one object per turn):
// {
//   id: "t05",
//   date: "February 11, 2011",
//   title: "One Hand",
//   text: "...",                         // second person, present tense
//   conditionalText: [{ if: { flag }, text }],       // optional extra sentence(s)
//   conditionalEffects: [{ if: { flag }, effects }], // optional delayed consequences
//   choices: [
//     {
//       id: "a",
//       label: "...",              // <= 12 words, shown before the player picks (no numbers)
//       art: true,                 // optional, marks a ★ art action in the UI
//       wall: { permanent, temporary }, // optional, only for choices that create a wall
//       effects: { street: -2 },   // meter / faction / hidden key -> delta. "unity" is allowed too.
//       setFlags: ["trusted_army"],
//       result: "...",             // shown after the player picks
//     },
//   ],
// }

export const scenes = [
  {
    id: "t01",
    date: "January 25, 2011",
    title: "Police Day",
    text: "You've spent weeks on this with friends from the coordinating committee: flyers, arguments about routes, a Facebook event page that grew bigger than anyone expected. Today is Police Day, chosen on purpose — a dig at a force everyone in Cairo already distrusts. You stand near Dokki with a few friends, phone in hand, waiting to see if people actually show up or if this fizzles out by noon like the last one did. A few hundred people are already walking. More are watching from balconies, deciding.",
    choices: [
      {
        id: "a",
        label: "Call people out through Facebook only.",
        effects: { street: 2, youth: 1 },
        result: "The event page explodes overnight. By afternoon the crowd near you has nearly doubled, mostly students and young professionals who saw the post. It feels like momentum. But almost everyone you brought in lives online, not in this neighborhood, and most don't know each other's names yet.",
      },
      {
        id: "b",
        label: "March through poor neighborhoods to bring people in.",
        effects: { street: 1, roots: 1, couch: -1 },
        result: "You take a longer route, through side streets instead of straight downtown. A couple of friends grumble about wasting time. But shopkeepers step out to watch, a few join, and a man you've never met starts walking next to you, getting the chant wrong on purpose. Neighbors who just want a normal Tuesday mutter that this is bad for business.",
      },
      {
        id: "c",
        label: "Coordinate with labor activists from Mahalla.",
        effects: { roots: 2, workers: 2 },
        result: "You call a contact from the Mahalla textile strikes, someone your committee has worked with before. It's not glamorous: a phone call, a shared contact list, a promise to show up for each other later. No one chants your name for it. But by the end of the day you have real allies outside the downtown bubble.",
      },
    ],
  },
  {
    id: "t02",
    date: "January 28, 2011",
    title: "Friday of Anger",
    text: "The government cut the internet and most phone lines last night, hoping to stop you from organizing. It didn't work — it just means no one has a map of what's happening beyond what they can see with their own eyes. After Friday prayers, streets fill from every direction at once, more people than anyone predicted a week ago. Riot police block the bridges into Tahrir with tear gas and water cannon. Your phone has no signal. You're relying on word of mouth, runners, and whoever is standing next to you.",
    choices: [
      {
        id: "a",
        label: "Push through and take the square.",
        effects: { street: 3, couch: -1 },
        result: "You link arms with strangers and push through a cloud of tear gas toward the bridge. People fall back, then come again. By evening you're standing in Tahrir itself, hoarse, eyes stinging, surrounded by thousands who made the same choice today. It's the biggest crowd you've ever stood in. Whether it holds past tonight is a different question.",
      },
      {
        id: "b",
        label: "Organize neighborhood messengers instead.",
        effects: { roots: 2, youth: 1, armyConsent: -1 },
        result: "With no internet, you fall back on something older: kids on bikes, people going door to door, a system built on who already trusts whom. It's slow, and it misses people who aren't already connected to someone. But when security forces try to cut one neighborhood off from another, word still gets through.",
      },
      {
        id: "c",
        label: "★ Spray the first slogans on the walls.",
        art: true,
        wall: { permanent: 1, temporary: 1 },
        effects: { youth: 1 },
        result: "Someone hands you a can of spray paint bought for exactly this. On a wall near the fighting you write the first line that comes to mind, short enough to read while running past. It's not much. But tomorrow, whoever walks this street will see that someone already decided how today should be remembered.",
      },
    ],
  },
  {
    id: "t03",
    date: "February 2, 2011",
    title: "Battle of the Camel",
    text: "Men on horses and camels, some paid, some bussed in from outside Cairo, charge into Tahrir in the middle of the afternoon. For hours it is whips, thrown stones, and running fights in full view of the cameras, and people get badly hurt. The square holds, barely, because people from every direction run toward the fighting instead of away from it. By nightfall the attackers are pushed back out. Tahrir is still yours, but everyone around you is shaken, and the question of who sent the attackers hangs over everything.",
    choices: [
      {
        id: "a",
        label: "Ask the Ultras to defend the square.",
        effects: { street: 2, ultras: 2, consent: -1 },
        result: "Ultras groups who already know how to hold a line against riot police show up and organize the square's defense. It works tonight. Tahrir holds. But you've leaned on people whose skill is fighting, not building, and some of the quieter voices in the square start keeping their distance from what's starting to look like a battlefield.",
      },
      {
        id: "b",
        label: "Set up field clinics and supply lines.",
        effects: { roots: 2, workers: 1 },
        setFlags: ["committees_built"],
        result: "While others fight at the front, you help turn a side street into a makeshift clinic: donated medicine, water, blankets, volunteers learning each other's names fast. None of it makes the news. But it's the first real committee your group has built, people who show up for each other on an ordinary day, not only a big one.",
      },
      {
        id: "c",
        label: "Appeal to the army to protect protesters.",
        effects: { armyConsent: 1, street: -1, workers: -1 },
        result: "You and others shout up at the soldiers ringing the square to step in. Some of them do move to block a few streets, late, after much of the damage is done. People cheer them anyway, relieved. It feels like protection. It's also the first time today you've asked someone else to do the defending for you.",
      },
    ],
  },
  {
    id: "t04",
    date: "February 8-10, 2011",
    title: "The Strikes Spread",
    text: "Workers across the country walk out: textile workers, railway employees, even staff at the stock exchange and state newspapers. Some strikers wave flags toward Tahrir; others are blocking their own factory gates over wages and corrupt managers, with no view of the square at all. Inside Tahrir, some organizers worry that talking about wages instead of \"freedom\" will scare off the middle-class families who only started showing up this week. Mubarak still hasn't resigned, and now there are two different kinds of pressure building on him at once.",
    choices: [
      {
        id: "a",
        label: "Bring the strikes into the revolution's demands.",
        effects: { roots: 2, workers: 3, liberals: -1, armyConsent: -1 },
        result: "You help get workers' demands written into the square's official list, next to the political ones. It costs you something: a few liberal allies pull back, worried this looks too radical. But for the first time, people who've been striking in the provinces for years see their own fight reflected in Tahrir's.",
      },
      {
        id: "b",
        label: "Keep the demands political only.",
        effects: { liberals: 2, workers: -2, consent: 1 },
        result: "You agree to keep the square's message simple: Mubarak out, nothing else, so it stays easy for everyone to support. Liberal organizers relax, glad the movement isn't about to be called a mess of labor grievances. Workers on strike notice they've been quietly dropped from the story, and some stop showing up to Tahrir at all.",
      },
      {
        id: "c",
        label: "★ Sing in the square.",
        art: true,
        effects: { youth: 1, roots: 1, consent: 2 },
        result: "Someone starts an old chant turned into a new song, half-joking at first. Within a minute a few hundred people are singing it badly, together. It doesn't feed anyone or stop a single policeman. But for a few minutes the square sounds like one thing instead of twenty arguments.",
      },
    ],
  },
  {
    id: "t05",
    date: "February 11, 2011",
    title: "One Hand",
    text: "Mubarak is gone. After eighteen days, the square erupts, then slowly starts to empty. The military council says it will protect the revolution and hand over power to civilians soon. People around you are chanting, \"The army and the people are one hand,\" arms linked with soldiers for photographs. Some of your friends are already folding up their tents, talking about going back to classes and jobs. A few others argue it's too early — nothing is written down yet, and a promise from a council of generals isn't the same thing as a plan.",
    choices: [
      {
        id: "a",
        label: "Celebrate and go home. The army is with us.",
        effects: { street: -3, armyConsent: 1, couch: 2 },
        setFlags: ["trusted_army"],
        result: "You go home, relieved, trusting the council's promise. For eighteen days the square has been your whole life; it feels good to just rest. Across the city, people hang banners thanking the army, and state TV shows soldiers handing out roses. It's a happy day, for now. Months later, when military trials of civilians begin, you'll remember it differently.",
      },
      {
        id: "b",
        label: "Stay in the square until there is a civilian council.",
        effects: { street: 1, couch: -2, armyCoercion: 1 },
        result: "You and a few hundred others refuse to leave, arguing the generals haven't promised anything concrete yet. It's a small, stubborn stand, mostly ignored by news crews who've already moved on to victory photos. Soldiers start talking about \"restoring normal life\" and look at you a little differently than they did yesterday.",
      },
      {
        id: "c",
        label: "Go to the factories. Support the strike wave and help form independent unions.",
        effects: { roots: 2, workers: 3, liberals: -1, armyConsent: -1 },
        setFlags: ["unions_built"],
        result: "Instead of going home, you go to a workers' meeting about setting up a union free of the state-controlled federation. It's paperwork and arguments about bylaws, nothing like Tahrir. A few liberal friends ask why you're spending the revolution's momentum on this. But when state workers form their own unions for the first time in decades, that's structure that didn't exist a month ago.",
      },
      {
        id: "d",
        label: "★ Start a graffiti campaign: \"The revolution continues.\"",
        art: true,
        wall: { permanent: 1, temporary: 1 },
        effects: { youth: 1 },
        result: "You and two friends spend an hour on a wall near the square with the first line that feels true: the revolution continues. People stop to read it; a few take photos; one woman tells you she needed to see that today. It won't last forever as paint. Whether it lasts as an idea depends on what you build next.",
      },
    ],
  },
  {
    id: "t06",
    date: "March 19, 2011",
    title: "The Referendum",
    text: "Egypt votes on constitutional amendments meant to open the way to elections. The Muslim Brotherhood and other Islamist groups campaign hard for \"yes,\" framing it as the fastest route to stability. Many liberal and secular activists push \"no,\" worried that quick elections favor whoever is already organized on the ground — the Brotherhood and remnants of the old ruling party, not the loose networks that filled Tahrir. Posters go up overnight on both sides. Families argue about it over lunch. You have to decide where you stand, if anywhere.",
    choices: [
      {
        id: "a",
        label: "Vote yes, for a fast transition.",
        effects: { brotherhood: 2, liberals: -2, couch: 1 },
        setFlags: ["referendum_yes"],
        result: "You vote yes, convinced a fast, clear calendar beats months of uncertainty with the old regime's structures still standing. Brotherhood organizers thank voters at the polling station; they ran the best campaign anyone saw. Liberal friends call you naive, worried you've just voted for whoever is best organized to win every election after this one too.",
      },
      {
        id: "b",
        label: "Vote no, for a constitution first.",
        effects: { liberals: 2, brotherhood: -2, youth: 1 },
        setFlags: ["referendum_no"],
        result: "You vote no, arguing a new constitution should come before any vote that locks in the old rules under new management. It's the minority position; \"yes\" wins easily. Liberal and secular friends feel briefly less alone. Brotherhood organizers note, politely, who voted which way.",
      },
      {
        id: "c",
        label: "Campaign for unity beyond the vote.",
        effects: { brotherhood: 1, liberals: 1, roots: 1 },
        result: "Instead of pushing hard for either side, you spend the week trying to keep people talking to each other across the yes/no line — arguing the coalition that brought down Mubarak can't afford to split over one ballot. It's thankless work; nobody remembers the peacemakers. A few friendships survive the vote that otherwise might not have.",
      },
      {
        id: "d",
        label: "Ignore the vote and build committees.",
        effects: { roots: 2, street: -1, armyConsent: -1 },
        setFlags: ["committees_built"],
        result: "You skip the whole argument and spend the week on your neighborhood committee instead: cleaning a public square, running a small reading circle, settling a dispute between two shopkeepers. None of it shows up in any vote count. But six months from now, when this referendum is forgotten, this committee is still meeting every week.",
      },
    ],
  },
  {
    id: "t07",
    date: "July 2011",
    title: "The Summer Sit-In",
    conditionalEffects: [
      {
        if: { flag: "trusted_army" },
        effects: { unity: -1 },
      },
    ],
    conditionalText: [
      {
        if: { flag: "trusted_army" },
        text: "You went home in February trusting the council. Watching a civilian stand trial in a military court feels like a door closing that you didn't know was still open.",
      },
    ],
    text: "Military trials of civilians are piling up, fast and mostly out of public view, while the council that once promised to protect the revolution now runs the country by decree. A new sit-in forms in Tahrir, smaller than January but determined, demanding an end to the trials and a real timeline for civilian rule. It's hot. The crowds from February haven't come back, and some long-time organizers are already exhausted and arguing about what comes next.",
    choices: [
      {
        id: "a",
        label: "Join the sit-in.",
        effects: { street: 2, couch: -1, roots: -1 },
        result: "You move back into the square, tent and all. It's smaller than before, and the heat and the arguments wear on everyone, but the sit-in keeps military trials in the news when it would otherwise be buried. Some neighbors who are tired of disruption start calling the square's remaining occupants a nuisance instead of a cause.",
      },
      {
        id: "b",
        label: "Run a legal-aid campaign against military trials.",
        effects: { roots: 2, liberals: 1, workers: 1, couch: 1 },
        result: "You help a small group of lawyers and volunteers track cases, find families, and get information about trials that are deliberately hard to follow. It's unglamorous and slow, one file at a time. But it builds something that outlasts a single sit-in: a network that knows how to document what the state would rather nobody counted.",
      },
      {
        id: "c",
        label: "★ Paint murals of the revolution's demands.",
        art: true,
        wall: { permanent: 1, temporary: 1 },
        effects: { youth: 1 },
        result: "On a long stretch of wall you help paint the demands people are starting to forget were ever written down: bread, freedom, dignity, an end to military trials. Tourists and commuters stop to read it. It's a quiet kind of pressure, sitting there even on days when no one is in the square.",
      },
    ],
  },
  {
    id: "t08",
    date: "October 9, 2011",
    title: "Maspero",
    text: "A mostly Coptic Christian march to the state TV building at Maspero, protesting attacks on churches, is met with violence from security forces and armored vehicles. People are killed. State television describes the protesters as an armed mob attacking soldiers, and some viewers believe it before any other account reaches them. It's one of the worst nights since the revolution began, and it shows how easily the state's media can turn a protest into a threat in the eyes of people who weren't there.",
    choices: [
      {
        id: "a",
        label: "March in solidarity.",
        effects: { street: 1, consent: -1, couch: -1 },
        result: "You join a solidarity march the next day, angry at what happened and at how it's being described on television. State media runs footage of your march too, with the same framing as before. The people who already believed the official story aren't moved. The people who already distrusted it feel less alone.",
      },
      {
        id: "b",
        label: "Build an independent media collective to counter state TV.",
        effects: { roots: 2, consent: 1, armyConsent: -1 },
        setFlags: ["media_collective"],
        result: "You and a few friends who've been filming protests on their phones for months decide to formalize it: edited footage, verified timelines, a channel people can check against the official story. It's not big yet. But next time something like this happens, another account of it will already be circulating.",
      },
      {
        id: "c",
        label: "Stay quiet to avoid \"sectarian\" framing.",
        effects: { couch: 1, consent: -1, roots: -1 },
        result: "You decide it's safer to say nothing publicly, worried that speaking up will get the whole revolution painted as a religious dispute instead of a political one. It feels careful. But people who were counting on allies to speak up for them notice the silence, and some quietly stop counting on you.",
      },
    ],
  },
  {
    id: "t09",
    date: "November 19-24, 2011",
    title: "Mohamed Mahmoud",
    text: "Days before parliamentary elections are set to begin, clashes erupt on Mohamed Mahmoud Street near Tahrir between protesters and security forces. The fighting runs for days, with heavy use of tear gas and birdshot, and the toll of dead and injured climbs on both sides. Many protesters accuse the ruling military council of trying to crush the movement right before an election that could make its continued rule harder to justify. The street becomes a symbol almost overnight.",
    choices: [
      {
        id: "a",
        label: "Fight in the street with the Ultras.",
        effects: { street: 3, ultras: 2, armyCoercion: 1, roots: -1 },
        setFlags: ["fought_mohamed_mahmoud"],
        result: "You spend days on the front line, pulling people back when they're hurt, going back in when you've caught your breath. It's the hardest, most committed thing you've done in this revolution. It also costs you: the time and energy that might have gone into anything slower-building gets burned here instead, on a street the state can always choose to fight you on again.",
      },
      {
        id: "b",
        label: "★ Paint memorial murals on the Mohamed Mahmoud walls.",
        art: true,
        wall: { permanent: 2, temporary: 1 },
        effects: { youth: 1, roots: 1, armyConsent: -1 },
        result: "After the worst of the fighting eases, you help paint the faces and names of people killed directly onto the walls of the street where it happened. It becomes one of the most photographed stretches of wall in the city — a street thousands of people now associate with a specific memory.",
      },
      {
        id: "c",
        label: "Campaign in the elections instead.",
        effects: { liberals: 1, brotherhood: 1, street: -1, couch: 1 },
        result: "While the street burns a few blocks away, you focus on getting people registered and informed for the parliamentary vote, arguing that walking away from institutions just hands them to whoever shows up. Established parties, especially the Brotherhood, benefit most from a disciplined ground campaign. Friends on the front line ask, not kindly, where you've been all week.",
      },
    ],
  },
  {
    id: "t10",
    date: "December 2011",
    title: "Kazeboon",
    text: "A new campaign called Kazeboon, \"Liars,\" starts projecting footage of military and police violence onto walls and sheets in neighborhoods across the country, far from Tahrir's usual crowd. It's a direct answer to months of state TV telling a different story. Volunteers carry a laptop, a projector, and a generator from street to street, sometimes to crowds of hundreds who have never set foot in the square. Parliamentary elections are still working through their stages, and more street violence against protesters keeps making the campaign's case for it.",
    choices: [
      {
        id: "a",
        label: "★ Run screenings in neighborhoods.",
        art: true,
        effects: { roots: 2, consent: 2, youth: 1 },
        setFlags: ["kazeboon"],
        result: "You join a Kazeboon team and set up a screening in a neighborhood square where most people have only seen state television's version of events. Some people walk past. Others stop, watch in silence, and start arguing with each other about what they just saw. It's slow work, one street at a time, but it's reaching people the square never did.",
      },
      {
        id: "b",
        label: "Join street protests instead.",
        effects: { street: 3, couch: -1, armyCoercion: 1, roots: -1 },
        result: "You go back to the street, adding your body to the numbers demonstrating against continued military rule. It keeps the pressure visible and the issue in the news. It also puts you back in the same cycle of confrontation that's already cost the movement a great deal this year, with no new ground gained underneath it.",
      },
      {
        id: "c",
        label: "Negotiate with parties in the new parliament.",
        effects: { brotherhood: 1, liberals: 1, street: -1, couch: 1 },
        result: "You spend the month in meetings with newly elected representatives, trying to get commitments on ending military trials and a real transition timeline. A few promises are made, vaguely. The parties who just won seats are more interested in consolidating what they have than picking fights with the generals who still hold most of the real power.",
      },
    ],
  },
  {
    id: "t11",
    date: "February 1, 2012",
    title: "Port Said",
    text: "After a football match in Port Said, violence breaks out in the stadium and dozens of fans of Al-Ahly, many of them Ultras who defended Tahrir a year ago, are killed. Security forces are widely accused of standing back and letting it happen, or worse. It feels, to many people who lived through the square, like a punishment aimed squarely at the group that's been hardest to control. Grief turns into anger turns into another round of street clashes within days.",
    choices: [
      {
        id: "a",
        label: "Stand with the Ultras' demands.",
        effects: { ultras: 3, street: 1, liberals: -1, couch: -1 },
        result: "You join the Ultras in demanding accountability, standing with people who stood with you a year ago. It's the right instinct, and it strengthens a real bond. But some liberal allies and ordinary families, frightened by a year of recurring street violence, quietly start to see your coalition as chaos rather than change.",
      },
      {
        id: "b",
        label: "Build a broad justice campaign.",
        effects: { roots: 2, ultras: 1, liberals: 1, workers: 1, armyConsent: -1 },
        result: "You help organize a campaign that isn't only about the Ultras, pulling in human rights lawyers, other football fans, and families of earlier victims of state violence — arguing this is one pattern, not an isolated tragedy. It's harder to dismiss than a single angry group, and it starts connecting cases that used to be treated as unrelated.",
      },
      {
        id: "c",
        label: "Stay away to protect the coalition.",
        effects: { liberals: 1, couch: 1, ultras: -2, roots: -1 },
        result: "You decide the Ultras' anger is too volatile right now and keep your group's distance, worried about being tied to further unrest. It reads to the Ultras exactly like what it is: a calculation that their grief is a liability. People who gave real strength to the square a year ago notice who didn't show up for them now.",
      },
    ],
  },
  {
    id: "t12",
    date: "June 2012",
    title: "The Runoff",
    text: "The presidential runoff comes down to two names nobody in the square ever wanted to see in a final round: Mohamed Morsi of the Muslim Brotherhood, and Ahmed Shafiq, Mubarak's last prime minister. For a lot of revolutionaries, it feels like choosing between two different ways of losing. Turnout among people who spent 2011 in Tahrir is noticeably uneven. Posters for both men cover the same walls your committee has been painting over for a year.",
    choices: [
      {
        id: "a",
        label: "Back Morsi against the old regime.",
        effects: { brotherhood: 2, liberals: -2 },
        setFlags: ["backed_morsi"],
        result: "You decide that whatever your doubts about the Brotherhood, a Shafiq win would be the old regime walking right back into power with a new face. You campaign for Morsi in the runoff's final days. He wins narrowly. Brotherhood organizers are grateful for votes like yours. Liberal friends who sat the runoff out aren't sure they trust your judgment anymore.",
      },
      {
        id: "b",
        label: "Boycott the runoff.",
        effects: { youth: 1, liberals: 1, brotherhood: -1, street: -1 },
        setFlags: ["boycotted_runoff"],
        result: "You refuse to vote for either man, arguing both choices betray what the square was for. It's a principled stand that changes nothing about the outcome. Some friends respect it. Others point out that refusing to choose is still a choice, and somebody is going to win this election either way.",
      },
      {
        id: "c",
        label: "Spoil the ballot and keep organizing.",
        effects: { roots: 2, brotherhood: -1, liberals: -1, armyConsent: -1 },
        result: "You cast a deliberately spoiled ballot and spend the runoff's final week back in your neighborhood committee instead of at a rally for either man. It's a small, private gesture that satisfies almost no one who asks about it. But it keeps you building something that doesn't depend on whichever of these two men ends up holding the office.",
      },
    ],
  },
  {
    id: "t13",
    date: "November 22 - December 2012",
    title: "The Decree",
    text: "President Morsi issues a decree placing his decisions above judicial review until a new constitution is passed, calling it a temporary step to protect the revolution from judges loyal to the old regime. Opponents call it a power grab, plain and simple. Crowds gather outside the presidential palace at Ittihadiya, and clashes break out between Morsi's supporters and opponents right at the gates. The coalition that once stood together in Tahrir is now standing on opposite sides of a barricade.",
    choices: [
      {
        id: "a",
        label: "Oppose the decree with the liberals.",
        effects: { liberals: 2, brotherhood: -3, street: 1, armyConsent: 1 },
        setFlags: ["opposed_decree"],
        result: "You join liberal and secular groups protesting outside the palace, arguing no president, elected or not, should be above the courts. It's a principle worth holding, and it costs you a relationship with Brotherhood organizers who worked alongside you in earlier years. Commentators start calling the country ungovernable, and the army, watching quietly from the sidelines, starts looking more necessary to more people by the week.",
      },
      {
        id: "b",
        label: "Stay neutral.",
        effects: { consent: -1 },
        result: "You sit this fight out, unwilling to defend a decree you don't trust or to stand with people calling for the president's removal less than six months after an election. It feels responsible. From the outside, on both sides of the barricade, it looks like indecision — and indecision isn't a position anyone remembers you for later.",
      },
      {
        id: "c",
        label: "Defend Morsi as the elected president.",
        effects: { brotherhood: 2, liberals: -3, street: -1, couch: -1 },
        setFlags: ["backed_morsi"],
        result: "You argue an elected president deserves the chance to govern, decree or not, and that tearing him down this fast sets a precedent nobody who believes in elections should want. Brotherhood supporters welcome the backing. Former allies from the square accuse you of defending exactly the kind of unchecked power you spent 2011 trying to get rid of.",
      },
    ],
  },
  {
    id: "t14",
    date: "April - June 2013",
    title: "Tamarod",
    text: "A petition campaign called Tamarod, \"Rebel,\" spreads fast across the country, collecting millions of signatures demanding Morsi's resignation and early elections. It taps into real, widespread anger at a year of economic trouble, political deadlock, and broken promises. It will later become clear that people with ties to the old security establishment and the army helped build and fund it, though almost no one signing it in the street knows that yet. All anyone around you can see is a movement finally bigger than either side of the Ittihadiya barricade.",
    choices: [
      {
        id: "a",
        label: "Sign and organize for Tamarod.",
        effects: { street: 2, armyConsent: 2, brotherhood: -2 },
        setFlags: ["signed_tamarod"],
        result: "You collect signatures on street corners for weeks, certain this is the broadest, most popular coalition you've seen since 2011. It is. It's also a campaign whose quiet backers you don't fully know, and whose argument — that the country needs a serious change of course right now — happens to line up neatly with an institution that's been waiting for exactly this kind of opening.",
      },
      {
        id: "b",
        label: "Refuse to sign.",
        effects: { liberals: -1, street: -1 },
        result: "You decide you don't trust a petition you can't fully trace, even though you share plenty of its anger at Morsi's year in office. It's a smaller, lonelier position than it felt like it would be. Most people around you, including friends you organized with in Tahrir, sign anyway, and the campaign keeps growing with or without you.",
      },
      {
        id: "c",
        label: "Try to build a \"third square\": against the army and the Brotherhood both.",
        effects: { workers: 1, youth: 1, roots: 2, armyConsent: -1, street: -1 },
        setFlags: ["third_square"],
        result: "You try to organize people against both the Brotherhood's year of governing badly and whatever the army and Tamarod's hidden backers are actually planning. It's the hardest, least popular position available right now, and almost no one wants to hear it while they're furious at Morsi. The group you build is small. It is also entirely your own.",
      },
    ],
  },
  {
    id: "t15",
    date: "June 30 - July 3, 2013",
    title: "July 3",
    text: "Millions of people fill the streets on June 30, the biggest protests since 2011, demanding Morsi's resignation. Three days later, the army announces it is removing him from office, suspending the constitution, and installing an interim government, promising a swift return to elected civilian rule. Huge crowds in Tahrir cheer the announcement as fireworks go off overhead. Brotherhood supporters call it a coup against a legitimately elected president. However you felt about Morsi's year in office, the choice in front of you right now isn't about him anymore. It's about what the army's return to open power means for everything your group has spent two and a half years building.",
    choices: [
      {
        id: "a",
        label: "Cheer the army.",
        effects: { armyConsent: 3, couch: 2, street: -1, roots: -1 },
        setFlags: ["cheered_july3"],
        result: "You stand in the crowd in Tahrir and cheer with everyone else when the announcement comes, relieved Morsi's year is over and ready to believe the army's promise of a short, careful transition. It's a huge, genuinely joyful night. It's also the same chant from February 2011, trusted a second time, by a square that still hasn't reckoned with how the first time turned out.",
      },
      {
        id: "b",
        label: "Stand against the coup and against the Brotherhood.",
        effects: { street: 1, armyConsent: -2, liberals: -1, roots: 1 },
        result: "You refuse both sides being offered to you: not a cheer for the army's return, not a defense of a Brotherhood government you disagreed with all year. Almost no one wants to hear a both-sides argument on a night this loud. The small group of people who agree with you are now some of the only allies you have left.",
      },
      {
        id: "c",
        label: "Go underground and protect your networks.",
        effects: { roots: 2, street: -2, armyCoercion: 1 },
        result: "You don't go to the square at all tonight. Instead you spend the evening making sure your committee's contact lists, your union's paperwork, your media collective's footage — whatever you've built over two and a half years — is backed up and not sitting in one vulnerable place. It's an unglamorous, almost invisible choice on the loudest night in years. It's also the only choice tonight that's entirely about tomorrow.",
      },
    ],
  },
];

// Shown after turn 15's result, with no choice, before the ending is calculated.
export const epilogue = {
  date: "August 2013",
  title: "Rabaa",
  text: "In mid-August, security forces clear the Rabaa al-Adawiya and Nahda Square sit-ins, where Morsi supporters have camped for weeks demanding his reinstatement. It is one of the deadliest single events in modern Egyptian history. A long period of arrests and restrictions on protest follows, reaching far beyond the Brotherhood to touch almost every kind of activism that grew out of 2011. Whatever happens next for the country, it won't look like Tahrir again for a long time.",
};

// Endings are evaluated by js/engine.js's evaluateEnding() in exactly this
// order; the engine returns the id of the first one whose condition matches.
// The condition logic itself lives in the engine (so the simulator and the
// UI can never disagree about it) — this table only carries the TEXT for
// each id, plus the Gramsci page reference. See VERIFY.md for page numbers.
export const endings = {
  seeds: {
    title: "Seeds of Counter-Hegemony",
    text: "The coup still happens. Nothing you did changed July 3, 2013, and it was never going to. But something else survived underneath it: the independent union you helped start, the neighborhood committee that still meets every week, the media collective that keeps filming. None of it is loud anymore — arrests and restrictions make sure of that. But a union local that has learned to run its own meetings doesn't forget how, even in a quiet year. A committee that has spent two years settling its own disputes doesn't need Tahrir to keep existing. What you built wasn't a victory over the army or the old order; Gramsci never promised one of those on this timeline. It was a base, kept alive in ordinary rooms instead of the square, carrying knowledge and relationships the state can restrict but can't fully erase. It's still there, waiting for the next opening.",
    gramsciRef:
      'Gramsci, Selections from the Prison Notebooks, p. 239: "in politics the \'war of position,\' once won, is decisive definitively."',
  },
  tied_to_brotherhood: {
    title: "Tied to the Brotherhood",
    text: "You backed Morsi when it mattered and stayed loyal when the decree made everyone else walk away. For a while, that loyalty meant real access: a seat at some tables, a say in some decisions, the sense that your side was finally holding institutions instead of just marching past them. It also meant your movement's fate became the Brotherhood's fate. When June 30 fills the streets and the army moves on July 3, the base you spent two years building inside one organization goes down with it. You won offices and committees without ever winning the argument in the wider country — in the cafes and living rooms where people decided, rightly or wrongly, that this government wasn't for them either. Gramsci's hegemony means ruling with consent, not only with institutions. You had the institutions. You never finished building the consent, and an army with plenty of its own was waiting for exactly that gap.",
    gramsciRef:
      'Gramsci, Selections from the Prison Notebooks, p. 263: "State = political society + civil society, in other words hegemony protected by the armour of coercion."',
  },
  crushed: {
    title: "Crushed",
    text: "You were never short on people willing to show up. Mohamed Mahmoud, Port Said, the big nights in the square: your group was there, in numbers, holding ground against riot police and worse. That took real courage. But a crowd that can fill a street and nothing else — no union local, no neighborhood committee, no network that outlives the news cycle — is a crowd a patient state can simply wait out. Tear gas clears. Arrests happen quietly, one name at a time, long after the cameras have moved on. By the time the repression that follows July 3 reaches your group, there's no structure underneath you to catch anyone — no legal-aid file, no committee that still meets, nothing with its own momentum independent of the street. You fought a war of maneuver against a state that still had somewhere to retreat to and consent left to spend. It had both. You had neither.",
    gramsciRef:
      'Gramsci, Selections from the Prison Notebooks, p. 239: "in politics the \'war of position,\' once won, is decisive definitively."',
  },
  caesarism: {
    title: "Caesarism",
    text: "This is how it actually happened, and under most choices, how it happens here too. The coalition that filled Tahrir in 2011 never stayed one thing: liberals, Islamists, workers, Ultras, families who just wanted stability, all pulling toward different futures from the first week on. By the summer of 2013, those forces are too split, too exhausted by each other, to settle anything between themselves. Into that deadlock steps the army — not as one more faction fighting for its own program, but as the supposedly neutral referee standing above all of them, the one institution huge crowds on competing sides are both willing to cheer for. Gramsci called this pattern Caesarism: when no class or coalition can win hegemony on its own, a strongman or an institution can seize the arbitrating role by appearing to stand outside the fight, even while restoring an order that favors whoever was already strongest. Your movement doesn't get crushed in open battle. It gets absorbed into the army's story, as one more thing the generals saved the country from.",
    gramsciRef:
      'Gramsci, Selections from the Prison Notebooks, p. 219: "Caesarism can be said to express a situation in which the forces in conflict balance each other in a catastrophic manner."',
  },
  absorbed: {
    title: "Absorbed",
    text: "You never fought the transitions; you cooperated with them. You went home when the army asked for calm in February 2011. You kept your distance from the street when things got sharp later on. It never felt like surrender at the time — it felt reasonable, even generous, giving each new arrangement a chance to work. Looking back, that's the problem. A movement that keeps deferring to whoever currently holds power, trusting each transition to carry its demands forward on its behalf, never builds the independent base — the collective will — that Gramsci argued any real political force needs to outlast whoever is currently running the state. A few people from your circle get offered minor roles: an advisory seat, a column, a committee with no real power. The movement itself, the thing that briefly filled a square and believed it was making history, quietly stops being a movement at all, and nobody can point to the exact day it happened.",
    gramsciRef:
      'Gramsci, Selections from the Prison Notebooks, p. 129: "The modern prince, the myth-prince, cannot be a real person, a concrete individual."',
  },
  scattered: {
    title: "Scattered",
    text: "Nothing you built quite held together, and nothing you fought for quite won — but nothing you tried was exactly wrong either. It just never added up to more than its separate pieces: a little street presence here, a little organizing there, a wall painted over before anyone outside your group saw it twice. By 2013, your energy, like the country's, is split in a dozen directions that don't reinforce each other — some friends chasing elections, some chasing the street, some quietly giving up. The old order Mubarak represented is clearly gone and isn't coming back in its old form. But no new political force, yours included, ever became strong enough, organized enough, trusted enough to take its place. Gramsci described exactly this kind of moment as a crisis of authority: the old is dying, and the new cannot be born. Something will eventually fill that gap. This time, it isn't you.",
    gramsciRef:
      'Gramsci, Selections from the Prison Notebooks, p. 276: "The crisis consists precisely in the fact that the old is dying and the new cannot be born."',
  },
};

// Plain-language labels used when the ending screen builds the diagnosis
// sentence ("Your revolution had X and Y but lacked Z and W") from whichever
// two visible meters ended highest and lowest. Keyed by the same meter keys
// js/engine.js uses.
export const meterDiagnosisLabel = {
  street: "people in the street",
  roots: "roots in neighborhoods, unions, and collectives",
  unity: "a bloc that still acted together",
  consent: "public consent for your story over the army's",
};

// Visible meters, shown on screen at all times with a tooltip.
export const meterMeta = {
  street: {
    label: "Street",
    concept: "War of maneuver",
    tooltip: "How many people you can bring out, right now. Gramsci's \"war of maneuver\": a fast, direct, visible push for ground.",
  },
  roots: {
    label: "Roots",
    concept: "War of position",
    tooltip: "Unions, popular committees, media and art collectives — the slow network that is still there when the square empties. Gramsci's \"war of position.\"",
  },
  unity: {
    label: "Bloc unity",
    concept: "Historic bloc / collective will",
    tooltip: "Whether the different forces in your movement are still willing to act together. Derived from how trusted you are across every faction, not just your favorite one.",
  },
  consent: {
    label: "Public consent",
    concept: "Hegemony as consent",
    tooltip: "Whether ordinary people find your side's version of events normal and obvious, or the army's. Gramsci's idea of hegemony: power that rests on consent, not only force.",
  },
};

// Hidden meters, revealed only on the ending screen.
export const hiddenMeterMeta = {
  armyConsent: {
    label: "Army consent",
    tooltip: "How much ordinary people see the army as the nation's protector — the old order's version of hegemony.",
  },
  armyCoercion: {
    label: "Army coercion",
    tooltip: "How willing and able the state is to use force. Rises automatically whenever army consent drops below 5: as consent falls, coercion replaces it.",
  },
};

export const factionMeta = {
  workers: { label: "Workers (Mahalla, the strike wave)" },
  youth: { label: "Revolutionary youth" },
  brotherhood: { label: "Muslim Brotherhood" },
  liberals: { label: "Liberal & secular parties" },
  ultras: { label: "Ultras (organized football fans)" },
  couch: { label: "The \"couch party\" (people who want stability)" },
};

export const intro = {
  paragraphs: [
    "You are a young member of a revolutionary youth coordinating committee in Cairo, starting on January 25, 2011. Over fifteen turns you'll live through real events, from the first protests through the summer of 2013. The history doesn't change: Mubarak falls, the army rules, Morsi is elected, the army removes him in 2013, no matter what you choose.",
    "What changes is what happens to your movement. Four meters track it: Street (how many people you can bring out right now), Roots (the unions, committees, and collectives that survive after the square empties), Bloc unity (whether your coalition still acts together), and Public consent (whether people find your story normal, or the army's). Two more meters stay hidden until the end, tracking the old order's own strength.",
    "Antonio Gramsci called the slow, unglamorous work — unions, committees, media collectives — a \"war of position,\" as opposed to the fast, visible \"war of maneuver\" of a street crowd. Most of the choices that feel best in the moment are war of maneuver. The ones that build something that survives usually aren't.",
    "A choice marked ★ is an art action — graffiti, a mural, a song, a street screening. Art is how you fight over what people accept as normal, so these choices add directly to Public consent. Play takes about ten minutes.",
  ],
  startButtonLabel: "Begin, January 25, 2011",
};

export const ui = {
  hiddenReveal: "This is what was happening behind the scenes.",
  pathHeading: "Your path",
  playAgain: "Play again",
  readAboutIdeas: "Read about the ideas",
  lockedEnding: "Locked",
  unlockedEnding: "Found",
};

export const footer = "";

// About page content. Kept here, with everything else, so it's all editable
// in one place. about.html just renders this at runtime.
export const about = {
  title: "About the Ideas",
  intro:
    "This game is built around Antonio Gramsci's Prison Notebooks. History in the game is fixed. What the game is testing is a set of Gramscian ideas about what it takes to build lasting political power, not just a dramatic moment of it.",
  concepts: [
    {
      term: "The modern prince and collective will",
      text: "Gramsci's \"modern prince\" is not a person but an organization — a party or movement able to weld scattered social forces into a \"collective will\" strong enough to act as a historical subject in its own right. A crowd in a square is not yet a collective will. The Roots meter is, in part, a rough measure of how close your movement gets to being one. Gramsci's own words: \"The modern prince, the myth-prince, cannot be a real person, a concrete individual\" (Selections from the Prison Notebooks 129).",
    },
    {
      term: "Analysis of situations and relations of force",
      text: "Before acting, Gramsci argues, it matters to honestly assess the real relations of force at a given moment — economic, military, and the balance of opinion — rather than what you wish were true. Several choices in the game reward reading the room correctly over reading it the way you'd prefer. Gramsci opens the relevant section: \"The study of how 'situations' should be analysed, in other words how to establish the various levels of the relations of force\" (Selections from the Prison Notebooks 175).",
    },
    {
      term: "War of maneuver vs. war of position",
      text: "A war of maneuver is a fast, direct, visible push: a march, an occupation, a street battle. A war of position is the slow work of building institutions, consent, and alliances that can hold ground over years. Gramsci argued that in societies with dense, developed civil societies, lasting change usually requires the second, even though the first feels far more like \"revolution\" while it's happening. As Gramsci puts it: \"in politics the 'war of position,' once won, is decisive definitively\" (Selections from the Prison Notebooks 239).",
    },
    {
      term: "Caesarism",
      text: "When no class or coalition can win hegemony outright, and the contending forces reach a kind of catastrophic balance, a figure or institution can step in as an apparently neutral arbiter standing above the fight — restoring order in a way that usually favors whichever force was already strongest. Gramsci named this pattern after Julius Caesar; the game's Caesarism ending is the same pattern playing out in Cairo. Gramsci's own definition: \"Caesarism can be said to express a situation in which the forces in conflict balance each other in a catastrophic manner\" (Selections from the Prison Notebooks 219).",
    },
    {
      term: "Hegemony and the \"armour of coercion\"",
      text: "Gramsci describes the state as hegemony protected by the armour of coercion: a ruling order normally runs on consent, people broadly accepting its version of events as common sense, with force held in reserve for when consent breaks down. In the game, the hidden Army coercion meter rises automatically whenever the hidden Army consent meter drops below half — modeling exactly this: as consent falls, force visibly replaces it. In Gramsci's own words: \"State = political society + civil society, in other words hegemony protected by the armour of coercion\" (Selections from the Prison Notebooks 263).",
    },
    {
      term: "Crisis of authority: \"the old is dying and the new cannot be born\"",
      text: "Gramsci used this phrase for moments when an old order has lost legitimacy but no new force has become strong enough, organized enough, or trusted enough to replace it. The game's Scattered ending, its fallback when nothing else fits, is built around exactly this idea. Gramsci's phrase in full: \"The crisis consists precisely in the fact that the old is dying and the new cannot be born\" (Selections from the Prison Notebooks 276).",
    },
  ],
};
