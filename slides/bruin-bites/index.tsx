import {
  type DesignSystem,
  type Page,
  type SlideMeta,
  type SlideTransition,
  useIsActivePage,
} from "@open-slide/core";
import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
} from "react";
import friendsPoster from "./assets/friends-poster.png";
import homeScreen from "./assets/home.png";
import rankingPoster from "./assets/ranking-poster.png";
import topDishesPoster from "./assets/top-dishes-poster.png";

const rankingClip = new URL("./assets/ranking.mp4", import.meta.url).href;
const topDishesClip = new URL("./assets/top-dishes.mp4", import.meta.url).href;
const friendsClip = new URL("./assets/friends.mp4", import.meta.url).href;

export const design: DesignSystem = {
  palette: { bg: "#000000", text: "#f5f5f7", accent: "#2774ae" },
  fonts: {
    display:
      '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", "Helvetica Neue", Helvetica, Arial, sans-serif',
    body: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Helvetica Neue", Helvetica, Arial, sans-serif',
  },
  typeScale: { hero: 200, body: 40 },
  radius: 36,
};

type Tone = "black" | "white";

// UCLA blue is brightened on black to hold contrast; gold only marks the logo dot.
const tones = {
  black: {
    background: "var(--osd-bg)",
    text: "var(--osd-text)",
    muted: "#86868b",
    accent: "#5aa7e6",
  },
  white: {
    background: "#ffffff",
    text: "#1d1d1f",
    muted: "#6e6e73",
    accent: "var(--osd-accent)",
  },
} as const;

const gold = "#ffd100";
const surface = "#f5f5f7";

export const transition: SlideTransition = {
  duration: 480,
  exit: {
    duration: 480,
    easing: "cubic-bezier(0.4, 0, 1, 1)",
    keyframes: [{ opacity: 1 }, { opacity: 1 }],
  },
  enter: {
    duration: 480,
    easing: "cubic-bezier(0, 0, 0.2, 1)",
    keyframes: [{ opacity: 0 }, { opacity: 1 }],
  },
};

const styles = `
.bb-rise, .bb-settle { animation-fill-mode: both; animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1); }
.bb-rise { animation-name: bb-rise; animation-duration: 1100ms; }
.bb-settle { animation-name: bb-settle; animation-duration: 1500ms; }
@keyframes bb-rise { from { opacity: 0; transform: translateY(28px); filter: blur(10px); } }
@keyframes bb-settle { from { opacity: 0; transform: translateY(40px) scale(0.98); } }
[data-still] .bb-rise, [data-still] .bb-settle, [data-still] @media (prefers-reduced-motion: reduce) {
  .bb-rise, .bb-settle { animation: none !important; }
}
`;

const STYLE_ID = "osd-styles-bruin-bites";
if (typeof document !== "undefined") {
  let styleElement = document.getElementById(STYLE_ID);
  if (!styleElement) {
    styleElement = document.createElement("style");
    styleElement.id = STYLE_ID;
    document.head.appendChild(styleElement);
  }
  if (styleElement.textContent !== styles) styleElement.textContent = styles;
}

const ToneContext = createContext<Tone>("black");
const usePalette = () => tones[useContext(ToneContext)];

const headline: CSSProperties = {
  margin: 0,
  fontFamily: "var(--osd-font-display)",
  fontWeight: 700,
  letterSpacing: "-0.035em",
  lineHeight: 1.03,
};

const support: CSSProperties = {
  margin: 0,
  fontSize: "var(--osd-size-body)",
  fontWeight: 500,
  letterSpacing: "-0.01em",
  lineHeight: 1.3,
};

const Stage = ({ tone, children }: { tone: Tone; children: ReactNode }) => {
  const active = useIsActivePage();
  const palette = tones[tone];
  return (
    <ToneContext.Provider value={tone}>
      <div
        data-still={active ? undefined : ""}
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          overflow: "hidden",
          background: palette.background,
          color: palette.text,
          fontFamily: "var(--osd-font-body)",
          WebkitFontSmoothing: "antialiased",
        }}
      >
        {children}
      </div>
    </ToneContext.Provider>
  );
};

