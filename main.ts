const DEFAULT_OUTPUT: string = "/output/entry.txt";
const MIN_CHARS: number = 1;
const MAX_CHARS: number = 199;

const CANDIDATES: readonly string[] = [
  "Instant ramen with peanut butter and lime is a two-dollar satay: the fat thickens the broth, the lime cuts the salt, and the noodles finally taste like they went somewhere.",
  "Cottage cheese with hot honey and chili crisp is a cheese board that got a gym membership: the curds cool the burn, the honey catches the crunch, and every bite argues with itself deliciously.",
  "Banana and mayonnaise on white bread is a custard in disguise: the mayo's fat carries the banana's perfume, the tang stops it cloying, and the bread just holds the truce.",
  "Anchovy and honey on buttered toast is a caramel that ran away to sea: the salt melts into the sugar, the oil smooths the crunch, and the toast tastes like a port town at dusk.",
  "Sardines on buttered toast with strawberry jam is a fish sundae for grown-ups: the oil softens the fruit, the salt sharpens the sweet, and the jam makes the sea taste like summer.",
  "Peanut butter and kimchi on toast is a satay with a temper: the funk cuts the sweet, the chili wakes the fat, and the bread tastes like a late-night idea that worked.",
  "Pickle brine in a cold lager is a dill Michelada: the salt makes the bubbles louder, the acid cuts the malt, and the glass tastes like a deli with a beach house.",
  "Grape jelly on a fried egg is a breakfast PB&J that lost its nerve: the jam's acid cuts the yolk, the sugar crackles the edge, and the toast becomes an argument you win.",
  "Fold crumbled blue cheese and honey into hot buttered oatmeal: the oats go savory, the honey pulls sweet against the salt bombs, and breakfast tastes like a cheese board that overslept.",
  "Hot fries in cold ice cream is temperature warfare: the salt and fat storm the sweet, the crisp holds the melt, and your brain files it under fairground miracle.",
  "Peanut butter and pickles on rye is a satay that learned to pucker: the brine cuts the paste, the crunch resets the cream, and the bread tastes roasted instead of sleepy.",
  "Watermelon with feta and hot sauce is a heat-wave salad: the salt pulls the juice, the chili spikes the cool, and the rind becomes the crispest plate you own.",
  "Ketchup on scrambled eggs works because acid is seasoning, not sauce: the vinegar lifts the butter, the sugar rounds the salt, and breakfast stops whispering.",
  "Pickles in a vanilla shake are contrast you can chew: the brine cuts the butterfat, the snap clears your palate, and dessert suddenly has a backbone.",
  "Cereal in orange juice is breakfast's cold brew: the citrus sharpens the oats, the pulp turns the milk into creamsicle, and every spoonful tastes like sunrise with a hangover.",
];

const FOOD_GROUPS: readonly (readonly string[])[] = [
  ["anchovy", "anchovies"],
  ["avocado"],
  ["banana", "bananas"],
  ["blue cheese"],
  ["bread", "toast", "rye"],
  ["butter"],
  ["cereal", "oats", "oatmeal"],
  ["cheddar"],
  ["chili crisp", "chili", "chile"],
  ["coffee"],
  ["cottage cheese"],
  ["cream", "creamsicle"],
  ["egg", "eggs", "yolk"],
  ["feta"],
  ["fries"],
  ["grape jelly", "jelly"],
  ["honey"],
  ["hot sauce", "sriracha"],
  ["ice cream"],
  ["jam", "strawberry jam"],
  ["ketchup"],
  ["kimchi"],
  ["lager", "beer"],
  ["lime"],
  ["mango"],
  ["mayonnaise", "mayo"],
  ["milk", "milkshake", "shake"],
  ["miso"],
  ["noodles", "ramen"],
  ["oil"],
  ["orange juice"],
  ["peanut butter"],
  ["pickle", "pickles", "pickle brine"],
  ["pizza"],
  ["popcorn"],
  ["sardines"],
  ["soy sauce"],
  ["sugar"],
  ["tomato"],
  ["vanilla"],
  ["watermelon"],
];

