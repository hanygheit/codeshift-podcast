import type { Episode } from "./types";

export const EP006: Episode = {
  id: "ep006",
  number: 6,
  slug: "ep006",
  title: "Inside the Design Review: How Would You Build Live Order Tracking?",
  shortTitle: "Live Order Tracking",
  scheduledDate: "2026-12-05",
  durationMinutes: 90,
  youtubeVideoId: "e8a-nKB8UcQ",
  youtubeUrl: "https://youtube.com/live/e8a-nKB8UcQ",
  thumbnail: "https://i.ytimg.com/vi/e8a-nKB8UcQ/maxresdefault.jpg",
  description:
    "The first live Design Review: let 150,000 customers follow 20,000 couriers on a map, each ping arriving in under two seconds. Five decisions — ingest, store, deliver, fan-out and scale — each with three roads, their trade-offs, your vote and the recommended road.",
  summary:
    "Design the path a courier's location takes from the phone to the customer's map, and decide what to keep when you need to review the trip a month later.",
  overview: [
    "Inside the Design Review: Live Order Tracking",
    "One system design problem, five decisions, and the audience votes on every one.",
  ],
  topics: ["Architecture & System Design", "Engineering Fundamentals"],
  audienceLevels: ["Students", "Juniors", "Seniors", "Tech Leads"],
  tags: [
    "system design",
    "design review",
    "real-time",
    "WebSockets",
    "Redis",
    "Pub/Sub",
    "scalability",
    "trade-offs",
  ],
  takeaways: [
    "Split by access pattern: latest and history are two datasets.",
    "Know what you can lose before you pay for durability.",
    "Boring first; move to MQTT or Kafka when a number says so.",
    "Design the reconnect: draining, jitter and offline buffers.",
    "Write down the condition that would change each decision.",
  ],
  actionItems: [
    "List the access patterns before you choose a store.",
    "Mark which events are disposable and which must be durable.",
    "Estimate requests per second before you pick a protocol.",
    "Plan connection draining and reconnect jitter for deploys.",
    "Write a 'revisit when' line for every design decision.",
  ],
  resourceIds: [],
  slides: [],
  presentationLabel: "Presentation & Resources",
  presentationCover: {
    subtitle: "Inside the Design Review · Challenge 01\nFive decisions. You vote on each one.",
    question: "20,000 couriers. 150,000 maps. Under 2 seconds.",
    stages: [
      { title: "The brief", role: "Scenario, numbers, scope" },
      { title: "Five decisions", role: "Three roads, your vote" },
      { title: "The verdict", role: "Your picks vs. ours" },
      { title: "Architecture", role: "What we would build" },
    ],
  },
  resourceSlideTitles: ["System Design Building Blocks", "Scale & Resilience References"],
  brief: {
    summaryHeadline: "Every road has a trade-off; name it before you pick it.",
    summary: [
      "EP004 followed an e-commerce order as the system grew, and EP005 asked whether that code is secure. EP006 opens Inside the Design Review, a series where the audience makes the design decisions.",
      "The first challenge: live order tracking for 20,000 couriers and 150,000 watching customers, with pings every 4 seconds and under 2 seconds to the map.",
    ],
    lessons: [
      {
        title: "Start from numbers, not tools",
        body: "Turn drivers, ping rate, viewers and latency into writes, requests and storage per day.",
      },
      {
        title: "Five decisions, three roads each",
        body: "Ingest, store, deliver, fan-out and scale: compare each road's pros and cons, then vote.",
      },
      {
        title: "Out of order, out of signal",
        body: "What the map shows when a tunnel backlog arrives late, and what history must keep.",
      },
      {
        title: "Know when to revisit",
        body: "Every recommended road comes with the condition that would change it.",
      },
    ],
    actions: [
      {
        role: "Students & Juniors",
        items: [
          "Turn the brief into numbers: writes, requests and rows a day.",
          "For each decision, list one pro and one con per road.",
          "Explain why a lost ping is harmless and a lost event is not.",
        ],
      },
      {
        role: "Seniors & Tech Leads",
        items: [
          "Split hot 'latest' data from history in your own system.",
          "Plan connection draining and reconnect jitter for deploys.",
          "Write a 'revisit when' line next to each design decision.",
        ],
      },
    ],
    finalMessage:
      "Every design is a set of trade-offs. Start with the boring road, know what you can afford to lose, and write down the number that would make you change your mind.",
    watchLabel: "Watch Live / Replay",
    resourceGroups: [
      {
        label: "System Design Building Blocks",
        items: [
          {
            title: "The WebSocket API",
            provider: "MDN Web Docs · Real-time delivery",
            url: "https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API",
            access: "Free",
          },
          {
            title: "Using Server-Sent Events",
            provider: "MDN Web Docs · One-way streams",
            url: "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events",
            access: "Free",
          },
          {
            title: "MQTT",
            provider: "mqtt.org · Messaging for unreliable networks",
            url: "https://mqtt.org/",
            access: "Free",
          },
          {
            title: "Redis Pub/Sub",
            provider: "Redis Docs · Fan-out",
            url: "https://redis.io/docs/latest/develop/pubsub/",
            access: "Free",
          },
          {
            title: "Redis Geospatial",
            provider: "Redis Docs · Nearby searches",
            url: "https://redis.io/docs/latest/develop/data-types/geospatial/",
            access: "Free",
          },
          {
            title: "Introduction to Kafka",
            provider: "Apache Kafka · Durable event streams",
            url: "https://kafka.apache.org/intro/",
            access: "Free",
          },
        ],
      },
      {
        label: "Architecture References: Scale & Resilience",
        items: [
          {
            title: "SignalR Redis Backplane",
            provider: "Microsoft Learn · Scale-out",
            url: "https://learn.microsoft.com/en-us/aspnet/core/signalr/redis-backplane",
            access: "Free",
          },
          {
            title: "Socket.IO Redis Adapter",
            provider: "Socket.IO Docs · Scale-out",
            url: "https://socket.io/docs/v4/redis-adapter/",
            access: "Free",
          },
          {
            title: "Redis Persistence",
            provider: "Redis Docs · Durability options",
            url: "https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/",
            access: "Free",
          },
          {
            title: "Timeouts, Retries & Jitter",
            provider: "AWS Builders' Library · Reconnects",
            url: "https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter",
            access: "Free",
          },
          {
            title: "Cell-Based Architecture",
            provider: "AWS Well-Architected · Whitepaper",
            url: "https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/reducing-scope-of-impact-with-cell-based-architecture.html",
            access: "Free",
          },
        ],
      },
    ],
  },
};
