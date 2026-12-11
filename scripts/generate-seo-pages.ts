import fs from 'node:fs';
import path from 'node:path';

export interface SeoPageSpec {
  slug: string;
  defaultLang: 'en' | 'odia';
  priority: string;
  netlifyQuery: string;
  boardVariant: 'wallrush' | 'classic' | 'corridor' | 'chess10' | 'corners4' | 'crown';
  en: {
    navLabel: string;
    title: string;
    description: string;
    keywords: string;
    kicker: string;
    h1: string;
    summary: string;
    playBtn: string;
    secondaryBtn: string;
    boardCaption: string;
    rulesHeading: string;
    rulesSubtitle: string;
    steps: Array<{ num: string; title: string; body: string }>;
    highlightsHeading: string;
    highlightsSubtitle: string;
    highlights: Array<{ tag: string; title: string; body: string; cta: string }>;
    faqHeading: string;
    faqs: Array<{ q: string; a: string }>;
  };
  odia: {
    navLabel: string;
    title: string;
    description: string;
    keywords: string;
    kicker: string;
    h1: string;
    summary: string;
    playBtn: string;
    secondaryBtn: string;
    boardCaption: string;
    rulesHeading: string;
    rulesSubtitle: string;
    steps: Array<{ num: string; title: string; body: string }>;
    highlightsHeading: string;
    highlightsSubtitle: string;
    highlights: Array<{ tag: string; title: string; body: string; cta: string }>;
    faqHeading: string;
    faqs: Array<{ q: string; a: string }>;
  };
}

export const GH_BASE_URL = 'https://imsbg.github.io/Desi-Quoridor';
export const NETLIFY_BASE_URL = 'https://desiquoridor.netlify.app';

