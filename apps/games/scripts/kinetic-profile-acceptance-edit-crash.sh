# Sourced by the isolated restart harness; shares disposable process helpers.
run_command_crashes() {
  local kind="$1" mode directory
  make_config "machine-profile-acceptance-$kind-crash-worker"
  for mode in before after; do
    directory="$state/$kind-$mode"
    mkdir "$directory"
    start_worker "$config" "$directory"
    timeout 50s mise x -- node "scripts/kinetic-profile-acceptance-$kind-restart.ts" \
      prepare "$directory/fixture.json" "$mode" &
    client=$!
    wait_for_fault "$directory/worker.log" "KINETIC_TEST_${kind^^}_CRASH_${mode^^}"
    test -f "$directory/fixture.json"
    stop_worker
    wait "$client"
    client=""
    mv "$directory/worker.log" "$directory/command.log"
    start_worker wrangler.jsonc "$directory"
    mise x -- node "scripts/kinetic-profile-acceptance-$kind-restart.ts" \
      recover "$directory/fixture.json" "$directory/command.log"
    stop_worker
    assert_stopped
  done
}
run_command_crashes edit
run_command_crashes step
run_command_crashes victory
