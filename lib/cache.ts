import NodeCache from "node-cache";

// TTL of 7 days — auto-cleanup old data
const cache = new NodeCache({ stdTTL: 604800, checkperiod: 3600 });

export default cache;
