const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const QUESTION_SECONDS = 15;

type CountryPolygon = {
  b: [number, number, number, number];
  r: number[][][];
};

const COUNTRY_GEOMETRY = JSON.parse(
  await Deno.readTextFile(new URL("./country-geometry.json", import.meta.url)),
) as { countries: Record<string, CountryPolygon[]> };

const COUNTRY_CODE_BY_NAME: Record<string, string> = {
  "Afghanistan": "AFG",
  "Argentinië": "ARG",
  "Australië": "AUS",
  "België": "BEL",
  "Brazilië": "BRA",
  "Canada": "CAN",
  "China": "CHN",
  "Colombia": "COL",
  "Denemarken": "DNK",
  "Duitsland": "DEU",
  "Egypte": "EGY",
  "Finland": "FIN",
  "Frankrijk": "FRA",
  "Griekenland": "GRC",
  "India": "IND",
  "Indonesië": "IDN",
  "Italië": "ITA",
  "Japan": "JPN",
  "Kenia": "KEN",
  "Marokko": "MAR",
  "Mexico": "MEX",
  "Nederland": "NLD",
  "Nieuw-Zeeland": "NZL",
  "Noorwegen": "NOR",
  "Oostenrijk": "AUT",
  "Polen": "POL",
  "Portugal": "PRT",
  "Rusland": "RUS",
  "Saoedi-Arabië": "SAU",
  "Spanje": "ESP",
  "Suriname": "SUR",
  "Turkije": "TUR",
  "Oekraïne": "UKR",
  "Verenigd Koninkrijk": "GBR",
  "Verenigde Staten": "USA",
  "Zuid-Afrika": "ZAF",
  "Zweden": "SWE",
  "Zwitserland": "CHE",
};

