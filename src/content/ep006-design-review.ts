/**
 * EP006 — Inside the Design Review, challenge 01: Live Order Tracking at Scale.
 *
 * The scenario, numbers, requirements, decisions, options, trade-offs, recommended roads,
 * discussion prompts, architecture and takeaways are the hosts' "Week 01" challenge material,
 * kept verbatim. Each decision and each discussion prompt is a live audience poll; the answer
 * options of the discussion polls are the hosts' editorial choices for the conversation, not
 * correct answers. Slides (`ep006-slides.ts`), polls (`polls/ep006.ts`) and the slide drawings
 * (`ep006-presentation.ts`) all read from this module.
 */

export interface DesignOption {
  id: "a" | "b" | "c";
  name: string;
  summary: string;
  pros: string[];
  cons: string[];
}

export interface DiscussionPoll {
  id: string;
  title: string;
  question: string;
  options: string[];
  multiSelect?: boolean;
  /** Optional context shown above the question on the slide. */
  context?: string;
}

export interface DesignDecision {
  key: "ingest" | "store" | "deliver" | "fanout" | "scale";
  label: string;
  question: string;
  context: string;
  rec: DesignOption["id"];
  recTitle: string;
  rationale: string;
  revisit: string;
  options: DesignOption[];
  discuss: DiscussionPoll[];
}

export const LETTERS = ["A", "B", "C", "D", "E", "F"] as const;
export const optionLabel = (index: number, label: string) => `${LETTERS[index]} — ${label}`;
export const voteUrl = (pollId: string) =>
  `https://codeshift-podcast.lovable.app/vote/ep006/${pollId}`;

export const CHALLENGE = {
  title: "Live Order Tracking at Scale",
  scenario:
    "Customers want to watch their courier move on a map in real time, from pickup to their door. Every driver's phone reports its GPS position every few seconds, and every customer with an open order is watching.",
  goal: "Design the path a location ping takes from a driver's phone to a customer's map, and keep enough history to settle disputes later.",
  warmup:
    "Before picking anything: which single part of this problem will break first at peak, and why?",
  numbers: [
    { value: "20,000", label: "active drivers at peak" },
    { value: "every 4 s", label: "GPS ping per driver → ~5,000 writes/sec" },
    { value: "150,000", label: "customers watching a map at once" },
    { value: "< 2 s", label: "from ping to the customer's map" },
    { value: "90 days", label: "of route history for disputes" },
  ],
  functional: [
    "Accept location pings from the driver app",
    "Show the customer their courier's live position",
    "Store the full route of each order",
    "Ops can see all drivers in a city on one map",
  ],
  nonFunctional: [
    "Drivers are on patchy 3G/4G — connections drop constantly",
    "Losing one ping is fine; losing a driver for a minute is not",
    "Deploys must not freeze every customer's map",
    "Keep battery and data use low on the driver's phone",
  ],
  outOfScope: ["Route optimisation and dispatch", "ETA prediction", "Payments"],
} as const;

export const WARMUP_POLL: DiscussionPoll = {
  id: "warm-up",
  title: "Warm-up: What Breaks First at Peak?",
  question: CHALLENGE.warmup,
  options: [
    "Ingestion: ~5,000 pings a second",
    "Storage: ~430 million points a day",
    "Delivery: 150,000 open maps",
    "Fan-out: each ping to the right customer",
    "Reconnects: patchy networks and deploys",
  ],
};