const MECHANISMS: readonly (readonly string[])[] = [
  ["acid", "vinegar", "brine", "tang", "citrus", "cutter", "cuts", "cut through"],
  ["fat", "butterfat", "butter", "cream", "creamy", "mayo", "mayonnaise", "oil", "custard", "rich"],
  ["crunch", "crisp", "snap", "chew", "silky", "melt", "melts", "curds", "crackle", "crackles", "sponges", "soaks"],
  ["hot", "cold", "warm", "frozen", "ice", "chill", "cool", "steam", "melts"],
  ["salt", "sweet", "sugar", "honey", "savory", "savoury", "salty", "sweetness", "caramel"],
  ["tastes like", "reminds", "memory", "childhood", "grandma", "grandmother", "summer", "sunrise", "diner", "breakfast", "beach", "fairground", "port town"],
  ["turns", "becomes", "makes", "stops", "finally", "suddenly", "wakes", "lifts", "carries", "holds", "resets", "sharpens", "thickens", "smooths"],
];

const CAUSAL_TERMS: readonly string[] = [
  "because", "works because", "so ", "makes", "turns", "cuts", "lifts", "carries",
  "holds", "stops", "finally", "wakes", "resets", "sharpens", "thickens", "smooths",
  "cools", "catches", "melts",
];

const WIT_TERMS: readonly string[] = [
  "backbone", "spine", "whisper", "miracle", "warfare", "truce", "argument", "argues",
  "gym membership", "went somewhere", "secret", "disguise", "lost its nerve", "got a plan",
  "fairground", "sundae", "satay", "michelada", "custard", "hangover", "overtime",
  "committee", "conspiracy", "rebrand", "audition", "therapy", "lawyer", "alibi", "rebel",
  "smuggles", "heist", "diplomat", "translator", "matchmaker", "handshake", "bouncer",
  "bodyguard", "temper", "port town", "beach house", "overslept", "thesis", "late-night",
  "idea that worked", "pucker", "deliciously", "ran away", "with a hangover",
];

const COMMON_COMBOS: readonly (readonly [string, string])[] = [
  ["pickle", "shake"],
  ["pickle", "milkshake"],
  ["pickle", "vanilla"],
  ["ketchup", "egg"],
  ["cereal", "orange juice"],
  ["fries", "ice cream"],
  ["watermelon", "feta"],
];

interface Validation {
  ok: boolean;
  problems: string[];
  codePoints: number;
  bytes: number;
}

interface Score {
  index: number;
  text: string;
  total: number;
  foods: number;
  mechanisms: number;
  persuasion: number;
  wit: number;
  originality: number;
  craft: number;
  codePoints: number;
  bytes: number;
}

interface Options {
  dryRun: boolean;
  showHelp: boolean;
  selfTest: boolean;
  rank: boolean;
  print: boolean;
  output: string;
}

function codePointLength(text: string): number {
  return Array.from(text).length;
}

function utf8Length(text: string): number {
  return Buffer.byteLength(text, "utf8");
}

function hasForbiddenControl(text: string): boolean {
  for (const character of text) {
    const value = character.codePointAt(0) ?? 0;
    if (value === 0x7f) return true;
    if (value < 0x20) return true;
  }
  return false;
}

function countSentenceEnds(text: string): number {
  let total = 0;
  for (const character of text) {
    if (character === "." || character === "!" || character === "?") total += 1;
  }
  return total;
}

function countGroups(lower: string, groups: readonly (readonly string[])[]): number {
  let total = 0;
  for (const group of groups) {
    if (group.some((term) => lower.includes(term))) total += 1;
  }
  return total;
}

function countTerms(lower: string, terms: readonly string[]): number {
  let total = 0;
  for (const term of terms) {
    if (lower.includes(term)) total += 1;
  }
  return total;
}

