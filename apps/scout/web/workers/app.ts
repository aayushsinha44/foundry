/** Only /api gets here. Everything else is a file, served without running any code. */
export default {
  fetch: (request, env) => env.API.fetch(request),
} satisfies ExportedHandler<Env>;