export const SEO_PAGES: SeoPageSpec[] = [
  {
    slug: 'wall-rush',
    defaultLang: 'en',
    priority: '0.95',
    netlifyQuery: '?level=wallrush-sprint-13',
    boardVariant: 'wallrush',
    en: {
      navLabel: 'Wall Rush',
      title: 'Wall Rush Game Online - Play 9×13 Bottom-to-Top WallRush Free',
      description:
        'Play Wall Rush online free in your browser: sprint from bottom row to top FINISH line on a 9×13 grid, drop horizontal & vertical barrier sticks, and block rivals.',
      keywords:
        'Wall Rush, Wall Rush game, WallRush online, Wall Rush 9x13, WallRush sprint, wall blocking race game, Desi Quoridor WallRush',
      kicker: '9×13 BOTTOM-TO-TOP WALL RUSH RACE • FREE BROWSER STRATEGY',
      h1: 'Play Wall Rush Game Online - 9×13 Vertical Wall Sprint',
      summary:
        'Start side-by-side at the bottom row on a tall 9×13 court and sprint to the green FINISH line at the top! Drop strategic barrier sticks to force long zigzags around rivals without sealing the exit.',
      playBtn: 'Play Wall Rush Now',
      secondaryBtn: '2P–4P WallRush Room',
      boardCaption:
        'WallRush 9×13 Sprint Court - every player starts on the bottom row and races toward the top FINISH line.',
      rulesHeading: 'How to Play Wall Rush (9×13)',
      rulesSubtitle: 'Fast vertical barrier racing in four intuitive steps.',
      steps: [
        {
          num: '01',
          title: 'Bottom Row Starting Line',
          body: 'Up to 4 pawns start evenly spaced along row 13 of the 9×13 tall arena, all aiming for the same green top FINISH row.',
        },
        {
          num: '02',
          title: 'Step Up or Leap Over Rivals',
          body: 'Move one tile forward, left, right, or back on open tiles - or jump straight over an adjacent rival blocking your lane.',
        },
        {
          num: '03',
          title: 'Drop Corridor Sticks Ahead',
          body: 'Use horizontal and vertical 2-cell sticks to divert leaders sideways while keeping at least one legal path open to row 1.',
        },
        {
          num: '04',
          title: 'Master Bots & Live Podium',
          body: 'Challenge Master AI bots that save sticks for lethal traps, or host an SBXXXX room for 2P–4P podium Wall Rush battles.',
        },
      ],
      highlightsHeading: 'Wall Rush Modes & Custom 9×13 Courts',
      highlightsSubtitle: 'Multiple WallRush tracks crafted for solo sprints, bots, and live multiplayer.',
      highlights: [
        {
          tag: 'L15 · L16 · L17',
          title: 'Sprint, Gali & Shikhar Tracks',
          body: 'Play open WallRush Sprint 9×13, pre-walled WallRush Gali 9×13, or fast 9×9 Shikhar Climb against Easy, Smart, or Master bots.',
          cta: 'Launch WallRush Court',
        },
        {
          tag: 'Mobile Ready',
          title: 'Horizontal & Vertical Stick Tap',
          body: 'Tap any horizontal or vertical groove directly, rotate staged sticks, and confirm cleanly above the board on mobile screens.',
          cta: 'Play on Mobile or PC',
        },
        {
          tag: 'Custom Builder',
          title: 'Build Your Own Wall Rush Map',
          body: 'Design custom 9×13 bottom-to-top mazes, export verified JSON boards, or vote on Round 2 arenas in live rooms.',
          cta: 'Open Board Builder',
        },
      ],
      faqHeading: 'Wall Rush Game FAQ',
      faqs: [
        {
          num: '1',
          q: 'Is Wall Rush the same as WallRush 9×13?',
          a: 'Yes! Wall Rush features the tall 9×13 vertical sprint court where all players start on the bottom row and race upward past barrier walls to the green FINISH edge.',
        },
        {
          q: 'Can you completely wall off an opponent in Wall Rush?',
          a: 'No. Every stick must leave at least one valid walking path open for every active player to reach the top FINISH row.',
        },
        {
          q: 'Can 3 or 4 players race in Wall Rush together?',
          a: 'Yes - select 2P, 3P, or 4P on WallRush Sprint 9×13, WallRush Gali 9×13, or Shikhar Climb 9×9 locally or online via SBXXXX rooms.',
        },
        {
          q: 'Do I need to download an app to play Wall Rush?',
          a: 'No download required. Click Play Wall Rush Now to jump straight into the fast web game on mobile or desktop.',
        },
      ].map(({ q, a }) => ({ q, a })),
    },
    odia: {
      navLabel: 'ୱାଲ୍‌ରସ୍',
      title: 'ୱାଲ୍‌ରସ୍ (Wall Rush) ଗେମ୍ ଅନଲାଇନ୍ - ୯×୧୩ ତଳୁ ଉପର ରେସ୍ ଖେଳନ୍ତୁ',
      description:
        'ମାଗଣାରେ ୱାଲ୍‌ରସ୍ (Wall Rush) ୯×୧୩ ବୋର୍ଡ ଗେମ୍ ଅନଲାଇନ୍ ଖେଳନ୍ତୁ । ତଳ ଧାଡ଼ିରୁ ଉପର FINISH ଲାଇନ୍‌କୁ ଦୌଡ଼ନ୍ତୁ ଓ କାଠି ରଖି ବିପକ୍ଷଙ୍କ ରାସ୍ତା ଅଟକାନ୍ତୁ ।',
      keywords:
        'Wall Rush Odia, ୱାଲ୍‌ରସ୍ ଖେଳ, WallRush 9x13, ଓଡ଼ିଆ ରଣନୀତି ଗେମ୍, Desi Quoridor WallRush',
      kicker: '୯×୧୩ ତଳୁ ଉପର ୱାଲ୍‌ରସ୍ ରେସ୍ • ମାଗଣା ବ୍ରାଉଜର୍ ଖେଳ',
      h1: 'ୱାଲ୍‌ରସ୍ (Wall Rush) ଅନଲାଇନ୍ ଖେଳନ୍ତୁ - ୯×୧୩ ବୋର୍ଡ ରେସ୍',
      summary:
        'ଲମ୍ବା ୯×୧୩ ବୋର୍ଡର ତଳ ଧାଡ଼ିରୁ ଏକାସାଙ୍ଗେ ଆରମ୍ଭ କରି ଉପର ସବୁଜ FINISH ଧାରରେ ପହଞ୍ଚନ୍ତୁ । ରାସ୍ତା ବନ୍ଦ ନ କରି କାଠି ରଖନ୍ତୁ ଓ ବିପକ୍ଷଙ୍କୁ ମାତ୍ ଦିଅନ୍ତୁ ।',
      playBtn: 'ଏବେ ୱାଲ୍‌ରସ୍ ଖେଳନ୍ତୁ',
      secondaryBtn: '୨P–୪P ଅନଲାଇନ୍ ରୁମ୍',
      boardCaption: 'ୱାଲ୍‌ରସ୍ ୯×୧୩ ପଡ଼ିଆ - ସମସ୍ତ ଖେଳାଳି ତଳ ଧାଡ଼ିରୁ ଉପର FINISH ଧାର ଆଡ଼କୁ ଦୌଡ଼ନ୍ତି ।',
      rulesHeading: 'ୱାଲ୍‌ରସ୍ (୯×୧୩) କିପରି ଖେଳିବେ',
      rulesSubtitle: 'ଚାରୋଟି ସହଜ ନିୟମରେ ତଳୁ ଉପର ୱାଲ୍‌ରସ୍ ଶିଖନ୍ତୁ ।',
      steps: [
        {
          num: '୦୧',
          title: 'ତଳ ଧାଡ଼ିରୁ ଆରମ୍ଭ',
          body: '୨, ୩ କିମ୍ବା ୪ ଜଣ ଖେଳାଳି ୯×୧୩ ବୋର୍ଡର ତଳ ଧାଡ଼ିରୁ ଆରମ୍ଭ କରି ଉପର ସବୁଜ FINISH ଧାରକୁ ଲକ୍ଷ୍ୟ କରନ୍ତି ।',
        },
        {
          num: '୦୨',
          title: 'ସିଧା ଚାଲ୍ କିମ୍ବା ଗୋଟି ଡିଆଁ',
          body: 'ଖୋଲା ଘରେ ଗୋଟିଏ ପାଦ ଚାଲନ୍ତୁ କିମ୍ବା ସାମ୍ନାରେ ଥିବା ବିପକ୍ଷ ଗୋଟି ଉପର ଦେଇ ସିଧା ଡିଆଁ ମାରନ୍ତୁ ।',
        },
        {
          num: '୦୩',
          title: 'ଆଗରେ ବାଧା କାଠି ରଖନ୍ତୁ',
          body: 'ଆଗରେ ଥିବା ଖେଳାଳିଙ୍କ ରାସ୍ତା ମୋଡ଼ିବା ପାଇଁ ଆଡ଼ କିମ୍ବା ସିଧା କାଠି ରଖନ୍ତୁ, କିନ୍ତୁ ସମ୍ପୂର୍ଣ୍ଣ ରାସ୍ତା ବନ୍ଦ କରନ୍ତୁ ନାହିଁ ।',
        },
        {
          num: '୦୪',
          title: 'ମାଷ୍ଟର ବଟ୍ ଓ ଲାଇଭ୍ ପୋଡିୟମ୍',
          body: 'ଚତୁର ମାଷ୍ଟର ବଟ୍ କିମ୍ବା SBXXXX ଅନଲାଇନ୍ ରୁମ୍‌ରେ ସାଙ୍ଗମାନଙ୍କ ସହ ୧ମ, ୨ୟ ଓ ୩ୟ ସ୍ଥାନ ପାଇଁ ଲଢ଼ନ୍ତୁ ।',
        },
      ],
      highlightsHeading: 'ୱାଲ୍‌ରସ୍ ମୋଡ୍ ଓ ୯×୧୩ ବୋର୍ଡ',
      highlightsSubtitle: 'ଏକୁଟିଆ ଅଭ୍ୟାସ ଓ ମଲ୍ଟିପ୍ଲେୟାର୍ ପାଇଁ ସ୍ୱତନ୍ତ୍ର ଟ୍ରାକ୍ ।',
      highlights: [
        {
          tag: 'L୧୫ · L୧୬ · L୧୭',
          title: 'ସ୍ପ୍ରିଣ୍ଟ, ଗଳି ଓ ଶିଖର ଟ୍ରାକ୍',
          body: 'ଖୋଲା ୱାଲ୍‌ରସ୍ ସ୍ପ୍ରିଣ୍ଟ ୯×୧୩, ୱାଲ୍‌ରସ୍ ଗଳି ୯×୧୩ କିମ୍ବା ୯×୯ ଶିଖର ଚଢ଼ାଣ ବୋର୍ଡରେ ଖେଳନ୍ତୁ ।',
          cta: 'ୱାଲ୍‌ରସ୍ ଖୋଲନ୍ତୁ',
        },
        {
          tag: 'ମୋବାଇଲ୍ ବାନ୍ଧବ',
          title: 'ଆଡ଼ ଓ ସିଧା କାଠି ଟ୍ୟାପ୍',
          body: 'ମୋବାଇଲ୍‌ରେ ସିଧା ଧାରରେ ଟ୍ୟାପ୍ କରି କାଠି ରଖନ୍ତୁ, ଘୂରାନ୍ତୁ ଓ ବୋର୍ଡ ଉପରେ କନଫର୍ମ କରନ୍ତୁ ।',
          cta: 'ମୋବାଇଲ୍ କିମ୍ବା PC ରେ ଖେଳନ୍ତୁ',
        },
        {
          tag: 'ନିଜସ୍ୱ ବୋର୍ଡ',
          title: 'ନିଜର ୱାଲ୍‌ରସ୍ ମ୍ୟାପ୍ ଗଢ଼ନ୍ତୁ',
          body: '୯×୧୩ ତଳୁ ଉପର ମ୍ୟାପ୍ ବନାନ୍ତୁ, JSON ସେଭ୍ କରନ୍ତୁ ଓ ଲାଇଭ୍ ରୁମ୍‌ରେ ଭୋଟ୍ କରନ୍ତୁ ।',
          cta: 'ବୋର୍ଡ ଡିଜାଇନର୍ ଖୋଲନ୍ତୁ',
        },
      ],
      faqHeading: 'ୱାଲ୍‌ରସ୍ ବିଷୟରେ ପ୍ରଶ୍ନୋତ୍ତର',
      faqs: [
        {
          q: 'ୱାଲ୍‌ରସ୍ (Wall Rush) ୯×୧୩ କେମିତି ଖେଳାଯାଏ?',
          a: 'ସମସ୍ତ ଖେଳାଳି ତଳ ଧାଡ଼ିରୁ ଆରମ୍ଭ କରି ଉପର ସବୁଜ FINISH ଧାରରେ ପହଞ୍ଚିବାକୁ ଚେଷ୍ଟା କରନ୍ତି ଓ କାଠି ରଖି ପରସ୍ପରର ରାସ୍ତା ଲମ୍ବା କରନ୍ତି ।',
        },
        {
          q: 'କୌଣସି ଖେଳାଳିଙ୍କ ରାସ୍ତା ସମ୍ପୂର୍ଣ୍ଣ ବନ୍ଦ କରିହେବ କି?',
          a: 'ନାହିଁ । ପ୍ରତ୍ୟେକ ଖେଳାଳିଙ୍କ ପାଇଁ FINISH ଧାରକୁ ଯିବାର ଅତି କମ୍‌ରେ ଗୋଟିଏ ଖୋଲା ରାସ୍ତା ରହିବା ବାଧ୍ୟତାମୂଳକ ।',
        },
        {
          q: 'ଏଥିରେ ୪ ଜଣ ଏକାସାଙ୍ଗେ ଖେଳିପାରିବେ କି?',
          a: 'ହଁ । ୨P, ୩P କିମ୍ବା ୪P ବାଛି ପାସ୍-ଓ-ପ୍ଲେ, ବଟ୍ କିମ୍ବା ଅନଲାଇନ୍ SB ରୁମ୍‌ରେ ଖେଳିପାରିବେ ।',
        },
        {
          q: 'ଖେଳିବା ପାଇଁ କୌଣସି ଆପ୍ ଡାଉନଲୋଡ୍ କରିବାକୁ ପଡ଼ିବ କି?',
          a: 'ନାହିଁ । ସିଧାସଳଖ ବ୍ରାଉଜର୍‌ରେ ମାଗଣାରେ ଖେଳିପାରିବେ ।',
        },
      ],
    },
  },
  {
    slug: 'quoridor-online',
    defaultLang: 'en',
    priority: '0.95',
    netlifyQuery: '',
    boardVariant: 'classic',
    en: {
      navLabel: 'Quoridor Online',
      title: 'Quoridor Online Free - Play 2P–4P Multiplayer & AI Bot Matches',
      description:
        'Play Quoridor online free with friends or Master AI bots! Enjoy 2P, 3P & 4P matches, live SBXXXX rooms, custom 10×10 boards, 9×13 arenas, and instant browser play.',
      keywords:
        'Quoridor online, play Quoridor online, Quoridor free, Quoridor multiplayer, Quoridor bots, online board game, Desi Quoridor',
      kicker: 'FREE ONLINE MULTIPLAYER & AI BOT ARENA • NO SIGN-UP REQUIRED',
      h1: 'Play Quoridor Online Free - 2P, 3P & 4P Live Multiplayer',
      summary:
        'Challenge players worldwide in live SBXXXX peer-to-peer rooms, duel Smart and Master AI bots, or customize stick limits on 7×7, 9×9, 10×10, and 9×13 boards right in your browser.',
      playBtn: 'Play Quoridor Online',
      secondaryBtn: 'Host Live SB Room',
      boardCaption:
        'Classic Quoridor Online 9×9 board - place barrier sticks to lengthen your opponent’s path while racing to the opposite edge.',
      rulesHeading: 'Quoridor Online Quick Guide',
      rulesSubtitle: 'Jump straight into multiplayer rooms or bot duels in seconds.',
      steps: [
        {
          num: '01',
          title: 'Instant Room Code & WhatsApp Share',
          body: 'Generate a short SBXXXX room link and share it to invite friends or live spectators in one tap - zero registration.',
        },
        {
          num: '02',
          title: '2P, 3P, or 4P Turn-Based Action',
          body: 'Choose who moves 1st (Random, Blue, Green, Red, or Orange) and battle with Standard, 5, 10, or Unlimited sticks.',
        },
        {
          num: '03',
          title: 'Easy, Smart & Master Bots',
          body: 'Practice solo or auto-fill empty multiplayer seats with intelligent bots - and if a host leaves, bots seamlessly continue.',
        },
        {
          num: '04',
          title: 'Round 2 Live Voting & Emojis',
          body: 'React with live emojis mid-match and vote together on the next board among all 22 presets and custom boards for Round 2.',
        },
      ],
      highlightsHeading: 'Why Play Quoridor Online Here',
      highlightsSubtitle: 'Built for smooth mobile taps, crisp desktop tactics, and zero login friction.',
      highlights: [
        {
          tag: 'Live SBXXXX',
          title: 'Peer-to-Peer Multiplayer & Spectators',
          body: 'Browse public live rooms, join as a player or spectator, and enjoy uninterrupted play with 2-minute inactivity auto-close.',
          cta: 'Open Online Lobby',
        },
        {
          tag: '22 Preset Courts',
          title: 'Classic 9×9, Tall 9×13 & 10×10',
          body: 'Switch between classic opposite-side Quoridor, WallRush sprints, Corner Only diagonals, and Center Crown arenas.',
          cta: 'Explore All 22 Boards',
        },
        {
          tag: 'Bilingual Play',
          title: 'Full English & Odia Support',
          body: 'Switch seamlessly between English and Odia (ଓଡ଼ିଆ) interfaces, rules, and Odia numerals anytime.',
          cta: 'Play in EN or ଓଡ଼ିଆ',
        },
      ],
      faqHeading: 'Quoridor Online FAQ',
      faqs: [
        {
          q: 'How do I play Quoridor online with a friend?',
          a: 'Click Play Quoridor Online, open Online Room, host an SBXXXX room, and send the invite link via WhatsApp or copy the 6-character code.',
        },
        {
          q: 'Is Quoridor online free without creating an account?',
          a: 'Yes, 100% free with no login, no ads blocking gameplay, and instant browser loading on Android, iOS, and desktop.',
        },
        {
          q: 'What happens if the room creator disconnects?',
          a: 'The match keeps running smoothly! Bot AI takes over open turns so other players finish the round, and idle rooms close automatically after 2 minutes.',
        },
        {
          q: 'Can I play against strong AI bots offline or solo?',
          a: 'Yes! Pick Easy, Smart, or Master bots across 2P, 3P, or 4P matches anytime.',
        },
      ],
    },
    odia: {
      navLabel: 'କ୍ୱୋରିଡୋର ଅନଲାଇନ୍',
      title: 'କ୍ୱୋରିଡୋର ଅନଲାଇନ୍ - ୨P–୪P ମଲ୍ଟିପ୍ଲେୟାର୍ ଓ ମାଷ୍ଟର ବଟ୍ ଖେଳ',
      description:
        'ସାଙ୍ଗମାନଙ୍କ ସହ ଲାଇଭ୍ SBXXXX ରୁମ୍‌ରେ କିମ୍ବା ମାଷ୍ଟର ବଟ୍ ବିପକ୍ଷରେ ମାଗଣାରେ କ୍ୱୋରିଡୋର ଅନଲାଇନ୍ ଖେଳନ୍ତୁ ।',
      keywords: 'Quoridor online Odia, କ୍ୱୋରିଡୋର ଅନଲାଇନ୍, ଓଡ଼ିଆ ମଲ୍ଟିପ୍ଲେୟାର୍ ଗେମ୍, SBXXXX ରୁମ୍',
      kicker: 'ମାଗଣା ଅନଲାଇନ୍ ମଲ୍ଟିପ୍ଲେୟାର୍ ଓ ବଟ୍ ଅଖାଡ଼ା • ବିନା ଲଗଇନ୍',
      h1: 'କ୍ୱୋରିଡୋର ଅନଲାଇନ୍ ମାଗଣାରେ ଖେଳନ୍ତୁ - ୨P, ୩P ଓ ୪P',
      summary:
        'ଲାଇଭ୍ SBXXXX ରୁମ୍ ବନାଇ ସାଙ୍ଗମାନଙ୍କୁ ଡାକନ୍ତୁ, ସ୍ମାର୍ଟ ଓ ମାଷ୍ଟର ବଟ୍‌କୁ ଚ୍ୟାଲେଞ୍ଜ କରନ୍ତୁ କିମ୍ବା ୭×୭, ୯×୯, ୧୦×୧୦ ଓ ୯×୧୩ ବୋର୍ଡରେ ଖେଳନ୍ତୁ ।',
      playBtn: 'ଅନଲାଇନ୍ ଖେଳନ୍ତୁ',
      secondaryBtn: 'SB ରୁମ୍ ବନାନ୍ତୁ',
      boardCaption: 'କ୍ଲାସିକ୍ କ୍ୱୋରିଡୋର ୯×୯ ବୋର୍ଡ - କାଠି ରଖି ବିପକ୍ଷଙ୍କ ବାଟ ଲମ୍ବା କରନ୍ତୁ ।',
      rulesHeading: 'ଅନଲାଇନ୍ ଖେଳର ମୁଖ୍ୟ ସୁବିଧା',
      rulesSubtitle: 'କିଛି ସେକେଣ୍ଡରେ ରୁମ୍ ବନାନ୍ତୁ କିମ୍ବା ବଟ୍ ସହ ଖେଳ ଆରମ୍ଭ କରନ୍ତୁ ।',
      steps: [
        {
          num: '୦୧',
          title: 'ତୁରନ୍ତ SBXXXX ରୁମ୍ କୋଡ୍',
          body: '୬-ଅକ୍ଷର SB କୋଡ୍ ବନାନ୍ତୁ ଓ WhatsApp ଲିଙ୍କ୍ ପଠାଇ ସାଙ୍ଗ ବା ଦର୍ଶକଙ୍କୁ ଯୋଡ଼ନ୍ତୁ ।',
        },
        {
          num: '୦୨',
          title: '୨P, ୩P କିମ୍ବା ୪P ମ୍ୟାଚ୍',
          body: 'ପ୍ରଥମ ଚାଲ୍ ବାଛନ୍ତୁ ଓ କାଠି ସୀମା ସାଧାରଣ, ୫, ୧୦ କିମ୍ବା ∞ ସେଟ୍ କରନ୍ତୁ ।',
        },
        {
          num: '୦୩',
          title: 'ସହଜ, ସ୍ମାର୍ଟ ଓ ମାଷ୍ଟର ବଟ୍',
          body: 'ଖାଲି ସିଟ୍ ଆପେ ବଟ୍ ପୂରଣ କରେ ଓ ରୁମ୍ ନିର୍ମାତା ଗଲେ ମଧ୍ୟ ଖେଳ ବନ୍ଦ ହୁଏ ନାହିଁ ।',
        },
        {
          num: '୦୪',
          title: '୨ୟ ରାଉଣ୍ଡ ଭୋଟ୍ ଓ ଇମୋଜି',
          body: 'ମ୍ୟାଚ୍ ଭିତରେ ଲାଇଭ୍ ଇମୋଜି ପଠାନ୍ତୁ ଓ ୨ୟ ରାଉଣ୍ଡ ବୋର୍ଡ ପାଇଁ ଭୋଟ୍ ଦିଅନ୍ତୁ ।',
        },
      ],
      highlightsHeading: 'ଅନଲାଇନ୍ କ୍ୱୋରିଡୋର ବିଶେଷତ୍ୱ',
      highlightsSubtitle: 'ମୋବାଇଲ୍ ଓ ଡେସ୍କଟପ୍ ପାଇଁ ସହଜ ଏବଂ ଦ୍ରୁତ ଅନୁଭବ ।',
      highlights: [
        {
          tag: 'ଲାଇଭ୍ SBXXXX',
          title: 'ଅନଲାଇନ୍ ରୁମ୍ ଓ ଦର୍ଶକ ମୋଡ୍',
          body: 'ପବ୍ଲିକ୍ ରୁମ୍ ଦେଖନ୍ତୁ, ଖେଳାଳି କିମ୍ବା ଦର୍ଶକ ଭାବେ ଯୋଗ ଦିଅନ୍ତୁ ।',
          cta: 'ଅନଲାଇନ୍ ରୁମ୍ ଖୋଲନ୍ତୁ',
        },
        {
          tag: '୨୨ଟି ବୋର୍ଡ',
          title: '୯×୯, ୯×୧୩ ଓ ୧୦×୧୦ ଅଖାଡ଼ା',
          body: 'ବିପରୀତ ପାର୍ଶ୍ୱ, ୱାଲ୍‌ରସ୍, କେବଳ କୋଣ ଓ ମଝି ରାଜମୁକୁଟ ମୋଡ୍‌ରେ ଖେଳନ୍ତୁ ।',
          cta: 'ସବୁ ବୋର୍ଡ ଦେଖନ୍ତୁ',
        },
        {
          tag: 'ଓଡ଼ିଆ ଓ ଇଂରାଜୀ',
          title: 'ସମ୍ପୂର୍ଣ୍ଣ ଓଡ଼ିଆ ଭାଷା ସହାୟତା',
          body: 'ଓଡ଼ିଆ ଅଙ୍କ, ନିୟମ ଓ ବୋର୍ଡ ନାମ ସହିତ ସହଜରେ ଖେଳନ୍ତୁ ।',
          cta: 'ଓଡ଼ିଆରେ ଖେଳନ୍ତୁ',
        },
      ],
      faqHeading: 'ଅନଲାଇନ୍ ଖେଳ ପ୍ରଶ୍ନୋତ୍ତର',
      faqs: [
        {
          q: 'ସାଙ୍ଗମାନଙ୍କ ସହ ଅନଲାଇନ୍‌ରେ କିପରି ଖେଳିବି?',
          a: 'ଅନଲାଇନ୍ ରୁମ୍ ଖୋଲନ୍ତୁ, SBXXXX ରୁମ୍ ବନାନ୍ତୁ ଓ ଲିଙ୍କ୍ ପଠାନ୍ତୁ ।',
        },
        {
          q: 'ଖେଳିବାକୁ ଆକାଉଣ୍ଟ ବନାଇବାକୁ ପଡ଼ିବ କି?',
          a: 'ନାହିଁ, ବିନା ଲଗଇନ୍‌ରେ ସମ୍ପୂର୍ଣ୍ଣ ମାଗଣାରେ ଖେଳିପାରିବେ ।',
        },
        {
          q: 'ଆଡମିନ୍ ରୁମ୍ ଛାଡ଼ିଦେଲେ କ’ଣ ହେବ?',
          a: 'ବଟ୍ ଖେଳ ଜାରି ରଖିବ ଓ ୨ ମିନିଟ୍ ଚାଲ୍ ନ ହେଲେ ରୁମ୍ ଆପେ ବନ୍ଦ ହେବ ।',
        },
        {
          q: 'ଏକୁଟିଆ ବଟ୍ ସହ ଖେଳିପାରିବି କି?',
          a: 'ହଁ, ସହଜ, ସ୍ମାର୍ଟ ଓ ମାଷ୍ଟର ବଟ୍ ସହ ୨P ରୁ ୪P ମ୍ୟାଚ୍ ଖେଳିପାରିବେ ।',
        },
      ],
    },
  },
  {
    slug: 'quoridor-game',
    defaultLang: 'en',
    priority: '0.95',
    netlifyQuery: '?level=classic-bazaar',
    boardVariant: 'classic',
    en: {
      navLabel: 'Quoridor Game',
      title: 'Quoridor Game - Play Free & Learn Official Rules, Jumps & Walls',
      description:
        'Play Quoridor board game free online and learn official Quoridor rules, pawn jumps, diagonal hops, barrier wall strategy, and 2P–4P variations.',
      keywords:
        'Quoridor game, Quoridor board game, how to play Quoridor, Quoridor rules, Quoridor strategy, play Quoridor free',
      kicker: 'OFFICIAL CORRIDOR RULES & STRATEGY EDITION • 2P TO 4P',
      h1: 'Quoridor Board Game - Official Rules, Tactics & Free Play',
      summary:
        'Master the timeless abstract strategy classic! Race your pawn across a 9×9 grid using 10 wooden walls - block opponents, execute straight or diagonal pawn jumps, and win the shortest-path race.',
      playBtn: 'Play Quoridor Game',
      secondaryBtn: 'Start 9×9 Classic',
      boardCaption:
        'Classic 9×9 Quoridor Board - Blue starts at bottom, Red at top, each holding 10 barrier walls.',
      rulesHeading: 'Official Quoridor Rules Explained',
      rulesSubtitle: 'Everything you need to play Quoridor like a grandmaster.',
      steps: [
        {
          num: '01',
          title: 'Setup & 10 Wooden Walls',
          body: 'In 2-player Quoridor each player starts centered on opposite edges with 10 walls (5 walls each in 4-player matches).',
        },
        {
          num: '02',
          title: 'Move 1 Square or Place 1 Wall',
          body: 'On your turn either step your pawn horizontally/vertically one open tile, OR place one 2-space wall between grooves.',
        },
        {
          num: '03',
          title: 'Face-to-Face & Diagonal Jumps',
          body: 'If two pawns meet face-to-face with no wall between them, leap straight over! If a wall or edge sits behind them, hop diagonally.',
        },
        {
          num: '04',
          title: 'The Golden No-Trap Rule',
          body: 'Walls may detour opponents across the entire board, but you may never seal off a player’s last remaining path to their goal.',
        },
      ],
      highlightsHeading: 'Opening Strategy & Board Variants',
      highlightsSubtitle: 'Go beyond basic 9×9 with custom rules and stronger opponents.',
      highlights: [
        {
          tag: 'Pro Opening',
          title: 'Advance First, Save Crucial Sticks',
          body: 'Sprint toward midfield before dropping walls early - saving 3–4 sticks lets you force devastating late-game detours.',
          cta: 'Test vs Master Bot',
        },
        {
          tag: 'Bonus Editions',
          title: 'Corner Only, WallRush & Center Crown',
          body: 'Once you master classic Quoridor, try 4-Corner diagonal targets, 9×13 WallRush corridors, or Center Crown capture.',
          cta: 'Try Bonus Variants',
        },
        {
          tag: 'Custom 10×10',
          title: 'Create & Export Custom Grids',
          body: 'Build 7×7 speed boards, 9×13 halls, or 10×10 arenas with 4-way mirror symmetry and JSON export.',
          cta: 'Build Custom Board',
        },
      ],
      faqHeading: 'Quoridor Game FAQ',
      faqs: [
        {
          q: 'How do you win at Quoridor?',
          a: 'Be the first pawn to reach any square on the opposite edge of the board from where you started (or reach the Center Crown / corner target in special modes).',
        },
        {
          q: 'Can you jump diagonally in Quoridor?',
          a: 'Yes! When your pawn is directly adjacent to an opponent pawn and the tile straight behind them has a wall or board edge, you may jump diagonally left or right around them.',
        },
        {
          q: 'How many walls do players get in Quoridor?',
          a: 'Standard rules give 10 walls per player in 2P and 5 walls per player in 4P - or adjust the Stick Limit selector to 5, 10, or Unlimited.',
        },
        {
          q: 'Can I play Quoridor with 3 players?',
          a: 'Yes! Select 3P mode to play 3-player matches locally or online, with podium ranking for 1st and 2nd place.',
        },
      ],
    },
    odia: {
      navLabel: 'କ୍ୱୋରିଡୋର ଗେମ୍',
      title: 'କ୍ୱୋରିଡୋର ବୋର୍ଡ ଗେମ୍ - ନିୟମ, ଡିଆଁ ଓ ମାଗଣା ଅନଲାଇନ୍ ଖେଳ',
      description:
        'କ୍ୱୋରିଡୋର ବୋର୍ଡ ଗେମ୍‌ର ସମ୍ପୂର୍ଣ୍ଣ ନିୟମ ଶିଖନ୍ତୁ ଓ ମାଗଣାରେ ଖେଳନ୍ତୁ - ଗୋଟି ଚାଲ୍, କୋଣାକୋଣି ଡିଆଁ ଓ କାଠି ରଣନୀତି ।',
      keywords: 'Quoridor game Odia, କ୍ୱୋରିଡୋର ଖେଳ ନିୟମ, Quoridor rules Odia, ବୋର୍ଡ ଗେମ୍',
      kicker: 'ମାନକ ଗଳି ରଣନୀତି ନିୟମ • ୨P ରୁ ୪P',
      h1: 'କ୍ୱୋରିଡୋର ବୋର୍ଡ ଗେମ୍ - ନିୟମ, ରଣନୀତି ଓ ମାଗଣା ଖେଳ',
      summary:
        '୯×୯ ବୋର୍ଡରେ ୧୦ଟି କାଠି ସାହାଯ୍ୟରେ ବିପକ୍ଷଙ୍କ ରାସ୍ତା ଲମ୍ବା କରନ୍ତୁ ଓ ପ୍ରଥମେ ବିପରୀତ ପାର୍ଶ୍ୱରେ ପହଞ୍ଚନ୍ତୁ ।',
      playBtn: 'କ୍ୱୋରିଡୋର ଖେଳନ୍ତୁ',
      secondaryBtn: '୯×୯ କ୍ଲାସିକ୍ ଖେଳ',
      boardCaption: 'ମାନକ ୯×୯ କ୍ୱୋରିଡୋର ବୋର୍ଡ - ନୀଳ ଓ ଲାଲ୍ ଗୋଟି ୧୦ଟି ଲେଖାଏଁ କାଠି ସହିତ ।',
      rulesHeading: 'କ୍ୱୋରିଡୋର ମୁଖ୍ୟ ନିୟମ',
      rulesSubtitle: '୪ଟି ସହଜ ନିୟମରେ ସମ୍ପୂର୍ଣ୍ଣ ଖେଳ ବୁଝନ୍ତୁ ।',
      steps: [
        {
          num: '୦୧',
          title: 'ପ୍ରାରମ୍ଭ ଓ କାଠି ସଂଖ୍ୟା',
          body: '୨P ଖେଳରେ ପ୍ରତି ଖେଳାଳିଙ୍କୁ ୧୦ଟି କାଠି ଓ ୪P ରେ ୫ଟି ଲେଖାଏଁ କାଠି ମିଳେ ।',
        },
        {
          num: '୦୨',
          title: 'ଗୋଟିଏ ଘର ଚାଲ୍ କିମ୍ବା କାଠି',
          body: 'ଆପଣଙ୍କ ପାଳିରେ ଗୋଟିକୁ ଗୋଟିଏ ଘର ଚାଲନ୍ତୁ କିମ୍ବା ୨-ଘର ଲମ୍ବା କାଠି ଧାରରେ ରଖନ୍ତୁ ।',
        },
        {
          num: '୦୩',
          title: 'ସିଧା ଓ କୋଣାକୋଣି ଡିଆଁ',
          body: 'ସାମ୍ନାରେ ବିପକ୍ଷ ଗୋଟି ଥିଲେ ସିଧା ଡିଆଁ ମାରନ୍ତୁ, ପଛରେ କାଠି ଥିଲେ କୋଣାକୋଣି ଡିଆଁ ମାରିପାରିବେ ।',
        },
        {
          num: '୦୪',
          title: 'ରାସ୍ତା ବନ୍ଦ ନ କରିବା ନିୟମ',
          body: 'କାଠି ରଖି ବିପକ୍ଷଙ୍କ ରାସ୍ତା ଲମ୍ବା କରିପାରିବେ, କିନ୍ତୁ ଲକ୍ଷ୍ୟ ପଥ ସମ୍ପୂର୍ଣ୍ଣ ବନ୍ଦ କରିପାରିବେ ନାହିଁ ।',
        },
      ],
      highlightsHeading: 'ଜିତିବା ରଣନୀତି ଓ ମୋଡ୍',
      highlightsSubtitle: 'ମୌଳିକ ନିୟମ ସହିତ ନୂଆ ଅଖାଡ଼ା ପରୀକ୍ଷା କରନ୍ତୁ ।',
      highlights: [
        {
          tag: 'ପ୍ରୋ ଟିପ୍ସ',
          title: 'ଆଗକୁ ବଢ଼ନ୍ତୁ ଓ କାଠି ସଞ୍ଚୟ କରନ୍ତୁ',
          body: 'ପ୍ରଥମେ ମଝିକୁ ଆଗାନ୍ତୁ ଓ ଶେଷ ପାଳି ପାଇଁ ୩–୪ଟି କାଠି ବଞ୍ଚାଇ ରଖନ୍ତୁ ।',
          cta: 'ମାଷ୍ଟର ବଟ୍ ସହ ଖେଳନ୍ତୁ',
        },
        {
          tag: 'ବିଶେଷ ମୋଡ୍',
          title: 'କେବଳ କୋଣ, ୱାଲ୍‌ରସ୍ ଓ ରାଜମୁକୁଟ',
          body: 'କ୍ଲାସିକ୍ ପରେ ୪-କୋଣ, ୯×୧୩ ୱାଲ୍‌ରସ୍ ଓ ମଝି ରାଜମୁକୁଟ ଅଖାଡ଼ା ଖେଳନ୍ତୁ ।',
          cta: 'ନୂଆ ମୋଡ୍ ଦେଖନ୍ତୁ',
        },
        {
          tag: '୧୦×୧୦ ବୋର୍ଡ',
          title: 'ନିଜସ୍ୱ ବୋର୍ଡ ବନାନ୍ତୁ',
          body: '୭×୭, ୯×୧୩ କିମ୍ବା ୧୦×୧୦ ବୋର୍ଡ ଗଢ଼ି JSON ରେ ସେଭ୍ କରନ୍ତୁ ।',
          cta: 'ବୋର୍ଡ ଗଢ଼ନ୍ତୁ',
        },
      ],
      faqHeading: 'କ୍ୱୋରିଡୋର ପ୍ରଶ୍ନୋତ୍ତର',
      faqs: [
        {
          q: 'କ୍ୱୋରିଡୋରରେ କିପରି ଜିତାଯାଏ?',
          a: 'ନିଜ ପ୍ରାରମ୍ଭିକ ଧାରର ବିପରୀତ ପାର୍ଶ୍ୱରେ ପ୍ରଥମେ ପହଞ୍ଚିଲେ ବିଜୟୀ ହୁଅନ୍ତି ।',
        },
        {
          q: 'କୋଣାକୋଣି ଡିଆଁ କେବେ ମାରିହେବ?',
          a: 'ସାମ୍ନା ବିପକ୍ଷ ଗୋଟି ପଛରେ କାଠି କିମ୍ବା ବୋର୍ଡ ଧାର ଥିଲେ କୋଣାକୋଣି ଡିଆଁ ମାରିହୁଏ ।',
        },
        {
          q: 'ପ୍ରତ୍ୟେକ ଖେଳାଳିଙ୍କୁ କେତୋଟି କାଠି ମିଳେ?',
          a: '୨P ରେ ୧୦ଟି ଓ ୪P ରେ ୫ଟି କାଠି, କିମ୍ବା କାଠି ସୀମା ୫, ୧୦ ବା ∞ ବାଛିପାରିବେ ।',
        },
        {
          q: '୩ ଜଣ ଖେଳାଳି ଖେଳିପାରିବେ କି?',
          a: 'ହଁ, ୩P ମୋଡ୍‌ରେ ୧ମ ଓ ୨ୟ ସ୍ଥାନ ପାଇଁ ଖେଳିପାରିବେ ।',
        },
      ],
    },
  },
  {
    slug: 'corridor-game',
    defaultLang: 'en',
    priority: '0.9',
    netlifyQuery: '?level=haveli-gates',
    boardVariant: 'corridor',
    en: {
      navLabel: 'Corridor Game',
      title: 'Corridor Game Online - Tactical Wall Maze & Blockade Board Game',
      description:
        'Play the Corridor strategy board game online! Carve winding labyrinths with wooden sticks across pre-walled Haveli Gates & 9×13 corridors against Master AI or friends.',
      keywords:
        'Corridor game, corridor board game, corridor strategy game, wall maze game, blockade strategy game, Haveli Gates',
      kicker: 'PRE-WALLED CORRIDOR LABYRINTHS • TACTICAL MAZE STRATEGY',
      h1: 'Corridor Strategy Board Game - Build Mazes & Outrun Rivals',
      summary:
        'Step into pre-walled courtyards like Haveli Gates, Twin Bridges, and Gali Gauntlet 9×13! Turn open alleys into clever back-tracking corridors while keeping your own shortcut clear.',
      playBtn: 'Play Corridor Game',
      secondaryBtn: 'Try Haveli Gates',
      boardCaption:
        'Haveli Gates Corridor Court - stone starter walls already narrow the center, turning every stick into a major detour.',
      rulesHeading: 'Corridor Tactics & Flow',
      rulesSubtitle: 'Master alley control and maze extensions in four steps.',
      steps: [
        {
          num: '01',
          title: 'Read Pre-Placed Stone Gates',
          body: 'Unlike empty boards, corridor arenas begin with symmetric stone walls that create natural choke points and side bridges.',
        },
        {
          num: '02',
          title: 'Chain Sticks Off Stone Walls',
          body: 'Extend existing stone barriers with your own sticks to turn a 2-step detour into a 6-step U-turn around the map.',
        },
        {
          num: '03',
          title: 'Watch Self-Trap Vulnerability',
          body: 'Before stepping into a narrow hallway, check whether an opponent can drop one stick behind or ahead to lock you in.',
        },
        {
          num: '04',
          title: '22 Arenas + Custom Mazes',
          body: 'Conquer all 22 corridor courts or design your own multi-gate labyrinths with the built-in 10×10 and 9×13 editor.',
        },
      ],
      highlightsHeading: 'Featured Corridor Courts',
      highlightsSubtitle: 'Balanced symmetric wall layouts built for deep strategic battles.',
      highlights: [
        {
          tag: 'L4 & L10',
          title: 'Haveli Gates & Twin Bridges 9×13',
          body: 'Navigate double-arch stone gates or cross narrow river bridges where timing one stick decides the match.',
          cta: 'Play Haveli Gates',
        },
        {
          tag: 'L11 & L18',
          title: 'Zigzag Gali & Gali Gauntlet',
          body: 'Deep 9×13 corridor mazes where Master bots hunt choke points and chain perpendicular barrier traps.',
          cta: 'Enter Gali Gauntlet',
        },
        {
          tag: 'JSON Mazes',
          title: 'Save & Share Custom Mazes',
          body: 'Save unlimited corridor maps locally on your device or share signed JSON board files with friends.',
          cta: 'Create Maze Board',
        },
      ],
      faqHeading: 'Corridor Game FAQ',
      faqs: [
        {
          q: 'What makes Corridor Game different from basic Quoridor?',
          a: 'In addition to open classic grids, you get pre-walled symmetric corridor courts like Haveli Gates, Twin Bridges, and Gali Gauntlet that test pure labyrinth strategy from move 1.',
        },
        {
          q: 'Can sticks connect to pre-placed stone walls?',
          a: 'Yes! Extending stone barriers without overlapping them is one of the strongest corridor tactics.',
        },
        {
          q: 'Do bots get stuck repeating moves in tight corridors?',
          a: 'No - Smart and Master bots include anti-oscillation penalties so they break loops cleanly and keep matches moving.',
        },
        {
          q: 'Is Corridor Game playable on mobile phones?',
          a: 'Yes, boards scale cleanly to portrait screens with touch-friendly horizontal and vertical stick staging.',
        },
      ],
    },
    odia: {
      navLabel: 'ଗଳି ରଣନୀତି',
      title: 'ଗଳି ରଣନୀତି (Corridor Game) - କାଠି ମେଜ୍ ଓ ଅବରୋଧ ବୋର୍ଡ ଖେଳ',
      description:
        'ହବେଲି ଫାଟକ, ଯମଜ ସେତୁ ଓ ଗଳି ଦୁର୍ଗ ୯×୧୩ ଭଳି ଗଳି ମେଜ୍‌ରେ କାଠି ରଖି ବିପକ୍ଷଙ୍କୁ ମାତ୍ ଦିଅନ୍ତୁ ।',
      keywords: 'Corridor game Odia, ଗଳି ରଣନୀତି ଖେଳ, ହବେଲି ଫାଟକ, ବୋର୍ଡ ଗେମ୍',
      kicker: 'ପୂର୍ବ-ନିର୍ମିତ ପଥର ଗଳି ଓ କାଠି ମେଜ୍ • ରଣନୀତି ବୋର୍ଡ ଗେମ୍',
      h1: 'ଗଳି ରଣନୀତି ବୋର୍ଡ ଖେଳ - ପଥର ଗଳି ଓ କାଠି ଅବରୋଧ',
      summary:
        'ହବେଲି ଫାଟକ, ଯମଜ ସେତୁ ଓ ବାଙ୍କ ଗଳି ୯×୧୩ ଭଳି ବୋର୍ଡରେ ପଥର ଗଳିକୁ ବଢ଼ାଇ ବିପକ୍ଷଙ୍କ ବାଟ ଲମ୍ବା କରନ୍ତୁ ।',
      playBtn: 'ଗଳି ଖେଳ ଖେଳନ୍ତୁ',
      secondaryBtn: 'ହବେଲି ଫାଟକ ଖୋଲନ୍ତୁ',
      boardCaption: 'ହବେଲି ଫାଟକ ବୋର୍ଡ - ପ୍ରାରମ୍ଭରୁ ଥିବା ପଥର କାଠି ଖେଳକୁ ଅଧିକ ରୋମାଞ୍ଚକର କରେ ।',
      rulesHeading: 'ଗଳି ରଣନୀତି ଖେଳିବା ଉପାୟ',
      rulesSubtitle: '୪ଟି ସହଜ କୌଶଳରେ ଗଳି ମେଜ୍ ଜିତନ୍ତୁ ।',
      steps: [
        {
          num: '୦୧',
          title: 'ପଥର ଫାଟକ ଦେଖି ଖେଳନ୍ତୁ',
          body: 'ପୂର୍ବରୁ ଥିବା ସମାନ ପଥର କାଠିଗୁଡ଼ିକ ମଝି ରାସ୍ତାକୁ ସରୁ କରିଥାଏ ।',
        },
        {
          num: '୦୨',
          title: 'ପଥର କାଠି ସହ ନିଜ କାଠି ଯୋଡ଼ନ୍ତୁ',
          body: 'ପଥର କାଠି ପାଖରେ ନିଜ କାଠି ଲଗାଇ ବିପକ୍ଷଙ୍କ ରାସ୍ତା ୪–୬ ଘର ବଢ଼ାଇ ପାରିବେ ।',
        },
        {
          num: '୦୩',
          title: 'ନିଜ ସୁରକ୍ଷିତ ରାସ୍ତା ରଖନ୍ତୁ',
          body: 'ସରୁ ଗଳିରେ ପଶିବା ପୂର୍ବରୁ ପଛରେ ବା ଆଗରେ ଅଟକି ନ ଯିବାକୁ ଧ୍ୟାନ ଦିଅନ୍ତୁ ।',
        },
        {
          num: '୦୪',
          title: '୨୨ଟି ଅଖାଡ଼ା ଓ ନିଜସ୍ୱ ମେଜ୍',
          body: 'ସବୁ ଗଳି ବୋର୍ଡ ଖେଳନ୍ତୁ କିମ୍ବା ୧୦×୧୦ ଓ ୯×୧୩ ରେ ନିଜସ୍ୱ ମେଜ୍ ଗଢ଼ନ୍ତୁ ।',
        },
      ],
      highlightsHeading: 'ପ୍ରମୁଖ ଗଳି ଅଖାଡ଼ା',
      highlightsSubtitle: 'ଗଭୀର ରଣନୀତି ପାଇଁ ସନ୍ତୁଳିତ ବୋର୍ଡ ।',
      highlights: [
        {
          tag: 'L୪ ଓ L୧୦',
          title: 'ହବେଲି ଫାଟକ ଓ ଯମଜ ସେତୁ',
          body: 'ଦୁଇ ପାର୍ଶ୍ୱର ପଥର ଫାଟକ ଓ ସେତୁ ପାର କରି ବିପରୀତ ପାର୍ଶ୍ୱରେ ପହଞ୍ଚନ୍ତୁ ।',
          cta: 'ହବେଲି ଫାଟକ ଖେଳନ୍ତୁ',
        },
        {
          tag: 'L୧୧ ଓ L୧୮',
          title: 'ବାଙ୍କ ଗଳି ଓ ଗଳି ଦୁର୍ଗ',
          body: '୯×୧୩ ଲମ୍ବା ଗଳି ମେଜ୍‌ରେ ମାଷ୍ଟର ବଟ୍ ସହ କଡ଼ା ମୁକାବିଲା ।',
          cta: 'ଗଳି ଦୁର୍ଗ ଖୋଲନ୍ତୁ',
        },
        {
          tag: 'JSON ମେଜ୍',
          title: 'ନିଜସ୍ୱ ଗଳି ବୋର୍ଡ ସେଭ୍ କରନ୍ତୁ',
          body: 'ଡିଭାଇସ୍‌ରେ ଅନେକ ବୋର୍ଡ ସେଭ୍ କରନ୍ତୁ ଓ ସାଙ୍ଗମାନଙ୍କୁ ପଠାନ୍ତୁ ।',
          cta: 'ବୋର୍ଡ ବନାନ୍ତୁ',
        },
      ],
      faqHeading: 'ଗଳି ଖେଳ ପ୍ରଶ୍ନୋତ୍ତର',
      faqs: [
        {
          q: 'ଗଳି ରଣନୀତି ବୋର୍ଡର ବିଶେଷତ୍ୱ କ’ଣ?',
          a: 'ଏଥିରେ ପ୍ରଥମ ଚାଲ୍‌ରୁ ହିଁ ସମାନ ପଥର ଫାଟକ ଓ ସେତୁ ରହିଥାଏ ।',
        },
        {
          q: 'ପଥର କାଠି ପାଖରେ ନିଜ କାଠି ରଖିହେବ କି?',
          a: 'ହଁ, ଓଭରଲାପ୍ ନ କରି ପଥର କାଠି ସହ ଯୋଡ଼ି ଲମ୍ବା ବାଧା ବନାଇ ପାରିବେ ।',
        },
        {
          q: 'ସରୁ ଗଳିରେ ବଟ୍ ଅଟକି ଯାଏ କି?',
          a: 'ନାହିଁ, ବଟ୍‌ଗୁଡ଼ିକ ବାରମ୍ବାର ଗୋଟିଏ ଘରେ ନ ବୁଲି ଆଗକୁ ବଢ଼ନ୍ତି ।',
        },
        {
          q: 'ମୋବାଇଲ୍‌ରେ ଖେଳିବାକୁ ସହଜ କି?',
          a: 'ହଁ, ସ୍କ୍ରିନ୍ ଅନୁସାରେ ବୋର୍ଡ ଆପେ ସେଟ୍ ହୁଏ ।',
        },
      ],
    },
  },
  {
    slug: 'wall-chess',
    defaultLang: 'en',
    priority: '0.85',
    netlifyQuery: '?level=samrat-sanctum-10',
    boardVariant: 'chess10',
    en: {
      navLabel: 'Wall Chess',
      title: 'Wall Chess Online - Play 2P–4P Wall Barrier & Path Chess Free',
      description:
        'Love abstract chess and wall blockade puzzles? Play Wall Chess online free on 9×9 and 10×10 grids - calculate shortest paths, anticipate opponent replies, and checkmate the race.',
      keywords:
        'Wall Chess, wall chess online, maze chess, barrier chess, abstract strategy game, 10x10 strategy board game',
      kicker: 'ABSTRACT PATH & BARRIER CHESS • 10×10 & MASTER AI',
      h1: 'Wall Chess Online - Pure Logic, Barriers & 10×10 Strategy',
      summary:
        'No dice, no hidden cards - just pure calculation like chess! Move one pawn per turn or deploy wooden barrier walls across 9×9 and 10×10 boards to trap rivals in longer routes.',
      playBtn: 'Play Wall Chess Free',
      secondaryBtn: 'Try 10×10 Grand Grid',
      boardCaption:
        'Samrat Sanctum 10×10 Court - 4-Corner symmetrical grid with 2×2 central Crown tiles for deep calculation.',
      rulesHeading: 'Wall Chess vs Classic Chess',
      rulesSubtitle: 'Zero randomness - every move is open information tactics.',
      steps: [
        {
          num: '01',
          title: '100% Deterministic Logic',
          body: 'Every pawn position, stick count, and open path is visible to all players, rewarding deep foresight over luck.',
        },
        {
          num: '02',
          title: '1-Ply & Trap Lookahead',
          body: 'Our Master AI inspects your shortest path, checks counter-wall traps, and balances tempo vs stick conservation.',
        },
        {
          num: '03',
          title: '10×10 Grand Boards & Custom Grids',
          body: 'Play the spacious 10×10 Samrat Sanctum court or create custom 10×10 puzzles in the integrated designer.',
        },
        {
          num: '04',
          title: 'Choose First Move & Stick Budget',
          body: 'Set 5, 10, or Unlimited sticks and test opening white-vs-black initiative by picking who moves 1st.',
        },
      ],
      highlightsHeading: 'Tactical Depth for Thinkers',
      highlightsSubtitle: 'Designed for chess players, puzzle fans, and competitive duelists.',
      highlights: [
        {
          tag: 'Master Engine',
          title: 'Shortest-Path Chokepoint AI',
          body: 'Master bots hunt +3/+4/+6 corridor blocks along your active shortest route while preserving sticks for endgame locks.',
          cta: 'Challenge Master AI',
        },
        {
          tag: '10×10 Expansion',
          title: '2×2 Central Sanctum & 4-Corners',
          body: 'Play expanded 10×10 boards where 4 central crown tiles create explosive midfield clashes.',
          cta: 'Open 10×10 Arena',
        },
        {
          tag: 'JSON Puzzles',
          title: 'Export & Test Custom Endgames',
          body: 'Design custom wall setups, share JSON links, and challenge friends in Pass & Play or Online Rooms.',
          cta: 'Design Custom Grid',
        },
      ],
      faqHeading: 'Wall Chess FAQ',
      faqs: [
        {
          q: 'Is Wall Chess good for chess players?',
          a: 'Yes! Like chess, Wall Chess has zero luck or dice. Winning depends on tempo calculation, spatial control, and knowing when to spend a stick versus advance.',
        },
        {
          q: 'How hard is the Master bot in Wall Chess?',
          a: 'Master AI evaluates opponent replies 1 ply ahead, avoids walking into single-wall traps, and reliably beats Easy and Smart bots from any turn order.',
        },
        {
          q: 'Does Wall Chess include 10×10 boards?',
          a: 'Yes! Samrat Sanctum 10×10 (L21) and the Custom Board Designer both support full 10×10 play.',
        },
        {
          q: 'Can I play Wall Chess on the same screen with a friend?',
          a: 'Yes - select Pass & Play for local tabletop play on one phone, tablet, or laptop.',
        },
      ],
    },
    odia: {
      navLabel: 'ୱାଲ୍ ଚେସ୍',
      title: 'ୱାଲ୍ ଚେସ୍ ଅନଲାଇନ୍ - ୧୦×୧୦ ତର୍କ ଓ ଅବରୋଧ ଚେସ୍ ଖେଳ',
      description:
        'ବିନା ଲୁଡୁ ଗୋଟି ବା ଭାଗ୍ୟରେ କେବଳ ବୁଦ୍ଧି ଓ ତର୍କରେ ଖେଳାଯାଉଥିବା ୱାଲ୍ ଚେସ୍ (Wall Chess) ୯×୯ ଓ ୧୦×୧୦ ବୋର୍ଡରେ ଖେଳନ୍ତୁ ।',
      keywords: 'Wall Chess Odia, ୱାଲ୍ ଚେସ୍, ୧୦×୧୦ ବୋର୍ଡ ଗେମ୍, ଓଡ଼ିଆ ବୁଦ୍ଧି ଖେଳ',
      kicker: 'ଶୁଦ୍ଧ ତର୍କ ଓ କାଠି ଚେସ୍ • ୧୦×୧୦ ଓ ମାଷ୍ଟର AI',
      h1: 'ୱାଲ୍ ଚେସ୍ ଅନଲାଇନ୍ - ଶୁଦ୍ଧ ରଣନୀତି ଓ ୧୦×୧୦ ବୋର୍ଡ',
      summary:
        'କୌଣସି ପାଶା ବା ଭାଗ୍ୟ ନାହିଁ - ଚେସ୍ ଭଳି କେବଳ ବୁଦ୍ଧି! ପ୍ରତି ପାଳିରେ ଗୋଟି ଚାଲନ୍ତୁ କିମ୍ବା କାଠି ରଖି ବିପକ୍ଷଙ୍କ ରାସ୍ତା ବନ୍ଦ କରି ଜିତନ୍ତୁ ।',
      playBtn: 'ୱାଲ୍ ଚେସ୍ ଖେଳନ୍ତୁ',
      secondaryBtn: '୧୦×୧୦ ବୋର୍ଡ ଖୋଲନ୍ତୁ',
      boardCaption: 'ସମ୍ରାଟ ଗଡ଼ ୧୦×୧୦ ବୋର୍ଡ - ୨×୨ ମଝି ରାଜମୁକୁଟ ସହିତ ଚାରିକୋଣିଆ ରଣନୀତି ।',
      rulesHeading: 'ୱାଲ୍ ଚେସ୍ ବିଶେଷତ୍ୱ',
      rulesSubtitle: 'ଚେସ୍ ପ୍ରେମୀଙ୍କ ପାଇଁ ୧୦୦% ଗଣନା-ଆଧାରିତ ଖେଳ ।',
      steps: [
        {
          num: '୦୧',
          title: 'ସମ୍ପୂର୍ଣ୍ଣ ତର୍କ-ଆଧାରିତ',
          body: 'ସବୁ ଗୋଟି ଓ କାଠି ଖୋଲାଖୋଲି ଦେଖାଯାଏ, କେବଳ ସଠିକ୍ ଯୋଜନା ହିଁ ଜିତାଏ ।',
        },
        {
          num: '୦୨',
          title: 'ମାଷ୍ଟର AI ଗଣନା',
          body: 'ମାଷ୍ଟର ବଟ୍ ପରବର୍ତ୍ତୀ ଚାଲ୍ ଓ ଫାଶ ହିସାବ କରି ବଡ଼ ଅବରୋଧ ବସାଏ ।',
        },
        {
          num: '୦୩',
          title: '୧୦×୧୦ ବଡ଼ ପଡ଼ିଆ',
          body: '୯×୯ ସହିତ ୧୦×୧୦ ସମ୍ରାଟ ଗଡ଼ ଓ ନିଜସ୍ୱ ୧୦×୧୦ ପଜଲ୍ ଗଢ଼ିପାରିବେ ।',
        },
        {
          num: '୦୪',
          title: 'ପ୍ରଥମ ଚାଲ୍ ଓ କାଠି ନିୟନ୍ତ୍ରଣ',
          body: 'କିଏ ପ୍ରଥମ ଚାଲ୍ ନେବ ଓ କେତୋଟି କାଠି ମିଳିବ ତାହା ନିଜେ ସେଟ୍ କରନ୍ତୁ ।',
        },
      ],
      highlightsHeading: 'ଚିନ୍ତାଶୀଳ ଖେଳାଳିଙ୍କ ପାଇଁ',
      highlightsSubtitle: 'ଗଭୀର ରଣନୀତି ଓ ପଜଲ୍ ପ୍ରେମୀଙ୍କ ପାଇଁ ନିର୍ମିତ ।',
      highlights: [
        {
          tag: 'ମାଷ୍ଟର ଇଞ୍ଜିନ୍',
          title: 'ସବୁଠୁ ଛୋଟ ରାସ୍ତା ଅଟକାଇବା AI',
          body: 'ମାଷ୍ଟର ବଟ୍ +୩ ରୁ +୬ ଘର ବାଧା ଦେଉଥିବା କାଠି ଖୋଜି ବାହାର କରେ ।',
          cta: 'ମାଷ୍ଟର ବଟ୍ ସହ ଖେଳନ୍ତୁ',
        },
        {
          tag: '୧୦×୧୦ ବୋର୍ଡ',
          title: '୨×୨ ରାଜମୁକୁଟ ଓ ୪-କୋଣ',
          body: 'ବଡ଼ ୧୦×୧୦ ଗ୍ରୀଡ୍‌ରେ ମଝି ରାଜମୁକୁଟ ପାଇଁ କଡ଼ା ଟକ୍କର ।',
          cta: '୧୦×୧୦ ଖୋଲନ୍ତୁ',
        },
        {
          tag: 'JSON ପଜଲ୍',
          title: 'ନିଜସ୍ୱ ବୋର୍ଡ ସେଭ୍ ଓ ସେୟାର୍',
          body: 'ନିଜସ୍ୱ କାଠି ସେଟଅପ୍ ଗଢ଼ି ପାସ୍-ଓ-ପ୍ଲେ ବା ଅନଲାଇନ୍‌ରେ ଖେଳନ୍ତୁ ।',
          cta: 'ନିଜସ୍ୱ ବୋର୍ଡ ଗଢ଼ନ୍ତୁ',
        },
      ],
      faqHeading: 'ୱାଲ୍ ଚେସ୍ ପ୍ରଶ୍ନୋତ୍ତର',
      faqs: [
        {
          q: 'ଚେସ୍ ଖେଳାଳିଙ୍କୁ ଏହା ପସନ୍ଦ ଆସିବ କି?',
          a: 'ହଁ, ଏଥିରେ କୌଣସି ପାଶା ବା ଭାଗ୍ୟ ନାହିଁ - କେବଳ ରଣନୀତି ଓ ଗଣନା ।',
        },
        {
          q: 'ମାଷ୍ଟର ବଟ୍ କେତେ ଶକ୍ତିଶାଳୀ?',
          a: 'ମାଷ୍ଟର ବଟ୍ ସହଜ ଓ ସ୍ମାର୍ଟ ବଟ୍‌କୁ ସହଜରେ ହରାଏ ଏବଂ କାଠି ବଞ୍ଚାଇ ଶେଷ ଫାଶ ପକାଏ ।',
        },
        {
          q: 'ଏଥିରେ ୧୦×୧୦ ବୋର୍ଡ ଅଛି କି?',
          a: 'ହଁ, L୨୧ ସମ୍ରାଟ ଗଡ଼ ଓ ନିଜସ୍ୱ ବୋର୍ଡ ଡିଜାଇନର୍‌ରେ ୧୦×୧୦ ଉପଲବ୍ଧ ।',
        },
        {
          q: 'ଗୋଟିଏ ଫୋନ୍‌ରେ ଦୁଇଜଣ ଖେଳିପାରିବେ କି?',
          a: 'ହଁ, ପାସ୍ ଓ ପ୍ଲେ ମୋଡ୍ ବାଛି ଗୋଟିଏ ଡିଭାଇସ୍‌ରେ ଖେଳିପାରିବେ ।',
        },
      ],
    },
  },
  {
    slug: '4-player-quoridor',
    defaultLang: 'en',
    priority: '0.9',
    netlifyQuery: '?level=corner-rush-13&players=4',
    boardVariant: 'corners4',
    en: {
      navLabel: '4-Player Quoridor',
      title: '4-Player Quoridor Online - 4-Corner & Podium Board Game Free',
      description:
        'Play 4-Player Quoridor online with full podium ranks (1st, 2nd, 3rd)! Race from 4 corners on 9×9, 9×13 & 10×10 courts with two-color corner squares and diagonal targets.',
      keywords:
        '4 player Quoridor, Quoridor 4 players, 4 corner Quoridor, 4P board game online, Corner Rush 9x13, multi player wall game',
      kicker: '4-PLAYER CORNERS & PODIUM BATTLES • 2-COLOR GOAL TILES',
      h1: '4-Player Quoridor Online - 4-Corner & Full Podium Matches',
      summary:
        'Experience true 4-player chaos with Blue, Green, Red, and Orange starting on opposite corners or four edges! Unlike standard matches that stop early, finishing 1st keeps the battle alive for 2nd and 3rd podium spots.',
      playBtn: 'Play 4-Player Quoridor',
      secondaryBtn: 'Start 4-Corner Rush',
      boardCaption:
        '4-Corner Diagonal 9×13 Court - every corner starts equidistant and aims straight for its diagonally opposite corner.',
      rulesHeading: 'How 4-Player Quoridor Works',
      rulesSubtitle: 'Balanced 4-way arenas built for parties, families, and bot chaos.',
      steps: [
        {
          num: '01',
          title: 'Equal 4-Corner or 4-Edge Starts',
          body: 'On 4-Corner boards (L12–L14, L19–L22), Blue, Green, Red, and Orange spawn on the 4 corners at identical distances.',
        },
        {
          num: '02',
          title: 'Two-Color Corner Finish Tiles',
          body: 'Where two goal edges meet, corner squares split diagonally into both colors so both players clearly see their shared win tile.',
        },
        {
          num: '03',
          title: 'Full 1st, 2nd & 3rd Podium',
          body: 'When 1st place finishes, their pawn exits cleanly while the remaining players battle for silver and bronze podium ranks.',
        },
        {
          num: '04',
          title: '5 Sticks Each & Triple-Jump Rule',
          body: 'Every seat gets 5 sticks to balance 4-way alliances, plus official diagonal fallback if two pawns block a straight jump.',
        },
      ],
      highlightsHeading: 'Best 4-Player Boards to Try',
      highlightsSubtitle: 'Crafted with exact C4 symmetry so all four seats start on equal footing.',
      highlights: [
        {
          tag: 'L14 & L20',
          title: 'Corner Rush & Kalinga Diagonal 9×13',
          body: 'Start in your corner and sprint diagonally across a 9×13 plaza where every pawn shares an exact 20-step path.',
          cta: 'Play Corner Rush 4P',
        },
        {
          tag: 'L12 & L19',
          title: 'Mahanadi Crown & Charminar Crown',
          body: 'All four corners start 10 steps from the Golden Center Crown - race inward and seal the sanctum gates.',
          cta: 'Battle for Center Crown',
        },
        {
          tag: 'L7 & L8',
          title: 'Konark Corners & Corner Bastion 9×9',
          body: 'Corner-only finishing on 9×9 grids! Mid-edge squares do not win - thread past walls into your target corner.',
          cta: 'Try Corner Only 9×9',
        },
      ],
      faqHeading: '4-Player Quoridor FAQ',
      faqs: [
        {
          q: 'Does a 4-player match end as soon as one player reaches the goal?',
          a: 'No! Once 1st place claims gold, the remaining players keep playing to decide 2nd and 3rd place on the podium.',
        },
        {
          q: 'Why do corner squares have two colors?',
          a: 'In opposite-edge 4-player games, each corner sits on two players’ goal lines simultaneously - the diagonal two-color tile shows both owners.',
        },
        {
          q: 'How do 4-Corner boards work on 9×13?',
          a: 'All four players spawn in the four corners (bottom-left, top-left, top-right, bottom-right), giving all 4 corners identical distance even on rectangular 9×13 grids.',
        },
        {
          q: 'Can I mix human players and bots in 4-player online rooms?',
          a: 'Yes! Any empty seat in an SBXXXX online room automatically plays as an AI bot so 4-player games start immediately.',
        },
      ],
    },
    odia: {
      navLabel: '୪-ଖେଳାଳି କ୍ୱୋରିଡୋର',
      title: '୪-ଖେଳାଳି କ୍ୱୋରିଡୋର ଅନଲାଇନ୍ - ୪-କୋଣ ଓ ପୋଡିୟମ୍ ବୋର୍ଡ ଗେମ୍',
      description:
        'ନୀଳ, ସବୁଜ, ଲାଲ୍ ଓ କମଳା ୪ଟି ଗୋଟି ସହିତ ୪-କୋଣ ଓ ୪-ପାର୍ଶ୍ୱ କ୍ୱୋରିଡୋର ଖେଳନ୍ତୁ ଏବଂ ୧ମ, ୨ୟ ଓ ୩ୟ ପୋଡିୟମ୍ ସ୍ଥାନ ଜିତନ୍ତୁ ।',
      keywords:
        '4 player Quoridor Odia, ୪ ଖେଳାଳି କ୍ୱୋରିଡୋର, ୪-କୋଣ ବୋର୍ଡ ଗେମ୍, Corner Rush Odia',
      kicker: '୪-ଖେଳାଳି ୪-କୋଣ ଓ ପୋଡିୟମ୍ ଲଢ଼େଇ • ଦୁଇ-ରଙ୍ଗ କୋଣ ଘର',
      h1: '୪-ଖେଳାଳି କ୍ୱୋରିଡୋର ଅନଲାଇନ୍ - ୪-କୋଣ ଓ ସମ୍ପୂର୍ଣ୍ଣ ପୋଡିୟମ୍',
      summary:
        'ଚାରୋଟି କୋଣ କିମ୍ବା ଚାରି ପାର୍ଶ୍ୱରୁ ସମାନ ଦୂରତାରେ ୪P ମ୍ୟାଚ୍ ଖେଳନ୍ତୁ । ୧ମ ଖେଳାଳି ଜିତିବା ପରେ ମଧ୍ୟ ୨ୟ ଓ ୩ୟ ସ୍ଥାନ ପାଇଁ ଲଢ଼େଇ ଜାରି ରହେ ।',
      playBtn: '୪P କ୍ୱୋରିଡୋର ଖେଳନ୍ତୁ',
      secondaryBtn: '୪-କୋଣ ରସ୍ ଖେଳ',
      boardCaption: '୪-କୋଣ ୯×୧୩ ବୋର୍ଡ - ଚାରୋଟି କୋଣରୁ ସମାନ ଦୂରତାରେ କୋଣାକୋଣି ଲକ୍ଷ୍ୟ ଘର ।',
      rulesHeading: '୪-ଖେଳାଳି ନିୟମ',
      rulesSubtitle: 'ପରିବାର ଓ ସାଙ୍ଗମାନଙ୍କ ସହ ୪-ଜଣିଆ ମଜାଦାର ମୁକାବିଲା ।',
      steps: [
        {
          num: '୦୧',
          title: 'ସମାନ ୪-କୋଣ ଆରମ୍ଭ',
          body: 'L୧୨–L୧୪ ଓ L୧୯–L୨୨ ବୋର୍ଡରେ ଚାରୋଟି ଯାକ ଗୋଟି ଚାରିକୋଣରୁ ସମାନ ଦୂରତାରେ ଆରମ୍ଭ କରନ୍ତି ।',
        },
        {
          num: '୦୨',
          title: 'ଦୁଇ-ରଙ୍ଗ କୋଣ ଘର',
          body: 'ଦୁଇ ପାର୍ଶ୍ୱର ଲକ୍ଷ୍ୟ ଧାର ମିଶୁଥିବା କୋଣ ଘରେ ଦୁଇଟି ରଙ୍ଗ କୋଣାକୋଣି ଭାବେ ଦେଖାଯାଏ ।',
        },
        {
          num: '୦୩',
          title: '୧ମ, ୨ୟ ଓ ୩ୟ ପୋଡିୟମ୍',
          body: '୧ମ ସ୍ଥାନ ସରିଲେ ବାକି ଖେଳାଳିମାନେ ୨ୟ ଓ ୩ୟ ସ୍ଥାନ ପାଇଁ ଖେଳ ଜାରି ରଖନ୍ତି ।',
        },
        {
          num: '୦୪',
          title: '୫ଟି କାଠି ଓ ଡବଲ୍-ଗୋଟି ଡିଆଁ',
          body: 'ପ୍ରତି ଖେଳାଳିଙ୍କୁ ୫ଟି କାଠି ମିଳେ ଏବଂ ଲମ୍ବା ଧାଡ଼ିରେ ଦୁଇ ଗୋଟି ଥିଲେ କୋଣାକୋଣି ଡିଆଁ ହୁଏ ।',
        },
      ],
      highlightsHeading: 'ଶ୍ରେଷ୍ଠ ୪-ଖେଳାଳି ବୋର୍ଡ',
      highlightsSubtitle: '୪-ଦିଗ C4 ସମାନତାରେ ନିର୍ମିତ ବୋର୍ଡଗୁଡ଼ିକ ।',
      highlights: [
        {
          tag: 'L୧୪ ଓ L୨୦',
          title: 'କୋଣ ରସ୍ ଓ କଳିଙ୍ଗ କୋଣାକୋଣି',
          body: 'ପ୍ରତ୍ୟେକ ଗୋଟି ନିଜ କୋଣରୁ ୨୦ ଘର ଦୂର ବିପରୀତ କୋଣକୁ ଦୌଡ଼େ ।',
          cta: 'କୋଣ ରସ୍ ଖେଳନ୍ତୁ',
        },
        {
          tag: 'L୧୨ ଓ L୧୯',
          title: 'ମହାନଦୀ ମୁକୁଟ ଓ ଚାରମିନାର ମୁକୁଟ',
          body: 'ସବୁ କୋଣରୁ ୧୦ ଘର ଦୂରରେ ଥିବା ମଝି ସୁନା ରାଜମୁକୁଟ ପାଇଁ ଲଢ଼େଇ ।',
          cta: 'ରାଜମୁକୁଟ ଖେଳନ୍ତୁ',
        },
        {
          tag: 'L୭ ଓ L୮',
          title: 'କୋଣାର୍କ କୋଣ ଓ କୋଣ ଦୁର୍ଗ',
          body: '୯×୯ ବୋର୍ଡରେ କେବଳ କୋଣ ଘରେ ପହଞ୍ଚିଲେ ହିଁ ବିଜୟ ମିଳେ ।',
          cta: 'କୋଣ ମୋଡ୍ ଖେଳନ୍ତୁ',
        },
      ],
      faqHeading: '୪-ଖେଳାଳି ପ୍ରଶ୍ନୋତ୍ତର',
      faqs: [
        {
          q: '୧ମ ଖେଳାଳି ଜିତିଲେ ୪P ଖେଳ ବନ୍ଦ ହୁଏ କି?',
          a: 'ନାହିଁ, ୨ୟ ଓ ୩ୟ ପୋଡିୟମ୍ ସ୍ଥାନ ନିର୍ଣ୍ଣୟ ପାଇଁ ଖେଳ ଜାରି ରହେ ।',
        },
        {
          q: 'କୋଣ ଘରେ ଦୁଇଟି ରଙ୍ଗ କାହିଁକି ଥାଏ?',
          a: 'କାରଣ କୋଣ ଘର ଦୁଇ ପାଖର ଖେଳାଳିଙ୍କ ଲକ୍ଷ୍ୟ ଧାରରେ ପଡ଼ିଥାଏ ।',
        },
        {
          q: '୯×୧୩ ରେ ୪-କୋଣ କିପରି କାମ କରେ?',
          a: 'ଚାରୋଟି କୋଣରୁ ମଝି କିମ୍ବା ବିପରୀତ କୋଣର ଦୂରତା ସମାନ ରହେ ।',
        },
        {
          q: 'ଅନଲାଇନ୍ ରୁମ୍‌ରେ ମଣିଷ ଓ ବଟ୍ ମିଶି ଖେଳିପାରିବେ କି?',
          a: 'ହଁ, ଖାଲି ସିଟ୍‌ରେ ବଟ୍ ଆପେ ଖେଳେ ।',
        },
      ],
    },
  },
  {
    slug: 'center-crown',
    defaultLang: 'en',
    priority: '0.85',
    netlifyQuery: '?level=mahanadi-crown-13&players=4',
    boardVariant: 'crown',
    en: {
      navLabel: 'Center Crown',
      title: 'Center Crown Board Game - Capture the Crown & Escape 9×13 Arena',
      description:
        'Play Center Crown & Crown-and-Escape Quoridor! Fight inward to seize the Golden Center Crown on 9×9, 10×10, or 9×13 courts - and steal the Crown back by jumping the carrier.',
      keywords:
        'Center Crown game, Crown and Escape, Mahanadi Crown 9x13, Desi Quoridor Center Crown, steal crown board game',
      kicker: 'GOLDEN CENTER CROWN & STEAL MECHANIC • DESI ORIGINAL',
      h1: 'Center Crown Board Game - Seize the Crown & Escape',
      summary:
        'A signature Desi Quoridor twist! Instead of racing straight past each other, all pawns clash inward at the Golden Center Crown - capture it for instant victory or snatch it by leaping over the Crown carrier.',
      playBtn: 'Play Center Crown',
      secondaryBtn: 'Enter Mahanadi Crown 9×13',
      boardCaption:
        'Mahanadi Crown 9×13 - all 4 pawns start at the corners, 10 steps from the Golden Center Crown.',
      rulesHeading: 'Center Crown & Steal Rules',
      rulesSubtitle: 'Two thrilling Crown modes built on classic corridor tactics.',
      steps: [
        {
          num: '01',
          title: 'Mode A: Pure Center Crown',
          body: 'Play Royal Chowk, Chakravyuh Crown, Grand Darbar 7×7, or Mahanadi Crown 9×13 - first pawn to step on the center wins!',
        },
        {
          num: '02',
          title: 'Mode B: Crown & Escape',
          body: 'Play Crown & Escape, Diamond Vault 9×13, or Navaratna Cross - first grab the Center Crown, then carry it out to your opposite edge!',
        },
        {
          num: '03',
          title: 'Leap Over the Carrier to Steal!',
          body: 'In Crown & Escape, jumping straight or diagonally over the Crown holder steals the Crown mid-flight!',
        },
        {
          num: '04',
          title: 'Seal the Sanctum Gates',
          body: 'Use barrier sticks around the center gates to delay rivals by 4+ turns right before they step onto the Golden Crown.',
        },
      ],
      highlightsHeading: 'Crown Arenas to Conquer',
      highlightsSubtitle: 'Fast 7×7 blitzes to deep 9×13 river plazas.',
      highlights: [
        {
          tag: 'L12 & L19',
          title: 'Mahanadi & Charminar Crown 9×13',
          body: 'Symmetric stone chambers guard the middle plaza - break through first and lock the doors behind you.',
          cta: 'Play Mahanadi Crown',
        },
        {
          tag: 'L3 & L13',
          title: 'Crown & Escape / Diamond Vault',
          body: 'Grab the Crown in the center vault, dodge stick ambushes, and escape to your opposite target before rivals jump you.',
          cta: 'Try Crown & Escape',
        },
        {
          tag: 'L6 · 7×7',
          title: 'Grand Darbar Blitz',
          body: 'Compact 7×7 rapid Center Crown brawl - finishes in under 3 minutes with razor-sharp stick duels.',
          cta: 'Start 7×7 Blitz',
        },
      ],
      faqHeading: 'Center Crown FAQ',
      faqs: [
        {
          q: 'How do you steal the Crown in Crown & Escape?',
          a: 'Move adjacent to the player holding the Crown and perform a legal straight or diagonal pawn jump over them - the Crown instantly transfers to you!',
        },
        {
          q: 'Can you block off the Center Crown with sticks?',
          a: 'Never completely! Every stick must leave at least one reachable path to the Center Crown for every active player.',
        },
        {
          q: 'Which boards feature the Center Crown?',
          a: 'L2, L3, L5, L6, L12, L13, L19, L21 (10×10 2×2 crown sanctum), and L22 - plus you can enable it on any custom board.',
        },
        {
          q: 'Do bots understand Crown stealing?',
          a: 'Yes! Smart and Master bots chase unclaimed Crowns immediately, guard against steals, and try to jump Crown carriers.',
        },
      ],
    },
    odia: {
      navLabel: 'ମଝି ରାଜମୁକୁଟ',
      title: 'ମଝି ରାଜମୁକୁଟ (Center Crown) ଗେମ୍ - ସୁନା ମୁକୁଟ ଜିତନ୍ତୁ ଓ ପାର ହୁଅନ୍ତୁ',
      description:
        'ମହାନଦୀ ମୁକୁଟ ୯×୧୩ ଓ ମୁକୁଟ-ଓ-ପଳାୟନ ଖେଳନ୍ତୁ । ମଝି ସୁନା ରାଜମୁକୁଟ ହାସଲ କରନ୍ତୁ କିମ୍ବା ମୁକୁଟଧାରୀ ଉପର ଦେଇ ଡିଆଁ ମାରି ମୁକୁଟ ଛଡ଼ାନ୍ତୁ ।',
      keywords:
        'Center Crown Odia, ମଝି ରାଜମୁକୁଟ ଖେଳ, ମହାନଦୀ ମୁକୁଟ ୯×୧୩, ମୁକୁଟ ଓ ପଳାୟନ',
      kicker: 'ସୁନା ରାଜମୁକୁଟ ଓ ଡିଆଁ-ଚୋରି ନିୟମ • ଦେଶୀ ବିଶେଷତ୍ୱ',
      h1: 'ମଝି ରାଜମୁକୁଟ ବୋର୍ଡ ଖେଳ - ମୁକୁଟ ଜିତନ୍ତୁ ଓ ପାର ହୁଅନ୍ତୁ',
      summary:
        'ଦେଶୀ କ୍ୱୋରିଡୋରର ସବୁଠୁ ରୋମାଞ୍ଚକର ମୋଡ୍! ବୋର୍ଡର ମଝିରେ ଥିବା ସୁନା ରାଜମୁକୁଟକୁ ପ୍ରଥମେ ଧରନ୍ତୁ, କିମ୍ବା ମୁକୁଟ ନେଇ ପଳାଉଥିବା ଖେଳାଳିଙ୍କ ଉପର ଦେଇ ଡିଆଁ ମାରି ମୁକୁଟ ଛଡ଼ାଇ ନିଅନ୍ତୁ ।',
      playBtn: 'ରାଜମୁକୁଟ ଖେଳନ୍ତୁ',
      secondaryBtn: 'ମହାନଦୀ ମୁକୁଟ ୯×୧୩',
      boardCaption: 'ମହାନଦୀ ମୁକୁଟ ୯×୧୩ - ଚାରୋଟି କୋଣରୁ ମଝି ସୁନା ରାଜମୁକୁଟ ସମାନ ୧୦ ପାଦ ଦୂର ।',
      rulesHeading: 'ରାଜମୁକୁଟ ଓ ଛଡ଼ାଇବା ନିୟମ',
      rulesSubtitle: 'ଦୁଇଟି ରୋମାଞ୍ଚକର ରାଜମୁକୁଟ ମୋଡ୍ ।',
      steps: [
        {
          num: '୦୧',
          title: 'ମୋଡ୍ ୧: ମଝି ରାଜମୁକୁଟ',
          body: 'ରାଜକୀୟ ଛକ, ଚକ୍ରବ୍ୟୁହ ମୁକୁଟ ଓ ମହାନଦୀ ମୁକୁଟ ୯×୧୩ ରେ ମଝି ଘରେ ପ୍ରଥମେ ପହଞ୍ଚିଲେ ବିଜୟ ।',
        },
        {
          num: '୦୨',
          title: 'ମୋଡ୍ ୨: ମୁକୁଟ ଓ ପଳାୟନ',
          body: 'ପ୍ରଥମେ ମଝିରୁ ମୁକୁଟ ଧରନ୍ତୁ ଓ ତା’ପରେ ନିଜ ବିପରୀତ ଧାର କିମ୍ବା କୋଣକୁ ନେଇଯାଆନ୍ତୁ ।',
        },
        {
          num: '୦୩',
          title: 'ଡିଆଁ ମାରି ମୁକୁଟ ଛଡ଼ାନ୍ତୁ',
          body: 'ମୁକୁଟଧାରୀଙ୍କ ପାଖରେ ଠିଆ ହୋଇ ତାଙ୍କ ଉପର ଦେଇ ଡିଆଁ ମାରିଲେ ମୁକୁଟ ଆପଣଙ୍କର ହେବ ।',
        },
        {
          num: '୦୪',
          title: 'ଫାଟକରେ କାଠି ଲଗାନ୍ତୁ',
          body: 'ମଝି ପଡ଼ିଆର ଫାଟକରେ କାଠି ରଖି ବିପକ୍ଷଙ୍କୁ ମଝିରୁ ଦୂରରେ ରଖନ୍ତୁ ।',
        },
      ],
      highlightsHeading: 'ଲୋକପ୍ରିୟ ରାଜମୁକୁଟ ବୋର୍ଡ',
      highlightsSubtitle: '୭×୭ ଦ୍ରୁତ ବୋର୍ଡରୁ ୯×୧୩ ବଡ଼ ଅଖାଡ଼ା ।',
      highlights: [
        {
          tag: 'L୧୨ ଓ L୧୯',
          title: 'ମହାନଦୀ ଓ ଚାରମିନାର ମୁକୁଟ ୯×୧୩',
          body: 'ସମାନ ଦୂରତାରୁ ୪-କୋଣ ଆରମ୍ଭ କରି ମଝି ସୁନା ରାଜମୁକୁଟ ଦଖଲ କରନ୍ତୁ ।',
          cta: 'ମହାନଦୀ ମୁକୁଟ ଖେଳନ୍ତୁ',
        },
        {
          tag: 'L୩ ଓ L୧୩',
          title: 'ମୁକୁଟ ଓ ପଳାୟନ / ହୀରା ଭଲ୍ଟ',
          body: 'ମୁକୁଟ ଧରି ବିପରୀତ କୋଣକୁ ଦୌଡ଼ନ୍ତୁ ଓ ବିପକ୍ଷଙ୍କ ଡିଆଁରୁ ବଞ୍ଚନ୍ତୁ ।',
          cta: 'ମୁକୁଟ ଓ ପାର ଖେଳନ୍ତୁ',
        },
        {
          tag: 'L୬ · ୭×୭',
          title: 'ମହା ଦରବାର ବ୍ଲିଟ୍ଜ',
          body: 'ଛୋଟ ୭×୭ ବୋର୍ଡରେ ୩ ମିନିଟ୍‌ର ଦ୍ରୁତ ରାଜମୁକୁଟ ଯୁଦ୍ଧ ।',
          cta: '୭×୭ ଖେଳନ୍ତୁ',
        },
      ],
      faqHeading: 'ରାଜମୁକୁଟ ପ୍ରଶ୍ନୋତ୍ତର',
      faqs: [
        {
          q: 'ମୁକୁଟ ଓ ପଳାୟନରେ ମୁକୁଟ କିପରି ଛଡ଼ାଯାଏ?',
          a: 'ମୁକୁଟ ଧରିଥିବା ଖେଳାଳିଙ୍କ ଉପର ଦେଇ ସିଧା କିମ୍ବା କୋଣାକୋଣି ଡିଆଁ ମାରିଲେ ମୁକୁଟ ମିଳିଯାଏ ।',
        },
        {
          q: 'ରାଜମୁକୁଟ ଘରକୁ କାଠିରେ ବନ୍ଦ କରିହେବ କି?',
          a: 'ନାହିଁ, ସବୁ ଖେଳାଳିଙ୍କ ପାଇଁ ରାଜମୁକୁଟ ପର୍ଯ୍ୟନ୍ତ ରାସ୍ତା ଖୋଲା ରହିବା ଜରୁରୀ ।',
        },
        {
          q: 'କେଉଁ ବୋର୍ଡଗୁଡ଼ିକରେ ରାଜମୁକୁଟ ଅଛି?',
          a: 'L୨, L୩, L୫, L୬, L୧୨, L୧୩, L୧୯, L୨୧ ଓ L୨୨ ବୋର୍ଡରେ ରାଜମୁକୁଟ ଅଛି ।',
        },
        {
          q: 'ବଟ୍‌ମାନେ ମୁକୁଟ ଖେଳ ବୁଝନ୍ତି କି?',
          a: 'ହଁ, ସ୍ମାର୍ଟ ଓ ମାଷ୍ଟର ବଟ୍ ରାଜମୁକୁଟ ନେବା ଓ ଡିଆଁ ମାରି ଛଡ଼ାଇବା ଜାଣନ୍ତି ।',
        },
      ],
    },
  },
  {
    slug: 'odia-quoridor',
    defaultLang: 'odia',
    priority: '0.9',
    netlifyQuery: '/odia',
    boardVariant: 'crown',
    en: {
      navLabel: 'Odia Quoridor',
      title: 'Desi Quoridor Odia - Play Odia Strategy Board Game Free Online',
      description:
        'Play Desi Quoridor completely in Odia (ଓଡ଼ିଆ)! Full Odia UI, Odia numbers (୨P–୪P, ୯×୧୩, ୧୦×୧୦), Odisha-inspired arenas like Mahanadi Crown & Konark Corners, and live SB rooms.',
      keywords:
        'Odia board game, Odia Quoridor, ଓଡ଼ିଆ ବୋର୍ଡ ଗେମ୍, Odisha strategy game, Konark Corners, Mahanadi Crown',
      kicker: 'CRAFTED IN ODISHA • FULL ODIA SCRIPT & NUMERALS',
      h1: 'Desi Quoridor in Odia (ଓଡ଼ିଆ) - Odisha’s Strategy Board Game',
      summary:
        'Enjoy corridor tactics in pure Odia script with Odia digits (୧–୨୨, ୯×୧୩, ୧୦×୧୦) and courts inspired by Odisha heritage - Konark Corners, Mahanadi Crown, and Kalinga Diagonal!',
      playBtn: 'Play in Odia Now',
      secondaryBtn: 'Open Odia SB Room',
      boardCaption:
        'Mahanadi Crown 9×13 - Odisha-themed 4-corner arena with Odia interface and numerals.',
      rulesHeading: 'Why Players Love Odia Quoridor',
      rulesSubtitle: 'Built natively for Odisha players on mobile and desktop.',
      steps: [
        {
          num: '01',
          title: 'Pure Odia UI & Odia Numerals',
          body: 'Every label, board badge, stick counter, and turn readout renders cleanly in Odia script (୨P, ୪P, ୯×୧୩, ୧୦×୧୦).',
        },
        {
          num: '02',
          title: 'Konark, Mahanadi & Kalinga Courts',
          body: 'Battle across Konark Corners, Mahanadi Crown 9×13, and Kalinga Diagonal with symmetric C4 layouts.',
        },
        {
          num: '03',
          title: 'One-Line Mobile Odia Header',
          body: 'Tuned typography ensures "ଦେଶୀ କ୍ୱୋରିଡୋର" fits crisply on a single line even on compact phones.',
        },
        {
          num: '04',
          title: 'Share & Play with Friends',
          body: 'Host an SBXXXX room, share WhatsApp invites in Odia, and vote for Round 2 arenas together.',
        },
      ],
      highlightsHeading: 'Odisha Heritage Arenas & Features',
      highlightsSubtitle: 'Switch anytime between Odia (ଓଡ଼ିଆ) and English (EN) in one tap.',
      highlights: [
        {
          tag: 'L7 · L12 · L20',
          title: 'Konark, Mahanadi & Kalinga Courts',
          body: 'Dedicated Odisha-themed courts spanning Corner Only 9×9, Center Crown 9×13, and 4-Corner Diagonal sprints.',
          cta: 'Play Odisha Arenas',
        },
        {
          tag: 'Odia Learning',
          title: 'Made by Sandeep Biswal G',
          body: 'Created in Odisha alongside Desi Games (Bagha Chheli, Chhaki Suna, DesiBingo) and Odia Bhasa App.',
          cta: 'Start Odia Match',
        },
        {
          tag: 'Custom JSON',
          title: 'Create Boards in Odia',
          body: 'Design your own 10×10 or 9×13 courts with Odia controls and export verified JSON files.',
          cta: 'Open Odia Designer',
        },
      ],
      faqHeading: 'Odia Quoridor FAQ',
      faqs: [
        {
          q: 'Is the entire game translated into Odia?',
          a: 'Yes! Menus, rules, level names, player badges, numbers, and live room messages are all available in Odia.',
        },
        {
          q: 'Can I switch between Odia and English mid-game?',
          a: 'Yes, tap EN / ଓଡ଼ିଆ in the top header at any moment - even during a live match.',
        },
        {
          q: 'Does it work smoothly on budget Android phones in Odisha?',
          a: 'Yes! Lightweight pure web rendering works fast over 4G without installing heavy apps.',
        },
        {
          q: 'What other Odia/Desi games are available?',
          a: 'Check out Bagha Chheli, Chhaki Suna, and DesiBingo via the Desi Games portal.',
        },
      ],
    },
    odia: {
      navLabel: 'ଓଡ଼ିଆ କ୍ୱୋରିଡୋର',
      title: 'ଓଡ଼ିଆ କ୍ୱୋରିଡୋର (Desi Quoridor Odia) - ୨P–୪P ଓଡ଼ିଆ ରଣନୀତି ବୋର୍ଡ ଖେଳ',
      description:
        'ସମ୍ପୂର୍ଣ୍ଣ ଓଡ଼ିଆ ଭାଷା ଓ ଓଡ଼ିଆ ଅଙ୍କରେ ଦେଶୀ କ୍ୱୋରିଡୋର ଖେଳନ୍ତୁ । ମହାନଦୀ ମୁକୁଟ, କୋଣାର୍କ କୋଣ ଓ କଳିଙ୍ଗ କୋଣାକୋଣି ବୋର୍ଡରେ ଅନଲାଇନ୍ ଓ ବଟ୍ ସହ ଖେଳନ୍ତୁ ।',
      keywords:
        'ଓଡ଼ିଆ ବୋର୍ଡ ଗେମ୍, ଓଡ଼ିଆ କ୍ୱୋରିଡୋର, Odia board game, ଦେଶୀ ଗେମ୍ସ, କୋଣାର୍କ କୋଣ, ମହାନଦୀ ମୁକୁଟ',
      kicker: 'ଓଡ଼ିଶାରେ ନିର୍ମିତ • ସମ୍ପୂର୍ଣ୍ଣ ଓଡ଼ିଆ ଭାଷା ଓ ଅଙ୍କ',
      h1: 'ଓଡ଼ିଆ କ୍ୱୋରିଡୋର - ଓଡ଼ିଆ ରଣନୀତି ଓ ରାଜମୁକୁଟ ବୋର୍ଡ ଖେଳ',
      summary:
        'ସମ୍ପୂର୍ଣ୍ଣ ଓଡ଼ିଆ ଲେଖା ଓ ଓଡ଼ିଆ ସଂଖ୍ୟା (୨P–୪P, ୯×୧୩, ୧୦×୧୦) ସହିତ କୋଣାର୍କ କୋଣ, ମହାନଦୀ ମୁକୁଟ ଓ କଳିଙ୍ଗ କୋଣାକୋଣି ଭଳି ୨୨ଟି ବୋର୍ଡରେ ଖେଳନ୍ତୁ ।',
      playBtn: 'ଓଡ଼ିଆରେ ଖେଳନ୍ତୁ',
      secondaryBtn: 'ଅନଲାଇନ୍ SB ରୁମ୍',
      boardCaption: 'ମହାନଦୀ ମୁକୁଟ ୯×୧୩ - ଓଡ଼ିଆ ଇଣ୍ଟରଫେସ୍ ଓ ୪-କୋଣ ସୁନା ରାଜମୁକୁଟ ପଡ଼ିଆ ।',
      rulesHeading: 'ଓଡ଼ିଆ କ୍ୱୋରିଡୋରର ବିଶେଷତ୍ୱ',
      rulesSubtitle: 'ମୋବାଇଲ୍ ଓ କମ୍ପ୍ୟୁଟର୍‌ରେ ସହଜ ଓଡ଼ିଆ ଅନୁଭବ ।',
      steps: [
        {
          num: '୦୧',
          title: 'ଓଡ଼ିଆ ଭାଷା ଓ ଓଡ଼ିଆ ସଂଖ୍ୟା',
          body: 'ସମସ୍ତ ନିୟମ, କାଠି ସଂଖ୍ୟା, ପାଳି ଓ ବୋର୍ଡ ସୂଚନା ଶୁଦ୍ଧ ଓଡ଼ିଆ ଅଙ୍କ (୧–୨୨) ରେ ଦେଖାଯାଏ ।',
        },
        {
          num: '୦୨',
          title: 'କୋଣାର୍କ, ମହାନଦୀ ଓ କଳିଙ୍ଗ ବୋର୍ଡ',
          body: 'ଓଡ଼ିଶାର ଐତିହ୍ୟ ନାମରେ ନିର୍ମିତ କୋଣାର୍କ କୋଣ, ମହାନଦୀ ମୁକୁଟ ୯×୧୩ ଓ କଳିଙ୍ଗ କୋଣାକୋଣିରେ ଖେଳନ୍ତୁ ।',
        },
        {
          num: '୦୩',
          title: 'ମୋବାଇଲ୍‌ରେ ଏକ-ଧାଡ଼ି ଶୀର୍ଷକ',
          body: 'ଛୋଟ ଫୋନ୍‌ରେ ମଧ୍ୟ "ଦେଶୀ କ୍ୱୋରିଡୋର" ଗୋଟିଏ ସୁନ୍ଦର ଧାଡ଼ିରେ ସ୍ପଷ୍ଟ ଦେଖାଯାଏ ।',
        },
        {
          num: '୦୪',
          title: 'WhatsApp ରେ ଓଡ଼ିଆ ରୁମ୍ ସେୟାର୍',
          body: 'SBXXXX ରୁମ୍ ବନାଇ ଓଡ଼ିଆ ନିମନ୍ତ୍ରଣ ଲିଙ୍କ୍ ପଠାନ୍ତୁ ଓ ୨ୟ ରାଉଣ୍ଡ ପାଇଁ ଭୋଟ୍ ଦିଅନ୍ତୁ ।',
        },
      ],
      highlightsHeading: 'ଓଡ଼ିଆ ବୋର୍ଡ ଓ ସୁବିଧାଗୁଡ଼ିକ',
      highlightsSubtitle: 'ଗୋଟିଏ କ୍ଲିକ୍‌ରେ ଓଡ଼ିଆ (ଓଡ଼ିଆ) ଓ ଇଂରାଜୀ (EN) ବଦଳାନ୍ତୁ ।',
      highlights: [
        {
          tag: 'L୭ · L୧୨ · L୨୦',
          title: 'କୋଣାର୍କ, ମହାନଦୀ ଓ କଳିଙ୍ଗ ଅଖାଡ଼ା',
          body: '୯×୯ କେବଳ କୋଣ, ୯×୧୩ ରାଜମୁକୁଟ ଓ ୪-କୋଣ କୋଣାକୋଣି ରେସ୍‌ର ମଜା ନିଅନ୍ତୁ ।',
          cta: 'ଓଡ଼ିଆ ଅଖାଡ଼ା ଖୋଲନ୍ତୁ',
        },
        {
          tag: 'ଦେଶୀ ଗେମ୍ସ',
          title: 'Sandeep Biswal G ଙ୍କ ଉପହାର',
          body: 'ବାଘ ଛେଳି, ଛକି ସୁନା, DesiBingo ଓ Odia Bhasa App ପରିବାରର ନୂଆ ରଣନୀତି ଖେଳ ।',
          cta: 'ଖେଳ ଆରମ୍ଭ କରନ୍ତୁ',
        },
        {
          tag: 'ନିଜସ୍ୱ JSON',
          title: 'ଓଡ଼ିଆରେ ନିଜସ୍ୱ ବୋର୍ଡ ଗଢ଼ନ୍ତୁ',
          body: '୧୦×୧୦ କିମ୍ବା ୯×୧୩ ବୋର୍ଡ ବନାଇ ଡିଭାଇସ୍‌ରେ ସେଭ୍ କରନ୍ତୁ ଓ ସାଙ୍ଗଙ୍କୁ ପଠାନ୍ତୁ ।',
          cta: 'ବୋର୍ଡ ଡିଜାଇନର୍ ଖୋଲନ୍ତୁ',
        },
      ],
      faqHeading: 'ଓଡ଼ିଆ କ୍ୱୋରିଡୋର ପ୍ରଶ୍ନୋତ୍ତର',
      faqs: [
        {
          q: 'ଏହି ଖେଳଟି ସମ୍ପୂର୍ଣ୍ଣ ଓଡ଼ିଆରେ ଉପଲବ୍ଧ କି?',
          a: 'ହଁ, ମେନୁ, ନିୟମ, ବୋର୍ଡ ନାମ, ସଂଖ୍ୟା ଓ ଅନଲାଇନ୍ ରୁମ୍ ସବୁକିଛି ଓଡ଼ିଆରେ ଅଛି ।',
        },
        {
          q: 'ଖେଳ ମଝିରେ ଇଂରାଜୀକୁ ବଦଳାଇ ପାରିବି କି?',
          a: 'ହଁ, ଉପରେ ଥିବା EN / ଓଡ଼ିଆ ବଟନ୍ ଦବାଇ ଯେକୌଣସି ସମୟରେ ଭାଷା ବଦଳାଇ ପାରିବେ ।',
        },
        {
          q: 'ଏହା ସାଧାରଣ ଆଣ୍ଡ୍ରଏଡ୍ ଫୋନ୍‌ରେ ଭଲ ଚାଲିବ କି?',
          a: 'ହଁ, କମ୍ ଇଣ୍ଟରନେଟ୍‌ରେ ମଧ୍ୟ ବିନା ଡାଉନଲୋଡ୍‌ରେ ବ୍ରାଉଜର୍‌ରେ ଦ୍ରୁତ ଚାଲେ ।',
        },
        {
          q: 'ଅନ୍ୟ ଓଡ଼ିଆ ଦେଶୀ ଗେମ୍ସ କ’ଣ ଅଛି?',
          a: 'ବାଘ ଛେଳି (Bagha Chheli), ଛକି ସୁନା (Chhaki Suna) ଓ DesiBingo ମଧ୍ୟ ଖେଳିପାରିବେ ।',
        },
      ],
    },
  },
];