function uniqueProblems(problems: readonly string[]): string[] {
  return [...new Set(problems)];
}

function strictGateProblems(text: string): string[] {
  const problems: string[] = [];

  let roundTrip = "";
  try {
    const bytes = Buffer.from(text, "utf8");
    roundTrip = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    problems.push("not valid UTF-8 text");
  }
  if (roundTrip !== text) problems.push("does not survive a UTF-8 round trip");

  const points = codePointLength(text);
  if (points < MIN_CHARS) problems.push("entry is empty");
  if (points > MAX_CHARS) {
    problems.push(`entry is ${points} characters, above the ${MAX_CHARS} limit`);
  }
  if (text.trim().length === 0) problems.push("entry is only white space");
  if (text.charCodeAt(0) === 0xfeff) problems.push("entry starts with a byte-order mark");
  if (text.includes("\n") || text.includes("\r")) problems.push("entry spans more than one line");
  if (text.includes("\u0000")) problems.push("entry holds a NUL character");
  if (hasForbiddenControl(text)) problems.push("entry holds a control character");

  for (let index = 0; index < text.length; index += 1) {
    const unit = text.charCodeAt(index);
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = text.charCodeAt(index + 1);
      if (next >= 0xdc00 && next <= 0xdfff) index += 1;
      else problems.push("entry holds an unpaired surrogate");
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      problems.push("entry holds an unpaired surrogate");
    }
  }

  return uniqueProblems(problems);
}

function validateEntry(text: string): Validation {
  const problems = strictGateProblems(text);
  const points = codePointLength(text);
  const bytes = utf8Length(text);
  return { ok: problems.length === 0, problems, codePoints: points, bytes };
}

