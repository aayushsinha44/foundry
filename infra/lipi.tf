# Lipi, at lipi.aayushsinha.me. Only files: no database, no secrets. Wrangler serves them and
# sets up the address, see apps/lipi/web/wrangler.jsonc.
module "lipi" {
  source = "./modules/app"

  account_id = var.account_id
  workers    = ["lipi-web"]
}
