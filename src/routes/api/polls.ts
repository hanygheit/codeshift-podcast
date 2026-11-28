import { createHmac, createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { createFileRoute } from "@tanstack/react-router";
import type { Json, Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";
import type { EpisodePollReply, EpisodePollStore } from "@/lib/episode-poll-store.server";
import { clientNetworkHash } from "@/lib/poll-network";
import { calculatePollResults } from "@/lib/poll-results";
import {
  getHostPin,
  HOST_PIN_NOT_CONFIGURED,
  hostPinMatches,
  hostSessionAuthorized,
  hostSessionCookie,
  clearHostSessionCookie,
  hostClientHash,
  HostSessionConnectionError,
} from "@/lib/host-pin.server";

type Poll = Tables<"polls">;
type PollOption = { id: string; label: string; description: string };
type Result = { optionId: string; count: number; percent: number };
type Operation =
  | "vote"
  | "create"
  | "update"
  | "open"
  | "close"
  | "open-window"
  | "close-window"
  | "extend-window"
  | "reset-window"
  | "reveal"
  | "hide"
  | "duplicate"
  | "admin-login"
  | "admin-logout";

class PollInputError extends Error {}

const COOKIE_NAME = "codeshift_poll_voter";
const cookieAge = 60 * 60 * 24 * 365;
const VOTING_CLOSED = "Voting closed. Watch the screen 👀";

function json(data: unknown, status = 200, headers?: HeadersInit): Response {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Cache-Control", "no-store");
  return Response.json(data, { status, headers: responseHeaders });
}

function failure(message: string, status = 400, headers?: HeadersInit) {
  return json({ error: message }, status, headers);
}

function slugIsValid(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function parseOptions(value: unknown): PollOption[] | null {
  if (!Array.isArray(value) || value.length < 2 || value.length > 6) return null;
  const options: PollOption[] = [];
  for (const item of value) {
    if (
      !item ||
      typeof item !== "object" ||
      !("id" in item) ||
      !("label" in item) ||
      !("description" in item) ||
      typeof item.id !== "string" ||
      !/^[a-z0-9-]{1,32}$/.test(item.id) ||
      typeof item.label !== "string" ||
      !item.label.trim() ||
      item.label.length > 100 ||
      typeof item.description !== "string" ||
      item.description.length > 260
    )
      return null;
    options.push({ id: item.id, label: item.label.trim(), description: item.description.trim() });
  }
  return new Set(options.map((option) => option.id)).size === options.length ? options : null;
}

function jsonOptions(options: PollOption[]): Json {
  return options.map((option) => ({
    id: option.id,
    label: option.label,
    description: option.description,
  }));
}

function parseChoiceIds(
  value: unknown,
  options: PollOption[],
  allowEmpty = false,
): string[] | null {
  if (
    !Array.isArray(value) ||
    (!allowEmpty && value.length === 0) ||
    !value.every((id) => typeof id === "string" && options.some((option) => option.id === id)) ||
    new Set(value).size !== value.length
  )
    return null;
  return value;
}

function pollSettings(input: Record<string, unknown>, options: PollOption[], source?: Poll) {
  const windowMinutes = input["windowMinutes"] ?? source?.window_minutes ?? 15;
  if (
    typeof windowMinutes !== "number" ||
    !Number.isInteger(windowMinutes) ||
    windowMinutes < 1 ||
    windowMinutes > 120 ||
    input["windowMinutes"] === null
  )
    throw new PollInputError("Voting window must be a whole number between 1 and 120 minutes.");
  const allowMultiple =
    input["allowMultiple"] === undefined
      ? (source?.allow_multiple ?? false)
      : input["allowMultiple"];
  const correctOptionIds = parseChoiceIds(
    input["correctOptionIds"] === undefined
      ? (source?.correct_option_ids ?? [])
      : input["correctOptionIds"],
    options,
    true,
  );
  if (typeof allowMultiple !== "boolean" || !correctOptionIds)
    throw new PollInputError(
      "Provide a boolean selection mode and unique valid correct choice IDs.",
    );
  return {
    allow_multiple: allowMultiple,
    correct_option_ids: correctOptionIds,
    window_minutes: windowMinutes,
  };
}

function getVoterSecret(): string {
  const secret = process.env["POLL_VOTE_SECRET"];
  if (secret && secret.length >= 32) return secret;
  const serverKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!serverKey)
    throw new Error("Live polls need the deployment's server-side Supabase connection.");
  return createHash("sha256").update(`codeshift-live-voter:${serverKey}`).digest("hex");
}

function issueVoterCookie(request: Request): { value: string; cookie?: string } {
  const secret = getVoterSecret();
  const existing = request.headers
    .get("cookie")
    ?.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`))?.[1];
  if (existing) {
    const [id, signature] = existing.split(".");
    if (id && signature) {
      const expected = createHmac("sha256", secret).update(id).digest("hex");
      const actual = Buffer.from(signature, "hex");
      const expectedBytes = Buffer.from(expected, "hex");
      if (actual.length === expectedBytes.length && timingSafeEqual(actual, expectedBytes))
        return { value: id };
    }
  }

  const id = randomUUID();
  const signature = createHmac("sha256", secret).update(id).digest("hex");
  const secure = process.env["NODE_ENV"] === "production" ? "; Secure" : "";
  return {
    value: id,
    cookie: `${COOKIE_NAME}=${id}.${signature}; Path=/; Max-Age=${cookieAge}; HttpOnly; SameSite=Lax${secure}`,
  };
}

function hostFailure(request: Request): Response | null {
  const pin = getHostPin();
  if (!pin) return failure(HOST_PIN_NOT_CONFIGURED, 503);
  return hostSessionAuthorized(request, pin)
    ? null
    : failure("Host authorization is required.", 401);
}

let pollsClientModule: Promise<typeof import("@/integrations/supabase/client.server")> | undefined;

async function getPollsClient() {
  pollsClientModule ??= import("@/integrations/supabase/client.server");
  const { supabaseAdmin } = await pollsClientModule;
  return supabaseAdmin;
}

async function authenticatePin(request: Request, supplied: unknown) {
  const pin = getHostPin();
  if (!pin) return { response: failure(HOST_PIN_NOT_CONFIGURED, 503) };
  const correct = hostPinMatches(supplied, pin);
  const db = await getPollsClient();
  const { data, error } = await db.rpc("poll_host_login_attempt", {
    p_ip_hash: hostClientHash(request, getVoterSecret()),
    p_correct: correct,
  });
  if (error) throw error;
  if (data !== true)
    return { response: failure("Too many PIN attempts. Try again in 10 minutes.", 429) };
  if (!correct) return { response: failure("Wrong PIN", 401) };
  return { cookie: hostSessionCookie(pin) };
}

async function databaseClock(): Promise<string> {
  const db = await getPollsClient();
  const { data, error } = await db.rpc("poll_window_clock");
  if (error) throw error;
  if (typeof data !== "string") throw new Error("The poll database clock is unavailable.");
  return data;
}

function votingClosedError(error: unknown): boolean {
  return (
    !!error &&
    typeof error === "object" &&
    "message" in error &&
    ["poll_voting_closed", "poll_multiple_closed"].includes(String(error.message))
  );
}

async function managementView(poll: Poll, serverNow: string) {
  return {
    ...(await pollView(poll, true)),
    serverNow,
  };
}

async function countVotes(pollId: string): Promise<{ results: Result[]; total: number }> {
  const db = await getPollsClient();
  const { data, error } = await db.rpc("poll_result_counts", { p_poll_id: pollId });
  if (error) throw error;
  return calculatePollResults(
    (data ?? []).map((row) => ({ optionId: row.option_id, count: row.vote_count })),
  );
}

async function pollView(poll: Poll, host: boolean, participantHash?: string) {
  const options = parseOptions(poll.options);
  if (!options) throw new Error("Poll options are invalid.");
  let results: Result[];
  let total: number;
  let exactCorrectPercent: number | undefined;
  if (poll.allow_multiple) {
    const db = await getPollsClient();
    const { data, error } = await db.rpc("poll_multiple_results", { p_poll_id: poll.id });
    if (error) throw error;
    const counts = data ?? [];
    total = counts[0]?.voter_count ?? 0;
    results = calculatePollResults(
      counts.map((row) => ({ optionId: row.option_id, count: row.vote_count })),
      total,
    ).results;
    if (host || poll.results_revealed)
      exactCorrectPercent = total
        ? Math.round(((counts[0]?.exact_correct_count ?? 0) / total) * 100)
        : 0;
  } else {
    ({ results, total } = await countVotes(poll.id));
  }
  let myVote: string | null = null;
  let myVotes: string[] | null = null;
  if (participantHash) {
    const db = await getPollsClient();
    const { data, error } = await db
      .from("poll_votes")
      .select("option_id,option_ids")
      .eq("poll_id", poll.id)
      .eq("participant_hash", participantHash)
      .maybeSingle();
    if (error) throw error;
    myVote = data?.option_id ?? null;
    myVotes = data?.option_ids ?? null;
  }
  return {
    poll: {
      id: poll.id,
      slug: poll.slug,
      episodeNumber: poll.episode_number,
      title: poll.title,
      question: poll.question,
      options,
      status: poll.status,
      resultsRevealed: poll.results_revealed,
      allowMultiple: poll.allow_multiple ?? false,
      windowMinutes: poll.window_minutes ?? 15,
      closesAt: poll.closes_at ?? null,
      ...(host || poll.results_revealed ? { correctOptionIds: poll.correct_option_ids ?? [] } : {}),
      updatedAt: poll.updated_at,
    },
    // Always-open episode polls show results to a participant only after they have voted.
    ...(host || poll.results_revealed || (poll.status === "open" && (myVote || myVotes))
      ? { total, results }
      : {}),
    ...(myVote ? { myVote } : {}),
    ...(myVotes ? { myVotes } : {}),
    ...(host ? { hostAuthorized: true } : {}),
    ...(exactCorrectPercent !== undefined ? { exactCorrectPercent } : {}),
  };
}

/**
 * Votes on an always-open episode poll: one final vote per browser (signed cookie issued by the
 * poll GET), capped per network by the `poll_vote_network_limit` trigger, and answered with the
 * real aggregate results so the voter sees them immediately.
 */
async function castOpenVote(
  request: Request,
  poll: Poll,
  voter: ReturnType<typeof issueVoterCookie>,
  optionId: string,
): Promise<Response> {
  if (voter.cookie)
    return failure("Your browser session was not ready. Please cast your vote again.", 403, {
      "Set-Cookie": voter.cookie,
    });
  const secret = getVoterSecret();
  const participantHash = createHmac("sha256", secret).update(voter.value).digest("hex");
  const db = await getPollsClient();
  const { data: existing, error: existingError } = await db
    .from("poll_votes")
    .select("option_id")
    .eq("poll_id", poll.id)
    .eq("participant_hash", participantHash)
    .maybeSingle();
  if (existingError) throw existingError;
  if (!existing) {
    const { error } = await db.from("poll_votes").insert({
      poll_id: poll.id,
      participant_hash: participantHash,
      option_id: optionId,
      network_hash: clientNetworkHash(request, secret),
    });
    if (error && error.code === "P0001" && error.message.includes("poll_network_rate_limited"))
      return failure(
        "Too many votes have come from your network recently. Please try again later.",
        429,
      );
    if (votingClosedError(error)) return failure(VOTING_CLOSED, 409);
    if (error && error.code !== "23505") throw error;
    if (!error) return json({ ...(await pollView(poll, false, participantHash)), voted: true });
  }
  return json({ ...(await pollView(poll, false, participantHash)), alreadyVoted: true });
}

/**
 * Always-open episode polls (e.g. EP004 #architecture-poll) are stored in a private Storage
 * bucket via the deployment's own Supabase connection — no tables, migrations or extra secrets.
 * When that connection is not configured, the page shows its insight-only mode.
 */
async function runEpisodePoll(
  run: (store: EpisodePollStore) => Promise<EpisodePollReply>,
  slug: unknown,
  { readOnly }: { readOnly: boolean },
): Promise<Response> {
  const notReady = () =>
    json({ poll: { slug: typeof slug === "string" ? slug : "", status: "open" }, notReady: true });
  const { supabaseEpisodePollStore } = await import("@/lib/episode-poll-store.server");
  const store = await supabaseEpisodePollStore().catch((error: unknown) => {
    console.error("Episode poll store unavailable", error);
    return null;
  });
  if (!store) return notReady();
  try {
    const reply = await run(store);
    return json(
      reply.body,
      reply.status,
      reply.setCookie ? { "Set-Cookie": reply.setCookie } : undefined,
    );
  } catch (error) {
    console.error("Episode poll request failed", error);
    // Loading the page never shows an error: it falls back to the insight-only mode.
    if (readOnly) return notReady();
    return failure("Voting is temporarily unavailable. Please try again in a moment.", 503);
  }
}

async function runGet(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const admin = ["1", "true"].includes(url.searchParams.get("admin") ?? "");
  const host = admin || ["1", "true"].includes(url.searchParams.get("host") ?? "");
  if (host) {
    const rejected = hostFailure(request);
    if (rejected) return rejected;
  }
  const episodePoll = url.searchParams.get("episodePoll");
  if (episodePoll !== null)
    return runEpisodePoll((store) => store.state(request, episodePoll), episodePoll, {
      readOnly: true,
    });
  const db = await getPollsClient();
  const serverNow = await databaseClock();
  if (admin) {
    const { data, error } = await db
      .from("polls")
      .select("*")
      .order("updated_at", { ascending: false });
    if (error) throw error;
    const polls = await Promise.all((data ?? []).map((poll) => pollView(poll, true)));
    return json({ polls, hostAuthorized: true, serverNow });
  }

  const slug = url.searchParams.get("slug");
  const query = db.from("polls").select("*");
  const { data: foundPoll, error } = slug
    ? await query.eq("slug", slug).maybeSingle()
    : await query.eq("status", "live").maybeSingle();
  if (error) throw error;
  let data = foundPoll;
  if (!data && !slug) {
    const closed = await db
      .from("polls")
      .select("*")
      .eq("status", "closed")
      .not("closes_at", "is", null)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (closed.error) throw closed.error;
    data = closed.data;
  }

  const voter = issueVoterCookie(request);
  if (!data)
    return json(
      { poll: null, serverNow, ...(host ? { hostAuthorized: true } : {}) },
      200,
      voter.cookie ? { "Set-Cookie": voter.cookie } : undefined,
    );

  const participantHash = createHmac("sha256", getVoterSecret()).update(voter.value).digest("hex");
  const view = await pollView(data, host, participantHash);
  return json(
    { ...view, serverNow },
    200,
    voter.cookie ? { "Set-Cookie": voter.cookie } : undefined,
  );
}

function isText(value: unknown, min: number, max: number): value is string {
  return typeof value === "string" && value.trim().length >= min && value.length <= max;
}

async function createPoll(input: Record<string, unknown>, source?: Poll): Promise<Poll> {
  const options = parseOptions(input["options"] ?? source?.options);
  const title = input["title"] ?? (source ? `${source.title} (Copy)` : undefined);
  const question = input["question"] ?? source?.question;
  const slug = input["slug"];
  const episode = input["episodeNumber"] ?? source?.episode_number ?? null;
  if (!isText(title, 1, 160) || !isText(question, 1, 500) || !options)
    throw new PollInputError("Provide a title, question, and 2–6 valid choices.");
  if (!slugIsValid(slug)) throw new PollInputError("Use a lowercase, hyphenated poll URL slug.");
  if (
    episode !== null &&
    (typeof episode !== "number" || !Number.isInteger(episode) || episode < 1 || episode > 999)
  )
    throw new PollInputError("Episode number must be between 1 and 999.");

  const db = await getPollsClient();
  const row: TablesInsert<"polls"> = {
    slug,
    episode_number: episode,
    title: title.trim(),
    question: question.trim(),
    options: jsonOptions(options),
    status: "draft",
    results_revealed: false,
    closes_at: null,
    ...pollSettings(input, options, source),
  };
  const { data, error } = await db.from("polls").insert(row).select("*").single();
  if (error) throw error;
  return data;
}

async function runPost(request: Request): Promise<Response> {
  const requestOrigin = request.headers.get("origin");
  if (!requestOrigin || requestOrigin !== new URL(request.url).origin)
    return failure("Requests must come from this site.", 403);
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      return failure("Invalid request body.");
    body = parsed as Record<string, unknown>;
  } catch {
    return failure("Invalid request body.");
  }

  const operation = body["operation"] as Operation | "episode-vote" | "episode-results";
  if (operation === "episode-results") {
    const pin = getHostPin();
    if (!pin) return failure(HOST_PIN_NOT_CONFIGURED, 503);
    let cookie: string | undefined;
    if (!hostSessionAuthorized(request, pin)) {
      const auth = await authenticatePin(request, body["pin"]);
      if (auth.response) return auth.response;
      cookie = auth.cookie;
    }
    const reply = await runEpisodePoll((store) => store.hostResults(body["slug"]), body["slug"], {
      readOnly: false,
    });
    return json(
      { ...(await reply.json()), hostAuthorized: true },
      reply.status,
      cookie ? { "Set-Cookie": cookie } : undefined,
    );
  }
  if (operation === "episode-vote")
    return runEpisodePoll(
      (store) => store.vote(request, body["slug"], body["optionId"]),
      body["slug"],
      { readOnly: false },
    );
  if (operation === "admin-login") {
    const auth = await authenticatePin(request, body["pin"]);
    return (
      auth.response ??
      json({ authenticated: true, hostAuthorized: true }, 200, { "Set-Cookie": auth.cookie! })
    );
  }
  if (operation === "admin-logout") {
    const rejected = hostFailure(request);
    if (rejected) return rejected;
    return json({ authenticated: false }, 200, {
      "Set-Cookie": clearHostSessionCookie(),
    });
  }
  if (operation === "vote") {
    let voter: ReturnType<typeof issueVoterCookie>;
    try {
      voter = issueVoterCookie(request);
    } catch (error) {
      return failure(error instanceof Error ? error.message : "Voting is not configured.", 503);
    }
    const slug = body["slug"];
    const optionId = body["optionId"];
    if (!slugIsValid(slug)) return failure("Select a valid answer.");
    const secret = getVoterSecret();
    const participantHash = createHmac("sha256", secret).update(voter.value).digest("hex");
    const db = await getPollsClient();
    const serverNow = await databaseClock();
    const { data: poll, error: pollError } = await db
      .from("polls")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (pollError) throw pollError;
    if (!poll) return failure("This poll is closed.", 409);
    if (
      !["live", "open"].includes(poll.status) ||
      (poll.closes_at && Date.parse(poll.closes_at) <= Date.parse(serverNow))
    )
      return failure(poll.closes_at ? VOTING_CLOSED : "This poll is closed.", 409);
    const options = parseOptions(poll.options);
    if (poll.allow_multiple) {
      const optionIds = options ? parseChoiceIds(body["optionIds"], options) : null;
      if (!optionIds) return failure("Select one or more unique valid answers.");
      if (voter.cookie)
        return failure("Your browser session was not ready. Please cast your vote again.", 403, {
          "Set-Cookie": voter.cookie,
        });
      const { error } = await db.from("poll_votes").insert({
        poll_id: poll.id,
        participant_hash: participantHash,
        option_id: null,
        option_ids: optionIds,
      });
      if (votingClosedError(error)) return failure(VOTING_CLOSED, 409);
      if (error && error.code !== "23505") throw error;
      return json({
        ...(await pollView(poll, false, participantHash)),
        serverNow,
        ...(error ? { alreadyVoted: true } : { voted: true }),
      });
    }
    if (typeof optionId !== "string") return failure("Select a valid answer.");
    if (!options?.some((option) => option.id === optionId))
      return failure("Select a valid answer.");
    if (poll.status === "open") {
      const reply = await castOpenVote(request, poll, voter, optionId);
      return json(
        { ...(await reply.json()), serverNow },
        reply.status,
        reply.headers.get("set-cookie")
          ? { "Set-Cookie": reply.headers.get("set-cookie")! }
          : undefined,
      );
    }

    const { error } = await db.from("poll_votes").upsert(
      {
        poll_id: poll.id,
        participant_hash: participantHash,
        option_id: optionId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "poll_id,participant_hash" },
    );
    if (votingClosedError(error)) return failure(VOTING_CLOSED, 409);
    if (error) throw error;
    return json(
      { voted: true, serverNow },
      200,
      voter.cookie ? { "Set-Cookie": voter.cookie } : undefined,
    );
  }

  const rejected = hostFailure(request);
  if (rejected) return rejected;
  if (!isText(body["operation"], 1, 20)) return failure("Unknown poll action.");

  const db = await getPollsClient();
  const serverNow = await databaseClock();
  const slug = body["slug"];
  try {
    if (operation === "create")
      return json(await managementView(await createPoll(body), serverNow), 201);
    if (operation === "duplicate") {
      if (typeof slug !== "string") return failure("Choose a poll to duplicate.");
      const { data: source, error } = await db.from("polls").select("*").eq("slug", slug).single();
      if (error) throw error;
      return json(
        {
          ...(await managementView(
            await createPoll(
              { ...body, slug: `${source.slug}-copy-${Date.now().toString(36)}` },
              source,
            ),
            serverNow,
          )),
        },
        201,
      );
    }
    if (!slugIsValid(slug)) return failure("Choose a valid poll.");
    const { data: poll, error: findError } = await db
      .from("polls")
      .select("*")
      .eq("slug", slug)
      .single();
    if (findError) throw findError;

    if (
      ["open", "open-window", "close", "close-window", "extend-window", "reset-window"].includes(
        operation,
      )
    ) {
      const settings = pollSettings(body, parseOptions(poll.options)!, poll);
      const { data, error } = await db.rpc("poll_window_mutate", {
        p_poll_id: poll.id,
        p_operation: operation,
        p_timed: !!(
          poll.allow_multiple ||
          poll.correct_option_ids?.length ||
          poll.closes_at ||
          body["windowMinutes"] !== undefined
        ),
        ...(body["windowMinutes"] !== undefined
          ? { p_window_minutes: settings.window_minutes }
          : {}),
      });
      if (error) throw error;
      const reply = data as unknown as { poll: Poll; serverNow: string };
      return json(await managementView(reply.poll, reply.serverNow));
    }
    if (operation === "reveal" || operation === "hide") {
      const update: TablesUpdate<"polls"> = { results_revealed: operation === "reveal" };
      const { data, error } = await db
        .from("polls")
        .update({ ...update, updated_at: new Date().toISOString() })
        .eq("id", poll.id)
        .select("*")
        .single();
      if (error) throw error;
      return json(await managementView(data, serverNow));
    }
    if (operation === "update") {
      const { count, error: countError } = await db
        .from("poll_votes")
        .select("id", { count: "exact", head: true })
        .eq("poll_id", poll.id);
      if (countError) throw countError;
      if ((count ?? 0) > 0)
        return failure("This poll has votes. Duplicate it to change its question or choices.", 409);
      const options = parseOptions(body["options"]);
      if (
        !isText(body["title"], 1, 160) ||
        !isText(body["question"], 1, 500) ||
        !options ||
        !slugIsValid(body["newSlug"])
      )
        return failure("Provide a valid title, question, slug, and 2–6 choices.");
      const episode = body["episodeNumber"] ?? null;
      if (
        episode !== null &&
        (typeof episode !== "number" || !Number.isInteger(episode) || episode < 1 || episode > 999)
      )
        return failure("Episode number must be between 1 and 999.");
      const changes: TablesUpdate<"polls"> = {
        slug: body["newSlug"],
        episode_number: episode,
        title: body["title"].trim(),
        question: body["question"].trim(),
        options: jsonOptions(options),
        ...pollSettings(body, options, poll),
        updated_at: new Date().toISOString(),
      };
      const { data, error } = await db
        .from("polls")
        .update(changes)
        .eq("id", poll.id)
        .select("*")
        .single();
      if (error) throw error;
      return json(await managementView(data, serverNow));
    }
    return failure("Unknown poll action.");
  } catch (error) {
    if (error instanceof PollInputError) return failure(error.message);
    if (
      error &&
      typeof error === "object" &&
      "message" in error &&
      error.message === "poll_window_not_live"
    )
      return failure(VOTING_CLOSED, 409);
    if (error && typeof error === "object" && "code" in error && error.code === "P0002")
      return failure("The requested poll was not found.", 404);
    if (error && typeof error === "object" && "code" in error && error.code === "23505")
      return failure("That poll slug is already in use, or another poll is live.", 409);
    if (error && typeof error === "object" && "code" in error && error.code === "PGRST116")
      return failure("The requested poll was not found.", 404);
    console.error("Poll management request failed", error);
    return failure(
      "The poll could not be saved. Check the server configuration and try again.",
      500,
    );
  }
}

export const Route = createFileRoute("/api/polls")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          return await runGet(request);
        } catch (error) {
          if (error instanceof HostSessionConnectionError) return failure(error.message, 503);
          console.error("Poll read failed", error);
          if (
            error instanceof Error &&
            (error.message.startsWith("Missing Supabase environment variable") ||
              error.message.includes("deployment's server-side Supabase connection"))
          )
            return failure(
              "Live polls need the deployment's server-side Supabase connection. Public client credentials cannot manage votes.",
              503,
            );
          if (
            error &&
            typeof error === "object" &&
            "code" in error &&
            ["PGRST202", "PGRST205", "42P01", "42883"].includes(String(error.code))
          )
            return failure("The live-poll database migration has not been applied.", 503);
          return failure(
            "Live polls are not available right now. Check the server configuration.",
            503,
          );
        }
      },
      POST: async ({ request }) => {
        try {
          return await runPost(request);
        } catch (error) {
          if (error instanceof HostSessionConnectionError) return failure(error.message, 503);
          if (votingClosedError(error)) return failure(VOTING_CLOSED, 409);
          if (error && typeof error === "object" && "code" in error && error.code === "P0001")
            return failure("Please wait a moment before submitting again.", 429);
          console.error("Poll submission failed", error);
          return failure(
            "Your request could not be completed. Check the server configuration.",
            503,
          );
        }
      },
    },
  },
});