function scoreCandidate(text: string, index: number): Score {
  const lower = text.toLowerCase();
  const words = lower.match(/[a-z']+/g) ?? [];
  const uniqueWords = new Set(words).size;
  const variety = words.length === 0 ? 0 : uniqueWords / words.length;
  const points = codePointLength(text);
  const bytes = utf8Length(text);

  const foods = countGroups(lower, FOOD_GROUPS);
  const mechanisms = countGroups(lower, MECHANISMS);
  const causal = countTerms(lower, CAUSAL_TERMS);
  const witHits = countTerms(lower, WIT_TERMS);
  const common = COMMON_COMBOS.filter(([a, b]) => lower.includes(a) && lower.includes(b)).length;
  const structuralWit =
    (lower.includes(" is a ") ? 1 : 0) +
    (lower.includes(" like ") ? 1 : 0) +
    (lower.includes(":") ? 1 : 0);
  const sentenceEnds = countSentenceEnds(text);
  const singleSentence = sentenceEnds === 1 && /[.!?]$/.test(text);
  const lengthFit = points >= 80 && points <= MAX_CHARS ? 1 : points >= 60 ? 0.6 : 0.2;
  const noWaste = !/\s{2,}/.test(text) && text === text.trim();

  const foodScore = Math.min(foods, 4) * 2.5;
  const reasonScore = Math.min(mechanisms, 5) * 4;
  const persuasionScore = Math.min(causal, 4) * 2 + (causal > 0 ? 2 : 0);
  const witScore = Math.min(witHits, 3) * 4 + structuralWit * 2;
  const originalityScore = Math.max(0, 12 - common * 8) + (foods >= 3 ? 2 : 0);
  const craftScore =
    (singleSentence ? 4 : 0) +
    lengthFit * 3 +
    variety * 3 +
    (noWaste ? 1 : 0) +
    (text.includes("..") ? -2 : 0);

  const total =
    foodScore + reasonScore + persuasionScore + witScore + originalityScore + craftScore;

  return {
    index,
    text,
    total,
    foods,
    mechanisms,
    persuasion: persuasionScore,
    wit: witScore,
    originality: originalityScore,
    craft: craftScore,
    codePoints: points,
    bytes,
  };
}

function rankCandidates(): Score[] {
  const scored: Score[] = [];
  for (let index = 0; index < CANDIDATES.length; index += 1) {
    const text = CANDIDATES[index];
    if (strictGateProblems(text).length === 0) scored.push(scoreCandidate(text, index));
  }
  scored.sort((a, b) => b.total - a.total || a.bytes - b.bytes || a.index - b.index);
  return scored;
}

function selectEntry(): Score {
  const ranked = rankCandidates();
  if (ranked.length === 0) throw new Error("no candidate passes the strict gate");
  const best = ranked[0];
  if (best.foods < 2) throw new Error("the selected entry names fewer than two foods");
  if (best.mechanisms < 2) throw new Error("the selected entry gives fewer than two reasons");
  return best;
}

function parseOptions(argv: string[]): Options {
  let dryRun = false;
  let showHelp = false;
  let selfTest = false;
  let rank = false;
  let print = false;
  let output = process.env.ENTRY_OUTPUT_PATH ?? DEFAULT_OUTPUT;

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--dry-run") dryRun = true;
    else if (argument === "--help" || argument === "-h") showHelp = true;
    else if (argument === "--self-test") selfTest = true;
    else if (argument === "--rank") rank = true;
    else if (argument === "--print") print = true;
    else if (argument === "--out") {
      const value = argv[index + 1];
      if (value !== undefined) {
        output = value;
        index += 1;
      }
    } else if (argument.startsWith("--out=")) {
      output = argument.slice("--out=".length);
    }
  }

  return { dryRun, showHelp, selfTest, rank, print, output };
}

async function writeEntryAtomically(path: string, text: string): Promise<void> {
  const { mkdir, writeFile, rename } = await import("node:fs/promises");
  const { dirname } = await import("node:path");

  const directory = dirname(path);
  await mkdir(directory, { recursive: true });

  const stamp = `${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const temporary = `${path}.${stamp}.tmp`;

  await writeFile(temporary, text, { encoding: "utf8", mode: 0o644 });
  await rename(temporary, path);
}

async function verifyWrittenFile(path: string, expected: string): Promise<Validation> {
  const { readFile } = await import("node:fs/promises");
  const bytes = await readFile(path);
  let decoded = "";
  try {
    decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Error("the written file is not valid UTF-8");
  }
  if (decoded !== expected) throw new Error("the written file does not match the selected entry");
  const result = validateEntry(decoded);
  if (!result.ok) throw new Error(`the written file fails the gate: ${result.problems.join("; ")}`);
  return result;
}

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`self-test failed: ${message}`);
}

function runSelfTest(): void {
  assert(CANDIDATES.length >= 12, "the candidate pool should hold at least a dozen lines");

  for (const text of CANDIDATES) {
    const gate = strictGateProblems(text);
    assert(gate.length === 0, `every candidate must pass the gate (${text}: ${gate.join(", ")})`);
    assert(utf8Length(text) === codePointLength(text), "every candidate should be plain ASCII");
    assert(text.trim() === text, "candidates should have no leading or trailing space");
  }

  const best = selectEntry();
  const again = selectEntry();
  assert(best.text === again.text, "selection must be deterministic");
  assert(best.codePoints >= MIN_CHARS && best.codePoints <= MAX_CHARS, "the winner must fit the gate");
  assert(best.foods >= 2, "the winner must name at least two foods");
  assert(best.mechanisms >= 2, "the winner must give at least two concrete reasons");
  assert(best.wit > 0, "the winner should carry some wit");

  const ranked = rankCandidates();
  assert(ranked.length >= 12, "most candidates should survive the gate");
  for (let index = 1; index < ranked.length; index += 1) {
    assert(ranked[index - 1].total >= ranked[index].total, "ranking should be ordered by score");
  }
  assert(best.total === ranked[0].total, "the selected entry should be the highest ranked");

  assert(strictGateProblems("").length > 0, "an empty entry must be rejected");
  assert(strictGateProblems("   \n\t ").length > 0, "a white-space-only entry must be rejected");
  assert(strictGateProblems("a".repeat(MAX_CHARS)).length === 0, "199 plain characters should pass");
  assert(strictGateProblems("a".repeat(MAX_CHARS + 1)).length > 0, "200 characters must be rejected");
  assert(strictGateProblems("blue cheese and honey\non oatmeal").length > 0, "a multi-line entry must be rejected");
  assert(strictGateProblems("blue cheese\u0007 and honey oatmeal").length > 0, "a control character must be rejected");
  assert(strictGateProblems("\ufeffblue cheese and honey").length > 0, "a byte-order mark must be rejected");
  assert(strictGateProblems("blue cheese \ud800 honey").length > 0, "an unpaired surrogate must be rejected");
  assert(validateEntry("blue cheese and honey").ok, "a short valid entry should pass");

  const defaultOptions = parseOptions([]);
  assert(defaultOptions.output === DEFAULT_OUTPUT, "the default output path should be used");
  assert(!defaultOptions.dryRun && !defaultOptions.selfTest, "flags should default to off");
  assert(!defaultOptions.rank && !defaultOptions.print, "reporting flags should default to off");

  const flagged = parseOptions(["--dry-run", "--rank", "--print", "--out=/tmp/custom.txt"]);
  assert(flagged.dryRun && flagged.rank && flagged.print, "the reporting flags should parse");
  assert(flagged.output === "/tmp/custom.txt", "the equals form of --out should parse");

  const spaced = parseOptions(["--out", "/tmp/separate.txt"]);
  assert(spaced.output === "/tmp/separate.txt", "the spaced form of --out should parse");
}

function printHelp(): void {
  const lines = [
    "usage: node main.ts [--dry-run] [--out <path>] [--rank] [--print] [--self-test] [--help]",
    "",
    "Scores every candidate defense, picks the strongest, and writes it to /output/entry.txt.",
    "  --dry-run    validate and report without writing the entry",
    "  --out <p>    write to another path (also ENTRY_OUTPUT_PATH)",
    "  --rank       print the candidate ranking with score breakdowns",
    "  --print      print the chosen entry to stdout",
    "  --self-test  run the built-in gate and selection checks",
  ];
  console.error(lines.join("\n"));
}

function printRanking(ranked: readonly Score[]): void {
  const rows = ranked.map((score, place) => {
    const label = `${String(place + 1).padStart(2, " ")}. ${score.total.toFixed(1).padStart(5, " ")}`;
    const detail = `foods ${score.foods} | reasons ${score.mechanisms} | wit ${score.wit.toFixed(1)} | originality ${score.originality.toFixed(1)} | craft ${score.craft.toFixed(1)} | ${score.codePoints} chars`;
    return `${label}  ${detail}\n    ${score.text}`;
  });
  console.error(rows.join("\n"));
}

async function main(): Promise<number> {
  const options = parseOptions(process.argv.slice(2));

  if (options.showHelp) {
    printHelp();
    return 0;
  }

  if (options.selfTest) {
    runSelfTest();
    console.error("self-test passed");
    return 0;
  }

  if (options.rank) printRanking(rankCandidates());

  const best = selectEntry();

  if (options.print) process.stdout.write(`${best.text}\n`);

  if (options.dryRun) {
    console.error(
      `dry run: ${best.codePoints} characters, ${best.bytes} bytes, valid; not writing`,
    );
    return 0;
  }

  await writeEntryAtomically(options.output, best.text);
  const written = await verifyWrittenFile(options.output, best.text);
  console.error(
    `wrote ${written.codePoints} characters (${written.bytes} bytes) to ${options.output}; read-back gate passed`,
  );
  return 0;
}

main()
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