const Center = ({ children }: { children: ReactNode }) => (
  <div
    style={{
      position: "absolute",
      left: 140,
      right: 140,
      top: 0,
      bottom: 0,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
    }}
  >
    {children}
  </div>
);

const Column = ({
  left,
  width,
  children,
}: {
  left: number;
  width: number;
  children: ReactNode;
}) => (
  <div
    style={{
      position: "absolute",
      left,
      width,
      top: 0,
      bottom: 0,
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
    }}
  >
    {children}
  </div>
);

const Eyebrow = ({ children }: { children: ReactNode }) => {
  const palette = usePalette();
  return (
    <div
      className="bb-rise"
      style={{ ...support, fontWeight: 600, color: palette.accent, marginBottom: 28 }}
    >
      {children}
    </div>
  );
};

const Support = ({
  delay = "0.5s",
  children,
}: {
  delay?: string;
  children: ReactNode;
}) => {
  const palette = usePalette();
  return (
    <p
      className="bb-rise"
      style={{ ...support, marginTop: 36, color: palette.muted, animationDelay: delay }}
    >
      {children}
    </p>
  );
};

const Fact = ({
  label,
  delay,
  children,
}: {
  label: string;
  delay: string;
  children: ReactNode;
}) => {
  const palette = usePalette();
  return (
    <div className="bb-rise" style={{ ...support, display: "flex", animationDelay: delay }}>
      <span style={{ width: 200, flexShrink: 0, color: palette.muted }}>{label}</span>
      <span>{children}</span>
    </div>
  );
};

// Screenshots and clips come from a local copy of the app; clips are recorded at 1060×660 so they play at 1:1.
const Screen = ({
  src,
  video,
  alt,
  sourceWidth,
  sourceHeight,
}: {
  src: string;
  video?: string;
  alt: string;
  sourceWidth: number;
  sourceHeight: number;
}) => {
  const active = useIsActivePage();
  const videoElement = useRef<HTMLVideoElement>(null);
  const width = 1060;
  const height = Math.round((width * sourceHeight) / sourceWidth);

  // Restart the clip each time its slide comes on screen so the demo always plays from the top.
  useEffect(() => {
    const element = videoElement.current;
    if (!element) return;
    if (active) {
      element.currentTime = 0;
      element.play().catch(() => {});
    } else {
      element.pause();
    }
  }, [active]);
  return (
    <div
      className="bb-settle"
      style={{
        position: "absolute",
        right: 110,
        top: (1080 - height) / 2,
        width,
        height,
        borderRadius: 28,
        overflow: "hidden",
        background: surface,
        boxShadow: "0 30px 80px rgba(0, 0, 0, 0.14), 0 0 0 1px rgba(0, 0, 0, 0.06)",
        animationDelay: "0.3s",
      }}
    >
      {video ? (
        <video
          ref={videoElement}
          src={video}
          poster={src}
          aria-label={alt}
          muted
          loop
          playsInline
          preload="auto"
          style={{ width, height, display: "block" }}
        />
      ) : (
        <img src={src} alt={alt} style={{ width, height, display: "block" }} />
      )}
    </div>
  );
};

const Point = ({ delay, children }: { delay: string; children: ReactNode }) => {
  const palette = usePalette();
  return (
    <div
      className="bb-rise"
      style={{ ...support, fontSize: 34, lineHeight: 1.35, display: "flex", gap: 20, animationDelay: delay }}
    >
      <span style={{ color: palette.accent, flexShrink: 0 }}>●</span>
      <span>{children}</span>
    </div>
  );
};

