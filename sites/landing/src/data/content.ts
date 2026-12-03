export const DOCS_URL = "https://docs.synthseek.dev";
const GITHUB_REPO = "arukaraz/synthseek";
export const GITHUB_URL = `https://github.com/${GITHUB_REPO}`;

export const NAV_LINKS = [
  { label: "Documentation", href: DOCS_URL, desktop: true },
  { label: "Releases", href: `${DOCS_URL}/patch-notes`, desktop: true },
  { label: "FAQ", href: `${DOCS_URL}/faq`, desktop: false },
];

export const SETUP_STEPS = [
  {
    title: "Start the container",
    body: "One Docker compose file, one command.",
  },
  {
    title: "Answer four questions",
    body: "Create the admin account, then connect a media server, a download source and a contact email for MusicBrainz, or skip any of those three.",
  },
  {
    title: "Invite your people",
    body: "Accounts and roles for the whole household.",
  },
  {
    title: "Request away",
    body: "Tracks, albums, whole playlists. They arrive verified and tagged.",
  },
];

export const TOUR_MEDIA_BASE = "/tour";

export interface TourClip {
  label: string;
  file: string;
  alt: string;
}

export type TourMedia =
  | { kind: "video"; width: number; height: number; clips: readonly [TourClip, ...TourClip[]] }
  | { kind: "image"; width: number; height: number; file: string; alt: string };

export interface TourItem {
  eyebrow: string;
  title: string;
  body: string;
  media: TourMedia;
}

export const TOUR_ITEMS: readonly TourItem[] = [
  {
    eyebrow: "Discover",
    title: "Widgets in a board each member arranges",
    body: "Add, resize and move widgets, keep a separate layout for your phone, and build your own widgets from a recipe over your library.",
    media: {
      kind: "video",
      width: 1280,
      height: 720,
      clips: [
        {
          label: "The board",
          file: "explore-board",
          alt: "Scrolling down a Discover board, from the trending banner to the last widget",
        },
        {
          label: "A widget recipe",
          file: "widget-recipe",
          alt: "Building a widget from a recipe: top tracks over a year, the Posters look in cyan, then its name, description and icon, and saving it",
        },
      ],
    },
  },
  {
    eyebrow: "Search and request",
    title: "From the top of every page",
    body: "Search tracks, albums, artists and playlists, hear a 30 second sample when the catalog has one, and request with one click on a saved preset.",
    media: {
      kind: "video",
      width: 1280,
      height: 720,
      clips: [
        {
          label: "Search and request",
          file: "search-request",
          alt: "Searching from the top bar, requesting a song from the results, then following it in Requests until it is complete",
        },
      ],
    },
  },
  {
    eyebrow: "Artists you follow",
    title: "Releases and shows on a calendar",
    body: "Their releases on a calendar, live and remix releases included, and their shows once an admin adds a Ticketmaster key.",
    media: {
      kind: "image",
      width: 1280,
      height: 960,
      file: "follow-calendar",
      alt: "The Calendar page in Settings: October with releases from followed artists, and one release open to request it",
    },
  },
  {
    eyebrow: "The player",
    title: "In the browser and in your apps",
    body: "The Stage puts the lyrics or the queue beside the cover, and Subsonic apps such as Feishin and Symfonium can play from it once you turn it on.",
    media: {
      kind: "video",
      width: 1280,
      height: 560,
      clips: [
        {
          label: "The Stage",
          file: "stage",
          alt: "The Stage full screen: lyrics open beside the cover, then the controls fade away while the lyrics keep moving",
        },
      ],
    },
  },
  {
    eyebrow: "Playlists",
    title: "Built by hand or by a recipe",
    body: "Reorder by dragging and add from suggestions, or let a smart playlist refresh on the day and hour you choose.",
    media: {
      kind: "video",
      width: 1280,
      height: 720,
      clips: [
        {
          label: "The playlist workshop",
          file: "playlist-workshop",
          alt: "The playlist workshop: a track is dragged from fifth to second, then the Suggested column lists tracks to request and add",
        },
      ],
    },
  },
  {
    eyebrow: "Your library, kept honest",
    title: "Checked before it is filed",
    body: "Every track, album and artist one menu away. Tags are checked against your request, and nothing in your library is deleted outright.",
    media: {
      kind: "video",
      width: 1280,
      height: 720,
      clips: [
        {
          label: "Your library",
          file: "library-views",
          alt: "Switching Library between its views: tracks, albums, artists, playlists and live radio",
        },
      ],
    },
  },
  {
    eyebrow: "Automation",
    title: "For AI assistants and scripts",
    body: "A built-in MCP server, so assistants can search, request, manage your library, create custom playlists, run the player or customize Synthseek's theme for you. A REST API takes keys limited to the access you choose.",
    media: {
      kind: "video",
      width: 1280,
      height: 720,
      clips: [
        {
          label: "AI assistants",
          file: "ai-assistants",
          alt: "Settings, AI assistants: copying the connector address, then creating a key named Claude Code limited to the assistant, the player and requests",
        },
      ],
    },
  },
];

export const FAQ_ITEMS = [
  {
    question: "What do I need before installing?",
    answer:
      "Docker and two folders: one where completed downloads land, one where your library lives. A running slskd instance with its own Soulseek account is the peer-to-peer source, and it is optional. First-run setup and Settings take care of the rest, media servers included.",
  },
  {
    question: "What happens when a download is wrong?",
    answer:
      "It is held back instead of imported. The file waits in a review queue with the reason it was rejected, you can listen to it there, and that exact peer and file pairing is set aside so a retry looks elsewhere.",
  },
  {
    question: "Do I need any API keys?",
    answer:
      "None are required. Free AcoustID keys are strongly recommended: they unlock the audio check that can catch a file whose tags look right but whose audio is by a different artist.",
  },
  {
    question: "Can I control what other users do?",
    answer:
      "Yes. Roles decide who administers, whose requests import directly, and whose wait for approval. Administrator-only sections are hidden from members entirely. Members sign in with a password, or with Plex, Jellyfin or an OpenID Connect provider you set up.",
  },
];
