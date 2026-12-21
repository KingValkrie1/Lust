#!/usr/bin/env bash
# Pemindai pola berbahaya sederhana. Pakai: bash security-kit/scripts/audit.sh <folder-kode>
# BUKAN pengganti uji penetrasi. Hanya menangkap kesalahan umum. Hasil kosong tidak berarti aman.
D="${1:-.}"; bad=0
chk() { # judul, regex, opsi grep tambahan
  local out; out=$(grep -rEn --include='*.ts' --include='*.tsx' --include='*.js' --include='*.jsx' --include='*.html' --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=security-kit --exclude-dir=.git "$2" "$D" 2>/dev/null)
  if [ -n "$out" ]; then echo "== PERIKSA: $1"; echo "$out" | head -20; echo; bad=1; fi
}
chk "XSS: dangerouslySetInnerHTML / innerHTML / document.write" 'dangerouslySetInnerHTML|\.innerHTML *=|insertAdjacentHTML|document\.write\('
chk "Eksekusi kode dinamis" '\beval\(|new Function\('
chk "SQL dirakit dari string (SQL injection)" '(query|execute|sql)\(.*(\+|\$\{)|`(SELECT|INSERT|UPDATE|DELETE)[^`]*\$\{'
chk "Rahasia di kode klien / NEXT_PUBLIC" 'NEXT_PUBLIC_[A-Z_]*(SECRET|SERVICE|PRIVATE|PASSWORD|TOKEN)|service_role[^_]|sk_live|eyJhbGciOi[A-Za-z0-9_-]{20,}'
chk "getSession() dipakai di server (harus getUser())" 'auth\.getSession\('
chk "Link http:// (harus https)" "['\"]http://[^'\"]*"
chk "Redirect dari parameter (open redirect)" 'redirect\((req|searchParams|params|query)|location\.(href|assign|replace) *=? *\(?(params|search|new URLSearchParams)'
out=$(grep -rPn --include='*.tsx' --include='*.jsx' --include='*.html' --include='*.js' --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.git 'target="_blank"(?![^>]*rel=)' "$D" 2>/dev/null); [ -n "$out" ] && { echo "== PERIKSA: target=_blank tanpa rel=noopener"; echo "$out" | head -20; echo; bad=1; }
chk "CORS terbuka" "Access-Control-Allow-Origin['\"]?[:,] *['\"]?\*"
chk "Cookie tanpa HttpOnly/Secure" 'httpOnly: *false|secure: *false'
[ -f "$D/.env" ] && { echo "== BAHAYA: file .env ada di $D (jangan di-commit)"; bad=1; }
git -C "$D" ls-files 2>/dev/null | grep -E '(^|/)\.env($|\.)' | grep -v example && { echo "== BAHAYA: .env ter-commit"; bad=1; }
[ $bad -eq 0 ] && echo "Tidak ada pola berbahaya yang dikenali." || echo "Selesai. Periksa temuan di atas satu per satu."
exit $bad
