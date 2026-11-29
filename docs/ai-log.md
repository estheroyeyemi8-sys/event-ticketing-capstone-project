# Build 1 AI Usage Log

## Purpose
This log records AI assistance used while implementing the Build 1 domain core.

## Assistance used
- Reviewed the event, ticket tier, booking, cancellation, and waitlist domain implementation.
- Reviewed the linked-list waitlist queue and its tests.
- Reviewed the inventory tests and identified differences between automatic waitlist promotion and the Build 1 requirement to offer the next eligible person separately.
- Added a cryptographically generated, short, readable booking reference using Node.js `node:crypto`.
- Prepared the `offerNextOnWaitlist()` operation separately from cancellation.
- Prepared a terminal demo and a benchmark comparing `Array.find()` with `Map.get()`.

## Design decisions
- Existing UUID-based internal IDs are retained.
- Booking references use a short alphabet that avoids visually ambiguous characters.
- The waitlist remains a linked list with O(1) enqueue, dequeue, peek, and size operations.
- Cancellation releases ticket capacity but does not automatically create bookings for waitlisted customers.
- `offerNextOnWaitlist()` checks only the queue head to preserve strict FIFO order.
- Booking-reference lookup uses a Map rather than scanning an array.
- Ticket prices remain represented in whole cents.

## Verification
- `npm.cmd test`: 22 tests passed, 0 failed.
- `npm.cmd run demo`: executed successfully and demonstrated the expected booking and waitlist flow.
- `npm.cmd run benchmark`: executed successfully and compared `Array.find()` with `Map.get()`.

## Notes
Benchmark timings depend on the machine and runtime environment. Big O complexity provides the more general comparison of how lookup performance scales.




---

# Build 3 AI Usage Log

## Assistance used
- Designed and reviewed the layered architecture documentation and Mermaid diagrams.
- Implemented the booking lifecycle state machine and tests for allowed and rejected transitions.
- Implemented a lightweight HTTP router supporting HTTP methods and URL parameters.
- Implemented the HTTP server using Node.js built-in modules.
- Added JSON request parsing, structured error responses, API 404 handling, and static file serving.
- Added automated tests for router behaviour, HTTP health checks, API errors, invalid JSON, and static file serving.

## Design decisions
- Routes handle HTTP requests and delegate business logic to services.
- Domain rules remain separate from HTTP handling.
- Booking states are pending, paid, cancelled, refunded, and checked_in.
- Cancelled, refunded, and checked-in bookings are final states.
- The server uses the `PORT` environment variable, defaulting to port 3000.
- Static files are served from the public directory.
- Path resolution and real-path checks prevent access outside the public directory.

## AI mistakes and corrections
- The initial `src/http/app.js` file was empty, causing the server import to fail because `createApp` was not exported. This was corrected by implementing and exporting `createApp`.
- The initial server and configuration files were also empty and had to be populated before the server could start.
- The initial start attempt exposed the missing application implementation before the HTTP endpoint could be tested.

## Verification
- `npm.cmd start`: server started successfully on port 3000.
- `GET /health`: returned HTTP 200 with `{ "status": "ok" }`.
- `npm.cmd test`: 71 tests passed, 0 failed.
