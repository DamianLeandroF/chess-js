<?php
// chess.php

function getInitialBoard() {
    return [
        0 => ['bR','bN','bB','bQ','bK','bB','bN','bR'], // negras
        1 => array_fill(0, 8, 'bP'),
        6 => array_fill(0, 8, 'wP'),
        7 => ['wR','wN','wB','wQ','wK','wB','wN','wR'], // blancas
    ];
}