function renderBoardSvg(variant: SeoPageSpec['boardVariant']): string {
  if (variant === 'wallrush') {
    // Tall 9x13 cream board with green FINISH row at top, 4 pawns at row 12 racing up, bold walls
    const tiles: string[] = [];
    for (let r = 0; r < 13; r++) {
      for (let c = 0; c < 9; c++) {
        const x = 18 + c * 28;
        const y = 18 + r * 26;
        const fill = r === 0 ? '#bbf7d0' : '#ebe2d0';
        const stroke = r === 0 ? '#16a34a' : 'none';
        tiles.push(
          `<rect x="${x}" y="${y}" width="24" height="22" rx="3.5" fill="${fill}"${
            r === 0 ? ` stroke="${stroke}" stroke-width="1"` : ''
          } />`
        );
      }
    }
    return `<svg class="gh-board-svg" style="max-width:340px" viewBox="0 0 284 374" role="img" aria-label="Wall Rush 9x13 Bottom to Top Sprint board">
      <rect x="0" y="0" width="284" height="374" rx="16" fill="#f3ede2" stroke="#cbbfa9" stroke-width="2" />
      <rect x="14" y="14" width="256" height="346" rx="8" fill="#d9ceb8" />
      ${tiles.join('\n      ')}
      <text x="142" y="33" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="800" fill="#14532d">FINISH ↑</text>
      <!-- Barrier sticks -->
      <g fill="#475569" stroke="#1e293b" stroke-width="1">
        <rect x="46" y="251" width="52" height="4" rx="2" />
        <rect x="158" y="225" width="52" height="4" rx="2" />
        <rect x="102" y="147" width="52" height="4" rx="2" />
        <rect x="126" y="96" width="4" height="48" rx="2" />
        <rect x="182" y="174" width="4" height="48" rx="2" />
      </g>
      <!-- Active race pawns climbing upward -->
      <circle cx="58" cy="240" r="8.5" fill="#1e5ef3" stroke="#1e3a8a" stroke-width="2" />
      <circle cx="114" cy="292" r="8.5" fill="#16a34a" stroke="#14532d" stroke-width="2" />
      <circle cx="170" cy="214" r="8.5" fill="#e33429" stroke="#7f1d1d" stroke-width="2" />
      <circle cx="226" cy="266" r="8.5" fill="#f59e0b" stroke="#78350f" stroke-width="2" />
    </svg>`;
  }

  if (variant === 'corners4' || variant === 'crown') {
    const isCrown = variant === 'crown';
    const tiles: string[] = [];
    for (let r = 0; r < 13; r++) {
      for (let c = 0; c < 9; c++) {
        const x = 18 + c * 28;
        const y = 18 + r * 26;
        let fill = '#ebe2d0';
        let stroke = '';
        if (isCrown && r === 6 && c === 4) {
          fill = '#f6dfa0';
          stroke = ' stroke="#c8911e" stroke-width="1.4"';
        } else if (!isCrown) {
          if (r === 0 && c === 0) fill = '#f7eadf';
          else if (r === 0 && c === 8) fill = '#dfe8f6';
          else if (r === 12 && c === 0) fill = '#f6e3e1';
          else if (r === 12 && c === 8) fill = '#e8f3ea';
        }
        tiles.push(`<rect x="${x}" y="${y}" width="24" height="22" rx="3.5" fill="${fill}"${stroke} />`);
      }
    }
    return `<svg class="gh-board-svg" style="max-width:340px" viewBox="0 0 284 374" role="img" aria-label="${
      isCrown ? 'Mahanadi Crown 9x13 4-corner board' : 'Corner Rush 9x13 4-corner diagonal board'
    }">
      <rect x="0" y="0" width="284" height="374" rx="16" fill="#f3ede2" stroke="#cbbfa9" stroke-width="2" />
      <rect x="14" y="14" width="256" height="346" rx="8" fill="#d9ceb8" />
      ${tiles.join('\n      ')}
      <g fill="#475569" stroke="#1e293b" stroke-width="1">
        <rect x="74" y="121" width="52" height="4" rx="2" />
        <rect x="158" y="121" width="52" height="4" rx="2" />
        <rect x="74" y="251" width="52" height="4" rx="2" />
        <rect x="158" y="251" width="52" height="4" rx="2" />
        <rect x="69" y="148" width="4" height="48" rx="2" />
        <rect x="210" y="148" width="4" height="48" rx="2" />
      </g>
      ${
        isCrown
          ? `<path d="M134 191 L132.5 182 L137.5 185.5 L142 178.5 L146.5 185.5 L151.5 182 L150 191 Z" fill="#f59e0b" stroke="#6b3406" stroke-width="1.2" />`
          : ''
      }
      <!-- 4 corner pawns -->
      <circle cx="30" cy="341" r="8.5" fill="#1e5ef3" stroke="#1e3a8a" stroke-width="2" />
      <circle cx="30" cy="29" r="8.5" fill="#16a34a" stroke="#14532d" stroke-width="2" />
      <circle cx="254" cy="29" r="8.5" fill="#e33429" stroke="#7f1d1d" stroke-width="2" />
      <circle cx="254" cy="341" r="8.5" fill="#f59e0b" stroke="#78350f" stroke-width="2" />
    </svg>`;
  }

  if (variant === 'chess10') {
    const tiles: string[] = [];
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        const x = 18 + c * 32;
        const y = 18 + r * 32;
        const isCenter = (r === 4 || r === 5) && (c === 4 || c === 5);
        tiles.push(
          `<rect x="${x}" y="${y}" width="28" height="28" rx="4" fill="${
            isCenter ? '#f6dfa0' : '#ebe2d0'
          }"${isCenter ? ' stroke="#c8911e" stroke-width="1.2"' : ''} />`
        );
      }
    }
    return `<svg class="gh-board-svg" viewBox="0 0 352 352" role="img" aria-label="10x10 Wall Chess Samrat Sanctum grid">
      <rect x="0" y="0" width="352" height="352" rx="18" fill="#f3ede2" stroke="#cbbfa9" stroke-width="2" />
      <rect x="14" y="14" width="324" height="324" rx="8" fill="#d9ceb8" />
      ${tiles.join('\n      ')}
      <g fill="#475569" stroke="#1e293b" stroke-width="1">
        <rect x="114" y="110" width="60" height="4" rx="2" />
        <rect x="178" y="238" width="60" height="4" rx="2" />
        <rect x="110" y="178" width="4" height="60" rx="2" />
        <rect x="238" y="114" width="4" height="60" rx="2" />
      </g>
      <circle cx="32" cy="320" r="10" fill="#1e5ef3" stroke="#1e3a8a" stroke-width="2" />
      <circle cx="32" cy="32" r="10" fill="#16a34a" stroke="#14532d" stroke-width="2" />
      <circle cx="320" cy="32" r="10" fill="#e33429" stroke="#7f1d1d" stroke-width="2" />
      <circle cx="320" cy="320" r="10" fill="#f59e0b" stroke="#78350f" stroke-width="2" />
    </svg>`;
  }

  // 'classic' or 'corridor' 9x9
  const isCorridor = variant === 'corridor';
  const tiles: string[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const x = 22 + c * 35;
      const y = 22 + r * 35;
      let fill = '#ebe2d0';
      if (r === 0) fill = '#dfe8f6';
      else if (r === 8) fill = '#f6e3e1';
      tiles.push(`<rect x="${x}" y="${y}" width="31" height="31" rx="4" fill="${fill}" />`);
    }
  }
  return `<svg class="gh-board-svg" viewBox="0 0 360 360" role="img" aria-label="${
    isCorridor ? 'Haveli Gates 9x9 corridor wall maze board' : 'Classic 9x9 Quoridor board'
  }">
    <rect x="0" y="0" width="360" height="360" rx="18" fill="#f3ede2" stroke="#cbbfa9" stroke-width="2" />
    <rect x="18" y="18" width="324" height="324" rx="8" fill="#d9ceb8" />
    ${tiles.join('\n    ')}
    <g fill="${isCorridor ? '#475569' : '#c2410c'}" stroke="#1e293b" stroke-width="1">
      ${
        isCorridor
          ? `<rect x="92" y="88" width="66" height="4" rx="2" />
             <rect x="197" y="88" width="66" height="4" rx="2" />
             <rect x="92" y="263" width="66" height="4" rx="2" />
             <rect x="197" y="263" width="66" height="4" rx="2" />
             <rect x="88" y="127" width="4" height="101" rx="2" />
             <rect x="263" y="127" width="4" height="101" rx="2" />`
          : `<rect x="127" y="123" width="66" height="4" rx="2" />
             <rect x="162" y="228" width="66" height="4" rx="2" />
             <rect x="123" y="162" width="4" height="66" rx="2" />`
      }
    </g>
    <circle cx="177.5" cy="72.5" r="11" fill="#e33429" stroke="#7f1d1d" stroke-width="2" />
    <circle cx="177.5" cy="247.5" r="11" fill="#1e5ef3" stroke="#1e3a8a" stroke-width="2" />
  </svg>`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderHtmlPage(spec: SeoPageSpec): string {
  const activeCopy = spec[spec.defaultLang];
  const canonicalUrl = `${GH_BASE_URL}/${spec.slug}/`;
  const playBaseEn = `${NETLIFY_BASE_URL}/${spec.netlifyQuery.startsWith('/') ? '' : spec.netlifyQuery}`;
  const playBaseOdia =
    spec.netlifyQuery === '/odia'
      ? `${NETLIFY_BASE_URL}/odia`
      : spec.netlifyQuery
        ? `${NETLIFY_BASE_URL}/odia${spec.netlifyQuery}`
        : `${NETLIFY_BASE_URL}/odia`;
  const initialPlayHref = spec.defaultLang === 'odia' ? playBaseOdia : playBaseEn;

  const crossLinksHtml = SEO_PAGES.map((p) => {
    const isCurrent = p.slug === spec.slug;
    return `<a href="../${p.slug}/" class="gh-mode-pill${isCurrent ? ' is-current' : ''}" data-mode-slug="${p.slug}">${escapeHtml(
      p[spec.defaultLang].navLabel
    )}</a>`;
  }).join('\n              ');

  const modeTranslations = {
    en: Object.fromEntries(SEO_PAGES.map((p) => [p.slug, p.en.navLabel])),
    odia: Object.fromEntries(SEO_PAGES.map((p) => [p.slug, p.odia.navLabel])),
  };

  const clientCopy = {
    en: {
      ...spec.en,
      brandName: 'Desi Quoridor',
      desiGames: 'Desi Games',
      navRules: 'Rules',
      navArenas: 'Modes',
      navFaq: 'FAQ',
      playNav: 'Play',
      onlineRoom: spec.en.secondaryBtn,
      moreModesLabel: 'More Ways to Play & Game Editions',
      popularLabel: 'Other Popular Desi Games',
      footerNote: 'Crafted in Odisha, India by Sandeep Biswal G • Desi Games Collection',
      spBadge: 'Sponsored',
      spDesc: 'Learn & Read Odia effortlessly - Free Android App by Sandeep Biswal G',
      spCta: 'Download Now',
      allHomeLabel: 'All 22 Boards Home',
    },
    odia: {
      ...spec.odia,
      brandName: 'ଦେଶୀ କ୍ୱୋରିଡୋର',
      desiGames: 'ଦେଶୀ ଗେମ୍ସ',
      navRules: 'ନିୟମ',
      navArenas: 'ମୋଡ୍',
      navFaq: 'ପ୍ରଶ୍ନୋତ୍ତର',
      playNav: 'ଖେଳନ୍ତୁ',
      onlineRoom: spec.odia.secondaryBtn,
      moreModesLabel: 'ଅନ୍ୟାନ୍ୟ ଗେମ୍ ମୋଡ୍ ଓ ପୃଷ୍ଠା',
      popularLabel: 'ଅନ୍ୟାନ୍ୟ ଲୋକପ୍ରିୟ ଦେଶୀ ଗେମ୍ସ',
      footerNote: 'ଓଡ଼ିଶା, ଭାରତରୁ Sandeep Biswal G ଙ୍କ ଦ୍ୱାରା ନିର୍ମିତ • ଦେଶୀ ଗେମ୍ସ',
      spBadge: 'ପ୍ରାୟୋଜିତ',
      spDesc: 'ସହଜରେ ଓଡ଼ିଆ ଶିଖନ୍ତୁ ଓ ପଢ଼ନ୍ତୁ - Sandeep Biswal G ଙ୍କ ମାଗଣା ଆଣ୍ଡ୍ରଏଡ୍ ଆପ୍',
      spCta: 'ଡାଉନଲୋଡ୍ କରନ୍ତୁ',
      allHomeLabel: 'ସବୁ ୨୨ ବୋର୍ଡ ହୋମ୍',
    },
  };

  return `<!doctype html>
<html lang="${spec.defaultLang === 'odia' ? 'or' : 'en'}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />
    <link
      rel="icon"
      type="image/svg+xml"
      href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect x='2' y='2' width='60' height='60' rx='14' fill='%23112b20' stroke='%232f624d' stroke-width='3'/%3E%3Crect x='11' y='11' width='42' height='42' rx='6' fill='%23f3ede2'/%3E%3Crect x='26' y='26' width='12' height='12' rx='2.5' fill='%23f6dfa0' stroke='%23c8911e' stroke-width='1.5'/%3E%3Crect x='14' y='37' width='22' height='3.5' rx='1.5' fill='%23e33429'/%3E%3Ccircle cx='32' cy='19' r='5' fill='%23e33429'/%3E%3Ccircle cx='32' cy='45' r='5' fill='%231e5ef3'/%3E%3C/svg%3E"
    />

    <title>${escapeHtml(activeCopy.title)}</title>
    <meta name="title" content="${escapeHtml(activeCopy.title)}" />
    <meta name="description" content="${escapeHtml(activeCopy.description)}" />
    <meta name="keywords" content="${escapeHtml(activeCopy.keywords)}" />
    <meta name="author" content="Sandeep Biswal G" />
    <meta name="publisher" content="Desi Games · Sandeep Biswal G" />
    <meta
      name="robots"
      content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
    />
    <meta
      name="googlebot"
      content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
    />
    <meta name="theme-color" content="#0d2118" />

    <link rel="canonical" href="${canonicalUrl}" />
    <link rel="alternate" hreflang="${spec.defaultLang === 'odia' ? 'or' : 'en'}" href="${canonicalUrl}" />
    <link rel="alternate" hreflang="x-default" href="${GH_BASE_URL}/" />

    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Desi Quoridor • Desi Games" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:title" content="${escapeHtml(activeCopy.title)}" />
    <meta property="og:description" content="${escapeHtml(activeCopy.description)}" />
    <meta property="og:image" content="${GH_BASE_URL}/og-card.svg" />
    <meta
      property="og:image:alt"
      content="${escapeHtml(activeCopy.boardCaption)}"
    />
    <meta property="og:locale" content="${spec.defaultLang === 'odia' ? 'or_IN' : 'en_US'}" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${canonicalUrl}" />
    <meta name="twitter:title" content="${escapeHtml(activeCopy.title)}" />
    <meta name="twitter:description" content="${escapeHtml(activeCopy.description)}" />
    <meta name="twitter:image" content="${GH_BASE_URL}/og-card.svg" />

    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Google+Sans:ital,opsz,wght@0,17..18,400..700;1,17..18,400..700&family=JetBrains+Mono:wght@500;600;700&family=Noto+Sans+Oriya:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />

    <style>
      body {
        margin: 0;
        background-color: #0e281d;
        color: #f4efe6;
        font-family: 'Google Sans', 'Noto Sans Oriya', system-ui, -apple-system, sans-serif;
        -webkit-font-smoothing: antialiased;
      }
      #gh-landing {
        min-height: 100dvh;
        background-color: #0f2d21;
        background-image:
          linear-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px),
          radial-gradient(ellipse at 50% 0%, rgba(255, 255, 255, 0.05) 0%, rgba(7, 22, 16, 0.52) 85%);
        background-size: 32px 32px, 32px 32px, 100% 100%;
        padding: 16px;
        box-sizing: border-box;
      }
      .gh-wrap {
        max-width: 1180px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: 30px;
      }
      .gh-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .gh-brand {
        display: flex;
        align-items: center;
        gap: 10px;
        text-decoration: none;
        color: #f7f2e8;
        min-width: 0;
      }
      .gh-brand-title {
        font-size: 16px;
        font-weight: 800;
        letter-spacing: -0.02em;
        white-space: nowrap;
      }
      .gh-nav-links {
        display: none;
        align-items: center;
        gap: 20px;
        font-size: 14px;
        font-weight: 600;
      }
      .gh-nav-links a {
        color: #c4dbd0;
        text-decoration: none;
        white-space: nowrap;
      }
      .gh-nav-links a:hover {
        color: #ffffff;
      }
      .gh-header-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }
      .gh-lang-box {
        display: inline-flex;
        align-items: center;
        padding: 3px;
        border-radius: 8px;
        background: #0b1b14;
        border: 1px solid #244536;
      }
      .gh-lang-btn {
        border: 0;
        background: transparent;
        color: #b7cec0;
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        padding: 5px 9px;
        border-radius: 6px;
        cursor: pointer;
        white-space: nowrap;
      }
      .gh-lang-btn.is-active {
        background: #f3ede2;
        color: #11261c;
      }
      .gh-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        text-decoration: none;
        border-radius: 8px;
        font-weight: 700;
        white-space: nowrap;
        cursor: pointer;
        transition: opacity 0.15s ease, background-color 0.15s ease;
      }
      .gh-btn-nav {
        background: #e33429;
        color: #ffffff;
        font-size: 13px;
        padding: 8px 14px;
      }
      .gh-btn-nav:hover,
      .gh-btn-primary:hover {
        background: #cc2b21;
      }
      .gh-hero {
        background: rgba(11, 29, 21, 0.94);
        border: 1px solid #244737;
        border-radius: 16px;
        padding: 22px;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.35);
      }
      .gh-kicker {
        margin: 0;
        font-family: 'JetBrains Mono', monospace;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: #fbbf24;
      }
      .gh-h1 {
        margin: 10px 0 0;
        font-size: 26px;
        line-height: 1.18;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: #f7f2e8;
      }
      .gh-summary {
        margin: 14px 0 0;
        max-width: 760px;
        font-size: 15px;
        line-height: 1.65;
        color: #c7ddd1;
      }
      .gh-hero-cta {
        margin-top: 22px;
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }
      .gh-btn-primary {
        background: #e33429;
        color: #ffffff;
        font-size: 15px;
        padding: 12px 22px;
        box-shadow: 0 6px 18px rgba(227, 52, 41, 0.35);
      }
      .gh-btn-secondary {
        background: #f3ede2;
        color: #11261c;
        font-size: 14px;
        padding: 12px 18px;
      }
      .gh-btn-secondary:hover {
        background: #e5dccb;
      }
      .gh-btn-ghost {
        background: #0a1912;
        border: 1px solid #274b3a;
        color: #cfe2d7;
        font-size: 14px;
        padding: 12px 16px;
      }
      .gh-btn-ghost:hover {
        background: #132d21;
      }
      .gh-grid-2 {
        display: grid;
        grid-template-columns: 1fr;
        gap: 28px;
        align-items: center;
      }
      .gh-board-col {
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      .gh-board-svg {
        width: 100%;
        max-width: 390px;
        border-radius: 14px;
        box-shadow: 0 18px 40px rgba(0, 0, 0, 0.42);
      }
      .gh-caption {
        margin: 10px 0 0;
        max-width: 390px;
        text-align: center;
        font-size: 13px;
        line-height: 1.5;
        color: #a8c4b4;
      }
      .gh-section-label {
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: #fbbf24;
      }
      .gh-h2 {
        margin: 6px 0 0;
        font-size: 24px;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: #f7f2e8;
      }
      .gh-sub {
        margin: 8px 0 0;
        font-size: 14px;
        color: #b8cfc2;
        line-height: 1.55;
      }
      .gh-cards-2 {
        margin-top: 16px;
        display: grid;
        grid-template-columns: 1fr;
        gap: 12px;
      }
      .gh-cards-3 {
        margin-top: 16px;
        display: grid;
        grid-template-columns: 1fr;
        gap: 14px;
      }
      .gh-card {
        background: rgba(13, 33, 24, 0.95);
        border: 1px solid #244636;
        border-radius: 12px;
        padding: 16px;
      }
      .gh-card-num {
        font-family: 'JetBrains Mono', monospace;
        font-size: 13px;
        font-weight: 800;
        color: #fbbf24;
        margin-right: 8px;
      }
      .gh-h3 {
        margin: 0;
        display: inline;
        font-size: 16px;
        font-weight: 700;
        color: #f7f2e8;
      }
      .gh-card p {
        margin: 8px 0 0;
        font-size: 13.5px;
        line-height: 1.6;
        color: #bed5c8;
      }
      .gh-card-link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 14px;
        font-size: 13px;
        font-weight: 700;
        color: #fde68a;
        text-decoration: none;
      }
      .gh-card-link:hover {
        color: #ffffff;
      }
      .gh-crossbar {
        background: rgba(11, 28, 20, 0.92);
        border: 1px solid #224333;
        border-radius: 12px;
        padding: 16px 18px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .gh-cross-links {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .gh-cross-links a,
      .gh-mode-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 12px;
        border-radius: 8px;
        background: #133023;
        border: 1px solid #2c5944;
        color: #e7f1eb;
        font-size: 12.5px;
        font-weight: 600;
        text-decoration: none;
        white-space: nowrap;
      }
      .gh-cross-links a:hover,
      .gh-mode-pill:hover {
        background: #1a402f;
      }
      .gh-mode-pill.is-current {
        background: #f3ede2;
        border-color: #f3ede2;
        color: #11261c;
        font-weight: 700;
      }
      .gh-sponsor {
        position: sticky;
        bottom: 8px;
        z-index: 30;
        background: rgba(11, 29, 21, 0.96);
        backdrop-filter: blur(8px);
        border: 1px solid #2c5442;
        border-radius: 12px;
        padding: 10px 14px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
      }
      .gh-sponsor-left {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .gh-sponsor-logo {
        width: 40px;
        height: 40px;
        border-radius: 8px;
        border: 1px solid #2f5a46;
        background: #163a2b;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 800;
        color: #f59e0b;
        overflow: hidden;
        flex-shrink: 0;
      }
      .gh-sponsor-logo img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .gh-sponsor-meta {
        min-width: 0;
      }
      .gh-sponsor-top {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        white-space: nowrap;
      }
      .gh-sponsor-desc {
        margin: 2px 0 0;
        font-size: 12px;
        color: #9cb8a8;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .gh-sponsor-btn {
        background: #f3ede2;
        color: #11261c;
        font-size: 12.5px;
        font-weight: 800;
        padding: 8px 13px;
        border-radius: 8px;
        text-decoration: none;
        white-space: nowrap;
        flex-shrink: 0;
      }
      @media (min-width: 640px) {
        #gh-landing {
          padding: 24px 36px;
        }
        .gh-brand-title {
          font-size: 20px;
        }
        .gh-hero {
          padding: 34px 38px;
        }
        .gh-h1 {
          font-size: 38px;
        }
        .gh-h2 {
          font-size: 28px;
        }
        .gh-cards-2 {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @media (min-width: 900px) {
        .gh-nav-links {
          display: flex;
        }
        .gh-grid-2 {
          grid-template-columns: 5fr 7fr;
          gap: 36px;
        }
        .gh-cards-3 {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
        .gh-crossbar {
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
        }
      }
    </style>
  </head>
  <body>
    <div id="gh-landing">
      <div class="gh-wrap">
        <header class="gh-header">
          <a class="gh-brand" href="../">
            <svg viewBox="0 0 64 64" width="34" height="34" aria-hidden="true">
              <rect x="2" y="2" width="60" height="60" rx="14" fill="#112b20" stroke="#2f624d" stroke-width="2.5" />
              <rect x="10" y="10" width="44" height="44" rx="7" fill="#f3ede2" />
              <rect x="27" y="27" width="10" height="10" rx="2.5" fill="#f6dfa0" stroke="#c8911e" stroke-width="1" />
              <rect x="14" y="37.2" width="23" height="3.2" rx="1.6" fill="#e33429" />
              <circle cx="32" cy="19" r="4.5" fill="#e33429" />
              <circle cx="32" cy="45" r="4.5" fill="#1e5ef3" />
            </svg>
            <span class="gh-brand-title" data-i18n="brandName">${escapeHtml(clientCopy[spec.defaultLang].brandName)}</span>
          </a>

          <nav class="gh-nav-links" aria-label="Page sections">
            <a href="https://imsbg.github.io/desigames/" data-i18n="desiGames">${escapeHtml(clientCopy[spec.defaultLang].desiGames)}</a>
            <a href="#rules" data-i18n="navRules">${escapeHtml(clientCopy[spec.defaultLang].navRules)}</a>
            <a href="#arenas" data-i18n="navArenas">${escapeHtml(clientCopy[spec.defaultLang].navArenas)}</a>
            <a href="#faq" data-i18n="navFaq">${escapeHtml(clientCopy[spec.defaultLang].navFaq)}</a>
          </nav>

          <div class="gh-header-actions">
            <div class="gh-lang-box" role="group" aria-label="Switch language">
              <button type="button" class="gh-lang-btn${spec.defaultLang === 'en' ? ' is-active' : ''}" data-gh-lang="en">EN</button>
              <button type="button" class="gh-lang-btn${spec.defaultLang === 'odia' ? ' is-active' : ''}" data-gh-lang="odia">ଓଡ଼ିଆ</button>
            </div>
            <a class="gh-btn gh-btn-nav" data-play-link href="${initialPlayHref}">
              <span data-i18n="playNav">${escapeHtml(clientCopy[spec.defaultLang].playNav)}</span>
            </a>
          </div>
        </header>

        <main style="display:flex;flex-direction:column;gap:30px;">
          <article class="gh-hero">
            <p class="gh-kicker" data-i18n="kicker">${escapeHtml(activeCopy.kicker)}</p>
            <h1 class="gh-h1" data-i18n="h1">${escapeHtml(activeCopy.h1)}</h1>
            <p class="gh-summary" data-i18n="summary">${escapeHtml(activeCopy.summary)}</p>
            <div class="gh-hero-cta">
              <a class="gh-btn gh-btn-primary" data-play-link href="${initialPlayHref}">
                ▶ <span data-i18n="playBtn">${escapeHtml(activeCopy.playBtn)}</span>
              </a>
              <a class="gh-btn gh-btn-secondary" data-play-link href="${initialPlayHref}">
                <span data-i18n="secondaryBtn">${escapeHtml(activeCopy.secondaryBtn)}</span>
              </a>
              <a class="gh-btn gh-btn-ghost" href="../">
                ← <span data-i18n="allHomeLabel">${escapeHtml(clientCopy[spec.defaultLang].allHomeLabel)}</span>
              </a>
            </div>
          </article>

          <section id="rules" class="gh-grid-2">
            <div class="gh-board-col">
              ${renderBoardSvg(spec.boardVariant)}
              <p class="gh-caption" data-i18n="boardCaption">${escapeHtml(activeCopy.boardCaption)}</p>
            </div>

            <div>
              <div class="gh-section-label" data-i18n="navRules">${escapeHtml(clientCopy[spec.defaultLang].navRules)}</div>
              <h2 class="gh-h2" data-i18n="rulesHeading">${escapeHtml(activeCopy.rulesHeading)}</h2>
              <p class="gh-sub" data-i18n="rulesSubtitle">${escapeHtml(activeCopy.rulesSubtitle)}</p>
              <div class="gh-cards-2">
                ${activeCopy.steps
                  .map(
                    (step, idx) => `<div class="gh-card">
                  <span class="gh-card-num" data-i18n="step${idx}Num">${escapeHtml(step.num)}</span>
                  <h3 class="gh-h3" data-i18n="step${idx}Title">${escapeHtml(step.title)}</h3>
                  <p data-i18n="step${idx}Body">${escapeHtml(step.body)}</p>
                </div>`
                  )
                  .join('\n                ')}
              </div>
            </div>
          </section>

          <section id="arenas">
            <div class="gh-section-label" data-i18n="navArenas">${escapeHtml(clientCopy[spec.defaultLang].navArenas)}</div>
            <h2 class="gh-h2" data-i18n="highlightsHeading">${escapeHtml(activeCopy.highlightsHeading)}</h2>
            <p class="gh-sub" data-i18n="highlightsSubtitle">${escapeHtml(activeCopy.highlightsSubtitle)}</p>
            <div class="gh-cards-3">
              ${activeCopy.highlights
                .map(
                  (item, idx) => `<div class="gh-card">
                <div class="gh-section-label" data-i18n="hl${idx}Tag">${escapeHtml(item.tag)}</div>
                <h3 class="gh-h3" data-i18n="hl${idx}Title">${escapeHtml(item.title)}</h3>
                <p data-i18n="hl${idx}Body">${escapeHtml(item.body)}</p>
                <a class="gh-card-link" data-play-link href="${initialPlayHref}">
                  <span data-i18n="hl${idx}Cta">${escapeHtml(item.cta)}</span> →
                </a>
              </div>`
                )
                .join('\n              ')}
            </div>
          </section>

          <section id="faq">
            <h2 class="gh-h2" data-i18n="faqHeading">${escapeHtml(activeCopy.faqHeading)}</h2>
            <div class="gh-cards-2">
              ${activeCopy.faqs
                .map(
                  (item, idx) => `<div class="gh-card">
                <h3 class="gh-h3" data-i18n="faq${idx}Q">${escapeHtml(item.q)}</h3>
                <p data-i18n="faq${idx}A">${escapeHtml(item.a)}</p>
              </div>`
                )
                .join('\n              ')}
            </div>
          </section>

          <nav class="gh-crossbar" aria-label="Game Editions Directory">
            <div>
              <div class="gh-section-label" data-i18n="moreModesLabel">${escapeHtml(clientCopy[spec.defaultLang].moreModesLabel)}</div>
            </div>
            <div class="gh-cross-links">
              <a href="../" class="gh-mode-pill" data-i18n="allHomeLabel">${escapeHtml(clientCopy[spec.defaultLang].allHomeLabel)}</a>
              ${crossLinksHtml}
            </div>
          </nav>

          <div class="gh-crossbar">
            <div>
              <div class="gh-section-label" data-i18n="popularLabel">${escapeHtml(clientCopy[spec.defaultLang].popularLabel)}</div>
              <div style="font-size: 12px; color: #9cb8a8; margin-top: 4px" data-i18n="footerNote">
                ${escapeHtml(clientCopy[spec.defaultLang].footerNote)}
              </div>
            </div>
            <div class="gh-cross-links">
              <a href="https://imsbg.github.io/desigames/" target="_blank" rel="noopener noreferrer">Desi Games ↗</a>
              <a href="https://imsbg.github.io/bagha-chheli/" target="_blank" rel="noopener noreferrer">Bagha Chheli ↗</a>
              <a href="https://imsbg.github.io/Chhaki-Suna/" target="_blank" rel="noopener noreferrer">Chhaki Suna ↗</a>
              <a href="https://desibingo.netlify.app/" target="_blank" rel="noopener noreferrer">DesiBingo ↗</a>
            </div>
          </div>
        </main>

        <aside class="gh-sponsor" aria-label="Sponsored Application">
          <div class="gh-sponsor-left">
            <div class="gh-sponsor-logo">
              <img
                src="https://imsbg.github.io/odiabhasa/images/app.png"
                alt="Odia Bhasa App"
                referrerpolicy="no-referrer"
                onerror="this.style.display='none';this.parentNode.textContent='ଓ';"
              />
            </div>
            <div class="gh-sponsor-meta">
              <div class="gh-sponsor-top">
                <span style="color: #fbbf24; font-weight: 700" data-i18n="spBadge">${escapeHtml(clientCopy[spec.defaultLang].spBadge)}</span>
                <span style="color: #4a6f5d">·</span>
                <strong style="color: #f7f2e8">Odia Bhasa App</strong>
              </div>
              <p class="gh-sponsor-desc" data-i18n="spDesc">
                ${escapeHtml(clientCopy[spec.defaultLang].spDesc)}
              </p>
            </div>
          </div>
          <a
            class="gh-sponsor-btn"
            href="https://play.google.com/store/apps/details?id=in.sandeep.odiabhasa"
            target="_blank"
            rel="noopener noreferrer"
            data-i18n="spCta"
          >
            ${escapeHtml(clientCopy[spec.defaultLang].spCta)}
          </a>
        </aside>
      </div>
    </div>

    <script>
      (function () {
        var COPY = ${JSON.stringify(clientCopy)};
        var MODE_LABELS = ${JSON.stringify(modeTranslations)};
        var PLAY_URLS = {
          en: ${JSON.stringify(playBaseEn)},
          odia: ${JSON.stringify(playBaseOdia)}
        };

        function flattenDict(lang) {
          var src = COPY[lang] || COPY.en;
          var flat = {
            brandName: src.brandName,
            desiGames: src.desiGames,
            navRules: src.navRules,
            navArenas: src.navArenas,
            navFaq: src.navFaq,
            playNav: src.playNav,
            kicker: src.kicker,
            h1: src.h1,
            summary: src.summary,
            playBtn: src.playBtn,
            secondaryBtn: src.secondaryBtn,
            boardCaption: src.boardCaption,
            rulesHeading: src.rulesHeading,
            rulesSubtitle: src.rulesSubtitle,
            highlightsHeading: src.highlightsHeading,
            highlightsSubtitle: src.highlightsSubtitle,
            faqHeading: src.faqHeading,
            moreModesLabel: src.moreModesLabel,
            popularLabel: src.popularLabel,
            footerNote: src.footerNote,
            spBadge: src.spBadge,
            spDesc: src.spDesc,
            spCta: src.spCta,
            allHomeLabel: src.allHomeLabel
          };
          src.steps.forEach(function (st, idx) {
            flat['step' + idx + 'Num'] = st.num;
            flat['step' + idx + 'Title'] = st.title;
            flat['step' + idx + 'Body'] = st.body;
          });
          src.highlights.forEach(function (hl, idx) {
            flat['hl' + idx + 'Tag'] = hl.tag;
            flat['hl' + idx + 'Title'] = hl.title;
            flat['hl' + idx + 'Body'] = hl.body;
            flat['hl' + idx + 'Cta'] = hl.cta;
          });
          src.faqs.forEach(function (fq, idx) {
            flat['faq' + idx + 'Q'] = fq.q;
            flat['faq' + idx + 'A'] = fq.a;
          });
          return { title: src.title, flat: flat };
        }

        function applyLang(lang) {
          var res = flattenDict(lang);
          document.documentElement.lang = lang === 'odia' ? 'or' : 'en';
          document.title = res.title;
          var nodes = document.querySelectorAll('[data-i18n]');
          for (var i = 0; i < nodes.length; i++) {
            var key = nodes[i].getAttribute('data-i18n');
            if (res.flat[key]) nodes[i].textContent = res.flat[key];
          }
          var modeLabels = MODE_LABELS[lang] || MODE_LABELS.en;
          var pills = document.querySelectorAll('[data-mode-slug]');
          for (var m = 0; m < pills.length; m++) {
            var slug = pills[m].getAttribute('data-mode-slug');
            if (modeLabels[slug]) pills[m].textContent = modeLabels[slug];
          }
          var playHref = PLAY_URLS[lang] || PLAY_URLS.en;
          var links = document.querySelectorAll('[data-play-link]');
          for (var l = 0; l < links.length; l++) {
            links[l].setAttribute('href', playHref);
          }
          var btns = document.querySelectorAll('[data-gh-lang]');
          for (var b = 0; b < btns.length; b++) {
            btns[b].classList.toggle('is-active', btns[b].getAttribute('data-gh-lang') === lang);
          }
        }

        var params = new URLSearchParams(window.location.search);
        var qLang = (params.get('lang') || '').toLowerCase();
        if (qLang === 'or' || qLang === 'od' || qLang === 'odia') {
          applyLang('odia');
        } else if (qLang === 'en' || qLang === 'english') {
          applyLang('en');
        }

        var btns = document.querySelectorAll('[data-gh-lang]');
        for (var b = 0; b < btns.length; b++) {
          btns[b].addEventListener('click', function () {
            var next = this.getAttribute('data-gh-lang');
            applyLang(next);
            try {
              var url = new URL(window.location.href);
              if (next === 'odia') url.searchParams.set('lang', 'or');
              else url.searchParams.delete('lang');
              window.history.replaceState(null, '', url.toString());
            } catch (e) {}
          });
        }
      })();
    </script>
  </body>
</html>
`;
}

