✈️ Mikroservisni projekt – Log2Fly Stack
----------------------------------------

Ta repozitorij vsebuje komplet mikroservisov (Node.js, Python, Express, FastAPI, GraphQL, PostgreSQL, MongoDB in frontend) za projekt Log2Fly.
Vse storitve so pripravljene v Docker Compose okolju, zato projekt zaženeš z enim samim ukazom.

---------------------------------------------------
🧰 Zahteve
---------------------------------------------------
- Docker Desktop (Windows/macOS)
- Docker Engine + Docker Compose v2 (Linux)
- Internetna povezava ob prvem zagonu (za slike)

---------------------------------------------------
⚙️ Zagon projekta
---------------------------------------------------
Odpri terminal v Visual Studio Code ali v mapi projekta in zaženi:

    docker compose up -d --build

Ta ukaz:
- zgradi vse mikroservise
- zažene baze (Postgres, Mongo)
- zažene backend in frontend

Ko se kontejnerji zaženejo, preveri stanje:

    docker ps

---------------------------------------------------
🗃️ Migracije baze (User Service)
---------------------------------------------------
Ko so vse storitve “Up”, zaženi:

    docker exec -it user-service npm run migrate

To ustvari tabele v bazi PostgreSQL za uporabniški servis.

---------------------------------------------------
🌐 URL-ji posameznih storitev
---------------------------------------------------
Frontend:         http://localhost:8080
User Service:     http://localhost:5000
Airport Service:  http://localhost:8000
Flights Service:  http://localhost:4001
Dogodki & Novice: http://localhost:3000
Licence Pilotov:  http://localhost:4007
GraphQL Gateway:  http://localhost:8090

---------------------------------------------------
🛠️ Koristni ukazi
---------------------------------------------------
Poglej loge vseh storitev:
    docker compose logs -f

Logi posamezne storitve:
    docker compose logs -f user-service

Ustavi vse:
    docker compose down

Ustavi in pobriši podatke (reset baz):
    docker compose down -v

Čist zagon od začetka:
    docker compose down -v && docker compose up -d --build

---------------------------------------------------
📦 Struktura projekta
---------------------------------------------------
PROJEKT/
├── airport-service/
├── dnevnik-poletov/
├── dogodki-novice/
├── frontend/
├── graphql-gateway/
├── licence-pilotov/
├── notifier-fn/
├── stats-service/
├── user-service/
├── docker-compose.yml
└── README.txt

---------------------------------------------------
💡 Nasveti
---------------------------------------------------
- Datoteke .env naj bodo pravilno nastavljene (.env.example kot predloga)
- Storitve med sabo komunicirajo po imenih iz docker-compose.yml (npr. http://user-service:5000)
- Nikoli ne objavljaj pravih gesel ali API ključev na GitHub
- Po potrebi dodaj /health endpoint za healthcheck

---------------------------------------------------
📦 Offline uporaba (neobvezno)
---------------------------------------------------
Na računalniku z internetom:
    docker compose build
    docker save $(docker images --format '{{.Repository}}:{{.Tag}}' | grep -E 'log2fly|projekt|service|mongo|postgres') -o images.tar

Na drugem računalniku:
    docker load -i images.tar
    docker compose up -d

---------------------------------------------------
📚 Povzetek ukazov
---------------------------------------------------
docker compose up -d --build              -> Zgradi in zažene vse storitve
docker exec -it user-service npm run migrate  -> Izvede migracije baze
docker compose logs -f                    -> Prikaže loge vseh storitev
docker compose down                       -> Ustavi vse storitve
docker compose down -v                    -> Pobriše baze in volume (reset)

---------------------------------------------------
🧡 Avtor: Maj
📦 Tehnologije: Node.js, Express, FastAPI, PostgreSQL, MongoDB, Docker, GraphQL, Frontend
📄 Licenca: MIT / Po dogovoru
---------------------------------------------------
