/**
 * Stands in for the Workers runtime's `cloudflare:workers` module, which Node cannot load. The OAuth
 * library only uses `WorkerEntrypoint` to tell such classes from plain handlers, and ours are plain.
 */
export class WorkerEntrypoint {}
