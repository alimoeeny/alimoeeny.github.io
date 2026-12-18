/*
 * Shared content for the round-4 concept (carried over from round 3, with fixes). Plain script (works from file://).
 * Copy rules: Magi / HappyPathology copy comes from issue #76 and Ali's own April 2026 post;
 * Pub Club copy comes only from the public page at pubclub.health; "inside" is a teaser only.
 */
window.SITE = {
  name: { en: 'Ali Moeeny', fa: 'علی معینی' },
  bio: 'Physician and neuroscientist (MD PhD). Grew up in Iran; builds AI for medicine in the US.',

  now: [
    {
      id: 'magi', name: 'Magi', sub: 'Magi Medical · HappyPathology', fa: 'ماگی',
      line: 'AI for clinical labs. Paper and fax lab requisitions in, structured, LIS-ready data out.',
      long: 'Most clinical labs still process fax and paper orders like it’s 1996: someone reads the fax, someone types it in, someone checks it. HappyPathology, Magi’s product, converts paper, fax and PDFs into organized clinical data and routes it to the systems the lab already uses. No re-entry. Already searchable.',
      url: 'https://happypathology.com', urlLabel: 'happypathology.com', status: 'Building', color: 'turquoise'
    },
    {
      id: 'pubclub', name: 'Pub Club', sub: 'pubclub.health', fa: 'پاب‌کلاب',
      line: 'Ask a medical question in your own words. Get a plain answer where every claim links to the paper behind it.',
      long: 'Pub Club reads the medical studies on your question and writes a plain answer, with every claim linked to the paper it comes from, and what’s uncertain said plainly. Publish an answer and share the link, or take it and its sources into your own AI chat. Every episode asks Pub Club a real question, live.',
      url: 'https://pubclub.health', urlLabel: 'pubclub.health', status: 'Live', color: 'saffron'
    },
    {
      id: 'inside', name: 'inside', sub: 'coming soon', fa: 'درون',
      line: 'Something new. Not yet.', url: null, status: 'Soon', color: 'pomegranate'
    }
  ],

  also: [
    { name: 'StringBean Radio', line: 'Follow your favourite people rather than podcasts, whether they host or appear as a guest.', url: 'https://stringbeanradio.com', label: 'stringbeanradio.com', img: 'stringbean.png' },
    { name: 'Obsidian Dropbox Photo Grid', line: 'An Obsidian plugin that turns Dropbox images into a photo grid inside your notes. Open source.', url: 'https://github.com/alimoeeny/obsidian-dropbox-photo-grid', label: 'GitHub', img: 'obsidian-grid.png' }
  ],

  apps: [
    { name: 'NIH Events', year: 2011, img: 'app-nihevents.png', url: 'http://itunes.apple.com/us/app/nihevents/id445729041' },
    { name: 'Journal Club', year: 2011, img: 'app-journalclub.png', url: 'http://itunes.apple.com/us/app/journalclub/id443819334' },
    { name: 'PicTile', year: 2011, img: 'app-pictile.png', url: 'http://itunes.apple.com/us/app/pic-tile/id448195180' },
    { name: 'i See You', year: 2012, img: 'app-iseeyou.png', url: 'http://itunes.apple.com/us/app/icyou/id543409575' },
    { name: 'DisMat', year: 2013, img: 'app-dismat.png', url: 'http://itunes.apple.com/us/app/dismat/id591405319' },
    { name: 'DrDDx', year: 'web', img: null, url: 'http://drddx.com' }
  ],

  sections: {
    brains: { en: 'Brains', fa: 'مغز', blurb: 'Notes from a neuroscientist on what we still don’t know.' },
    ideas: { en: 'Ideas', fa: 'ایده', blurb: 'Things someone should build. Sometimes me.' },
    living: { en: 'Living', fa: 'زندگی', blurb: 'Decisions, habits and the space between people.' }
  },

  // 15 curated essays (same curation as round 2), plus the 2026 post.
  essays: [
    { s: 'brains', d: '2015-04-22', t: 'As With Copper in Mogadishu, So With Neurons in the Brain', q: 'Brain plasticity, by way of a passage from Neal Stephenson’s REAMDE.', m: 1, id: 'copper' },
    { s: 'brains', d: '2015-05-08', t: 'Why We Don’t Know How the Brain Works?', q: '“We don’t have a theory of how the brain may work.”', m: 1, id: 'brain' },
    { s: 'brains', d: '2015-05-27', t: 'Computation Under Stress', q: 'If the brain is a computer, what is stress doing to the hardware?', m: 1 },
    { s: 'brains', d: '2015-09-16', t: 'Why It Takes More Time to Access Our Older Memories', q: '“I don’t have an answer, and to my knowledge we don’t know the answer.”', m: 1 },
    { s: 'brains', d: '2017-11-18', t: 'Duality of Conscious and Unconscious Mind', q: '“We need a couple of people to found a start up and change our view about ourselves.”', m: 1, id: 'duality' },
    { s: 'ideas', d: '2015-04-21', t: 'Finding People', q: 'Billions of people are online. Why is it still so hard to find someone to start a company with?', m: 1 },
    { s: 'ideas', d: '2015-04-27', t: 'We Need to Find a Way to Delete Things From Our Brain', q: '“We need to find the delete command. Or maybe the reset button.”', m: 1, id: 'delete' },
    { s: 'ideas', d: '2015-04-29', t: 'Repetition, and Persistence', q: 'Can technology replace long-term, goal-oriented support groups?', m: 1 },
    { s: 'ideas', d: '2016-03-11', t: 'Human Knowledge Synchronization', q: 'Once we learn vaccination works, could all of humanity keep knowing it?', m: 1 },
    { s: 'ideas', d: '2017-11-14', t: 'Artificial Agents, Health, Life and Everything', q: '“The major obstacle here, in my opinion, is the input.”', m: 2, id: 'agents' },
    { s: 'living', d: '2015-05-07', t: 'Life Is Short and Loss Aversion Is Strong', q: '“It is hard to admit you were wrong and correct yourself. But you know that you need to do it. Everyday.”', m: 2 },
    { s: 'living', d: '2016-03-09', t: 'Cruelty of Time vs Cruelty of Space', q: 'Time at least does not discriminate. Where you are born does.', m: 1, id: 'cruelty' },
    { s: 'living', d: '2017-11-11', t: 'Slightly Diverging Life Tracks', q: 'Two almost parallel lines, and why tiny changes in habit add up.', m: 1, id: 'tracks' },
    { s: 'living', d: '2017-11-12', t: 'What Did They Say or Who Said What They Said', q: '“Look what it is they say, doesn’t matter who they are.” And the other side of that advice.', m: 2, id: 'whatsaid' },
    { s: 'living', d: '2017-11-16', t: 'Do Not Ascribe What Can Be Explained by Mediocrity to Malice', q: 'Assume banal intentions. Also available as a wallpaper.', m: 1, id: 'mediocrity' }
  ],
  latest: { d: '2026-04-07', t: 'There’s a Better Way', q: 'Most clinical labs still process fax and paper orders like it’s 1996.', m: 1 },

  // Full text of a few essays for the reader prototypes (Ali's own public posts, lightly cleaned of &nbsp; spacers).
  texts: {
    cruelty: [
      'Every now and then you read something or hear someone complaining that time is cruel. It takes away our youth, our beauty, our super powers and eventually it wipes us off the collective consciousness.',
      'But at least time is fair, or at least time does not discriminate. Time passes by more or less equally for everybody and everything.',
      'As someone who was born and spent half of his life in one part of the world then moved to a totally different part of the world I can tell you that space is cruel too, but also very unfairly so.',
      'It matters a lot where you are born and raised. It matters a lot where you live.',
      'Also moving through time is the same for everyone, but moving through space is not much.'
    ],
    whatsaid: [
      'As a kid growing in Iran, I repeatedly heard this saying from Ali (a very prominent religious figure, and the son in law of the prophet). In original Arabic, the saying goes something like this: {ar}. In colloquial Persian we used to say {fa}. Or in English something like “Look what it is they say, doesn’t matter who they are”.',
      'The point being, at least me as a child took it this way, don’t dismiss people’s arguments just because you have had a negative impression of them in the past. Or always give people the benefit of the doubt and such. Or don’t dismiss people’s arguments because you already believe they are on the wrong side.',
      'Of course this is great advice, I still believe. Like all advice, you need to take it with a dash of common sense of course.',
      'Today, I was thinking about the other side of this. When someone says something that sounds obviously wrong to you, just don’t look at what it is they are saying, also look at who they are. Often times, in the context of someone’s life a sentence acquires a different meaning not expressed in the words, but in the spaces between them.',
      'Nevertheless I think I still need reminding to give all arguments from all parties more time.'
    ],
    whatsaidQuotes: { ar: 'لا تنظر إلى من قال وانظر إلى ما قال', fa: 'ببین چی میگن کاری نداشته باش کیه که میگه' },
    agents: [
      'For many years, I have been thinking about what artificial intelligence and more generally machines can do to help us be healthier and generally live better lives.',
      'There are lots of things one can imagine. Many of them although prevalent in fiction are far from attainable in real life, like Robotic doctors who can cure anything and bring people back from the brinks of death no matter what.',
      'But I think at least for the time being more helpful and most successful agents will be the ones who can augment our abilities. Like in the self driving car domain, fancy adaptive cruise control is the most useful and successful way AI can be used, so far (yeah really).',
      'Similarly in health care, the most useful AI would be one who helps us have a better understanding of where we are and most importantly where we are headed health wise. For example if I know that with my current diet and physical activity, I am going to have completely ruined arteries by age 80 but if I add 10 minutes of running to my daily routine I’ll push that back 10 years, I can then decide if that diet change which gives me a 15 more extra years of vascular health is more valuable to me or the daily run because of my current job situation that does not make daily running easy for me.',
      'The major obstacle here, in my opinion is the input. We still don’t have practical ways to measure collect and use data about the state of our bodies and minds.'
    ],
    delete: [
      'Through out our lives, we accumulate experiences, learn new things, acquire new skills, form a myriad of memories. Although we think we don’t keep all of these and over time we lose some or most of them (which is debatable). We don’t have a way to control this process. We can of course “overwrite” an unwanted skill by training, or learn the correct thing after we decide something we had learned in the past was wrong, but we can not unlearn things or forget things as if we never learned them or knew them and go back to a fresh brain.',
      'We need to find the delete command. Or maybe the reset button.',
      'I think it can change everything.'
    ],
    tracks: [
      'Was a long time ago, feels like a different life or a dream [was actually like 9 years ago]. I was listening to this speech by Jim Rohn (yeah the old-school motivational speaker), and from all of it I remember this specific part left an impression on me.',
      'He was talking about how making even a very tiny change in your habits or attitude toward life can over time add up. He gave this example of two almost parallel lines that have this very small deviation. And over time their distance gets larger and larger. The line here being life of you before and after change. Or life of you and your peers who did not do that tiny change.',
      'His point was not to wait until you can make a large very significant looking change in your life, but take tiny steps even if they are very small and seemingly insignificant.',
      'Over and over in my life I’ve seen how important this effect is.'
    ],
    brain: [
      'We still have no clue to how the brain works. Not that we don’t know about how the brain functions. We know a lot, a lot about how different things in the brain function.',
      'But still we don’t know how the brain does its most interesting jobs.',
      'I believe it is not because we need more data (that definitely will help) but it is because we don’t know what to look for. We don’t have a theory of how the brain may work. When we have that then we can ask good questions and do experiments to check our theories.'
    ],
    duality: [
      'I think I know what I am doing. I think I think and deliberate and use my brain and use my instincts to decide and do stuff or react to stuff.',
      'But as we understand it so far, it does not look like that is how “I” work.',
      'I make decisions, I react to stuff, I do stuff and then I tell I why I must have done it. I tell a story to myself about how I come up with that wise decision. Or how that irrational thing I did and am doing is the right thing to do.',
      'This is a fundamental problem. We need to do something about it.',
      'If it was the old days, I would say a new philosopher needs to come and change our view about ourselves.',
      'But it is very likely that we need a couple of people to found a start up and change our view about ourselves.'
    ],
    mediocrity: [
      'In encounters outside close friends and family, in a modern society, it is often a good rule of thumb to assume banal intentions, and not to ascribe what can be explained by mediocrity to malice.'
    ]
  },

  // The full 51-post archive (date, title), from _posts/posts/. Used for archive visualisations.
  archive: [
    ['2015-04-14','Let the Fun Begin'],['2015-04-15','Fear of Being a Loser'],['2015-04-16','Childhood Attitude Toward Money'],['2015-04-17','The Problem With Visual Stories'],['2015-04-20','The Problem With Philosophy'],['2015-04-21','Finding People'],['2015-04-22','As With Copper in Mogadishu, So With Neurons in the Brain'],['2015-04-23','Learning to Enjoy'],['2015-04-24','Keep Calm and Power Through the Awkwardness'],['2015-04-27','We Need to Find a Way to Delete Things From Our Brain'],['2015-04-28','What Does It Mean That World Is Far From Perfect'],['2015-04-29','Mobile Wallpaper'],['2015-04-29','Repetition, and Persistence'],['2015-04-30','When Trusting Your Emotions Is a Bad Idea'],['2015-05-01','Only if We Could Turn Off Parts of Our Brain When We Wanted To'],['2015-05-04','Ex Machina, a Movie I Like'],['2015-05-04','It Is Our Choices'],['2015-05-05','Learn to Expand Your Life'],['2015-05-06','Lying to Yourself'],['2015-05-07','Life Is Short and Loss Aversion Is Strong'],['2015-05-08','Why We Don’t Know How the Brain Works?'],['2015-05-11','Why Evolution Is Hard to Understand for Some People?'],['2015-05-12','What If We Had Full Control Over Our Bodies?'],['2015-05-13','Things Our Lives Still Depend On'],['2015-05-14','Clusters of Things in Life'],['2015-05-15','The Man and the Robot Who Wanted to Be On'],['2015-05-18','I Don’t Know How to Rest?'],['2015-05-19','Cohabitation With Nature'],['2015-05-20','Self Development and Selfishness'],['2015-05-21','Finding People (II)'],['2015-05-22','Moving Up and Down the Normality Ladder'],['2015-05-25','What Is It With Car Manufacturers?'],['2015-05-26','Will We Ever Eliminate Hunger?'],['2015-05-27','Computation Under Stress'],['2015-05-29','Inherent Conflict'],['2015-08-14','DC Startup Culture'],['2015-08-19','اصفهان تهران شیراز'],['2015-08-19','Sometimes Life Feels Like This'],['2015-09-16','Why It Takes More Time to Access Our Older Memories'],['2016-03-07','Asymmetries in Life'],['2016-03-07','Zootopia'],['2016-03-09','Cruelty of Time vs Cruelty of Space'],['2016-03-11','Human Knowledge Synchronization'],['2017-11-11','Slightly Diverging Life Tracks'],['2017-11-12','What Did They Say or Who Said What They Said'],['2017-11-13','What Do People Do in Small Cities?'],['2017-11-14','Artificial Agents, Health, Life and Everything'],['2017-11-15','Being Nice vs Providing Good Service'],['2017-11-16','Do Not Ascribe What Can Be Explained by Mediocrity to Malice'],['2017-11-18','Duality of Conscious and Unconscious Mind'],['2019-07-07','Podcasts I Listen To, Summer 2019']
  ],

  links: [
    ['GitHub', 'https://github.com/alimoeeny'], ['LinkedIn', 'https://www.linkedin.com/in/alimoeeny'],
    ['Letterboxd', 'https://letterboxd.com/alimoeeny/'], ['Email', 'mailto:alimoeeny@gmail.com']
  ]
};

