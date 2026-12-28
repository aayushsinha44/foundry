/**
 * Stands in for the Workers runtime's `cloudflare:workers` module, which Node cannot load. The OAuth
 * library only uses `WorkerEntrypoint` to tell such classes from plain handlers. The admin site's way in is one.
 */
export class WorkerEntrypoint {
  constructor(
    readonly ctx: unknown,
    readonly env: unknown,
  ) {}
}
