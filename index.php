<?php
require 'chess.php'; // importamos la lógica

function drawChessboard($pieces)
{
    $cols = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

    echo '<table class="chessboard">';

    // Fila superior con letras
    echo '<tr><td></td>';
    foreach ($cols as $c) echo "<td class='coord'>$c</td>";
    echo '<td></td></tr>';

    // Tablero con piezas
    for ($row = 7; $row >= 0; $row--) {
        $rowNumber = $row + 1;
        echo "<tr><td class='coord'>$rowNumber</td>";

        for ($col = 0; $col < 8; $col++) {
            $color = ($row + $col) % 2 == 0 ? 'white' : 'black';
            $piece = $pieces[$row][$col] ?? '';


            $cellId = $cols[$col] . $rowNumber;
            $pieceImg = $piece ? "<img src='img/pieces/$piece.svg' alt='$piece' class='piece' draggable='true' id='$cellId'>" : '';


            echo "<td id='$cellId' class='$color dropzone'>$pieceImg</td>";
        }

        echo "<td class='coord'>$rowNumber</td></tr>";
    }

    // Fila inferior con letras
    echo '<tr><td></td>';
    foreach ($cols as $c) echo "<td class='coord'>$c</td>";
    echo '<td></td></tr>';

    echo '</table>';
}

$board = getInitialBoard(); // Obtenemos la posición inicial
?>
<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <title>Tablero de Ajedrez</title>
    <link rel="stylesheet" href="style.css">
</head>

<body>
    <?php drawChessboard($board); ?>
    <script src="script.js"></script>
</body>

</html>