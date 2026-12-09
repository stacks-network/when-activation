// Shared by When Block and When Rewards: read the Bitcoin tip from BlockCypher
// and estimate when a future block height will arrive.
//
// The estimate is the same one the epoch countdown pages make. It looks back
// over two windows, one as long as the distance still to go and one four times
// as long (scaled back down), and averages them, which damps short-term
// hashrate noise.
const BTC = (() => {
  const API = "https://api.blockcypher.com/v1/btc/main";

  async function getJSON(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error("http " + r.status);
    return r.json();
  }

  async function getTip() {
    const j = await getJSON(API);
    const time = Date.parse(j.time);
    if (typeof j.height !== "number" || !Number.isFinite(time)) throw new Error("unexpected shape");
    return { height: j.height, time };
  }

  const blockTimes = new Map();

  async function blockTime(height) {
    if (!blockTimes.has(height)) {
      const j = await getJSON(`${API}/blocks/${height}?txstart=1&limit=1`);
      const time = Date.parse(j.time);
      if (!Number.isFinite(time)) throw new Error("unexpected shape");
      blockTimes.set(height, time);
    }
    return blockTimes.get(height);
  }

  // `target` must be above tip.height.
  async function estimate(tip, target) {
    const remaining = target - tip.height;
    const near = Math.max(1, tip.height - remaining);
    const wide = tip.height - 4 * remaining;

    const [aTime, bTime] = await Promise.all([
      blockTime(near),
      wide > 0 ? blockTime(wide) : Promise.resolve(null),
    ]);

    const dA = (tip.time - aTime) * (remaining / (tip.height - near));
    const dB = bTime === null ? dA : (tip.time - bTime) / 4;
    const blended = (dA + dB) / 2;

    return {
      remaining,
      eta: tip.time + blended,       // ms since the Unix epoch
      perBlockMs: blended / remaining,
      lookbackHeight: near,          // start of the 1x window
      lookbackTime: aTime,
    };
  }

  const nf = new Intl.NumberFormat("en-US");
  const fWhen = new Intl.DateTimeFormat("en-US", {
    weekday: "short", month: "short", day: "numeric", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: false, timeZoneName: "short",
  });

  return {
    getTip,
    estimate,
    int: (n) => nf.format(n),
    when: (ms) => fWhen.format(new Date(ms)),
    hours: (ms) => (ms / 3600000).toFixed(2),
  };
})();