function renderSitemap(): string {
  const staticUrls = SEO_PAGES.map(
    (p) => `  <url>
    <loc>${GH_BASE_URL}/${p.slug}/</loc>
    <changefreq>weekly</changefreq>
    <priority>${p.priority}</priority>
  </url>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>${GH_BASE_URL}/</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${GH_BASE_URL}/" />
    <xhtml:link rel="alternate" hreflang="or" href="${GH_BASE_URL}/odia" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${GH_BASE_URL}/" />
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${GH_BASE_URL}/odia</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${GH_BASE_URL}/" />
    <xhtml:link rel="alternate" hreflang="or" href="${GH_BASE_URL}/odia" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${GH_BASE_URL}/" />
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
${staticUrls}
</urlset>
`;
}

export function generateAllSeoPages(rootDir = process.cwd()): string[] {
  const publicDir = path.join(rootDir, 'public');
  const createdUrls: string[] = [`${GH_BASE_URL}/`, `${GH_BASE_URL}/odia`];
  const sitemapXml = renderSitemap();

  for (const spec of SEO_PAGES) {
    const html = renderHtmlPage(spec);

    const pubSlugDir = path.join(publicDir, spec.slug);
    fs.mkdirSync(pubSlugDir, { recursive: true });
    fs.writeFileSync(path.join(pubSlugDir, 'index.html'), html, 'utf8');

    const rootSlugDir = path.join(rootDir, spec.slug);
    fs.mkdirSync(rootSlugDir, { recursive: true });
    fs.writeFileSync(path.join(rootSlugDir, 'index.html'), html, 'utf8');

    createdUrls.push(`${GH_BASE_URL}/${spec.slug}/`);
  }

  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(rootDir, 'sitemap.xml'), sitemapXml, 'utf8');

  // Mirror GitHub Pages root-supporting static files from public/ -> rootDir/
  // so deploying directly from main branch "/" works identically to deploying dist/.
  for (const staticFile of ['404.html', 'robots.txt', 'og-card.svg', 'favicon.svg']) {
    const srcPath = path.join(publicDir, staticFile);
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, path.join(rootDir, staticFile));
    }
  }

  fs.writeFileSync(path.join(publicDir, '.nojekyll'), '', 'utf8');
  fs.writeFileSync(path.join(rootDir, '.nojekyll'), '', 'utf8');

  return createdUrls;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const urls = generateAllSeoPages();
  console.log('Generated SEO pages & sitemap:', urls.join('\n'));
}
