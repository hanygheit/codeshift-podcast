insert into public.polls (
  slug, episode_number, title, question, options, status, results_revealed
) values
(
  'ep005-green-pr',
  5,
  'The Code Works. Would You Approve It?',
  'An AI agent wrote the endpoint and every test passes. What do you do with the pull request?',
  '[
    {"id":"a","label":"A — Approve","description":"The tests are green and the agent says it''s ready."},
    {"id":"b","label":"B — Request changes","description":"Something is missing, even if the tests pass."},
    {"id":"c","label":"C — Ask one question first","description":"I need one answer before I decide."}
  ]'::jsonb,
  'draft',
  false
),
(
  'ep005-green-pr-revote',
  5,
  'One Hour Later: Would You Approve It Now?',
  'Same pull request, one hour later. The AI wrote it and every test passes. What do you do now?',
  '[
    {"id":"a","label":"A — Approve","description":"The tests are green and the agent says it''s ready."},
    {"id":"b","label":"B — Request changes","description":"Something is missing, even if the tests pass."},
    {"id":"c","label":"C — Ask one question first","description":"I need one answer before I decide."}
  ]'::jsonb,
  'draft',
  false
)
on conflict (slug) do nothing;
