import IORedis from "ioredis";

let connection: IORedis | null = null;
/** null = not probed yet, false = URL missing or Redis refused the connection */
let redisReachable: boolean | null = null;

export function isRedisConfigured(): boolean {
	return Boolean(process.env.REDIS_URL?.trim()) && redisReachable !== false;
}

/** One attempt. A refused connection disables Redis for this process so BullMQ does not retry forever. */
export async function probeRedis(): Promise<boolean> {
	const url = process.env.REDIS_URL?.trim();
	if (!url) {
		redisReachable = false;
		return false;
	}

	if (redisReachable !== null) return redisReachable;

	const client = new IORedis(url, {
		maxRetriesPerRequest: 1,
		connectTimeout: 1000,
		lazyConnect: true,
		enableOfflineQueue: false,
		retryStrategy: () => null,
	});
	client.on("error", () => {
		// connect() rejects; this keeps the failure off the unhandled-error stream
	});

	try {
		await client.connect();
		await client.ping();
		redisReachable = true;
		await client.quit();
		return true;
	} catch {
		redisReachable = false;
		client.disconnect();
		return false;
	}
}

export function getRedisConnection(): IORedis {
	if (!isRedisConfigured()) {
		throw new Error("REDIS_URL is not configured");
	}

	if (!connection) {
		connection = new IORedis(process.env.REDIS_URL!, {
			maxRetriesPerRequest: null,
		});
	}

	return connection;
}

/** Connection options for BullMQ (avoids dual ioredis type mismatch). */
export function getBullmqConnection() {
	if (!isRedisConfigured()) {
		throw new Error("REDIS_URL is not configured");
	}

	return {
		url: process.env.REDIS_URL!,
		maxRetriesPerRequest: null,
	};
}