export const DECISIONS: DesignDecision[] = [
  {
    key: "ingest",
    label: "Ingest",
    question: "How do driver phones send their location?",
    context:
      "About 5,000 pings a second arrive from phones that lose signal in tunnels, lifts and basements. Whatever we choose has to survive reconnects gracefully.",
    rec: "a",
    recTitle: "A — HTTPS POST, with client-side buffering",
    rationale:
      "5,000 requests a second is modest for a stateless HTTP tier behind a load balancer, and it reuses the auth, logging and deploy tooling we already trust. The phone buffers pings while offline and sends the backlog in one request when it reconnects, so tunnels cost us nothing but a short gap.",
    revisit:
      "battery or data complaints from drivers appear, or ping frequency needs to go below ~2 s — then move to MQTT.",
    options: [
      {
        id: "a",
        name: "HTTPS POST per ping",
        summary: "The app sends each location as a normal REST request to an ingestion API.",
        pros: [
          "Simplest to build, test and debug",
          "Stateless — any server can take any request",
          "Reuses existing auth, rate limiting and monitoring",
        ],
        cons: [
          "TLS and header overhead on every ping",
          "More battery and data use than a long-lived connection",
          "Server can't push anything back to the driver",
        ],
      },
      {
        id: "b",
        name: "Persistent WebSocket",
        summary: "Each driver app keeps one open socket and streams pings over it.",
        pros: [
          "Tiny per-message overhead",
          "Server can push to the driver (new jobs, alerts)",
          "Lowest latency per ping",
        ],
        cons: [
          "Mobile OSes kill background sockets",
          "Reconnect storms after a network blip or deploy",
          "Stateful connections complicate load balancing",
        ],
      },
      {
        id: "c",
        name: "MQTT via a managed broker",
        summary: "Drivers publish to an MQTT broker built for unreliable mobile networks.",
        pros: [
          "Designed for flaky networks: keep-alive, QoS, small packets",
          "Best battery and data profile",
          "Broker handles the connection load",
        ],
        cons: [
          "New infrastructure and a new skill set for the team",
          "Auth integration with our identity system is extra work",
          "One more critical system to run and monitor",
        ],
      },
    ],
    discuss: [
      {
        id: "ingest-tunnel",
        title: "Ingest: The 90-Second Tunnel",
        question: "What happens to pings while the driver is in a tunnel for 90 seconds?",
        options: [
          "They're lost; the marker jumps when signal returns",
          "The phone buffers them and sends the backlog on reconnect",
          "The phone retries each ping until it gets through",
          "The server guesses the route from the last point",
        ],
      },
      {
        id: "ingest-out-of-order",
        title: "Ingest: Out-of-Order Pings",
        context: "Pings can arrive out of order. How do we detect and handle that?",
        question:
          "Back from a tunnel, the current position arrives first, then 3 older ones. What does the customer's map show?",
        options: [
          "Whatever arrived last",
          "The newest by phone timestamp; older points skip the map",
          "Replay all four points in time order",
          "Freeze the marker until the backlog is in",
        ],
      },
      {
        id: "ingest-history",
        title: "Ingest: What Do We Keep?",
        context: "Same trip: one current position, then 3 older ones from the tunnel.",
        question: "A month later the trip is disputed. Which of those points do you keep?",
        options: [
          "Only the points the customer saw",
          "All of them, ordered by phone timestamp",
          "All of them, in arrival order",
          "None from the gap; the phone was offline",
        ],
      },
      {
        id: "ingest-revisit",
        title: "Ingest: When Would You Revisit?",
        question: "At what number of drivers would you revisit this choice?",
        options: [
          "50,000 drivers",
          "200,000 drivers",
          "1,000,000 drivers",
          "Not a driver count: battery, data or faster pings",
        ],
      },
    ],
  },
  {
    key: "store",
    label: "Store",
    question: "Where does the latest position live, and where does history go?",
    context:
      "Reads want the newest point per driver, instantly. Disputes want every point for 90 days. That's ~430 million points a day at peak rate.",
    rec: "c",
    recTitle: "C — Redis for latest, history appended asynchronously",
    rationale:
      "The two access patterns are completely different: 'where is driver 812 right now' is a key lookup on a tiny, constantly overwritten dataset, while history is an append-only stream queried by order and time. Splitting them lets each store do one job well and keeps 5,000 writes a second off the orders database.",
    revisit:
      "history queries become analytics-heavy — consider a columnar store or data lake instead of a time-series table.",
    options: [
      {
        id: "a",
        name: "Every ping in the main SQL database",
        summary: "Insert each ping into a locations table next to orders and drivers.",
        pros: [
          "One store the whole team already knows",
          "Transactions and joins with orders for free",
          "No new infrastructure",
        ],
        cons: [
          "5,000 inserts a second on the database that serves checkout",
          "Table and indexes grow by hundreds of millions of rows a day",
          "'Latest position' becomes an expensive query",
        ],
      },
      {
        id: "b",
        name: "Redis only — latest position per driver",
        summary: "Overwrite one key per driver; use GEO commands for nearby searches.",
        pros: [
          "Sub-millisecond reads and writes",
          "Size stays bounded (~20k keys)",
          "Built-in geo queries for the ops map",
        ],
        cons: [
          "No history — fails the 90-day requirement",
          "Durability depends on persistence settings",
          "Memory is the limit if we add more data per driver",
        ],
      },
      {
        id: "c",
        name: "Redis for latest + async history store",
        summary:
          "Hot path writes Redis; a background writer batches pings into a time-series store.",
        pros: [
          "Hot path stays fast and isolated",
          "History stored cheaply and queried by time range",
          "Each store does one job",
        ],
        cons: [
          "Two stores to operate",
          "History lags a few seconds behind live",
          "Needs a pipeline between them that can fail",
        ],
      },
    ],
    discuss: [
      {
        id: "store-redis-restart",
        title: "Store: Redis Restarts",
        question: "Redis restarts. What do customers see, and how fast do we recover?",
        options: [
          "Frozen maps until Redis is fully back",
          "A short gap; the next ping refills each driver",
          "Positions served from the history store meanwhile",
          "It depends on our Redis persistence settings",
        ],
      },
      {
        id: "store-downsample",
        title: "Store: 90 Days of Every Ping?",
        question: "Do we need every ping for 90 days, or can we downsample after 7?",
        options: [
          "Keep every ping for 90 days",
          "Full detail for 7 days, then downsample",
          "Full detail only for disputed orders",
          "Ask the disputes team what they really need",
        ],
      },
      {
        id: "store-nearby",
        title: "Store: All Drivers Within 2 km",
        question: "Ops wants 'all drivers within 2 km'. Which option handles that best?",
        options: [
          "Every ping in the main SQL database",
          "Redis only — latest position per driver",
          "Redis for latest + async history store",
        ],
      },
    ],
  },
  {
    key: "deliver",
    label: "Deliver",
    question: "How do customers receive position updates?",
    context:
      "150,000 customers have a map open. Each one only cares about one driver. Updates should land within 2 seconds.",
    rec: "c",
    recTitle: "C — WebSockets with a group per order",
    rationale:
      "Polling turns 150,000 viewers into ~60,000 mostly-useless requests a second. A push connection sends data only when the driver actually moves, and a 'group per order' maps directly onto who should receive what. Mature libraries handle reconnects and fallbacks for us.",
    revisit:
      "clients are web-only and never need to send data back — SSE is simpler and good enough.",
    options: [
      {
        id: "a",
        name: "Client polling every 2–3 s",
        summary: "The map asks 'where is my driver?' on a timer.",
        pros: [
          "Trivial to build, works everywhere",
          "Stateless and cache-friendly",
          "Easy to rate-limit",
        ],
        cons: [
          "~60,000 requests a second, mostly unchanged answers",
          "Latency is up to one full poll interval",
          "Wastes customer battery and data",
        ],
      },
      {
        id: "b",
        name: "Server-Sent Events",
        summary: "A one-way HTTP stream from server to browser.",
        pros: [
          "Plain HTTP — friendly to proxies and load balancers",
          "Browsers reconnect automatically",
          "Simpler than WebSockets",
        ],
        cons: [
          "One-way only",
          "Native mobile apps need a library",
          "Per-domain connection limits on HTTP/1.1",
        ],
      },
      {
        id: "c",
        name: "WebSockets (SignalR, Socket.IO…)",
        summary: "A long-lived two-way connection; customers join a group per order.",
        pros: [
          "Push only when something changes",
          "Groups per order map naturally to the problem",
          "Same channel can carry chat and status later",
        ],
        cons: [
          "Stateful — scaling out needs a backplane",
          "Deploys must drain connections carefully",
          "Harder to debug than plain requests",
        ],
      },
    ],
    discuss: [
      {
        id: "deliver-capacity",
        title: "Deliver: Connections per Node",
        question: "How many open connections can one node hold? How would you find out?",
        multiSelect: true,
        options: [
          "Trust the framework's published numbers",
          "Load-test one node until the 2-second goal breaks",
          "Estimate memory per connection, then divide",
          "Ship small and watch production metrics",
        ],
      },
      {
        id: "deliver-reconnect",
        title: "Deliver: During a Reconnect",
        question: "What does the customer see during a reconnect?",
        options: [
          "A frozen marker, no explanation",
          "The last position with a 'reconnecting' hint",
          "A spinner over the map",
          "The marker keeps moving on an estimate",
        ],
      },
      {
        id: "deliver-chat",
        title: "Deliver: Chat on the Same Connection?",
        question: "Could the same connection carry chat with the courier later?",
        options: [
          "Yes: same socket, same order group",
          "Yes, but as a separate channel on that socket",
          "No: chat runs as its own service",
        ],
      },
    ],
  },
  {
    key: "fanout",
    label: "Fan-out",
    question: "How does a ping get from ingestion to the right customer?",
    context:
      "A ping lands on ingestion node 3. The customer watching that driver is connected to push node 7. Something has to connect them.",
    rec: "b",
    recTitle: "B — Redis Pub/Sub, one channel per order",
    rationale:
      "Losing a live ping is harmless — the next one arrives in 4 seconds. That means we don't need durability on this path, and Pub/Sub on the Redis we already run gives us decoupled, low-latency fan-out for almost no extra cost. Durable events (delivered, cancelled) take a different, durable path.",
    revisit:
      "several consumers need the same stream (history, analytics, fraud) or need replay — introduce Kafka as the backbone.",
    options: [
      {
        id: "a",
        name: "Ingestion calls push servers directly",
        summary: "Ingestion looks up which push node holds the customer and calls it.",
        pros: [
          "Fewest hops, lowest latency",
          "No extra infrastructure",
          "Easy to trace one request end to end",
        ],
        cons: [
          "Tight coupling between the two tiers",
          "Needs a live registry of who is connected where",
          "A slow push node slows ingestion down",
        ],
      },
      {
        id: "b",
        name: "Redis Pub/Sub, channel per order",
        summary:
          "Ingestion publishes to order:{id}; whichever push node has that customer subscribes.",
        pros: [
          "Fully decoupled tiers",
          "Very low latency, fire-and-forget",
          "Reuses the Redis we already run",
        ],
        cons: [
          "No persistence — missed messages are gone",
          "No replay for new consumers",
          "Redis becomes more critical",
        ],
      },
      {
        id: "c",
        name: "Kafka topic partitioned by driver",
        summary: "Every ping goes into a durable log; push, history and analytics all consume it.",
        pros: [
          "Durable and replayable",
          "One stream feeds history, analytics and push",
          "Ordering guaranteed per driver",
        ],
        cons: [
          "Heavy to operate for a small team",
          "Adds latency compared with Pub/Sub",
          "Overkill if live push is the only consumer",
        ],
      },
    ],
    discuss: [
      {
        id: "fanout-loss",
        title: "Fan-out: What Can We Lose?",
        question: "Is losing one ping a problem? What about losing an 'order delivered' event?",
        options: [
          "Both are fine to lose",
          "Losing a ping is fine; losing 'delivered' is not",
          "Neither may ever be lost",
          "A lost ping is worse: customers see it",
        ],
      },
      {
        id: "fanout-routing",
        title: "Fan-out: Who Holds Which Customer?",
        question: "How does ingestion know nothing about which push node holds which customer?",
        options: [
          "A connection registry that ingestion queries",
          "Publish to order:{id}; the right node subscribes",
          "Broadcast every ping to every push node",
          "Sticky routing by order ID at the load balancer",
        ],
      },
      {
        id: "fanout-outage",
        title: "Fan-out: Pub/Sub Down for 30 Seconds",
        question: "What breaks if Redis Pub/Sub is down for 30 seconds?",
        options: [
          "Live maps freeze; history keeps recording",
          "Ingestion fails, so every ping is lost",
          "Nothing customers would notice",
          "Delivered and cancelled events are lost too",
        ],
      },
    ],
  },
  {
    key: "scale",
    label: "Scale",
    question: "How do we scale out and survive failures?",
    context:
      "Traffic doubles at lunch and dinner. Nodes die. We deploy several times a week. The map should keep working through all of it.",
    rec: "b",
    recTitle: "B — Stateless nodes behind a load balancer, plus a backplane",
    rationale:
      "Ingestion is stateless already, and with Pub/Sub as the backplane, push nodes are interchangeable too. Adding capacity is adding nodes; losing a node means its customers reconnect elsewhere. The work is in the edges: connection draining on deploy and reconnects with random jitter so 30,000 clients don't return in the same second.",
    revisit:
      "we expand to several countries or a regional outage becomes unacceptable — move to a cell-per-region design.",
    options: [
      {
        id: "a",
        name: "Scale up one big server",
        summary: "Buy a bigger machine for ingestion and push and keep it simple.",
        pros: [
          "No distributed-systems problems",
          "Cheapest to operate at first",
          "Easiest to reason about",
        ],
        cons: [
          "Single point of failure",
          "Hard ceiling on growth",
          "Every deploy drops every connection",
        ],
      },
      {
        id: "b",
        name: "Stateless nodes + load balancer + backplane",
        summary: "Many small ingestion and push nodes; Redis connects them.",
        pros: [
          "Scale by adding nodes",
          "Rolling deploys, node loss is survivable",
          "Matches the Pub/Sub decision",
        ],
        cons: [
          "Backplane is now critical",
          "Needs connection draining and reconnect jitter",
          "More moving parts to monitor",
        ],
      },
      {
        id: "c",
        name: "Cell per city or region",
        summary: "Each region gets its own full copy of the stack.",
        pros: [
          "A failure only hits one region",
          "Data stays close to users",
          "Scales to many countries",
        ],
        cons: [
          "Much more operational work",
          "Cross-region edge cases (drivers crossing borders)",
          "Premature at today's scale",
        ],
      },
    ],
    discuss: [
      {
        id: "scale-node-loss",
        title: "Scale: A Push Node Dies",
        question: "A push node with 30,000 connections dies. What happens in the next 10 seconds?",
        options: [
          "30,000 maps stay frozen until it returns",
          "All clients reconnect at once and overload the rest",
          "Clients reconnect with random jitter, spread out",
          "The load balancer moves the connections for us",
        ],
      },
      {
        id: "scale-deploy",
        title: "Scale: Deploy Without Freezing Maps",
        question: "How do we deploy without freezing every map at once?",
        options: [
          "Deploy at night when traffic is low",
          "Rolling deploy, draining connections node by node",
          "Blue/green: switch all traffic at once",
          "Just deploy; clients reconnect on their own",
        ],
      },
      {
        id: "scale-spof",
        title: "Scale: The Last Single Point of Failure",
        question: "Which single component would still take the whole system down?",
        options: [
          "The load balancer",
          "Redis: latest positions and Pub/Sub",
          "The time-series history store",
          "The ingestion API",
          "None: every part is redundant",
        ],
      },
    ],
  },
];

