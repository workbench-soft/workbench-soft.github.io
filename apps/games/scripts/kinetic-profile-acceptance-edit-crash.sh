# Sourced by the isolated restart harness; uses its process and storage helpers.
make_config machine-profile-acceptance-edit-crash-worker
for mode in before after; do
  directory="$state/edit-$mode"
  mkdir "$directory"
  start_worker "$config" "$directory"
  timeout 50s mise x -- node scripts/kinetic-profile-acceptance-edit-restart.ts prepare "$directory/fixture.json" "$mode" &
  client=$!
  wait_for_fault "$directory/worker.log" "KINETIC_TEST_EDIT_CRASH_${mode^^}"
  test -f "$directory/fixture.json"
  stop_worker
  wait "$client"
  client=""
  start_worker wrangler.jsonc "$directory"
  mise x -- node scripts/kinetic-profile-acceptance-edit-restart.ts recover "$directory/fixture.json"
  stop_worker
  assert_stopped
done
