document.addEventListener("DOMContentLoaded", () => {
  const cells = document.querySelectorAll(".dropzone");
  const turnDisplay = document.getElementById("turn");
  let turn = "w"; // Turno inicial: blancas
  let originCell = null; // Para resaltar celda de origen

  const updateTurnDisplay = (message="") => {
    if(turnDisplay) turnDisplay.textContent = `Turno: ${turn === "w" ? "Blancas" : "Negras"} ${message}`;
  };
  updateTurnDisplay();

  // -----------------------------
  // Funciones utilitarias
  // -----------------------------
  const getDragData = (e) => ({
    src: e.dataTransfer.getData("text/plain"),
    alt: e.dataTransfer.getData("piece-alt"),
    from: e.dataTransfer.getData("from-cell")
  });

  const clearHighlights = () => {
    cells.forEach(c => {
      c.classList.remove("legal");
      c.classList.remove("origin");
    });
  };

  const highlightCells = (ids) => ids.forEach(id => document.getElementById(id)?.classList.add("legal"));

  const movePiece = (src, alt, fromCellId, toCell) => {
    const origin = document.getElementById(fromCellId);
    const capturedPiece = toCell.querySelector(".piece");

    if(capturedPiece){
      // Animación de captura
      capturedPiece.style.transition = "opacity 0.3s";
      capturedPiece.style.opacity = 0;
      setTimeout(() => capturedPiece.remove(), 300);
    }

    origin.innerHTML = "";

    toCell.innerHTML = `<img src="${src}" alt="${alt}" class="piece" draggable="true">`;
    const newPiece = toCell.querySelector(".piece");
    makeDraggable(newPiece);

    // Promoción de peones
    if(alt === "wP" && toCell.id[1] === "1") promotePawn(newPiece, "w");
    if(alt === "bP" && toCell.id[1] === "8") promotePawn(newPiece, "b");
  };

  // -----------------------------
  // Validación de movimientos
  // -----------------------------
  const isPathClear = (fromId, toId) => {
    const fromCol = fromId.charCodeAt(0), fromRow = parseInt(fromId[1]);
    const toCol = toId.charCodeAt(0), toRow = parseInt(toId[1]);
    const colStep = Math.sign(toCol - fromCol);
    const rowStep = Math.sign(toRow - fromRow);

    let c = fromCol + colStep, r = fromRow + rowStep;

    while(c !== toCol || r !== toRow){
      const cell = document.getElementById(String.fromCharCode(c)+r);
      if(cell.querySelector(".piece")) return false;
      if(c !== toCol) c += colStep;
      if(r !== toRow) r += rowStep;
    }
    return true;
  };

  const isValidMove = (piece, fromId, toId) => {
    const fromCol = fromId.charCodeAt(0), fromRow = parseInt(fromId[1]);
    const toCol = toId.charCodeAt(0), toRow = parseInt(toId[1]);
    const colDiff = toCol - fromCol, rowDiff = toRow - fromRow;

    const targetPiece = document.getElementById(toId).querySelector(".piece");
    const ownColor = piece.charAt(0);
    if(targetPiece && targetPiece.alt.charAt(0) === ownColor) return false;

    switch(piece){
      case "wP":
        if(colDiff===0 && rowDiff===-1 && !targetPiece) return true;
        if(colDiff===0 && rowDiff===-2 && fromRow===7 && !targetPiece) return true;
        if(Math.abs(colDiff)===1 && rowDiff===-1 && targetPiece && targetPiece.alt.charAt(0)!==ownColor) return true;
        return false;
      case "bP":
        if(colDiff===0 && rowDiff===1 && !targetPiece) return true;
        if(colDiff===0 && rowDiff===2 && fromRow===2 && !targetPiece) return true;
        if(Math.abs(colDiff)===1 && rowDiff===1 && targetPiece && targetPiece.alt.charAt(0)!==ownColor) return true;
        return false;
      case "wR": case "bR":
        if((colDiff===0 || rowDiff===0) && isPathClear(fromId,toId)) return true;
        return false;
      case "wB": case "bB":
        if(Math.abs(colDiff)===Math.abs(rowDiff) && isPathClear(fromId,toId)) return true;
        return false;
      case "wQ": case "bQ":
        if((colDiff===0 || rowDiff===0 || Math.abs(colDiff)===Math.abs(rowDiff)) && isPathClear(fromId,toId)) return true;
        return false;
      case "wK": case "bK":
        return Math.abs(colDiff)<=1 && Math.abs(rowDiff)<=1;
      case "wN": case "bN":
        return (Math.abs(colDiff)===2 && Math.abs(rowDiff)===1) || (Math.abs(colDiff)===1 && Math.abs(rowDiff)===2);
      default: return false;
    }
  };

  const getLegalCells = (piece, fromId) => {
    const legal = [];
    cells.forEach(c=>{
      if(isValidMove(piece, fromId, c.id)) legal.push(c.id);
    });
    return legal;
  };

  // -----------------------------
  // Promoción de peón
  // -----------------------------
  const promotePawn = (pawn, color) => {
    const choice = prompt("Promocionar peón a: Q (Dama), R (Torre), B (Alfil), N (Caballo)", "Q");
    if(choice){
      const newType = color + choice.toUpperCase();
      pawn.alt = newType;
      pawn.src = `img/pieces/${newType}.svg`;
    }
  };

  // -----------------------------
  // Draggable
  // -----------------------------
  function makeDraggable(piece){
    piece.addEventListener("dragstart", function(e){
      if(this.alt.charAt(0)!==turn){ e.preventDefault(); return; }
      originCell = this.parentElement;
      originCell.classList.add("origin");

      e.dataTransfer.setData("text/plain", this.src);
      e.dataTransfer.setData("piece-alt", this.alt);
      e.dataTransfer.setData("from-cell", this.parentElement.id);

      clearHighlights();
      highlightCells(getLegalCells(this.alt,this.parentElement.id));
    });

    piece.addEventListener("dragend", function(){
      if(originCell) originCell.classList.remove("origin");
      clearHighlights();
    });
  }

  document.querySelectorAll(".piece").forEach(makeDraggable);

  // -----------------------------
  // Configuración de celdas
  // -----------------------------
  cells.forEach(cell=>{
    cell.addEventListener("dragover", e=>e.preventDefault());
    cell.addEventListener("drop", function(e){
      e.preventDefault();
      const {src, alt, from} = getDragData(e);
      if(alt.charAt(0)!==turn) return;
      if(!isValidMove(alt, from, this.id)) return;

      movePiece(src, alt, from, this);
      turn = turn==="w"?"b":"w";

      if(isKingInCheck(turn)){
        if(isCheckmate(turn)){
          updateTurnDisplay("(Jaque mate!)");
          alert(`Jaque mate! Ganan las ${turn==="w"?"Negras":"Blancas"}`);
        } else {
          updateTurnDisplay("(Jaque!)");
        }
      } else {
        updateTurnDisplay();
      }

      clearHighlights();
    });
  });

  // -----------------------------
  // Jaque y jaque mate
  // -----------------------------
  function isKingInCheck(color){
    let kingCell;
    cells.forEach(c=>{
      const p = c.querySelector(".piece");
      if(p && p.alt === color+"K") kingCell = c.id;
    });
    if(!kingCell) return false;

    let inCheck = false;
    cells.forEach(c=>{
      const p = c.querySelector(".piece");
      if(p && p.alt.charAt(0)!==color && isValidMove(p.alt, c.id, kingCell)) inCheck = true;
    });
    return inCheck;
  }

  function isCheckmate(color){
    let hasMove = false;
    cells.forEach(c=>{
      const p = c.querySelector(".piece");
      if(p && p.alt.charAt(0)===color){
        cells.forEach(target=>{
          if(isValidMove(p.alt, p.parentElement.id, target.id)) hasMove = true;
        });
      }
    });
    return !hasMove;
  }
});