const FeaturePage = ({
  eyebrow,
  title,
  screen,
  video,
  alt,
  sourceWidth,
  sourceHeight,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  screen: string;
  video?: string;
  alt: string;
  sourceWidth: number;
  sourceHeight: number;
  children: ReactNode;
}) => (
  <Stage tone="white">
    <Column left={110} width={600}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="bb-rise" style={{ ...headline, fontSize: 80, animationDelay: "0.15s" }}>
        {title}
      </h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, marginTop: 48 }}>{children}</div>
    </Column>
    <Screen src={screen} video={video} alt={alt} sourceWidth={sourceWidth} sourceHeight={sourceHeight} />
  </Stage>
);

const Lesson = ({
  delay,
  title,
  children,
}: {
  delay: string;
  title: string;
  children: ReactNode;
}) => {
  const palette = usePalette();
  return (
    <div
      className="bb-rise"
      style={{
        flex: 1,
        padding: 48,
        borderRadius: "var(--osd-radius)",
        background: palette.background === "#ffffff" ? surface : "#1d1d1f",
        animationDelay: delay,
      }}
    >
      <p style={{ ...support, fontSize: 48, fontWeight: 700, letterSpacing: "-0.02em" }}>{title}</p>
      <p style={{ ...support, fontSize: 32, lineHeight: 1.4, marginTop: 20, color: palette.muted }}>{children}</p>
    </div>
  );
};

const Cover: Page = () => (
  <Stage tone="black">
    <Column left={140} width={1640}>
      <h1
        className="bb-rise"
        style={{ ...headline, fontSize: "var(--osd-size-hero)", animationDelay: "0.15s" }}
      >
        Bruin Bites<span style={{ color: gold }}>.</span>
      </h1>
      <p
        className="bb-rise"
        style={{ ...support, fontSize: 56, marginTop: 24, color: tones.black.muted, animationDelay: "0.35s" }}
      >
        Rank dining hall dishes and find out what’s good this week.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 96 }}>
        <Fact label="Team" delay="0.55s">
          05
        </Fact>
        <Fact label="Members" delay="0.67s">
          Abhinav Garg, Dheeraj Koppu, Isaac Pan, Sampath Kalagarla, Ved Vyas
        </Fact>
        <Fact label="TA" delay="0.79s">
          Anthony Cuturrufo
        </Fact>
        <Fact label="Course" delay="0.91s">
          CS 35L, Fall 2026
        </Fact>
      </div>
    </Column>
  </Stage>
);

const Problem: Page = () => (
  <FeaturePage
    eyebrow="The problem"
    title="Which dishes are good?"
    screen={homeScreen}
    alt="Bruin Bites home page listing the four dining halls"
    sourceWidth={1940}
    sourceHeight={830}
  >
    <Point delay="0.45s">UCLA Dining posts the menu but has no reviews.</Point>
    <Point delay="0.57s">Star ratings bunch up, so almost everything gets a 4 out of 5.</Point>
    <Point delay="0.69s">We loaded 80 real dishes from Bruin Plate, De Neve, Epicuria, and Feast.</Point>
    <Point delay="0.81s">You can search all four halls and filter for vegetarian, vegan, or gluten-free.</Point>
  </FeaturePage>
);

const Ranking: Page = () => (
  <FeaturePage
    eyebrow="Ranking"
    title="Rank by comparing dishes"
    screen={rankingPoster}
    video={rankingClip}
    alt="Ranking a dish: picking Liked it, answering Which was better?, and earning a badge"
    sourceWidth={1060}
    sourceHeight={660}
  >
    <Point delay="0.45s">First say whether you liked it, thought it was fine, or didn’t like it.</Point>
    <Point delay="0.57s">Then pick the better dish a few times against ones you’ve ranked.</Point>
    <Point delay="0.69s">Each pick cuts the possible spots in half (it’s a binary search).</Point>
    <Point delay="0.81s">Your order becomes a score: liked 7–10, fine 4–6.9, disliked 0–3.9.</Point>
  </FeaturePage>
);

