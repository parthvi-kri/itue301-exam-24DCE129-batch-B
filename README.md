# MediSlot - Clinic Appointment Booking (ITUE301 Set B)

## Run
    cd backend
    cp ../.env.example .env      # Windows: copy ..\.env.example .env
    npm install
    npm start                    # http://localhost:5000

    cd frontend
    npm install
    npm run dev                  # http://localhost:5173

## Database
Set MONGO_URI in backend/.env, then run `npm run seed` in backend once.

## Demo logins
- patient@medislot.com / 123456
- doctor@medislot.com / 123456

## Bundle size (npm run build)
| Build | Main JS | Gzip | DoctorPanel chunk |
|---|---|---|---|
| Before lazy loading | 172.47 kB | 56.33 kB | none |
| After lazy loading | 173.48 kB | 56.79 kB | 0.26 kB |

DoctorPanel is only a placeholder, so splitting it saves less than the code needed to load it
lazily. The benefit appears as the panel grows.

## Richardson Maturity Model: Level 2
Each resource has its own URI and uses HTTP verbs (GET, POST, PATCH) with proper status codes.
It is not Level 3 because responses contain no hypermedia links (HATEOAS).

## Progress
- [x] Task 1: components, routing, auth context, derived fee
- [x] Task 2: API consumption, filters, lazy loading
- [x] Task 3: REST API, middleware, JWT
- [x] Task 4: Mongoose schemas, indexes, business rules
- [x] Task 5: caching, events, scaling analysis

## Cache timings: GET /api/v1/doctors (Postman)
| Request | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | | |
| 2 | | |
| 3 | | |
| Average | | |

Interpretation:

## Scaling to 3 instances behind a load balancer
- **node-cache:** each instance has its own copy, so a doctor update clears only one and the others can serve old data for up to 60 s. Use a shared cache such as Redis.
- **EventEmitter:** an event stays inside the instance that emitted it and is lost if that instance crashes. Use a message broker such as RabbitMQ.
- **Slot clash:** two instances can both run findOne, see a free slot and save it twice. Add a database-enforced unique index on doctorId, date and timeSlot for non-cancelled appointments, and return 409 on the duplicate.
- **Stateless design:** instances should keep no shared state in their own memory; JWT login already allows any instance to serve any request.
