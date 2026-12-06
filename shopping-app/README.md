# Atomic Archive

A demo museum shop for digital exhibit cards about historical nuclear weapons. The React interface follows the reference project’s filterable product grid and slide-out cart. Checkout uses fictional credits, shows an order summary, and finishes with an animated thank-you screen. The cart is saved in the browser.

## Run the stack

From the workspace root:

```sh
docker compose up -d --build --wait
```

Compose loads local overrides from the root `.env` and persists the Jenkins controller in `jenkins-home`. Jenkins listens on port 8080 by default.

| Environment | Local URL | App service | PostgreSQL service |
| --- | --- | --- | --- |
| Production | [8081](http://localhost:8081) | `shopping-app` | `shopping-db` |
| Development | [8082](http://localhost:8082) | `shopping-app-dev` | `shopping-db-dev` |
| QA | [8083](http://localhost:8083) | `shopping-app-qa` | `shopping-db-qa` |

Each shopping environment has its own Compose network, data volume, and image tag. Production uses the existing `shopping-data` volume.

At startup each app container exports the catalog from its PostgreSQL instance, then serves the React build and `catalog.json` with Nginx. Checkout runs in the browser. After editing catalog rows in PostgreSQL, restart the matching app service to refresh its export. PostgreSQL applies [the seed SQL](db/01-catalog.sql) on first initialization of each volume.

## Jenkins deployment and shopping environments

```mermaid
flowchart TB
    Repo["GitHub · paoloose/jenkins-demo · main"]
    Hook["HTTPS · jenkins.paoloose.site/github-webhook/"]
    Manual["Build with Parameters<br/>TARGET: qa or prod · RELEASE_SHA: full commit SHA"]
    Repo -->|Push event| Hook

    subgraph CI["Jenkins network"]
        Controller["Jenkins controller · local port 8080"]
        Job["shopping-deploy · Jenkinsfile from main"]
        Agent["jenkins-agent · node label shopping-docker"]
        Controller -->|GitHub trigger polls Git SCM| Job
        Job -->|SSH with Jenkins credential and pinned host key| Agent
    end

    Hook --> Controller
    Manual --> Job
    Agent -->|Docker socket · TARGET=dev on push| Build["Build and tag image git-COMMIT_SHA"]
    Agent -->|Docker socket · manual QA or Prod| Promote["Find existing image by RELEASE_SHA"]
    Build -->|Tag :dev and deploy with Compose| Dev
    Promote -->|Tag :qa and deploy with Compose| QA
    Promote -->|TARGET=prod| Gate{"Is QA running the same image ID?"}
    QA -->|Running image ID| Gate
    Gate -->|Yes · tag :prod and deploy with Compose| Prod
    Gate -->|No| Stop["Promotion fails"]

    subgraph DevEnv["Development network"]
        Dev["shopping-app-dev · Nginx / React · 8082"]
        DevDB[("shopping-db-dev · shopping-dev-data")] -->|Export catalog.json at startup| Dev
    end
    subgraph QAEnv["QA network"]
        QA["shopping-app-qa · Nginx / React · 8083"]
        QADB[("shopping-db-qa · shopping-qa-data")] -->|Export catalog.json at startup| QA
    end
    subgraph ProdEnv["Production network"]
        Prod["shopping-app · Nginx / React · 8081"]
        ProdDB[("shopping-db · shopping-data")] -->|Export catalog.json at startup| Prod
    end
```

GitHub sends push events to `https://jenkins.paoloose.site/github-webhook/`. The `shopping-deploy` job reads [Jenkinsfile](../Jenkinsfile) from `main`, builds an image tagged by commit SHA, and deploys it to development. [Jenkins GitHub plugin](https://plugins.jenkins.io/github/)

For promotion, use **Build with Parameters** and select `qa` or `prod`. Enter the full commit SHA of the dev build as `RELEASE_SHA`. Production requires that QA is already running the same image.

The controller connects to the Compose service `jenkins-agent` using its Jenkins-managed SSH credential. The [installation script](../jenkins-agent/install-pipeline.groovy) configures the job and node on a controller that has the GitHub, Git, Pipeline, SSH Build Agents, and SSH Credentials plugins. It expects the corresponding private key in `$JENKINS_HOME/shopping-pipeline-install/agent-key` and the agent's public SSH host key in `agent-host-key.pub` in the same directory. Run it once through `init.groovy.d`, then remove the startup script and temporary inputs.

## Develop the frontend

With Node.js 22 or later, run these commands from the workspace root:

```sh
docker compose up -d --wait shopping-db-dev
mkdir -p shopping-app/public
docker compose exec -T shopping-db-dev sh -c 'exec psql -X -qAt -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < shopping-app/db/export-catalog.sql > shopping-app/public/catalog.json
cd shopping-app
npm ci
npm run dev
```

## References

Product photos are stored locally in [public/exhibits](public/exhibits), with individual sources and licenses under **Photo credits** in the catalog. The Gerboise Bleue card uses a labeled photograph from near Reggane.

- [React Shopping Cart by Jefferson Ribeiro](https://github.com/jeffersonRibeiro/react-shopping-cart)
- [US National Park Service, Reflection & Remembrance](https://www.nps.gov/mapr/learn/reflection-remembrance.htm)
- [United Nations, International Day against Nuclear Tests](https://www.un.org/en/observances/end-nuclear-tests-day/history)
- [Royal Air Force, The RAF Strategic Nuclear Deterrent Forces](https://www.raf.mod.uk/what-we-do/our-history/air-historical-branch/regional-studies-post-coldwar-narratives/the-raf-strategic-nuclear-deterrent-forces-1946-1969/#page=154)
- [JSTOR Daily, Nuclear France’s Empire of the Bomb](https://daily.jstor.org/nuclear-frances-empire-of-the-bomb/)
