// The list of Adams. "name" must match the player's name in the draw and is never shown.
// Leave "image" empty to show a placeholder.
// Photo crop, one line under each image:
//   zoom  1 is normal, bigger is closer in (up to 3)
//   x     0 to 100, the point to zoom on. Bigger shows more of the right of the photo
//   y     0 to 100, the same downwards. Bigger shows more of the bottom of the photo
// At zoom 1, x or y only moves a photo that is being trimmed on that side.
var ADAMS = [
  {
    name: 'James Wade',
    nickname: 'OG Adam',
    image: 'images/og-adam.jpg',
    zoom: 1, x: 50, y: 0,
    profile: [
      'THE CLASSIC. THE OG.',
      'ELEVEN TIME major champion of the world',
      'The veteran of TWENTY THREE CONSECUTIVE PDC World Championships',
      'The architect of ELEVEN NINE DARTERS',
      'As good as it comes, and the origin of this shithousery for nearly half a decade',
      'AND GUESS WHAT, HE\u2019S ALREADY OUT'
    ]
  },
  {
    name: 'Gary Anderson',
    nickname: 'Adam',
    image: 'images/adam.jpg',
    zoom: 1, x: 50, y: 0,
    profile: [
      'ONLY ONE OF TWO DARTS PLAYERS TO LOOK ENOUGH LIKE ADAM TO BE NICKNAMED SIMPLY "ADAM"',
      'FAR AND AWAY THE BEST ADAM',
      'TWO. TIME. CHAMPION OF THE WORLD',
      'THE FIRST MAN TO BRING THE WORLD CUP OF DARTS BACK TO SCOTLAND'
    ]
  },
  {
    name: 'Luke Humphries',
    nickname: 'Skinny Adam',
    image: 'images/skinny-adam.jpg',
    zoom: 1.5, x: 50, y: 0,
    profile: [
      'Skinny Adam is from England.',
      'PDC world champion in 2024.'
    ]
  },
  {
    name: 'Beau Greaves',
    nickname: 'Female Adam',
    image: 'images/female-adam.jpg',
    zoom: 1.4, x: 50, y: 4,
    profile: [
      'FOR THE FIRST TIME: FEMALE ADAM',
      'ORIGINATING FROM THE BIRTHPLACE OF HUMANITY, DONCASTER',
      'AT ONLY 22 YEARS OF AGE, LIKE A FINE BOTTLE OF SCOTCH',
      'THREE TIME WOMEN\u2019S WORLD CHAMPION',
      'SIX FOOT TALL'
    ]
  },
  {
    name: 'Michael Smith',
    nickname: 'Spicy Adam',
    image: 'images/spicy-adam.jpg',
    zoom: 1, x: 50, y: 0,
    profile: [
      'SPICY ADAM MAKES HIS RETURN',
      '2023 CHAMPION OF THE WORLDDDDDD',
      'THE MOST CONSECUTIVE LOSSES OF MAJOR FINALS EVER',
      'THE ONLY ADAM, AND ONE OF TWO PEOPLE EVER, TO HIT A PERFECT 9 DART LEG IN A WORLD CHAMPIONSHIP FINAL'
    ]
  },
  {
    name: 'Michael van Gerwen',
    nickname: 'Bald Adam',
    image: 'images/bald-adam.jpg',
    zoom: 1, x: 50, y: 0,
    profile: [
      'ARGUABLY NOT THAT MUCH LIKE ADAM',
      'BUT PROBABLY THE BEST DARTS PLAYER WE\u2019VE LABELLED',
      'THREE TIME WORLD CHAMPION',
      'SEVEN TIME PREMIER LEAGUE CHAMPION',
      'BALD AT TWENTY, WORLD CHAMPION 4 YEARS LATER',
      'PUTTING ALL OUR HOMIES WITH RECEDING HAIRLINES ON THE MAP'
    ]
  },
  {
    name: 'Peter Wright',
    nickname: 'Crack Head Adam',
    image: 'images/crack-head-adam.jpg',
    zoom: 1, x: 50, y: 0,
    profile: [
      'BUT WAIT, THERE\u2019S MORE',
      'TWO TIME WORLD CHAMPION',
      'TWO TIME EUROPEAN CHAMPION',
      'AND ALREADY KNOCKED OUT, THE SHIT BASTARD'
    ]
  },
  {
    name: 'Gian van Veen',
    nickname: 'Confused Adam',
    image: 'images/confused-adam.jpg',
    zoom: 1.08, x: 50, y: 6,
    profile: [
      'CONFUSED ADAM. NOBODY IS MORE SURPRISED BY THE SECOND WORD THAN HIM',
      'TWO TIME WORLD YOUTH CHAMPION, BACK TO BACK',
      'CHAMPION OF EUROPE 2025, STRAIGHT THROUGH SKINNY ADAM IN THE FINAL',
      'RUNNER UP TO THE WORLD IN 2026, STOPPED ONLY BY THE FINAL BOSS',
      'WORLD NUMBER TWO, STILL LOOKING ROUND TO SEE WHICH ADAM YOU MEAN'
    ]
  },
  {
    name: 'Stephen Bunting',
    nickname: 'Scouse Adam',
    image: 'images/scouse-adam.jpg',
    zoom: 1, x: 50, y: 0,
    profile: [
      'BORN IN LIVERPOOL, BUILT IN LIVERPOOL: SCOUSE ADAM',
      'CHAMPION OF THE WORLD IN 2014, THE BDO ONE, AND IT COUNTS',
      'BEAT BALD ADAM IN THE FINAL TO WIN THE 2024 MASTERS',
      'TWICE A SEMI-FINALIST AT THE PALACE, IN 2021 AND 2025',
      'DARK FRAMES, SILVER CROP, PURE BUSINESS'
    ]
  },
  {
    name: 'Damon Heta',
    nickname: 'Moustache Adam',
    image: 'images/moustache-adam.jpg',
    zoom: 1, x: 50, y: 0,
    profile: [
      'THE HANDLEBAR HAS ENTERED THE BUILDING',
      'ALL THE WAY FROM PERTH, AUSTRALIA',
      'WORLD CUP OF DARTS WINNER 2022, AUSTRALIA\u2019S FIRST EVER',
      'WON HIS FIRST PDC TITLE AS A 250 TO 1 OUTSIDER',
      'GONE IN ROUND TWO. THE MOUSTACHE REMAINS UNDEFEATED'
    ]
  },
  {
    name: 'Ryan Searle',
    nickname: 'Jake Adam Love Child',
    image: 'images/jake-adam-love-child.jpg',
    zoom: 1, x: 50, y: 0,
    profile: [
      'WHEN A JAKE AND AN ADAM LOVE EACH OTHER VERY MUCH',
      'THE HAIR. THE HEIR. THE LOVE CHILD',
      'HIT A TELEVISED NINE DARTER AT THE 2023 GRAND SLAM',
      'WORLD SEMI-FINALIST IN 2026, STOPPED ONLY BY THE FINAL BOSS',
      'TAKEN OUT BY GINGER ADAM. THE FAMILY IS DEVASTATED'
    ]
  },
  {
    name: 'Cam Crabtree',
    nickname: 'Ginger Adam',
    image: 'images/ginger-adam.jpg',
    zoom: 1.5, x: 50, y: 0,
    profile: [
      'UNLEASH THE FLOWING GINGER LOCKS',
      'BORN IN LONDON IN 2003',
      'WORLD YOUTH CHAMPION 2026',
      'PINK AND WHITE SHIRT, ZERO MERCY',
      'SENT THE JAKE ADAM LOVE CHILD HOME, THREE SETS TO ONE'
    ]
  },
  {
    name: 'Man Lok Leung',
    nickname: 'Asian Adam',
    image: 'images/asian-adam.jpg',
    zoom: 1, x: 50, y: 0,
    profile: [
      'BLOND ON TOP, DARK UNDERNEATH, DANGEROUS THROUGHOUT',
      'NINE PDC ASIAN TOUR TITLES',
      'PLAYED BASEBALL FIRST, UNTIL HIS MUM PUT DARTS IN HIS HAND',
      'KNOCKED CONFUSED ADAM OUT OF THE WORLDS ON HIS OWN DEBUT',
      'THE HAIR IS BLEACHED. THE INTENT IS NOT SUBTLE'
    ]
  },
  {
    name: 'Adam Gawlas',
    nickname: 'Actual Adam',
    image: 'images/actual-adam.jpg',
    zoom: 1, x: 50, y: 0,
    profile: [
      'NOT A LOOKALIKE. NOT A THEORY. HE IS ACTUALLY CALLED ADAM',
      'FROM T\u0158INEC, CZECH REPUBLIC',
      'THE FIRST CZECH EVER TO REACH THE THIRD ROUND OF THE WORLDS',
      'KNOCKED OUT THE NUMBER 13 SEED ON THE WAY THERE',
      'LOST THE 2019 WORLD YOUTH FINAL TO SKINNY ADAM. UNFINISHED BUSINESS'
    ]
  }
];

// Not an Adam: the one they have to beat. He keeps his name.
var BOSS = {
  name: 'Luke Littler',
  nickname: 'Luke Littler (Final Boss)',
  image: 'images/final-boss.jpg',
  zoom: 1, x: 50, y: 0,
  profile: [
    'LADIES AND GENTLEMEN, IN THE RED CORNER',
    'TWO TIME CHAMPION OF THE WORLD, BACK TO BACK',
    'YOUNGEST WORLD CHAMPION IN DARTS HISTORY, AGED SEVENTEEN',
    'FOURTEEN PDC MAJORS AND STILL NOT TWENTY',
    'THE REIGNING, THE DEFENDING, THE WORLD NUMBER ONE',
    ADAMS.length + ' ADAMS. ONE BOSS. GOOD LUCK.'
  ]
};
