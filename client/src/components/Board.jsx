import React, { useEffect, useRef } from 'react';

/**
 * Simple visualizer that draws peg rows and drops a dot along path decisions.
 * props:
 *  - rows: number
 *  - dropColumn: int
 *  - path: array of {chooseLeft, pegIndex, ...} optional. If provided we animate a single ball following decisions.
 */
export default function Board({ rows = 12, dropColumn = 6, path }) {
  const canvasRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0,0,w,h);

    // draw pegs as simple circles in triangular layout
    const margin = 20;
    const boardW = w - margin*2;
    const rowHeight = (h - margin*2) / (rows + 1);

    for (let r = 0; r < rows; r++) {
      const cols = r + 1;
      for (let c = 0; c < cols; c++) {
        const x = margin + boardW * (c / (cols - 1 || 1)) * (1 - r*0.02) + ( (cols===1) ? boardW/2 - (r*3) : 0);
        const y = margin + (r+1) * rowHeight;
        ctx.beginPath();
        ctx.fillStyle = '#333';
        ctx.arc(x, y, 4, 0, Math.PI*2);
        ctx.fill();
      }
    }

    // draw bins bottom
    for (let b = 0; b <= rows; b++) {
      const x = margin + boardW * (b / rows);
      ctx.fillStyle = '#ddd';
      ctx.fillRect(x - 1, margin + (rows+1)*rowHeight, 2, 30);
    }

    // animate path if provided
    if (path && path.length) {
      let pos = 0; // horizontal bin index
      const centerX = x => x;
      // compute peg x positions same as above to map
      const getX = (r, p) => {
        const cols = r + 1;
        return margin + boardW * (p / (cols - 1 || 1)) * (1 - r*0.02) + ((cols===1) ? boardW/2 - (r*3) : 0);
      };
      const getY = (r) => margin + (r+1) * rowHeight;

      // compute path of points
      const points = [];
      let curPos = dropColumn;
      // The UI path should visually follow deterministic decisions: we step along rows, moving left/right visually.
      // We'll produce progressively moving x positions between pegs.
      for (let r=0; r<path.length; r++) {
        const pegIndex = Math.min(curPos, r);
        const px = getX(r, pegIndex);
        const py = getY(r);
        points.push({x:px, y:py});
        if (!path[r].chooseLeft) curPos += 1;
      }
      // final bin x
      const finalX = margin + boardW * ( (points.length ? Math.min(points.length, rows) : dropColumn) / rows );
      points.push({x: finalX, y: margin + (rows+1)*rowHeight + 10});

      // animate dot along points
      let t = 0;
      const totalFrames = 60;
      function drawFrame() {
        ctx.clearRect(0,0,w,h);
        // redraw base pegs
        for (let r = 0; r < rows; r++) {
          const cols = r + 1;
          for (let c = 0; c < cols; c++) {
            const x = margin + boardW * (c / (cols - 1 || 1)) * (1 - r*0.02) + ( (cols===1) ? boardW/2 - (r*3) : 0);
            const y = margin + (r+1) * rowHeight;
            ctx.beginPath();
            ctx.fillStyle = '#333';
            ctx.arc(x, y, 4, 0, Math.PI*2);
            ctx.fill();
          }
        }
        // bins
        for (let b = 0; b <= rows; b++) {
          const x = margin + boardW * (b / rows);
          ctx.fillStyle = '#ddd';
          ctx.fillRect(x - 1, margin + (rows+1)*rowHeight, 2, 30);
        }

        // compute pos along path
        const s = Math.min(1, t/totalFrames);
        const idx = Math.floor(s * (points.length - 1));
        const p0 = points[idx];
        const p1 = points[Math.min(points.length - 1, idx + 1)];
        const localT = (s*(points.length - 1)) - idx;
        const x = p0.x + (p1.x - p0.x) * localT;
        const y = p0.y + (p1.y - p0.y) * localT;

        // draw ball
        ctx.beginPath();
        ctx.fillStyle = '#ff5';
        ctx.arc(x, y, 8, 0, Math.PI*2);
        ctx.fill();

        t++;
        if (t <= totalFrames) requestAnimationFrame(drawFrame);
      }
      requestAnimationFrame(drawFrame);
    }
  }, [rows, dropColumn, path]);

  return (
    <div className="board">
      <canvas ref={canvasRef} style={{width:'100%', height:420, border:'1px solid #eee', borderRadius:8}} />
    </div>
  );
}
