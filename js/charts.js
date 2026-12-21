// charts.js — tiny canvas charts (bar + doughnut), no dependencies.
(function (root) {
  'use strict';
  var COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed', '#0891b2', '#db2777', '#65a30d'];

  function setup(canvas) {
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth || 320, h = canvas.clientHeight || 220;
    canvas.width = w * dpr; canvas.height = h * dpr;
    var ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    return { ctx: ctx, w: w, h: h };
  }

  function barChart(canvas, entries) {
    if (!canvas || !entries.length) return;
    var s = setup(canvas), ctx = s.ctx;
    var max = Math.max.apply(null, entries.map(function (e) { return e.value; })) || 1;
    var pad = 28, chartH = s.h - pad - 34, chartW = s.w - 16;
    var bw = chartW / entries.length;
    ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'center';
    entries.forEach(function (e, i) {
      var bh = (e.value / max) * chartH;
      var x = 8 + i * bw + bw * 0.18, y = 18 + (chartH - bh);
      ctx.fillStyle = COLORS[i % COLORS.length];
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, bw * 0.64, bh, 6); else ctx.rect(x, y, bw * 0.64, bh);
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.fillText(String(e.value), x + bw * 0.32, y - 6);
      ctx.fillStyle = '#6b7280';
      var label = e.label.length > 14 ? e.label.slice(0, 13) + '…' : e.label;
      ctx.fillText(label, x + bw * 0.32, s.h - 12);
    });
  }

  function doughnutChart(canvas, entries) {
    if (!canvas || !entries.length) return;
    var s = setup(canvas), ctx = s.ctx;
    var total = entries.reduce(function (a, e) { return a + e.value; }, 0) || 1;
    var cx = s.h / 2 + 10, cy = s.h / 2, r = Math.min(cx, cy) - 14;
    var angle = -Math.PI / 2;
    entries.forEach(function (e, i) {
      var slice = (e.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, angle, angle + slice);
      ctx.closePath();
      ctx.fillStyle = COLORS[i % COLORS.length];
      ctx.fill();
      angle += slice;
    });
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.58, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.fillStyle = '#111827'; ctx.font = 'bold 20px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(total), cx, cy + 7);
    // legend
    ctx.font = '13px system-ui, sans-serif'; ctx.textAlign = 'start';
    entries.forEach(function (e, i) {
      var y = cy - (entries.length * 22) / 2 + i * 22 + 14;
      var x = cx + r + 22;
      ctx.fillStyle = COLORS[i % COLORS.length];
      ctx.fillRect(x, y - 11, 12, 12);
      ctx.fillStyle = '#374151';
      ctx.fillText(e.label + ' (' + e.value + ')', x + 18, y);
    });
  }

  var api = { barChart: barChart, doughnutChart: doughnutChart, COLORS: COLORS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Charts = api;
})(typeof window !== 'undefined' ? window : globalThis);
