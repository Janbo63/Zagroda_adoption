const STEF_LOG_URL = process.env.STEF_LOG_URL || 'https://stef.futuresolutionsai.com/api/logs';
const APP_NAME = 'zagroda-website';

export type StefLogLevel = 'info' | 'warn' | 'error' | 'critical';

/**
 * Non-blocking telemetry helper for Stef Dashboard (https://stef.futuresolutionsai.com).
 * Never throws so payment/checkout execution is never disrupted.
 */
export async function logToStef(
    level: StefLogLevel,
    message: string,
    metadata?: Record<string, unknown>
): Promise<void> {
    const apiKey = process.env.STEF_LOG_KEY;
    if (!apiKey) {
        console.warn('[stef-logger] STEF_LOG_KEY missing; skipped Stef alert:', message);
        return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
        await fetch(STEF_LOG_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-API-Key': apiKey,
            },
            body: JSON.stringify({
                app: APP_NAME,
                level,
                message,
                stack: new Error().stack,
                metadata: metadata || {},
            }),
            signal: controller.signal,
        });
    } catch (err) {
        console.error('[stef-logger] Failed to dispatch Stef log:', message, err);
    } finally {
        clearTimeout(timer);
    }
}
