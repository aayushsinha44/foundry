module "scout" {
  source = "./modules/app"

  account_id = var.account_id
  workers    = ["scout-api", "scout-web", "scout-admin"]
  databases  = { "scout-db" = "apac" }

  # Sign-in for MCP clients, such as AI agents: their registrations, grants and tokens.
  kv_namespaces = ["scout-oauth"]
}

# Put in apps/scout/api/wrangler.jsonc, under kv_namespaces.
output "scout_kv_namespace_ids" {
  value = module.scout.kv_namespace_ids
}
