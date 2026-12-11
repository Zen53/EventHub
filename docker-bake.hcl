variable "REGISTRY" {
  default = "ghcr.io/zen53"
}

variable "VERSION" {
  default = "dev"
}

function "image" {
  params = [name]
  result = ["${REGISTRY}/${name}:${VERSION}", "${REGISTRY}/${name}:latest"]
}

target "_common" {
  context = "."
  labels = {
    "org.opencontainers.image.source"  = "https://github.com/Zen53/EventHub"
    "org.opencontainers.image.version" = VERSION
  }
}

group "api" {
  targets = ["api", "migrate"]
}

group "web" {
  targets = ["web"]
}

target "api" {
  inherits   = ["_common"]
  dockerfile = "apps/api-core/Dockerfile"
  target     = "runtime"
  tags       = image("eventhub-api")
  args = {
    APP_VERSION = VERSION
  }
}

target "migrate" {
  inherits   = ["_common"]
  dockerfile = "apps/api-core/Dockerfile"
  target     = "migrate"
  tags       = image("eventhub-migrate")
}

target "web" {
  inherits   = ["_common"]
  dockerfile = "apps/web/Dockerfile"
  target     = "runtime"
  tags       = image("eventhub-web")
}
