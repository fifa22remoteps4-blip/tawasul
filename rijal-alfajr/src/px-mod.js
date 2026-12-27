export const PX = {};
(function () {
  const KID_D = [
    "...oooooo...",
    "..ohhhhhho..",
    ".ohhhhhhhho.",
    ".ohhhhhhhho.",
    ".ohssssssho.",
    ".ossessesso.",
    ".osssmmssso.",
    "..osssssso..",
    "..oTttttTo..",
    ".oTttttttTo.",
    "osTttttttTso",
    "osTttttttTso",
    ".oppppppppo.",
    "..oppooppo..",
    "..offooffo..",
    "...oo..oo..."];
  const KID_D_B = KID_D.slice(0, 13).concat(["..oppooppo..", "..oppooffo..", "..offo.oo..."]);
  const upHead = ["..ohhhhhhh..", ".ohhhhhhhho.", ".ohhhhhhhho.", "..ohhhhhho.."];
  const KID_U = KID_D.slice(0, 4).concat([".ohhhhhhhho.", ".ohhhhhhhho.", ".ohhhhhhhho.", "..ohhhhhho.."], KID_D.slice(8));
  const KID_U_B = KID_U.slice(0, 13).concat(KID_D_B.slice(13));
  const KID_S = [
    "...ooooo....",
    "..ohhhhho...",
    ".ohhhhhhho..",
    ".ohhhhhhho..",
    ".ohhhsssso..",
    ".ohhssseso..",
    ".ohssssssso.",
    "..ossssmso..",
    "...oTttTo...",
    "..oTttttTo..",
    "..oTttttTo..",
    "..oTtttsso..",
    "..oppppppo..",
    "...oppppo...",
    "...offfffo..",
    "...oooooo..."];
  const KID_S_B = KID_S.slice(0, 12).concat(["..oppppppo..", "..oppo.oppo.", ".offo...offo", "..oo.....oo."]);
  const setC = (rows, r, c, ch) => { if (!rows[r]) return; const a = rows[r].split(''); if (c >= 0 && c < a.length) a[c] = ch; rows[r] = a.join(''); };
  function styleRows(base, dir, style, adult) {
    let rows = base.slice();
    if (style === 'long') {
      for (let r = 4; r <= 9; r++) {
        if (dir === 's') { setC(rows, r, 0, 'o'); setC(rows, r, 1, 'h'); if (r >= 8) setC(rows, r, 2, 'h'); }
        else { setC(rows, r, 0, 'o'); setC(rows, r, 1, 'h'); setC(rows, r, 10, 'h'); setC(rows, r, 11, 'o'); }
      }
      if (dir !== 'u') { setC(rows, 1, dir === 's' ? 3 : 8, 'b'); setC(rows, 1, dir === 's' ? 4 : 9, 'b'); setC(rows, 0, dir === 's' ? 3 : 9, 'b'); }
    }
    if (style === 'hijab') {
      for (let r = 4; r <= 7; r++) {
        if (dir === 's') { setC(rows, r, 1, 'h'); setC(rows, r, 0, 'o'); }
        else { setC(rows, r, 1, 'h'); setC(rows, r, 10, 'h'); setC(rows, r, 0, 'o'); setC(rows, r, 11, 'o'); }
      }
      if (dir === 'd') { rows[7] = ".ohsssssssho".slice(0, 12); rows[7] = ".ohsssssshho"; rows[8] = ".ohhhhhhhhho"; }
      if (dir === 'u') { rows[7] = ".ohhhhhhhhho"; rows[8] = ".ohhhhhhhhho"; }
      if (dir === 's') { rows[7] = ".ohhssssmso."; rows[8] = ".ohhhhhhhho."; }
    }
    if (style === 'cap') {
      for (let r = 0; r <= 2; r++) rows[r] = rows[r].replace(/h/g, 'c');
      if (dir === 'd') rows[3] = "occcccccccco";
      if (dir === 's') rows[3] = ".occcccccccc";
      if (dir === 'u') rows[3] = ".occcccccco.";
    }
    if (adult) {
      if (adult === 'm' && dir === 'd') { setC(rows, 6, 4, 'h'); setC(rows, 6, 5, 'h'); setC(rows, 6, 6, 'h'); setC(rows, 6, 7, 'h'); }
      if (adult === 'm' && dir === 's') { setC(rows, 7, 6, 'h'); setC(rows, 7, 7, 'h'); }
      rows = rows.slice(0, 10).concat([rows[9], rows[9]], rows.slice(10, 14), [rows[13], rows[13]], rows.slice(14));
    }
    return rows;
  }
  /* character def: {style:'short'|'long'|'hijab'|'cap', adult:false|'m'|'f', pal:{h,s,t,T,p,f,b}} */
  PX.charRows = function (def, dir, frame) {
    const base = dir === 'u' ? (frame ? KID_U_B : KID_U) : dir === 's' ? (frame ? KID_S_B : KID_S) : (frame ? KID_D_B : KID_D);
    return styleRows(base, dir, def.style, def.adult);
  };
  PX.charPal = function (def) {
    return Object.assign({ o: '#2a1d24', e: '#1b1420', w: '#ffffff', m: '#b4434f', s: '#f1c39b', h: '#3b2416', t: '#4f9ad8', T: '#3576b0', p: '#3b4466', f: '#2b2b33', b: '#ff5fa2', c: '#2e3b8f' }, def.pal || {});
  };
})();