// Live URLs of the old posts on ali.moeeny.com (Jekyll permalink /:categories/:title/), keyed by date.
window.SITE.slugs = {"2015-04-14": ["let-the-fun-begin"], "2015-04-15": ["fear-of-being-a-loser"], "2015-04-16": ["childhood-attitude-toward-money"], "2015-04-17": ["the-problem-with-visual-stories"], "2015-04-20": ["the-problem-with-philosophy"], "2015-04-21": ["finding-people"], "2015-04-22": ["as-with-copper-in-mogadishu-so-with-neurons-in-the-brain"], "2015-04-23": ["learning-to-enjoy"], "2015-04-24": ["keep-calm-and-power-through-the-awkwardness"], "2015-04-27": ["we-need-to-find-a-way-to-delete-things-from-our-brain-mind"], "2015-04-28": ["what-does-it-mean-that-world-is-far-from-perfect"], "2015-04-29": ["mobile-wallpaper", "repetition-and-persistence"], "2015-04-30": ["when-trusting-your-emotions-is-a-bad-idea"], "2015-05-01": ["only-if-we-could-turn-off-parts-of-our-brain-when-we-wanted-to"], "2015-05-04": ["ex-machina-a-movie-i-like", "it-is-our-choices"], "2015-05-05": ["learn-to-expand-your-life"], "2015-05-06": ["lying-to-yourself"], "2015-05-07": ["life-is-short-and-loss-aversion-is-strong"], "2015-05-08": ["why-we-dont-know-how-the-brain-works"], "2015-05-11": ["why-evolution-is-hard-to-understand-for-some-people"], "2015-05-12": ["what-if-we-had-full-control-over-our-bodies"], "2015-05-13": ["things-our-lives-still-depend-on"], "2015-05-14": ["clusters-of-things-in-life"], "2015-05-15": ["the-man-and-the-robot-who-wanted-to-be-on"], "2015-05-18": ["i-dont-know-how-to-rest"], "2015-05-19": ["cohabitation-with-nature"], "2015-05-20": ["self-development-and-selfishness"], "2015-05-21": ["finding-people"], "2015-05-22": ["moving-up-and-down-the-normality-ladder"], "2015-05-25": ["what-is-it-with-car-manufacturers"], "2015-05-26": ["will-we-ever-eliminate-hunger"], "2015-05-27": ["computation-under-stress"], "2015-05-29": ["inherent-conflict"], "2015-08-14": ["dc-startup-culture"], "2015-08-19": ["IsfahanTehranShiraz", "sometimes-life-feels-like-this"], "2015-09-16": ["why-it-takes-more-time-to-access-our-older-memories"], "2016-03-07": ["Asymmetry", "Zootopia"], "2016-03-09": ["cruelty-of-time-vs-cruelty-of-space"], "2016-03-11": ["human-knowledge-synchronization"], "2017-11-11": ["slightly-diverging-life-tracks"], "2017-11-12": ["what-did-they-say-or-who-said-what-they-said"], "2017-11-13": ["what-do-people-do-in-small-cities"], "2017-11-14": ["artificial-agents-health-life-and-everything"], "2017-11-15": ["being-nice-vs-providing-good-service"], "2017-11-16": ["do-not-ascribe-what-can-be-explained-by-mediocrity-to-malice"], "2017-11-18": ["duality-of-conscious-and-unconscious-mind"], "2019-07-07": ["podcasts-I-listen-to-these-days-summer-2019"]};
