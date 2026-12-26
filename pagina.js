// Usado por agendar.html e paciente.html. Os dados vêm depois do "#" do link e ficam só no
// aparelho de quem abriu: nada é enviado para o site.
const Lumen = (() => {
  const SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const p2 = (n) => String(n).padStart(2, '0');
  function dados() {
    const r = {};
    for (const parte of location.hash.slice(1).split('&')) {
      const i = parte.indexOf('=');
      if (i < 1) continue;
      try { r[parte.slice(0, i)] = decodeURIComponent(parte.slice(i + 1)); } catch (_) { /* link cortado */ }
    }
    r.w = (r.w || '').replace(/\D/g, '');
    return r;
  }
  const min = (s) => parseInt(s, 36);
  const dia = (s) => {
    if (!/^\d{6}$/.test(s)) return null;
    const d = new Date(2000 + +s.slice(0, 2), +s.slice(2, 4) - 1, +s.slice(4, 6));
    return isNaN(d) ? null : d;
  };
  const hora = (m) => p2(Math.floor(m / 60)) + ':' + p2(m % 60);
  const data = (d) => p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear();
  const curta = (d) => SEMANA[d.getDay()].split('-')[0] + ', ' + p2(d.getDate()) + '/' + p2(d.getMonth() + 1);
  const diaLongo = (d) => SEMANA[d.getDay()] + ', ' + data(d);
  const zap = (w, texto) => { location.href = 'https://wa.me/' + w + '?text=' + encodeURIComponent(texto); };
  const $ = (id) => document.getElementById(id);
  return { dados, min, dia, hora, data, curta, diaLongo, zap, $ };
})();
