# Mahalla monitoring metric assumptions

- The reporting cohort is determined by task `created_at` in the
  `Asia/Tashkent` timezone.
- `CANCELLED` tasks remain available in mahalla task details, but are excluded
  from execution totals, completion-rate denominators, overdue counts, and
  ranking eligibility. This treats cancellation as withdrawal rather than
  completed or outstanding execution work.
- Overdue counts use the API-provided `is_overdue` value. The frontend does not
  reconstruct overdue status from `due_at`, so historical results are not
  inferred from the current date.
- Existing ranking order and the 85% completion threshold are retained.