function pointInRing(x: number, y: number, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const crosses = (yi > y) !== (yj > y);
    if (crosses && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

function isPointInCountry(x: number, y: number, countryName: string | null): boolean {
  if (!countryName) return false;
  const code = COUNTRY_CODE_BY_NAME[countryName.trim()];
  if (!code) return false;
  const polygons = COUNTRY_GEOMETRY.countries[code];
  if (!polygons?.length) return false;

  return polygons.some((polygon) => {
    const [minX, minY, maxX, maxY] = polygon.b;
    if (x < minX || x > maxX || y < minY || y > maxY) return false;
    if (!polygon.r[0] || !pointInRing(x, y, polygon.r[0])) return false;
    return !polygon.r.slice(1).some((hole) => pointInRing(x, y, hole));
  });
}

type QuizQuestion = {
  id: string;
  kind: "multiple_choice" | "map";
  prompt: string;
  answers: string[];
  correct_index: number | null;
  hint: string;
  country: string | null;
  place: string | null;
  map_x: number | null;
  map_y: number | null;
};

function response(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function publicQuestion(question: QuizQuestion | undefined, area: string) {
  if (!question) return null;
  return {
    id: question.id,
    type: question.kind === "map" ? "map" : "archery",
    question: question.prompt,
    answers: question.kind === "map" ? [] : question.answers,
    hint: question.hint,
    country: question.country,
    place: question.place,
    x: question.map_x,
    y: question.map_y,
  };
}

async function db(path: string, init: RequestInit = {}) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Database request failed (${response.status}): ${body}`);
  return body ? JSON.parse(body) : null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return response({ error: "Gebruik POST." }, 405);

  try {
    if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
      return response({ error: "Serverconfiguratie ontbreekt." }, 500);
    }

    const body = await req.json();
    const action = String(body.action || "");

    if (action === "start") {
      const area = String(body.area || "");
      if (!["Nederland", "Europa", "De wereld"].includes(area)) {
        return response({ error: "Ongeldig quizgebied." }, 400);
      }
      const rows = await db(
        `topo_questions?select=id,kind,prompt,answers,correct_index,hint,country,place,map_x,map_y&area=eq.${encodeURIComponent(area)}&enabled=eq.true`,
      ) as QuizQuestion[];
      const deck = shuffle(rows).slice(0, 20).map((question) => {
        if (question.kind !== "multiple_choice" || !Array.isArray(question.answers)) return question;
        const correctAnswer = question.answers[question.correct_index ?? 0];
        const answers = shuffle(question.answers);
        return {
          ...question,
          answers,
          correct_index: answers.indexOf(correctAnswer),
        };
      });
      if (!deck.length) return response({ error: "Er zijn nog geen vragen voor dit gebied." }, 404);

      const created = await db("topo_quiz_sessions?select=id,area", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ area, question_deck: deck }),
      });
      const session = created?.[0];
      if (!session?.id) throw new Error("Quizsessie kon niet worden aangemaakt.");
      return response({
        sessionId: session.id,
        area,
        total: deck.length,
        questionIndex: 0,
        question: publicQuestion(deck[0], area),
      });
    }

    const sessionId = String(body.sessionId || "");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId)) {
      return response({ error: "Ongeldige quizsessie." }, 400);
    }

    const sessions = await db(
      `topo_quiz_sessions?select=id,area,question_deck,current_index,score,streak,best_streak,correct_answers,question_started_at,expires_at,created_at,finished_at,leaderboard_submitted_at&id=eq.${sessionId}&limit=1`,
    );
    const session = sessions?.[0];
    if (!session || new Date(session.expires_at).getTime() <= Date.now()) {
      return response({ error: "Quizsessie bestaat niet meer of is verlopen." }, 404);
    }

    if (action === "expire") {
      if (!session.finished_at) {
        await db(`topo_quiz_sessions?id=eq.${sessionId}&finished_at=is.null`, {
          method: "PATCH",
          body: JSON.stringify({ finished_at: new Date().toISOString() }),
        });
      }
      const latest = await db(`topo_quiz_sessions?select=score,streak,best_streak,correct_answers,finished_at&id=eq.${sessionId}&limit=1`);
      const ended = latest?.[0] || session;
      return response({ finished: true, score: ended.score, streak: ended.streak, bestStreak: ended.best_streak, correctAnswers: ended.correct_answers });
    }

    if (action === "answer") {
      if (session.finished_at) return response({ error: "Deze quiz is al afgelopen." }, 409);
      if (Date.now() - new Date(session.created_at).getTime() >= 60_000) {
        await db(`topo_quiz_sessions?id=eq.${sessionId}&finished_at=is.null`, {
          method: "PATCH",
          body: JSON.stringify({ finished_at: new Date().toISOString() }),
        });
        return response({ correct: false, earned: 0, penalty: 0, score: session.score, streak: session.streak, bestStreak: session.best_streak, correctAnswers: session.correct_answers, finished: true, expired: true });
      }
      const deck = session.question_deck as QuizQuestion[];
      const question = deck[session.current_index] as QuizQuestion | undefined;
      if (!question) return response({ error: "Vraag niet gevonden." }, 409);

      const elapsed = Math.max(0, (Date.now() - new Date(session.question_started_at).getTime()) / 1000);
      const remaining = Math.max(0, QUESTION_SECONDS - Math.floor(elapsed));
      // The quiz has one overall 60-second limit; taking longer than 15 seconds on a question must not turn a correct answer into a wrong one.
      let isCorrect = true;
      let distance = 0;
      let wrongCountry = false;

      if (question.kind === "multiple_choice") {
        const choice = Number(body.choiceIndex);
        isCorrect = Number.isInteger(choice) && choice === question.correct_index;
      } else {
        const x = Number(body.x);
        const y = Number(body.y);
        const expectedX = Number(question.map_x);
        const expectedY = Number(question.map_y);
        const validPoint =
          Number.isFinite(x) &&
          Number.isFinite(y) &&
          x >= 0 &&
          x <= 1043 &&
          y >= 0 &&
          y <= 681 &&
          question.map_x !== null &&
          question.map_y !== null &&
          Number.isFinite(expectedX) &&
          Number.isFinite(expectedY);

        if (!validPoint) {
          distance = 100;
          isCorrect = false;
        } else {
          distance = Math.hypot(x - expectedX, y - expectedY);
          const inCorrectCountry = isPointInCountry(x, y, question.country);
          wrongCountry = !inCorrectCountry;
          isCorrect = distance <= 24 && inCorrectCountry;
        }
      }

      let score = Number(session.score) || 0;
      let streak = Number(session.streak) || 0;
      let bestStreak = Number(session.best_streak) || 0;
      let correctAnswers = Number(session.correct_answers) || 0;
      let earned = 0;
      let penalty = 0;
      if (isCorrect) {
        streak += 1;
        bestStreak = Math.max(bestStreak, streak);
        correctAnswers += 1;
        earned = 100 + Math.min(streak - 1, 5) * 25 + (question.kind === "map" ? Math.max(0, 24 - Math.floor(distance)) : 0) + remaining * 6;
        score += earned;
      } else {
        streak = 0;
        penalty = question.kind === "map"
          ? (body.timeout ? 200 : Math.min(200, Math.max(1, Math.round(distance * 2))))
          : 50;
        score = Math.max(0, score - penalty);
      }

      const nextIndex = session.current_index + 1;
      const finished = nextIndex >= deck.length;
      const patch = {
        score,
        streak,
        best_streak: bestStreak,
        correct_answers: correctAnswers,
        current_index: nextIndex,
        question_started_at: new Date().toISOString(),
        ...(finished ? { finished_at: new Date().toISOString() } : {}),
      };
      const updated = await db(
        `topo_quiz_sessions?id=eq.${sessionId}&current_index=eq.${session.current_index}&finished_at=is.null`,
        {
          method: "PATCH",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify(patch),
        },
      );
      if (!updated?.length) {
        return response({ error: "Dit antwoord is al verwerkt. Ga verder met de volgende vraag." }, 409);
      }

      return response({
        correct: isCorrect,
        earned,
        penalty,
        distance: question.kind === "map" ? Math.round(distance * 10) / 10 : null,
        wrongCountry: question.kind === "map" ? wrongCountry : null,
        score,
        streak,
        bestStreak,
        correctAnswers,
        finished,
        answerText: question.kind === "map"
          ? question.place
          : question.answers[question.correct_index ?? 0],
        correctIndex: question.correct_index,
        correctX: question.map_x,
        correctY: question.map_y,
        nextIndex,
        nextQuestion: finished ? null : publicQuestion(deck[nextIndex], session.area),
      });
    }

    if (action === "finish") {
      if (!session.finished_at) return response({ error: "Rond eerst de quiz af." }, 409);
      if (session.leaderboard_submitted_at) return response({ error: "Deze score is al ingediend." }, 409);
      const submittedName = String(body.name || "Speler").trim().slice(0, 24) || "Speler";
      const blockedNames = await db(`topo_forbidden_names?select=id&normalized_name=eq.${encodeURIComponent(submittedName.toLowerCase())}&limit=1`);
      if (blockedNames?.length) {
        return response({ error: "Deze naam mag je niet gebruiken. Kies een andere naam." }, 400);
      }
      const submitted = await db("rpc/submit_topo_score", {
        method: "POST",
        body: JSON.stringify({
          p_session_id: sessionId,
          p_player_name: submittedName,
        }),
      });
      const result = submitted?.[0];
      return response({
        saved: Boolean(result?.saved),
        score: result?.score ?? session.score,
        personalBest: result?.personal_best ?? result?.score ?? session.score,
      });
    }

    return response({ error: "Onbekende actie." }, 400);
  } catch (error) {
    console.error("topo-quiz error:", error);
    return response({ error: "De quizserver kon de aanvraag niet verwerken." }, 500);
  }
});