const TopDishes: Page = () => (
  <FeaturePage
    eyebrow="Top dishes"
    title="Each hall’s weekly top 10"
    screen={topDishesPoster}
    video={topDishesClip}
    alt="Opening De Neve, scrolling its Top this week list, and opening the top dish"
    sourceWidth={1060}
    sourceHeight={660}
  >
    <Point delay="0.45s">The list averages everyone’s scores from the last 7 days.</Point>
    <Point delay="0.57s">A dish needs at least 3 rankings to show up, so one person can’t push it up.</Point>
    <Point delay="0.69s">Click a dish to see photos and rank it yourself.</Point>
  </FeaturePage>
);

const Friends: Page = () => (
  <FeaturePage
    eyebrow="Friends"
    title="See what friends ranked"
    screen={friendsPoster}
    video={friendsClip}
    alt="Searching for a friend, following them, and opening the Friends Feed"
    sourceWidth={1060}
    sourceHeight={660}
  >
    <Point delay="0.45s">Search for classmates by username and follow them.</Point>
    <Point delay="0.57s">A friend’s profile shows their whole ranked list.</Point>
    <Point delay="0.69s">The feed shows the 50 newest rankings from people you follow.</Point>
    <Point delay="0.81s">Only you and your followers can see your rankings.</Point>
  </FeaturePage>
);

const WentWell: Page = () => (
  <Stage tone="white">
    <div
      style={{
        position: "absolute",
        left: 140,
        right: 140,
        top: 0,
        bottom: 0,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <Eyebrow>What went well</Eyebrow>
      <h1 className="bb-rise" style={{ ...headline, fontSize: 104, animationDelay: "0.15s" }}>
        CI and code review caught problems early
      </h1>
      <div style={{ display: "flex", gap: 40, marginTop: 72 }}>
        <Lesson delay="0.45s" title="CI from week 3">
          Every PR ran lint, unit tests, and the build. Merging to main deployed to Render automatically.
        </Lesson>
        <Lesson delay="0.6s" title="Reviews caught bugs">
          Login wasn’t resetting the session ID, and re-ranking a dish could put two dishes in the same spot.
        </Lesson>
        <Lesson delay="0.75s" title="Two issues per story">
          Every user story got a frontend issue and a backend issue, so we rarely touched the same files.
        </Lesson>
      </div>
    </div>
  </Stage>
);

const WentWrong: Page = () => (
  <Stage tone="black">
    <Column left={140} width={1640}>
      <Eyebrow>What went wrong</Eyebrow>
      <h1 className="bb-rise" style={{ ...headline, fontSize: 104, animationDelay: "0.15s" }}>
        The ranking screen waited
        <br />
        19 days for its API
      </h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 28, marginTop: 80 }}>
        <Point delay="0.45s">The compare screen merged on Nov 6. The ranking API it needed merged on Nov 25.</Point>
        <Point delay="0.57s">Until then, ranking only worked against fake data.</Point>
        <Point delay="0.69s">We hadn’t agreed on the API first, so the bugs showed up in the last week.</Point>
      </div>
    </Column>
  </Stage>
);

