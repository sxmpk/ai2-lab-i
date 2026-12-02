#!/usr/bin/env bash

json-server --watch --port 54857 db.json &
api_pid=$!

ng serve --port 55857 &
angular_pid=$!

cleanup() {
  kill "$api_pid" "$angular_pid" 2>/dev/null || true
  wait "$api_pid" "$angular_pid" 2>/dev/null || true
}

trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

wait -n "$api_pid" "$angular_pid"
