# Smoke test for the Books API.
# 1. Start the server fresh (empty data): npm run dev
# 2. From the project root, run: powershell -ExecutionPolicy Bypass -File requests/smoke.ps1

$base = "http://localhost:3000"
$json = "Content-Type: application/json"
$fmt = '\n-> HTTP %{http_code}\n'
$fmtLoc = '\n-> HTTP %{http_code}  Location: %header{location}\n'

function Step($text) { Write-Host "`n=== $text ===" -ForegroundColor Cyan }

Step "200 health"
curl.exe -s -w $fmt "$base/health"

Step "201 create The Hobbit (Location /api/books/1)"
curl.exe -s -w $fmtLoc -X POST "$base/api/books" -H $json -d "@requests/create-hobbit.json"

Step "201 create Dune (id 2)"
curl.exe -s -w $fmtLoc -X POST "$base/api/books" -H $json -d "@requests/create-dune.json"

Step "201 create The Fellowship of the Ring (id 3)"
curl.exe -s -w $fmtLoc -X POST "$base/api/books" -H $json -d "@requests/create-fellowship.json"

Step "200 list: defaults (page 1, pageSize 20, sorted by title)"
curl.exe -s -w $fmt "$base/api/books"

Step "200 list: author filter 'tolkien', newest first"
curl.exe -s -w $fmt "$base/api/books?author=tolkien&sort=-year"

Step "200 list: page 2 with pageSize 2"
curl.exe -s -w $fmt "$base/api/books?page=2&pageSize=2"

Step "200 get one"
curl.exe -s -w $fmt "$base/api/books/1"

Step "200 patch year (genres must stay)"
curl.exe -s -w $fmt -X PATCH "$base/api/books/1" -H $json -d "@requests/patch-year.json"

Step "204 delete Dune"
curl.exe -s -w $fmt -X DELETE "$base/api/books/2"

Step "400 VALIDATION_FAILED: id is not a number"
curl.exe -s -w $fmt "$base/api/books/abc"

Step "400 VALIDATION_FAILED: pageSize over the cap of 100"
curl.exe -s -w $fmt "$base/api/books?pageSize=1000"

Step "400 INVALID_JSON: broken body"
curl.exe -s -w $fmt -X POST "$base/api/books" -H $json -d "@requests/invalid-json.txt"

Step "404 NOT_FOUND: deleted book"
curl.exe -s -w $fmt "$base/api/books/2"

Step "404 NOT_FOUND: unknown route"
curl.exe -s -w $fmt "$base/api/nothing"

Step "409 CONFLICT: duplicate ISBN"
curl.exe -s -w $fmt -X POST "$base/api/books" -H $json -d "@requests/create-hobbit.json"

Step "422 VALIDATION_FAILED: invalid body values"
curl.exe -s -w $fmt -X POST "$base/api/books" -H $json -d "@requests/invalid-book.json"

Step "413 PAYLOAD_TOO_LARGE: body over 100kb"
$big = Join-Path $env:TEMP "books-too-large.json"
Set-Content $big ('{"title":"' + ('a' * 200000) + '"}')
curl.exe -s -w $fmt -X POST "$base/api/books" -H $json -d "@$big"
Remove-Item $big

Write-Host "`n500 INTERNAL: checked manually with a temporary throwing route (see README)." -ForegroundColor Yellow