const Differently: Page = () => (
  <Stage tone="white">
    <div
      style={{
        position: "absolute",
        left: 140,
        right: 140,
        top: 0,
        bottom: 0,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <Eyebrow>What we’d do differently</Eyebrow>
      <h1 className="bb-rise" style={{ ...headline, fontSize: 104, animationDelay: "0.15s" }}>
        What we’d change next time
      </h1>
      <div style={{ display: "flex", gap: 40, marginTop: 72 }}>
        <Lesson delay="0.45s" title="API first">
          Write down the request and response shapes before anyone starts on either side.
        </Lesson>
        <Lesson delay="0.6s" title="E2E tests early">
          Our Playwright tests came in the last week. One test in week 1 would have caught bugs sooner.
        </Lesson>
      </div>
    </div>
  </Stage>
);

const Closing: Page = () => (
  <Stage tone="black">
    <Center>
      <h1 className="bb-rise" style={{ ...headline, fontSize: "var(--osd-size-hero)", animationDelay: "0.15s" }}>
        Thank you<span style={{ color: gold }}>.</span>
      </h1>
      <p
        className="bb-rise"
        style={{ ...support, fontSize: 56, marginTop: 48, color: tones.black.accent, animationDelay: "0.4s" }}
      >
        bruin-bites.onrender.com
      </p>
      <Support delay="0.6s">Questions?</Support>
    </Center>
  </Stage>
);

export const notes: (string | undefined)[] = [
  `Speaker: Dheeraj · ~20s

Hey everyone! We're Bruin Bites. We built an app that helps UCLA students figure out what’s actually worth eating at the dining halls. Our team consists of Abhinav, Dheeraj, Isaac, Sampath, and Ved.`,
  `Speaker: Dheeraj · ~30s

So, with four dining halls and menus that are constantly changing, it's pretty hard to know what's actually good. And with traditional star ratings, everything somehow ends up being a four out of five.

We wanted to build something better. With Bruin Bites, you can explore menus across all four dining halls, search for dishes, and filter based on your dietary preferences.

I'll pass it over to Ved to show how our ranking system works.`,
  `Speaker: Ved · ~50s

Instead of giving a dish a star rating, you tell us whether you liked it, and then we ask you to compare it with dishes you've already tried.

As you can see here, after just a couple of comparisons, we find where the dish belongs in your rankings. You can also earn badges along the way.

Under the hood, we're using binary search. Each comparison cuts the number of possible positions in half.

We also only store the positions of dishes and calculate their scores out of 10 when needed. That way, moving a dish doesn't require us to recalculate and store everyone's scores.`,
  `Speaker: Abhinav · ~40s

Now, what if you just want to know what's good at a particular dining hall?

Here, we're opening De Neve and looking at its top dishes for the week.

We average everyone's rankings from the past seven days. We also require at least three rankings before a dish appears, so the leaderboard isn't based on just one person's opinion.`,
  `Speaker: Isaac · ~40s

We also wanted to make the experience a little more social.

You can search for your friends, follow them, and see what they've been eating and ranking through the Friends Feed.

For privacy, your rankings are only visible to you and your followers.

We also built photo uploads, custom dish submissions, a Want to Try list, and a badge system. We'd be happy to show more of those during the Q&A.

Now, Sampath will talk about what we learned throughout the project.`,
  `Speaker: Sampath · ~40s

There were a few things that worked really well for us.

Starting in week three, we had CI automatically running our lint checks, tests, and builds on every pull request. Merging to main also automatically deployed our app to Render.

Code reviews helped us catch some real bugs, including a session issue during login and duplicate ranking positions.

We also split our features into frontend and backend issues, which allowed all five of us to work in parallel.`,
  `Speaker: Ved · ~40s

That frontend and backend split also came with some challenges.

For example, our comparison screen was merged on November 6, but the actual ranking API wasn't merged until November 25. So, for 19 days, the frontend was running entirely on mock data.

We also fell behind on code reviews, which led to six PRs being merged on one day and twelve on another.

Because of that, end-to-end testing happened much later than we would've liked.`,
  `Speaker: Abhinav · ~40s

If we were starting over, we'd do two things differently.

First, we'd agree on the API contract before starting frontend or backend development, so both sides know exactly what to expect.

Second, we'd introduce end-to-end testing in week one rather than towards the end of the project.

Both would've helped us catch integration issues much earlier and made the last few weeks a lot smoother.`,
  `Speaker: Dheeraj · ~10s

And that's Bruin Bites! You can try it out at bruin-bites.onrender.com.

Thanks for listening! We're happy to take any questions.`,
];

export const meta: SlideMeta = {
  title: "Bruin Bites",
  createdAt: "2026-11-27T00:36:46.435Z",
};

export default [
  Cover,
  Problem,
  Ranking,
  TopDishes,
  Friends,
  WentWell,
  WentWrong,
  Differently,
  Closing,
] satisfies Page[];
