const r = new URLSearchParams(location.search).get('ref'); if (r) try { sessionStorage.zref ||= r; } catch {}