export const VERDICT_NOTE =
  "Differing is not failing — if the team's road holds up, write down the condition that makes it the better call.";

export const VERDICT_POLLS: DiscussionPoll[] = [
  {
    id: "verdict-matches",
    title: "Verdict: Your Road vs. the Recommended Road",
    question: "How many of your five picks matched the recommended road?",
    options: ["0–1 of 5", "2–3 of 5", "4 of 5", "All 5"],
  },
  {
    id: "verdict-challenge",
    title: "Verdict: Which Road Would You Challenge?",
    question: "Which recommended road would your team challenge first?",
    options: [
      "Ingest: HTTPS POST with buffering",
      "Store: Redis + async history",
      "Deliver: WebSockets, group per order",
      "Fan-out: Redis Pub/Sub per order",
      "Scale: stateless nodes + backplane",
      "None: we'd build it as recommended",
    ],
  },
];

export const ARCHITECTURE = [
  {
    name: "Live path",
    nodes: [
      { label: "Driver app", sub: "buffers offline" },
      { label: "Load balancer", sub: "HTTPS" },
      { label: "Ingestion API", sub: "stateless" },
      { label: "Redis", sub: "latest + Pub/Sub", key: true },
      { label: "Push nodes", sub: "WebSocket groups" },
      { label: "Customer map", sub: "< 2 s" },
    ],
  },
  {
    name: "History path",
    nodes: [
      { label: "Ingestion API", sub: "same request" },
      { label: "Batch writer", sub: "every 1–5 s" },
      { label: "Time-series store", sub: "90-day retention", key: true },
      { label: "Disputes & ops", sub: "query by order" },
    ],
  },
] as const;

export const TAKEAWAYS = [
  {
    title: "Split by access pattern",
    body: "'Latest' and 'history' look like one dataset but behave like two. Store them separately.",
  },
  {
    title: "Know what you can lose",
    body: "A live ping is disposable; a delivery event is not. That decides whether a path needs durability.",
  },
  {
    title: "Boring first, measured later",
    body: "Plain HTTPS handles 5k req/s. Move to MQTT or Kafka when a number says so, not before.",
  },
  {
    title: "Design the reconnect",
    body: "At this scale, failure is normal. Draining, jitter and offline buffers are part of the design.",
  },
];
